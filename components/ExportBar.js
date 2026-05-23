import { useState } from 'react'
import { exportAsText } from '../utils/summarize'
import styles from './ExportBar.module.css'

export default function ExportBar({ transcript, summary, title }) {
  const [exported, setExported] = useState(false)

  const handleExportTxt = () => {
    const content = exportAsText(title, transcript, summary)
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(title || 'lecture-transcript').replace(/\s+/g, '-').toLowerCase()}.txt`
    a.click()
    URL.revokeObjectURL(url)
    setExported(true)
    setTimeout(() => setExported(false), 2000)
  }

  const handleExportJson = () => {
    const data = {
      title: title || 'Untitled Lecture',
      date: new Date().toISOString(),
      transcript,
      summary,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(title || 'lecture').replace(/\s+/g, '-').toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleCopyAll = () => {
    const content = exportAsText(title, transcript, summary)
    navigator.clipboard.writeText(content)
    setExported(true)
    setTimeout(() => setExported(false), 2000)
  }

  const disabled = !transcript.trim()

  return (
    <div className={styles.bar} role="toolbar" aria-label="Export options">
      <button
        className={`${styles.btn} ${styles.primary} ${exported ? styles.done : ''}`}
        onClick={handleExportTxt}
        disabled={disabled}
        aria-label="Export as text file"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        {exported ? 'Saved!' : 'Export .txt'}
      </button>

      <button
        className={styles.btn}
        onClick={handleExportJson}
        disabled={disabled}
        aria-label="Export as JSON file"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
        Export .json
      </button>

      <button
        className={styles.btn}
        onClick={handleCopyAll}
        disabled={disabled}
        aria-label="Copy all content to clipboard"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
        </svg>
        Copy all
      </button>
    </div>
  )
}
