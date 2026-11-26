# 🎅 Secret Santa Generator

A festive, lightweight, and 100% private Secret Santa web application. Designed for office teams, friend groups, and families to organize gift exchanges effortlessly without spoilers!

---

## ✨ Features

- **🛡️ 100% Private (No Spoilers)**:
  - No public admin tables exposing who gives to whom.
  - Generates a unique, private invite link for each participant.
  - When opened, each participant only sees their own assigned recipient.

- **💬 One-Click Sharing**:
  - Direct **WhatsApp** sharing button with pre-filled message.
  - **Copy Link** button for each participant to send over Slack, Teams, or SMS.
  - **Copy All Links** button to easily manage and dispatch all invites in bulk.

- **👥 Flexible Entry Modes**:
  - **Single Entry**: Add participants one by one with their name and optional group/department.
  - **Bulk Entry**: Paste an entire list of names (supports comma-separated `Name, Group`).

- **⚙️ Same-Group Exclusion Rule**:
  - Prevents members of the same group, department, or family from drawing each other.

- **🎲 Guaranteed Derangement**:
  - Smart backtracking algorithm guarantees zero self-matching (no one is assigned to themselves).

- **❄️ Festive & Interactive Design**:
  - Subtle falling snowflakes, holiday theme, and responsive mobile-friendly UI.
  - Recipients open an animated gift box to reveal their match with surprise confetti/animations!

- **⚡ Zero Setup / No Backend Required**:
  - Pure HTML, CSS, and vanilla JavaScript. Runs directly in any web browser without Node.js, databases, or servers.

---

## 🚀 Getting Started

### Option 1: Open Locally
1. Clone or download this repository.
2. Double-click `index.html` to open it in any modern browser (Chrome, Edge, Firefox, Safari).

### Option 2: Clone via Git
```bash
git clone https://github.com/yagnesh-rajpara/secret-santa.git
cd secret-santa
# Open index.html in your browser
```

---

## 📖 How It Works

1. **Add Participants**: Enter names and optional groups (e.g. *Marketing*, *HR*, *Family*).
2. **Draw Matches**: Click **"🎲 Draw Secret Santa Now!"**.
3. **Send Secret Links**: Click the **WhatsApp** or **Copy Link** button next to each person to share their private card.
4. **Reveal**: When a participant opens their link, they tap the gift box to discover their Secret Santa target!

---

## 🛠️ Built With

- **HTML5 & CSS3** (Custom festive animations & glassmorphism)
- **Vanilla JavaScript** (Derangement & Backtracking matching algorithm)
- **Google Fonts** (*Mountains of Christmas* & *Poppins*)

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
