import { useState } from 'react'
import styles from './TranscriptEditor.module.css'

export default function TranscriptEditor({ transcript, onChange }) {
  const [editing, setEditing] = useState(false)
  const wordCount = transcript.trim() ? transcript.trim().split(/\s+/).length : 0
  const charCount = transcript.length

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.stats} aria-live="polite" aria-label="Transcript statistics">
          <span>{wordCount} words</span>
          <span className={styles.dot} aria-hidden="true">·</span>
          <span>{charCount} characters</span>
        </div>
        <button
          className={`${styles.editBtn} ${editing ? styles.editing : ''}`}
          onClick={() => setEditing((e) => !e)}
          aria-pressed={editing}
          aria-label={editing ? 'Stop editing transcript' : 'Edit transcript'}
        >
          {editing ? (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Done
            </>
          ) : (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Edit
            </>
          )}
        </button>
      </div>

      {editing ? (
        <textarea
          className={styles.textarea}
          value={transcript}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Editable transcript text"
          rows={12}
          spellCheck
          autoFocus
        />
      ) : (
        <div
          className={`${styles.readView} ${!transcript ? styles.empty : ''}`}
          aria-live="polite"
          aria-label="Transcript content"
        >
          {transcript
            ? transcript.split('\n').map((line, i) => (
                <p key={i} className={styles.line}>{line || <br />}</p>
              ))
            : <span className={styles.placeholder}>Transcript will appear here as you record or upload audio…</span>
          }
        </div>
      )}

      {transcript && (
        <button
          className={styles.clearBtn}
          onClick={() => { if (confirm('Clear all transcript content?')) onChange('') }}
          aria-label="Clear all transcript content"
        >
          Clear transcript
        </button>
      )}
    </div>
  )
}
