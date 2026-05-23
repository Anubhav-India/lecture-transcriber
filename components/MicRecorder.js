import { useState } from 'react'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import styles from './MicRecorder.module.css'

const LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'bn-IN', label: 'Bengali' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'zh-CN', label: 'Chinese (Simplified)' },
  { code: 'ja-JP', label: 'Japanese' },
  { code: 'ar-SA', label: 'Arabic' },
]

export default function MicRecorder({ onTranscriptUpdate }) {
  const [lang, setLang] = useState('en-US')
  const {
    isListening,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    setTranscript,
  } = useSpeechRecognition()

  const handleStart = () => {
    startListening(lang)
  }

  const handleStop = () => {
    stopListening()
    if (transcript.trim()) {
      onTranscriptUpdate(transcript.trim())
    }
  }

  const handleClear = () => {
    stopListening()
    resetTranscript()
  }

  const handleAddToMain = () => {
    if (transcript.trim()) {
      onTranscriptUpdate(transcript.trim())
      resetTranscript()
    }
  }

  if (!isSupported) {
    return (
      <div className={styles.unsupported} role="alert">
        <span className={styles.unsupportedIcon} aria-hidden="true">⚠️</span>
        <div>
          <p className={styles.unsupportedTitle}>Browser not supported</p>
          <p className={styles.unsupportedText}>
            Live recording requires Chrome, Edge, or Safari. Please use file upload instead.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.controls}>
        <div className={styles.langWrapper}>
          <label htmlFor="lang-select" className={styles.langLabel}>Language</label>
          <select
            id="lang-select"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className={styles.langSelect}
            disabled={isListening}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.label}</option>
            ))}
          </select>
        </div>

        <div className={styles.buttons}>
          {!isListening ? (
            <button
              className={`${styles.btn} ${styles.btnStart}`}
              onClick={handleStart}
              aria-label="Start recording"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="12" cy="12" r="6"/>
              </svg>
              Record
            </button>
          ) : (
            <button
              className={`${styles.btn} ${styles.btnStop}`}
              onClick={handleStop}
              aria-label="Stop recording"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="4" y="4" width="16" height="16" rx="2"/>
              </svg>
              Stop
            </button>
          )}
          <button
            className={`${styles.btn} ${styles.btnGhost}`}
            onClick={handleAddToMain}
            disabled={!transcript.trim()}
            aria-label="Add transcript to main view"
          >
            Add to transcript
          </button>
          <button
            className={`${styles.btn} ${styles.btnGhost}`}
            onClick={handleClear}
            disabled={!transcript.trim() && !isListening}
            aria-label="Clear recording"
          >
            Clear
          </button>
        </div>
      </div>

      {isListening && (
        <div className={styles.listeningBar} role="status" aria-live="polite">
          <span className={styles.dot} aria-hidden="true"></span>
          <span>Listening… speak clearly near your microphone</span>
        </div>
      )}

      {error && (
        <div className={styles.error} role="alert">{error}</div>
      )}

      {(transcript || interimTranscript) && (
        <div className={styles.liveBox} aria-live="polite" aria-label="Live transcript">
          <p className={styles.liveLabel}>Live transcript</p>
          <p className={styles.liveText}>
            {transcript}
            {interimTranscript && (
              <span className={styles.interim}>{interimTranscript}</span>
            )}
          </p>
        </div>
      )}
    </div>
  )
}
