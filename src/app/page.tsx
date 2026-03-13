'use client'

import { useState, useRef, useCallback } from 'react'

interface ScoreBreakdown {
  impact: number
  clarity: number
  relevance: number
  formatting: number
  keywords: number
}

interface ScoreLabels {
  impact: string
  clarity: string
  relevance: string
  formatting: string
  keywords: string
}

interface CriticalIssue {
  issue: string
  explanation: string
  fix: string
}

interface Rewrite {
  original: string
  rewritten: string
  why: string
}

interface JDMatch {
  matchScore: number
  matchedKeywords: string[]
  missingKeywords: string[]
  tailoringTips: string[]
}

interface Analysis {
  overallScore: number
  scoreBreakdown: ScoreBreakdown
  scoreLabels: ScoreLabels
  summary: string
  strengths: string[]
  criticalIssues: CriticalIssue[]
  rewrites: Rewrite[]
  jdMatch?: JDMatch
  quickWins: string[]
}

function getScoreGrade(score: number): string {
  if (score >= 85) return 'Excellent'
  if (score >= 70) return 'Good'
  if (score >= 55) return 'Needs Work'
  return 'Major Revisions Needed'
}

function getBarColor(score: number): string {
  if (score >= 75) return '#2d6a4f'
  if (score >= 55) return '#c9a84c'
  return '#c1121f'
}

