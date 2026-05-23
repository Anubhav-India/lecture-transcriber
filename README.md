# LectureLens 🎙️

> **Lecture Transcription & Summarization Tool for Hearing-Impaired Students**

LectureLens is a web application that helps hearing-impaired students access lecture content through real-time transcription and AI-powered summarization — with zero cost to run (no paid APIs required by default).

---

## ✨ Features

- 🎙️ **Live microphone recording** — real-time transcription via Web Speech API
- 📁 **Audio/video file upload** — transcribe MP3, MP4, WAV, OGG, WEBM, M4A, AAC files
- 🌐 **Multi-language support** — English, Hindi, Bengali, French, German, Spanish, Chinese, Japanese, Arabic
- 📝 **Editable transcript** — manually correct speech recognition errors
- 🤖 **Smart summarization** — 4 styles: Concise, Detailed, Outline, Study Notes
- 🔑 **Optional Claude AI** — plug in your Anthropic API key for better summaries
- 📊 **Word count, reading time & keyword extraction**
- 💾 **Export** as `.txt` or `.json`
- ♿ **Fully accessible** — screen reader-compatible, keyboard navigable, ARIA-labeled

---

## 🚀 Getting Started

### Prerequisites

- [Node.js 18+](https://nodejs.org/)
- npm or yarn
- Google Chrome or Microsoft Edge (required for Web Speech API)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/lecture-transcriber.git
cd lecture-transcriber
```

### 2. Install dependencies

```bash
npm install
```

### 3. (Optional) Add Anthropic API key for better summaries

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_ANTHROPIC_API_KEY=your_api_key_here
```

> Without this, the app uses a free built-in local summarizer. It still works great!

### 4. Run in development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in **Chrome or Edge**.

### 5. Build for production

```bash
npm run build
npm start
```

---

## 🌐 Deploy to Vercel (Free)

The easiest way to deploy:

1. Push this repo to GitHub (see below)
2. Go to [vercel.com](https://vercel.com) and click **"New Project"**
3. Import your GitHub repository
4. Add environment variable `NEXT_PUBLIC_ANTHROPIC_API_KEY` (optional)
5. Click **Deploy** ✅

---

## 📤 Push to GitHub

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# First commit
git commit -m "feat: initial release of LectureLens"

# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/lecture-transcriber.git
git branch -M main
git push -u origin main
```

---

## 🗂️ Project Structure

```
lecture-transcriber/
├── components/
│   ├── Header.js           # App header & navigation
│   ├── MicRecorder.js      # Live microphone recording
│   ├── FileUploader.js     # Audio/video file upload
│   ├── TranscriptEditor.js # Editable transcript view
│   ├── SummaryPanel.js     # Summarization with style options
│   └── ExportBar.js        # Export as .txt / .json
├── hooks/
│   └── useSpeechRecognition.js  # Web Speech API hook
├── pages/
│   ├── _app.js             # Next.js app wrapper
│   └── index.js            # Main page
├── styles/
│   ├── globals.css          # Global design tokens & reset
│   └── Home.module.css      # Main layout styles
├── utils/
│   └── summarize.js         # Summarization & keyword extraction
├── .env.local.example       # Example env file
├── next.config.js
└── package.json
```

---

## ⚙️ Technologies

| Tech | Purpose |
|------|---------|
| [Next.js 14](https://nextjs.org/) | React framework & routing |
| [React 18](https://react.dev/) | UI components & state |
| [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) | Free browser-based transcription |
| [Anthropic Claude API](https://docs.anthropic.com/) | Optional AI summarization |
| CSS Modules | Scoped, maintainable styles |

---

## 🔒 Privacy

All audio processing happens **entirely in your browser**. No audio is ever uploaded to any server. Transcripts are only sent to the Anthropic API if you explicitly click "Generate Summary" and have provided an API key.

---

## ♿ Accessibility

- All interactive elements have `aria-label` and `role` attributes
- Live regions (`aria-live`) announce transcript and status changes
- Keyboard navigable throughout
- Screen reader tested
- High contrast dark theme

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

## 🤝 Contributing

Pull requests are welcome! For major changes, open an issue first.

1. Fork the repo
2. Create a branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -m 'feat: add my feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request
