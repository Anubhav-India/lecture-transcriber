import { useState, useRef } from 'react'
import styles from './FileUploader.module.css'

const ACCEPTED = '.mp3,.mp4,.wav,.ogg,.webm,.m4a,.flac,.aac,.mpeg'

export default function FileUploader({ onTranscriptUpdate }) {
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [errorMsg, setErrorMsg] = useState('')
  const [progress, setProgress] = useState(0)
  const inputRef = useRef(null)
  const recognitionRef = useRef(null)

  const handleFile = (f) => {
    if (!f) return
    const allowed = ['audio/', 'video/']
    if (!allowed.some((t) => f.type.startsWith(t))) {
      setErrorMsg('Please upload an audio or video file (MP3, MP4, WAV, OGG, etc.)')
      setStatus('error')
      return
    }
    setFile(f)
    setErrorMsg('')
    setStatus('idle')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const f = e.dataTransfer.files[0]
    handleFile(f)
  }

  const transcribeFile = () => {
    if (!file) return

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setErrorMsg('Speech Recognition is not supported in your browser. Please use Chrome or Edge.')
      setStatus('error')
      return
    }

    setStatus('loading')
    setProgress(0)

    const audio = new Audio()
    const url = URL.createObjectURL(file)
    audio.src = url

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = false
    recognition.lang = 'en-US'

    let collected = ''

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          collected += event.results[i][0].transcript + ' '
        }
      }
    }

    recognition.onerror = (event) => {
      if (event.error === 'audio-capture' || event.error === 'not-allowed') {
        setErrorMsg('Microphone access is required to transcribe files in the browser. Please allow mic access and try again.')
        setStatus('error')
      }
      audio.pause()
      URL.revokeObjectURL(url)
    }

    recognition.onend = () => {
      setStatus('done')
      setProgress(100)
      URL.revokeObjectURL(url)
      if (collected.trim()) {
        onTranscriptUpdate(collected.trim())
      } else {
        setErrorMsg(
          'No speech detected. The file may be too noisy, have no speech, or the browser could not process it. Try a clearer audio file.'
        )
        setStatus('error')
      }
    }

    // Simulate progress based on audio duration
    audio.onloadedmetadata = () => {
      const duration = audio.duration
      if (duration && isFinite(duration)) {
        const interval = setInterval(() => {
          setProgress((p) => {
            const next = p + (100 / (duration * 2))
            if (next >= 95) { clearInterval(interval); return 95 }
            return next
          })
        }, 500)
      }
    }

    audio.oncanplaythrough = () => {
      audio.play()
      recognition.start()
    }

    audio.onerror = () => {
      setErrorMsg('Could not load the audio file.')
      setStatus('error')
      URL.revokeObjectURL(url)
    }

    recognitionRef.current = { recognition, audio }
  }

  const cancelTranscription = () => {
    if (recognitionRef.current) {
      recognitionRef.current.recognition.stop()
      recognitionRef.current.audio.pause()
    }
    setStatus('idle')
    setProgress(0)
  }

  const reset = () => {
    setFile(null)
    setStatus('idle')
    setProgress(0)
    setErrorMsg('')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className={styles.wrapper}>
      <div
        className={`${styles.dropzone} ${isDragging ? styles.dragging : ''} ${file ? styles.hasFile : ''}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !file && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="Drop audio or video file here, or click to browse"
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          className={styles.hiddenInput}
          onChange={(e) => handleFile(e.target.files[0])}
          aria-hidden="true"
          tabIndex={-1}
        />

        {!file ? (
          <>
            <div className={styles.uploadIcon} aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
            </div>
            <p className={styles.uploadTitle}>
              {isDragging ? 'Drop file here' : 'Upload audio or video'}
            </p>
            <p className={styles.uploadSub}>Drag & drop or click to browse</p>
            <p className={styles.uploadFormats}>MP3, MP4, WAV, OGG, WEBM, M4A, AAC</p>
          </>
        ) : (
          <div className={styles.fileInfo} onClick={(e) => e.stopPropagation()}>
            <div className={styles.fileIcon} aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 18V5l12-2v13"/>
                <circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
              </svg>
            </div>
            <div className={styles.fileMeta}>
              <p className={styles.fileName}>{file.name}</p>
              <p className={styles.fileSize}>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <button className={styles.removeBtn} onClick={reset} aria-label="Remove file">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        )}
      </div>

      {file && status !== 'loading' && (
        <button
          className={styles.transcribeBtn}
          onClick={transcribeFile}
          disabled={status === 'loading'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
          Transcribe File
        </button>
      )}

      {status === 'loading' && (
        <div className={styles.progressWrapper} role="status" aria-live="polite">
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${progress}%` }}/>
          </div>
          <div className={styles.progressRow}>
            <span className={styles.progressText}>Transcribing… {Math.round(progress)}%</span>
            <button className={styles.cancelBtn} onClick={cancelTranscription}>Cancel</button>
          </div>
        </div>
      )}

      {status === 'done' && (
        <div className={styles.successMsg} role="status">
          ✓ Transcription complete — added to transcript below
        </div>
      )}

      {status === 'error' && errorMsg && (
        <div className={styles.errorMsg} role="alert">{errorMsg}</div>
      )}

      <p className={styles.note}>
        <strong>Note:</strong> File transcription uses the Web Speech API via your browser's audio playback.
        For best results, use Chrome with a clear audio file. The file is processed locally — nothing is uploaded to any server.
      </p>
    </div>
  )
}