export default function Home() {
  const [jobDescription, setJobDescription] = useState('')
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  const handleFile = (file: File) => {
    const allowed = ['.pdf', '.docx', '.doc', '.txt']
    const ext = file.name.toLowerCase()
    if (!allowed.some(a => ext.endsWith(a))) {
      setError('Please upload a PDF, DOCX, or TXT file.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File must be under 10MB.')
      return
    }
    setError('')
    setResumeFile(file)
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [])

  const handleAnalyze = async () => {
    if (!resumeFile) { setError('Please upload your resume.'); return }
    setError('')
    setLoading(true)
    setAnalysis(null)

    try {
      const formData = new FormData()
      formData.append('resume', resumeFile)
      if (jobDescription.trim()) formData.append('jobDescription', jobDescription)

      const res = await fetch('/api/analyze', { method: 'POST', body: formData })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error || 'Analysis failed.')
      setAnalysis(data.analysis)
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <header className="header">
        <div className="header-logo">
          ◈ Resume<span>AI</span>
        </div>
        <div className="header-badge">Powered by Claude</div>
      </header>

      <section className="hero">
        <div className="hero-eyebrow">AI-Powered Resume Analysis</div>
        <h1>Your resume, <em>brutally</em><br />honestly reviewed</h1>
        <p className="hero-sub">
          Upload your resume and get an instant score, detailed feedback, line-by-line rewrites, and job description matching — all in under 60 seconds.
        </p>
        <div className="hero-features">
          <span className="hero-feature">Overall Score</span>
          <span className="hero-feature">Detailed Feedback</span>
          <span className="hero-feature">Rewrite Suggestions</span>
          <span className="hero-feature">JD Matching</span>
          <span className="hero-feature">ATS Optimization</span>
        </div>
      </section>

      <main className="main">
        {!analysis && (
          <>
            {/* Step 1 */}
            <div className="card">
              <div className="card-header">
                <div className="step-badge">1</div>
                <h2 className="card-title">Job Description <span style={{ color: 'var(--ink-muted)', fontSize: '0.85rem', fontFamily: 'DM Sans' }}>(optional but recommended)</span></h2>
              </div>
              <label className="label" htmlFor="jd">Paste the job description you&apos;re applying for</label>
              <textarea
                id="jd"
                value={jobDescription}
                onChange={e => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here — the more detail, the better your JD match analysis will be..."
              />
            </div>

            {/* Step 2 */}
            <div className="card">
              <div className="card-header">
                <div className="step-badge">2</div>
                <h2 className="card-title">Your Resume</h2>
              </div>

              {resumeFile ? (
                <div className="file-selected">
                  <span>📄</span>
                  <span>{resumeFile.name} ({(resumeFile.size / 1024).toFixed(0)} KB)</span>
                  <button className="file-remove" onClick={() => setResumeFile(null)} aria-label="Remove file">✕</button>
                </div>
              ) : (
                <div
                  className={`upload-zone ${isDragOver ? 'drag-over' : ''}`}
                  onDragOver={e => { e.preventDefault(); setIsDragOver(true) }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.doc,.txt"
                    onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }}
                    style={{ display: 'none' }}
                  />
                  <span className="upload-icon">📂</span>
                  <p className="upload-text"><strong>Click to upload</strong> or drag and drop</p>
                  <p className="upload-hint">PDF, DOCX or TXT · Max 10MB · Never stored</p>
                </div>
              )}

              {error && (
                <div className="error-box" style={{ marginTop: '1rem', marginBottom: 0 }}>
                  <span>⚠️</span> {error}
                </div>
              )}

              <button
                className="btn-analyze"
                onClick={handleAnalyze}
                disabled={!resumeFile || loading}
              >
                {loading ? (
                  <>
                    <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'var(--gold-light)', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                    Analyzing your resume...
                  </>
                ) : (
                  <>✦ Analyze My Resume</>
                )}
              </button>

              {!resumeFile && !loading && (
                <p style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: '0.75rem' }}>
                  Add your resume above to continue
                </p>
              )}
            </div>
          </>
        )}

        {loading && (
          <div className="card loading-wrap">
            <div className="loading-spinner" />
            <p className="loading-title">Analyzing your resume...</p>
            <p className="loading-sub">Scoring, finding issues, drafting rewrites. Usually takes 20–40 seconds.</p>
          </div>
        )}

        {analysis && (
          <div ref={resultsRef}>
            <div className="results-header animate-in">
              <h2 className="results-title">Your Resume Analysis</h2>
              <p className="results-sub">Here&apos;s what the AI found — be honest with yourself about each point.</p>
            </div>

            {/* Score Hero */}
            <div className="score-hero animate-in">
              <div className="score-circle">
                <span className="score-number">{analysis.overallScore}</span>
                <span className="score-label">/ 100</span>
              </div>
              <div>
                <div className="score-grade">{getScoreGrade(analysis.overallScore)}</div>
                <p className="score-summary">{analysis.summary}</p>
              </div>
            </div>

            {/* Score Breakdown */}
            <div className="breakdown-grid animate-in">
              {(Object.keys(analysis.scoreBreakdown) as (keyof ScoreBreakdown)[]).map(key => (
                <div className="breakdown-item" key={key}>
                  <div className="breakdown-label">{analysis.scoreLabels[key]}</div>
                  <div className="breakdown-bar-wrap">
                    <div
                      className="breakdown-bar"
                      style={{ width: `${analysis.scoreBreakdown[key]}%`, background: getBarColor(analysis.scoreBreakdown[key]) }}
                    />
                  </div>
                  <div className="breakdown-score">{analysis.scoreBreakdown[key]}<span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>/100</span></div>
                </div>
              ))}
            </div>

            {/* Strengths */}
            <div className="section-card animate-in">
              <h3 className="section-heading">✦ What&apos;s Working</h3>
              <ul className="strength-list">
                {analysis.strengths.map((s, i) => (
                  <li key={i} className="strength-item">
                    <span className="strength-icon">✓</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            {/* Critical Issues */}
            {analysis.criticalIssues.length > 0 && (
              <div className="section-card animate-in">
                <h3 className="section-heading">⚠ Issues to Fix</h3>
                <div className="issue-list">
                  {analysis.criticalIssues.map((issue, i) => (
                    <div key={i} className="issue-item">
                      <div className="issue-title">{issue.issue}</div>
                      <div className="issue-explain">{issue.explanation}</div>
                      <div className="issue-fix">✓ Fix: {issue.fix}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rewrites */}
            {analysis.rewrites.length > 0 && (
              <div className="section-card animate-in">
                <h3 className="section-heading">✎ Rewrite Suggestions</h3>
                <div className="rewrite-list">
                  {analysis.rewrites.map((r, i) => (
                    <div key={i} className="rewrite-item">
                      <div className="rewrite-original">
                        <strong>Before</strong>
                        {r.original}
                      </div>
                      <div className="rewrite-new">
                        <strong>After</strong>
                        {r.rewritten}
                      </div>
                      <div className="rewrite-why">💡 {r.why}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* JD Match */}
            {analysis.jdMatch && (
              <div className="section-card animate-in">
                <h3 className="section-heading">◎ Job Description Match</h3>
                <div className="jd-match-score">
                  <div className="jd-score-circle">
                    <span className="jd-score-num">{analysis.jdMatch.matchScore}</span>
                    <span className="jd-score-pct">% match</span>
                  </div>
                  <p className="jd-match-label">
                    {analysis.jdMatch.matchScore >= 75
                      ? 'Strong alignment with the job description. A few tweaks could make this near-perfect.'
                      : analysis.jdMatch.matchScore >= 55
                      ? 'Moderate alignment. Your resume needs tailoring to better match this role.'
                      : 'Low alignment. Consider significantly rewriting your resume for this role.'}
                  </p>
                </div>

                <div className="keyword-section">
                  <div className="keyword-section-label matched">✓ Keywords Found</div>
                  <div className="keyword-list">
                    {analysis.jdMatch.matchedKeywords.map((k, i) => (
                      <span key={i} className="keyword-tag matched">{k}</span>
                    ))}
                  </div>
                </div>

                <div className="keyword-section">
                  <div className="keyword-section-label missing">✕ Missing Keywords</div>
                  <div className="keyword-list">
                    {analysis.jdMatch.missingKeywords.map((k, i) => (
                      <span key={i} className="keyword-tag missing">{k}</span>
                    ))}
                  </div>
                </div>

                <div className="tailoring-list">
                  {analysis.jdMatch.tailoringTips.map((tip, i) => (
                    <div key={i} className="tailoring-item">{tip}</div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Wins */}
            {analysis.quickWins.length > 0 && (
              <div className="section-card animate-in">
                <h3 className="section-heading">⚡ Quick Wins</h3>
                <div className="quickwin-list">
                  {analysis.quickWins.map((win, i) => (
                    <div key={i} className="quickwin-item">
                      <span className="quickwin-num">{i + 1}</span>
                      {win}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Retry */}
            <button className="btn-retry" onClick={() => { setAnalysis(null); setResumeFile(null); setJobDescription(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
              ← Analyze another resume
            </button>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Resume Analyzer · Powered by Claude AI · Your resume is never stored</p>
      </footer>
    </>
  )
}
