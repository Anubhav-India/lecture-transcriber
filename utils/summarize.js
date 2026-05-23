/**
 * Summarizes lecture transcript using Anthropic Claude API.
 * Requires NEXT_PUBLIC_ANTHROPIC_API_KEY in .env.local
 * OR falls back to a heuristic local summarizer.
 */

export async function summarizeWithClaude(transcript, style = 'concise') {
  const apiKey = process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY

  if (!apiKey || apiKey === 'your_api_key_here') {
    return localSummarize(transcript, style)
  }

  const stylePrompts = {
    concise: 'Provide a concise 3-5 sentence summary of the key points.',
    detailed: 'Provide a detailed summary with main topics, key concepts, and important details as bullet points.',
    outline: 'Create a structured outline with headings and sub-points from this lecture.',
    notes: 'Create study notes in a clear, organized format suitable for a student with hearing impairment who missed parts of the lecture.',
  }

  const prompt = `You are an academic assistant helping hearing-impaired students understand lecture content.

Transcript:
"""
${transcript}
"""

${stylePrompts[style] || stylePrompts.concise}

Be clear, organized, and thorough.`

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    const data = await response.json()
    if (data.content && data.content[0]?.text) {
      return { success: true, summary: data.content[0].text, source: 'claude' }
    }
    return { success: false, summary: localSummarize(transcript, style).summary, source: 'local' }
  } catch (err) {
    console.error('Claude API error:', err)
    return { success: false, summary: localSummarize(transcript, style).summary, source: 'local' }
  }
}

/**
 * Heuristic local summarizer (no API key needed).
 * Extracts key sentences using simple scoring.
 */
function localSummarize(transcript, style) {
  if (!transcript || transcript.trim().length < 30) {
    return { success: true, summary: 'Not enough content to summarize yet.', source: 'local' }
  }

  const sentences = transcript
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.length > 20)

  if (sentences.length === 0) {
    return { success: true, summary: transcript.trim(), source: 'local' }
  }

  // Word frequency scoring
  const wordFreq = {}
  const stopWords = new Set([
    'the','a','an','is','it','in','on','at','to','of','and','or','but',
    'this','that','was','are','were','be','been','being','have','has','had',
    'do','does','did','will','would','could','should','may','might','i','you',
    'he','she','we','they','them','their','what','which','who','how','when','where',
  ])

  sentences.forEach((s) => {
    s.toLowerCase().split(/\W+/).forEach((w) => {
      if (w.length > 3 && !stopWords.has(w)) {
        wordFreq[w] = (wordFreq[w] || 0) + 1
      }
    })
  })

  const scores = sentences.map((s) => {
    const words = s.toLowerCase().split(/\W+/)
    const score = words.reduce((sum, w) => sum + (wordFreq[w] || 0), 0) / (words.length || 1)
    return { s, score }
  })

  scores.sort((a, b) => b.score - a.score)

  let count = style === 'detailed' ? Math.min(7, sentences.length) : Math.min(4, sentences.length)
  const top = scores.slice(0, count).map((x) => x.s)

  // Re-order by original position
  const ordered = sentences.filter((s) => top.includes(s))

  if (style === 'outline') {
    const lines = ordered.map((s, i) => `${i + 1}. ${s.trim()}`)
    return { success: true, summary: lines.join('\n'), source: 'local' }
  }

  return { success: true, summary: ordered.join(' '), source: 'local' }
}

export function extractKeywords(transcript) {
  if (!transcript) return []
  const stopWords = new Set([
    'the','a','an','is','it','in','on','at','to','of','and','or','but',
    'this','that','was','are','were','be','been','i','you','he','she','we',
    'they','them','their','what','which','who','how','when','where','will',
    'would','could','should','have','has','had','do','does','did',
  ])
  const freq = {}
  transcript.toLowerCase().split(/\W+/).forEach((w) => {
    if (w.length > 4 && !stopWords.has(w)) {
      freq[w] = (freq[w] || 0) + 1
    }
  })
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word, count]) => ({ word, count }))
}

export function estimateReadingTime(text) {
  const words = text.trim().split(/\s+/).length
  const minutes = Math.ceil(words / 200)
  return { words, minutes }
}

export function exportAsText(title, transcript, summary) {
  const lines = [
    `LECTURE TRANSCRIPT`,
    `==================`,
    title ? `Title: ${title}` : '',
    `Date: ${new Date().toLocaleDateString()}`,
    ``,
    `SUMMARY`,
    `-------`,
    summary || '(no summary generated)',
    ``,
    `FULL TRANSCRIPT`,
    `---------------`,
    transcript || '(empty)',
    ``,
    `--- Exported by Lecture Transcriber ---`,
  ]
  return lines.filter((l) => l !== null).join('\n')
}
