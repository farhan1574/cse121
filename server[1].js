/**
 * LUMINARY ACADEMY — backend/server.js
 * Express.js REST API backend
 * Handles contact form submissions & stores them in a JSON file
 *
 * Run:  node backend/server.js
 * API:  http://localhost:3001
 */

const express    = require('express');
const cors       = require('cors');
const fs         = require('fs');
const path       = require('path');
const nodemailer = require('nodemailer');

const app  = express();
const PORT = process.env.PORT || 3001;

/* ---- Middleware ---- */
app.use(cors({ origin: '*' }));        // Allow all origins (tighten in production)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..')));

/* ---- Data file path ---- */
const DATA_FILE = path.join(__dirname, 'data', 'submissions.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ submissions: [] }, null, 2));
}

/* ---- Helpers ---- */
function readData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return { submissions: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  const stripped = phone.replace(/[\s\-\+\(\)]/g, '');
  return stripped.length >= 7 && /^\d+$/.test(stripped);
}

/* ---- Email transporter (optional — configure .env for real mail) ---- */
// For testing: uses Ethereal (fake SMTP). In production, use Gmail/SMTP.
let transporter = null;
async function getTransporter() {
  if (transporter) return transporter;
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass }
    });
    console.log('📧 Test email account:', testAccount.user);
  } catch (err) {
    console.warn('Email setup failed (non-critical):', err.message);
  }
  return transporter;
}

/* ============================
   ROUTES
   ============================ */

/* Health check */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'Luminary Academy API' });
});

/* ---- POST /api/contact — Save a contact form submission ---- */
app.post('/api/contact', async (req, res) => {
  const { fname, lname, email, phone, course, message } = req.body;

  /* --- Server-side validation --- */
  const errors = {};
  if (!fname?.trim())                    errors.fname   = 'First name is required.';
  if (!lname?.trim())                    errors.lname   = 'Last name is required.';
  if (!email?.trim())                    errors.email   = 'Email is required.';
  else if (!validateEmail(email))        errors.email   = 'Invalid email format.';
  if (!phone?.trim())                    errors.phone   = 'Phone number is required.';
  else if (!validatePhone(phone))        errors.phone   = 'Invalid phone number.';
  if (!course?.trim())                   errors.course  = 'Please select a course.';
  if (!message?.trim())                  errors.message = 'Message is required.';

  if (Object.keys(errors).length > 0) {
    return res.status(422).json({ success: false, errors });
  }

  /* --- Save to JSON file --- */
  const record = {
    id:        Date.now().toString(36) + Math.random().toString(36).slice(2),
    fname:     fname.trim(),
    lname:     lname.trim(),
    fullName:  `${fname.trim()} ${lname.trim()}`,
    email:     email.trim().toLowerCase(),
    phone:     phone.trim(),
    course:    course.trim(),
    message:   message.trim(),
    createdAt: new Date().toISOString(),
    status:    'new'
  };

  const data = readData();
  data.submissions.push(record);
  writeData(data);

  /* --- Send confirmation email (non-blocking) --- */
  try {
    const mailer = await getTransporter();
    if (mailer) {
      const info = await mailer.sendMail({
        from: '"Luminary Academy" <noreply@luminaryacademy.edu.in>',
        to:   record.email,
        subject: '✅ We received your message — Luminary Academy',
        html: `
          <div style="font-family:sans-serif;max-width:520px;margin:auto;padding:32px;border:1px solid #e0e0e0;border-radius:12px">
            <h2 style="color:#1a3a6b">Hello, ${record.fname}! 👋</h2>
            <p>Thank you for reaching out to <strong>Luminary Academy</strong>. We've received your enquiry and will get back to you within <strong>24 hours</strong>.</p>
            <hr style="margin:20px 0;border:none;border-top:1px solid #eee"/>
            <p><strong>Course Interested:</strong> ${record.course}</p>
            <p><strong>Your Message:</strong><br/>${record.message}</p>
            <hr style="margin:20px 0;border:none;border-top:1px solid #eee"/>
            <p style="color:#888;font-size:13px">Luminary Academy · 12 Luminary Lane, Phagwara, Punjab 144401</p>
          </div>
        `
      });
      console.log('📧 Email preview:', nodemailer.getTestMessageUrl(info));
    }
  } catch (emailErr) {
    console.warn('Email sending failed (non-critical):', emailErr.message);
  }

  console.log(`✅ New submission from ${record.fullName} <${record.email}> — ${record.course}`);
  return res.status(201).json({ success: true, message: 'Submission received!', id: record.id });
});

