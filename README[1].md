# 🎓 Luminary Academy — School Website

A **modern, responsive, and interactive** school website with a fully functional Node.js backend API.

---

## 📁 Project Structure

```
school-website/
├── index.html              ← Main HTML frontend
├── css/
│   └── style.css           ← All styling (responsive, dark mode)
├── js/
│   └── main.js             ← All interactivity & form logic
├── backend/
│   ├── server.js           ← Express.js REST API
│   └── data/
│       └── submissions.json ← Stored contact form entries (auto-created)
├── package.json
└── README.md
```

---

## ✨ Features

### Frontend
| Feature | Details |
|--------|---------|
| 🎨 Unique Design | Deep navy + warm gold aesthetic with Playfair Display typography |
| 🌙 Dark / Light Mode | Toggle with persistent `localStorage` |
| 📱 Fully Responsive | Mobile menu, adaptive grid layouts |
| 🔢 Animated Counters | Students, Teachers, Courses, Pass Rate |
| 💬 Testimonial Slider | Auto-play with manual controls & dots |
| ✅ Form Validation | Client-side: empty fields, email format, phone |
| 🎬 Scroll Animations | Entrance animations via IntersectionObserver |
| 🏆 Achievements Section | Cards with colour-coded medals |
| 🎫 Welcome Modal | Auto-shows on first visit (sessionStorage) |
| ⬆️ Back-to-Top Button | Smooth scroll, visible after 400px |
| 🏫 Hero Ticker | Infinite scrolling subject strip |

### Backend API
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Server health check |
| `/api/contact` | POST | Submit contact form |
| `/api/submissions` | GET | List all submissions (with filters) |
| `/api/submissions/:id` | GET | Get single submission |
| `/api/submissions/:id` | PATCH | Update submission status |
| `/api/submissions/:id` | DELETE | Delete submission |
| `/api/stats` | GET | Aggregated stats by course & status |

---

## 🚀 Getting Started

### Option A — Frontend Only (no server needed)
Just open `index.html` in your browser. The form will show success via the built-in fallback.

### Option B — Full Stack (frontend + backend)

#### 1. Install dependencies
```bash
cd school-website
npm install
```

#### 2. Start the backend server
```bash
npm start
# or for hot-reload during development:
npm run dev
```

#### 3. Open the website
```
http://localhost:3001
```

The Express server both **serves the frontend** and **handles API requests**.

---

## 🔧 Customisation Guide

### Change School Name
Search & replace `Luminary Academy` in `index.html`.

### Change Colors
Edit CSS variables at the top of `css/style.css`:
```css
:root {
  --clr-primary: #1a3a6b;   /* Navy */
  --clr-accent:  #e8a020;   /* Gold */
}
```

### Add/Edit Courses
Find the `.courses-grid` section in `index.html` and copy a `.course-card` block.

### Enable Real Email (production)
In `backend/server.js`, replace the Ethereal test config with your SMTP credentials:
```js
transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: 'you@gmail.com', pass: 'your-app-password' }
});
```

---

## 📦 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Fonts | Playfair Display + DM Sans (Google Fonts) |
| Icons | Font Awesome 6 |
| Backend | Node.js + Express.js |
| Email | Nodemailer |
| Storage | JSON file (swap for MongoDB/PostgreSQL in production) |

---

## 📄 License
MIT © Luminary Academy 2024
