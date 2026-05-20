<div align="center">

# 🎓 StudyHub — Smart Student Dashboard

### *Your All-in-One Academic Productivity Companion*

[![Made with HTML](https://img.shields.io/badge/Made%20with-HTML-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/Styled%20with-CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/Powered%20by-JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

<br/>

*A premium, feature-rich student dashboard built with pure HTML, CSS & JavaScript — no frameworks, no dependencies. Everything a student needs to stay organized, focused, and on top of their academic game.*

---

</div>

## ✨ Features at a Glance

| Feature | Description |
|---------|-------------|
| 📊 **Dashboard** | Personalized greeting, productivity stats, study progress ring, daily motivation quotes, and upcoming deadlines — all at a glance |
| 📋 **Attendance Tracker** | Add subjects, log classes, and monitor your attendance with color-coded progress rings (safe / warning / critical) |
| ✅ **Task Manager** | Create, filter, and manage tasks with priority levels (high / medium / low), deadlines, and completion tracking |
| 📝 **Notes** | Create color-coded notes, search through them instantly, and keep your ideas organized |
| 📅 **Timetable** | Build your weekly class schedule with day, time, subject, and room — auto-highlights today |
| ⏱️ **Pomodoro Timer** | Focus sessions with customizable durations, break mode, session stats, streak tracking, and browser notifications |
| 👤 **Profile & Settings** | Customize your name, roll number, section, semester, theme preference, and export/reset your data |
| 🔍 **Global Search** | Instantly search across tasks, notes, subjects, and timetable entries from the top bar |
| 🔔 **Smart Notifications** | Automatic alerts for overdue tasks, upcoming deadlines, low attendance, and achievement milestones |
| 🌗 **Dark / Light Mode** | Elegant theme toggle with smooth transitions — your preference is saved automatically |

---

## 🎨 Design Highlights

- 🟧 **Modern Glassmorphic Cards** with smooth hover shadows
- 🎯 **Animated Progress Rings** (SVG-based) for study & attendance tracking
- ✨ **Micro-animations** on panels, tasks, toasts, and search results
- 📱 **Fully Responsive** — works beautifully on desktop, tablet, and mobile
- 🧭 **Collapsible Sidebar** with overlay on mobile
- 🍞 **Toast Notifications** for instant user feedback
- 💾 **LocalStorage Persistence** — your data stays even after closing the browser

---

## 🚀 Getting Started

### Prerequisites

None! This is a **zero-dependency** project — just a browser.

### Run Locally

```bash
# Clone the repository
git clone https://github.com/tvishag2007/Fee-Project.git

# Navigate into the project
cd Fee-Project

# Open in browser
# Simply open index.html in your favorite browser!
start index.html        # Windows
open index.html         # macOS
xdg-open index.html     # Linux
```

Or use a live server extension in VS Code for the best experience:
```
Right-click index.html → "Open with Live Server"
```

---

## 📁 Project Structure

```
Fee-Project/
├── index.html     # 🏗️  Main HTML structure (sidebar, topbar, all panels)
├── style.css      # 🎨  Complete styling with CSS variables, dark mode, responsive design
├── app.js         # ⚙️  All application logic — nav, CRUD, timer, search, notifications
└── README.md      # 📖  You're reading it!
```

---

## 🛠️ Tech Stack

<div align="center">

| Technology | Purpose |
|:---:|:---:|
| **HTML5** | Semantic structure & accessibility |
| **CSS3** | Custom properties, grid/flexbox, animations, dark mode |
| **Vanilla JS** | DOM manipulation, LocalStorage, Fetch API |
| **Google Fonts** | Poppins typeface for modern typography |
| **SVG** | Progress rings & inline icons (no icon library needed) |

</div>

---

## 💡 How It Works

- **Data Persistence** — All your tasks, notes, attendance, timetable, profile, and Pomodoro stats are stored in `localStorage`. No backend needed.
- **Motivational Quotes** — Fetched from the [Quotable API](https://api.quotable.io) on load. Falls back to a built-in collection if offline.
- **Smart Notifications** — Automatically checks for overdue/upcoming task deadlines, low attendance percentages, and pending task counts.
- **Pomodoro Timer** — Features focus/break modes, customizable durations, session counting, and optional browser notifications.

---

## 📸 Sections Overview

| Section | What You Can Do |
|---------|-----------------|
| **Dashboard** | View stats at a glance — productivity %, attendance %, tasks done, focus sessions, study ring, quotes, deadlines |
| **Attendance** | Add subjects with attended/total classes, see per-subject breakdown, overall ring with status label |
| **Tasks** | Add with priority + deadline, filter by All / Active / Completed, toggle done, delete |
| **Notes** | Create with title + content + color tag, search notes, edit or delete |
| **Timetable** | Add classes per day with time + room, view grouped by day, today auto-highlighted |
| **Pomodoro** | Start/pause/reset timer, switch focus/break, track daily + all-time sessions, streak counter |
| **Settings** | Edit profile info, toggle theme, export all data as JSON, full data reset |

---

## 🤝 Contributing

Contributions are welcome! If you'd like to improve StudyHub:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

### Made with ❤️ by Tvisha

⭐ *If you found this helpful, give it a star!* ⭐

</div>