/* ---- GET /api/submissions — List all submissions (admin) ---- */
app.get('/api/submissions', (req, res) => {
  const data = readData();
  const { course, status, page = 1, limit = 20 } = req.query;
  let results = data.submissions;

  if (course) results = results.filter(s => s.course === course);
  if (status) results = results.filter(s => s.status === status);

  // Sort newest first
  results = results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Pagination
  const total   = results.length;
  const start   = (parseInt(page) - 1) * parseInt(limit);
  const paged   = results.slice(start, start + parseInt(limit));

  res.json({
    success: true,
    total,
    page: parseInt(page),
    limit: parseInt(limit),
    pages: Math.ceil(total / parseInt(limit)),
    data: paged
  });
});

/* ---- GET /api/submissions/:id — Single submission ---- */
app.get('/api/submissions/:id', (req, res) => {
  const data   = readData();
  const record = data.submissions.find(s => s.id === req.params.id);
  if (!record) return res.status(404).json({ success: false, message: 'Not found.' });
  res.json({ success: true, data: record });
});

/* ---- PATCH /api/submissions/:id — Update status ---- */
app.patch('/api/submissions/:id', (req, res) => {
  const data    = readData();
  const idx     = data.submissions.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Not found.' });

  const allowed = ['new', 'contacted', 'enrolled', 'rejected'];
  const { status } = req.body;
  if (status && !allowed.includes(status)) {
    return res.status(422).json({ success: false, message: 'Invalid status value.' });
  }

  data.submissions[idx] = { ...data.submissions[idx], ...req.body, updatedAt: new Date().toISOString() };
  writeData(data);
  res.json({ success: true, data: data.submissions[idx] });
});

/* ---- DELETE /api/submissions/:id ---- */
app.delete('/api/submissions/:id', (req, res) => {
  const data = readData();
  const idx  = data.submissions.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Not found.' });

  data.submissions.splice(idx, 1);
  writeData(data);
  res.json({ success: true, message: 'Submission deleted.' });
});

/* ---- GET /api/stats — Dashboard stats ---- */
app.get('/api/stats', (req, res) => {
  const data  = readData();
  const subs  = data.submissions;

  const byCourse = subs.reduce((acc, s) => {
    acc[s.course] = (acc[s.course] || 0) + 1;
    return acc;
  }, {});

  const byStatus = subs.reduce((acc, s) => {
    acc[s.status] = (acc[s.status] || 0) + 1;
    return acc;
  }, {});

  res.json({
    success: true,
    totalSubmissions: subs.length,
    byCourse,
    byStatus,
    latest: subs.slice(-5).reverse()
  });
});

/* ---- 404 handler ---- */
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.path} not found.` });
});

/* ---- Error handler ---- */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

/* ---- Start server ---- */
app.listen(PORT, () => {
  console.log('\n🎓 Luminary Academy Backend');
  console.log(`✅ Server running → http://localhost:${PORT}`);
  console.log(`📋 API endpoints:`);
  console.log(`   POST   /api/contact`);
  console.log(`   GET    /api/submissions`);
  console.log(`   GET    /api/submissions/:id`);
  console.log(`   PATCH  /api/submissions/:id`);
  console.log(`   DELETE /api/submissions/:id`);
  console.log(`   GET    /api/stats`);
  console.log(`   GET    /api/health\n`);
});

module.exports = app;
