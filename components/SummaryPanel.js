import { useState } from 'react'
import { summarizeWithClaude, extractKeywords, estimateReadingTime } from '../utils/summarize'
import styles from './SummaryPanel.module.css'

const STYLES = [
  { id: 'concise', label: 'Concise', desc: '3–5 key sentences' },
  { id: 'detailed', label: 'Detailed', desc: 'Full breakdown' },
  { id: 'outline', label: 'Outline', desc: 'Numbered structure' },
  { id: 'notes', label: 'Study Notes', desc: 'Organized for review' },
]

export default function SummaryPanel({ transcript }) {
  const [summary, setSummary] = useState('')
  const [style, setStyle] = useState('concise')
  const [loading, setLoading] = useState(false)
  const [source, setSource] = useState('')
  const [copied, setCopied] = useState(false)

  const keywords = transcript ? extractKeywords(transcript) : []
  const readTime = transcript ? estimateReadingTime(transcript) : null

  const handleSummarize = async () => {
    if (!transcript.trim()) return
    setLoading(true)
    setSummary('')
    const result = await summarizeWithClaude(transcript, style)
    setSummary(result.summary)
    setSource(result.source)
    setLoading(false)
  }

  const handleCopy = () => {
    if (!summary) return
    navigator.clipboard.writeText(summary)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={styles.wrapper}>
      {/* Style selector */}
      <div className={styles.styleRow} role="radiogroup" aria-label="Summary style">
        {STYLES.map((s) => (
          <button
            key={s.id}
            className={`${styles.styleBtn} ${style === s.id ? styles.active : ''}`}
            onClick={() => setStyle(s.id)}
            role="radio"
            aria-checked={style === s.id}
            title={s.desc}
          >
            {s.label}
          </button>
        ))}
      </div>

      <button
        className={styles.summarizeBtn}
        onClick={handleSummarize}
        disabled={loading || !transcript.trim()}
        aria-busy={loading}
      >
        {loading ? (
          <>
            <span className={styles.spinner} aria-hidden="true"/>
            Summarizing…
          </>
        ) : (
          <>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
            Generate Summary
          </>
        )}
      </button>

      {summary && (
        <div className={styles.summaryBox}>
          <div className={styles.summaryHeader}>
            <span className={styles.summaryLabel}>
              {source === 'claude' ? '✦ Claude AI' : '⊙ Local'} · {STYLES.find(s => s.id === style)?.label}
            </span>
            <button
              className={`${styles.copyBtn} ${copied ? styles.copied : ''}`}
              onClick={handleCopy}
              aria-label="Copy summary to clipboard"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <div className={styles.summaryText} aria-live="polite">
            {summary.split('\n').map((line, i) => (
              <p key={i} className={styles.summaryLine}>{line || <br />}</p>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      {readTime && (
        <div className={styles.statsRow}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{readTime.words.toLocaleString()}</span>
            <span className={styles.statLabel}>words</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>~{readTime.minutes} min</span>
            <span className={styles.statLabel}>read time</span>
          </div>
          {keywords.length > 0 && (
            <div className={`${styles.stat} ${styles.statWide}`}>
              <span className={styles.statLabel}>Top keywords</span>
              <div className={styles.keywords} aria-label="Top keywords from transcript">
                {keywords.slice(0, 6).map(({ word }) => (
                  <span key={word} className={styles.keyword}>{word}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
