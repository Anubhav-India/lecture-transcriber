import { useState } from 'react'
import Head from 'next/head'
import Header from '../components/Header'
import MicRecorder from '../components/MicRecorder'
import FileUploader from '../components/FileUploader'
import TranscriptEditor from '../components/TranscriptEditor'
import SummaryPanel from '../components/SummaryPanel'
import ExportBar from '../components/ExportBar'
import styles from '../styles/Home.module.css'

const TABS = ['Live Recording', 'Upload File']

export default function Home() {
  const [activeTab, setActiveTab] = useState(0)
  const [transcript, setTranscript] = useState('')
  const [summary, setSummary] = useState('')
  const [lectureTitle, setLectureTitle] = useState('')

  const handleTranscriptUpdate = (newText) => {
    setTranscript((prev) => (prev ? prev + '\n\n' + newText : newText))
  }

  return (
    <>
      <Head>
        <title>LectureLens — Transcription for Hearing Impaired</title>
        <meta
          name="description"
          content="Real-time lecture transcription and AI summarization tool designed for students with hearing impairments."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className={styles.page}>
        <Header />

        <main className={styles.main} id="main-content">
          {/* Hero */}
          <section className={styles.hero} aria-labelledby="hero-title">
            <h1 id="hero-title" className={styles.heroTitle}>
              Lecture Transcription
              <span className={styles.heroAccent}> & Summarization</span>
            </h1>
            <p className={styles.heroSub}>
              Designed for hearing-impaired students. Record live lectures or upload audio/video files —
              get instant transcripts and AI-generated summaries.
            </p>
          </section>

          <div className={styles.layout}>
            {/* Left column — Input */}
            <div className={styles.leftCol}>
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <label htmlFor="lecture-title" className={styles.cardTitle}>Lecture Title</label>
                </div>
                <input
                  id="lecture-title"
                  type="text"
                  value={lectureTitle}
                  onChange={(e) => setLectureTitle(e.target.value)}
                  placeholder="e.g. Intro to Machine Learning — Week 3"
                  className={styles.titleInput}
                  aria-label="Lecture title"
                />
              </div>

              <div className={styles.card}>
                <div className={styles.tabBar} role="tablist" aria-label="Input method">
                  {TABS.map((tab, i) => (
                    <button
                      key={tab}
                      role="tab"
                      aria-selected={activeTab === i}
                      aria-controls={`tabpanel-${i}`}
                      id={`tab-${i}`}
                      className={`${styles.tab} ${activeTab === i ? styles.activeTab : ''}`}
                      onClick={() => setActiveTab(i)}
                    >
                      {i === 0 ? (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/>
                          <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8"/>
                        </svg>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                          <polyline points="17 8 12 3 7 8"/>
                          <line x1="12" y1="3" x2="12" y2="15"/>
                        </svg>
                      )}
                      {tab}
                    </button>
                  ))}
                </div>

                <div
                  id={`tabpanel-${activeTab}`}
                  role="tabpanel"
                  aria-labelledby={`tab-${activeTab}`}
                  className={styles.tabPanel}
                >
                  {activeTab === 0 ? (
                    <MicRecorder onTranscriptUpdate={handleTranscriptUpdate} />
                  ) : (
                    <FileUploader onTranscriptUpdate={handleTranscriptUpdate} />
                  )}
                </div>
              </div>

              {/* Transcript editor */}
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.cardTitle}>Full Transcript</h2>
                </div>
                <TranscriptEditor transcript={transcript} onChange={setTranscript} />
              </div>

              {/* Export */}
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.cardTitle}>Export</h2>
                </div>
                <ExportBar transcript={transcript} summary={summary} title={lectureTitle} />
              </div>
            </div>

            {/* Right column — Summary */}
            <div className={styles.rightCol}>
              <div className={styles.card + ' ' + styles.stickyCard}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.cardTitle}>Summary & Analysis</h2>
                </div>
                <SummaryPanel transcript={transcript} onSummaryChange={setSummary} />
              </div>

              {/* Accessibility tips */}
              <div className={`${styles.card} ${styles.tipsCard}`}>
                <h2 className={styles.tipsTitle}>Accessibility Tips</h2>
                <ul className={styles.tipsList}>
                  <li>Use <kbd>Tab</kbd> to navigate between controls</li>
                  <li>Screen reader-compatible — all controls are labeled</li>
                  <li>Edit transcripts manually to fix speech recognition errors</li>
                  <li>Export as .txt to open in any screen reader or Braille display</li>
                  <li>Add a Claude API key to <code>.env.local</code> for better summaries</li>
                </ul>
              </div>
            </div>
          </div>
        </main>

        <footer className={styles.footer}>
          <p>LectureLens — Built for accessibility &nbsp;·&nbsp; Powered by Web Speech API &amp; Next.js</p>
        </footer>
      </div>
    </>
  )
}
