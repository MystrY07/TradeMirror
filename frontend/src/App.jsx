import { useEffect, useState } from 'react'
import { assessTrades } from './rules'
import './App.css'
export default function App() {
  const [activeTab, setActiveTab] = useState('journal')
  const [trades, setTrades] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const assessedTrades = assessTrades(trades)
    .reverse()

  // calcluate total no trades, pnl, flagged trades and %of trades w/o rule violations
  const totalTrades = assessedTrades.length
  const netPnl = assessedTrades.reduce(
    (total, trade) => total + trade.pnl, 0
  )
  const flaggedTrades = assessedTrades.filter(
    trade => trade.violations.length > 0
  ).length
  const adherenceRate = totalTrades > 0
    ? ((totalTrades - flaggedTrades) / totalTrades) * 100
    : 0

  //loops thru assessed trades and counts how many times rule was broken.
  const violationCounts = {}
  assessedTrades.forEach(trade => {
    trade.violations.forEach(violation => {
      violationCounts[violation] =
        (violationCounts[violation] || 0) + 1
    })
  })

  useEffect(() => {
    const controller = new AbortController()

    async function loadTrades() {
      try {
        const response = await fetch('/trades', { signal: controller.signal })
        if (!response.ok) throw new Error('Trade history request failed')
        setTrades(await response.json())
      } catch {
        if (!controller.signal.aborted) {
          setError('Could not load trades. Check that FastAPI is running, then refresh.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadTrades()
    return () => controller.abort()
  }, [])

  async function addTrade(event) {
    event.preventDefault()

    const form = event.currentTarget
    const fields = new FormData(form)
    const instrument = fields.get('instrument').trim().toUpperCase()

    if (!instrument) {
      setError('Enter an instrument.')
      form.elements.instrument.focus()
      return
    }

    setSaving(true)
    setError('')

    try {
      const response = await fetch('/trades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instrument,
          entryTime: fields.get('entryTime'),
          pnl: Number(fields.get('pnl')),
          followedCriteria: fields.get('followedCriteria') === 'yes',
        }),
      })

      if (!response.ok) throw new Error('Trade save request failed')

      const savedTrade = await response.json()
      setTrades((previous) => [savedTrade, ...previous])
      form.reset()
      setActiveTab('journal')
    } catch {
      setError('Could not save the trade. Check the form and that FastAPI is running.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="journalContainer">

      <header className="journalHeader">
        <div className="brand">
          <div className="logoPlaceholder"></div>
          <span className="brandName">TradeMirror</span>
        </div>

        <nav className="journalNav">
          <button
            className={activeTab === 'journal' ? 'activeTab' : ''}
            onClick={() => setActiveTab('journal')}
          >
            My Journal
          </button>

          <button
            className={activeTab === 'entry' ? 'activeTab' : ''}
            onClick={() => setActiveTab('entry')}
          >
            New Entry
          </button>
        </nav>
      </header>
      {activeTab === 'journal' && (
        <>
          <section className="introduction">
            <span className="sectionLabel">
              Your trading journey
            </span>

            <h1>Reflect. Refine. Repeat.</h1>

            <p>
              Become a more disciplined trader,
              one decision at a time.
            </p>
          </section>
          <section className="summary">
            <h2>Your Progress:</h2>

            <div className="stats">
              <div className="statCard">
                <h3>Rule Adherence</h3>

                <p className="statValue primaryText">
                  {totalTrades > 0
                    ? `${adherenceRate.toFixed(0)}%`
                    : 'N/A'}
                </p>

                <span className="statDescription">
                  Trades following all assessed rules
                </span>
              </div>

              <div className="statCard">
                <h3>Trades Recorded</h3>

                <p className="statValue">
                  {totalTrades}
                </p>

                <span className="statDescription">
                  Entries in your journal
                </span>
              </div>

              <div className="statCard">
                <h3>Flagged Trades</h3>

                <p className="statValue negativeText">
                  {flaggedTrades}
                </p>

                <span className="statDescription">
                  Opportunities to improve
                </span>
              </div>

              <div className="statCard">
                <h3>Net P&L</h3>

                <p className={`statValue ${netPnl < 0 ? 'negativeText' : 'primaryText'
                  }`}>
                  ${netPnl.toFixed(2)}
                </p>

                <span className="statDescription">
                  Output from your Input
                </span>
              </div>
            </div>

            <h2>Behavioural Insights</h2>

            {Object.keys(violationCounts).length === 0 ? (
              <p>No rule violations detected.</p>
            ) : (
              <ul className="violationSummary">
                {Object.entries(violationCounts).map(
                  ([rule, count]) => (
                    <li key={rule}>
                      {rule}: {count}
                    </li>
                  )
                )}
              </ul>
            )}
            <h2>Trade history</h2>
            {loading && <p>Loading trades…</p>}
            {!loading && !error && trades.length === 0 && <p>No trades logged yet.</p>}
            {trades.length === 0 && <p>No trades logged yet.</p>}

            <ul>
              {assessedTrades.map((trade) => (
                <li key={trade.id}>
                  {trade.instrument} · {trade.entryTime.replace('T', ' ')} ·{' '}
                  {trade.pnl.toLocaleString('en-IE', {
                    style: 'currency',
                    currency: 'USD',
                  })}{' '}
                  · Entry criteria {trade.followedCriteria ? 'met' : 'missed'}
                  {' · '}
                  Trade #{trade.tradeNumber}
                  {' · '}
                  <span style={{
                    color: trade.violations.length > 0
                      ? 'red'
                      : 'green'
                  }}>
                    {trade.violations.length > 0
                      ? trade.violations.join(', ')
                      : 'Compliant'}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
      {activeTab === 'entry' && (
        <>
          <section className="introduction">
            <span className="sectionLabel">
              A moment to reflect
            </span>

            <h1>Record a trade.</h1>

            <p>Focus on your execution, not just the outcome.</p>
          </section>
          <form onSubmit={addTrade}>
            <p>
              <label>
                Instrument <input name="instrument" placeholder="MNQ" required />
              </label>
            </p>
            <p>
              <label>
                Entry time <input name="entryTime" type="datetime-local" required />
              </label>
            </p>
            <p>
              <label>
                Net P&L (USD) <input name="pnl" type="number" step="0.01" required />
              </label>
            </p>
            <p>
              <label>
                Followed entry criteria?{' '}
                <select name="followedCriteria" defaultValue="" required>
                  <option value="" disabled>Select an answer</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </label>
            </p>
            <button type="submit" disabled={loading || saving}>
              {saving ? 'Saving…' : 'Add trade'}
            </button>
          </form>
        </>
      )}
      {error && <p role="alert">{error}</p>}



    </main>
  )
}