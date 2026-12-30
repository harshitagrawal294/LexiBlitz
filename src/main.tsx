import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { makeRound, type Mode, type Question } from './questions'
import './style.css'

const seconds = 45
const modes = {
  vocab: { title: 'Vocabulary Duel', text: 'Synonyms, antonyms and meanings.', icon: 'Aa' },
  grammar: { title: 'Grammar Sprint', text: 'Find the right fit for every sentence.', icon: '✓' },
  daily: { title: 'Daily Blitz', text: 'A new mix of vocabulary and grammar each day.', icon: '✦' },
}

type Round = {
  mode: Mode
  date: string
  questions: Question[]
  deadline: number
  answers: number[]
}
type Bests = Record<string, number>
const storageKey = 'lexiblitz-bests-v1'
const today = () => new Date().toISOString().slice(0, 10)
const scoreKey = (mode: Mode, date: string) => mode === 'daily' ? `daily-${date}` : mode

function readBests(): Bests {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    if (!stored || typeof stored !== 'object') return {}
    return Object.fromEntries(Object.entries(stored).filter(([, value]) => typeof value === 'number'))
  } catch {
    return {}
  }
}

function correctCount(round: Round) {
  return round.answers.filter((answer, index) => answer === round.questions[index].correct).length
}

function App() {
  const [round, setRound] = useState<Round>()
  const [result, setResult] = useState<{ round: Round; record: boolean }>()
  const [bests, setBests] = useState(readBests)
  const [now, setNow] = useState(Date.now)
  const remaining = round ? Math.max(0, Math.ceil((round.deadline - now) / 1000)) : seconds
  const index = round?.answers.length ?? 0
  const question = round?.questions[index]

  useEffect(() => {
    if (!round) return
    const ticker = window.setInterval(() => setNow(Date.now()), 100)
    return () => window.clearInterval(ticker)
  }, [round?.deadline])

  useEffect(() => {
    if (!round || (remaining > 0 && question)) return
    const key = scoreKey(round.mode, round.date)
    const score = correctCount(round) * 100
    const record = bests[key] === undefined || score > bests[key]
    if (record) {
      const updated = { ...bests, [key]: score }
      setBests(updated)
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated))
      } catch {
        // The current session can still remember best scores.
      }
    }
    setRound(undefined)
    setResult({ round, record })
  }, [round, remaining, question, bests])

  function start(mode: Mode) {
    const date = today()
    const started = Date.now()
    setNow(started)
    setResult(undefined)
    setRound({ mode, date, questions: makeRound(mode, date), deadline: started + seconds * 1000, answers: [] })
  }

  function answer(choice: number) {
    if (!round || !question) return
    if (Date.now() >= round.deadline) {
      setNow(Date.now())
      return
    }
    setRound(active => active === round ? { ...round, answers: [...round.answers, choice] } : active)
  }

  useEffect(() => {
    if (!question) return
    const onKey = (event: KeyboardEvent) => {
      if (!event.repeat && ['1', '2', '3', '4'].includes(event.key)) answer(Number(event.key) - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function goHome() {
    setRound(undefined)
    setResult(undefined)
  }

  const lastQuestion = round?.questions[index - 1]
  const lastCorrect = lastQuestion && round?.answers[index - 1] === lastQuestion.correct

  return (
    <>
      <header className="header">
        <a className="brand" href="./" aria-label="LexiBlitz home" onClick={event => { event.preventDefault(); goHome() }}>
          <span className="brand-mark" aria-hidden="true">ϟ</span> Lexi<span>Blitz</span>
        </a>
        <span className="header-label">ENGLISH ARENA</span>
      </header>
      <main>
        {!round && !result && (
          <>
            <section className="hero">
              <div className="hero-art" aria-hidden="true">ϟ</div>
              <div className="hero-copy">
                <div className="eyebrow"><span /> SOLO PLAY</div>
                <h1>Play your words<br />right<span>.</span></h1>
                <p>Ten questions. Forty-five seconds.<br />How many can you get right?</p>
                <button className="primary" onClick={() => start('daily')}>Play Daily Blitz <span aria-hidden="true">↗</span></button>
              </div>
            </section>
            <section className="arena">
              <div className="section-heading"><h2>Choose your arena</h2><span>45 SEC / ROUND</span></div>
              <div className="cards">
                {(Object.keys(modes) as Mode[]).map(mode => {
                  const best = bests[scoreKey(mode, today())]
                  return (
                    <button className={`mode ${mode}`} key={mode} onClick={() => start(mode)}>
                      <span className="mode-top"><span className="mode-icon" aria-hidden="true">{modes[mode].icon}</span><span aria-hidden="true">↗</span></span>
                      <strong>{modes[mode].title}</strong>
                      <span className="description">{modes[mode].text}</span>
                      <span className="best">{best === undefined ? 'Set your first score' : `Personal best · ${best} pts`}</span>
                    </button>
                  )
                })}
              </div>
            </section>
          </>
        )}
        {round && question && remaining > 0 && (
          <section className="play">
            <div className="section-heading"><h2>{modes[round.mode].title}</h2><button className="text-button" onClick={goHome}>Leave round</button></div>
            <div className="hud">
              <span>QUESTION <strong>{index + 1}/{round.questions.length}</strong></span>
              <span className={remaining <= 10 ? 'urgent' : ''}>TIME <strong>0:{String(remaining).padStart(2, '0')}</strong></span>
              <span>SCORE <strong>{correctCount(round) * 100}</strong></span>
            </div>
            <progress aria-label="Time remaining" max={seconds} value={remaining} />
            <div className="question">
              <p>{question.instruction}</p>
              <h1>{question.prompt}</h1>
              <div className="options">
                {question.options.map((option, choice) => (
                  <button key={choice} onClick={() => answer(choice)}><span aria-hidden="true">{choice + 1}</span>{option}</button>
                ))}
              </div>
            </div>
            <p className="feedback" role="status">{lastQuestion && (lastCorrect ? 'Correct · +100 points' : `Correct answer: ${lastQuestion.options[lastQuestion.correct]}`)}</p>
          </section>
        )}
        {result && (
          <section className="play">
            <div className="result">
              <p>{modes[result.round.mode].title} · {result.record ? 'Personal best' : 'Round complete'}</p>
              <h1>{correctCount(result.round) * 100} <small>pts</small></h1>
              <p>{correctCount(result.round)} of {result.round.questions.length} correct · {result.round.answers.length} answered</p>
              <div className="result-actions">
                <button className="primary" onClick={() => start(result.round.mode)}>Play again <span aria-hidden="true">↗</span></button>
                <button className="text-button" onClick={goHome}>Back to arena</button>
              </div>
            </div>
            <h2>Round review</h2>
            <ol className="review">
              {result.round.questions.slice(0, result.round.answers.length).map((item, i) => {
                const choice = result.round.answers[i]
                return <li key={i}><strong>{item.prompt}</strong><span>{choice === item.correct ? 'Correct' : `You chose ${item.options[choice]}`} · {item.options[item.correct]}</span></li>
              })}
              {result.round.answers.length === 0 && <li>No answers submitted.</li>}
            </ol>
          </section>
        )}
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
