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

  //groups all trades withe the same date together.
  const tradesByDate = {}

  assessedTrades.forEach(trade => {
    const date = trade.entryTime.split('T')[0]

    if (!tradesByDate[date]) {
      tradesByDate[date] = []
    }

    tradesByDate[date].push(trade)
  })

  //collection of days, each with its own everything. Most recent shows first
  const dailyHistory = Object.entries(tradesByDate)
    .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
    .map(([date, dailyTrades]) => {

      const dailyPnl = dailyTrades.reduce(
        (total, trade) => total + trade.pnl, 0
      )

      const flagged = dailyTrades.filter(
        trade => trade.violations.length > 0
      ).length

      return {
        date,
        trades: dailyTrades,
        dailyPnl,
        flagged,
        compliant: dailyTrades.length - flagged
      }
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
      {activeTab === 'journal' && ( //react journal tab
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

            <div className="behaviouralInsights">

              <h2>Patterns to work on</h2>

              <p className="insightDescription">
                Recognising a mistake is the first step
                towards correcting it.
              </p>

              {Object.keys(violationCounts).length === 0 ? (
                <p className="emptyInsights">
                  No rule violations recorded.
                </p>
              ) : (
                <div className="violationSummary">
                  {Object.entries(violationCounts).map(
                    ([rule, count]) => (
                      <div className="violationItem" key={rule}>

                        <div className="violationDetails">
                          <span>{rule}</span>

                          <span className="violationCount">
                            {count} {count === 1
                              ? 'occurrence'
                              : 'occurrences'}
                          </span>
                        </div>

                        <div className="progressTrack">
                          <div
                            className="progressFill"
                            style={{
                              width: `${(count / totalTrades) * 100}%`
                            }}
                          />
                        </div>

                      </div>
                    )
                  )}
                </div>
              )}
            </div>
            <section className="journalHistory">
              <h2>Journal entries</h2>
              <p className="historyDescription">
                Every trading day is an opportunity to learn.
              </p>

              {loading && <p>Loading trades...</p>}

              {!loading && !error && trades.length === 0 && (
                <p className="emptyHistory">
                  Your trading journey starts with your first entry.
                </p>
              )}

              <div className="dailyHistory">
                {dailyHistory.map(day => (
                  <details className="journalDay" key={day.date}>
                    <summary className="daySummary">
                      <div className="dayDetails">

                        <h3>
                          {new Date(`${day.date}T00:00:00`)
                            .toLocaleDateString('en-IE', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                        </h3>

                        <span className="dayTradeCount">
                          {day.trades.length}
                          {day.trades.length === 1 ? ' trade' : ' trades'}
                        </span>

                        <div className="dayAssessment">
                          <span className="primaryText">
                            {day.compliant} compliant
                          </span>
                          <span className="negativeText">
                            {day.flagged} flagged
                          </span>
                        </div>

                      </div>

                      <span className={`dayPnl ${day.dailyPnl < 0
                        ? 'negativeText'
                        : 'primaryText'
                        }`}>
                        {day.dailyPnl.toLocaleString('en-IE', {
                          style: 'currency',
                          currency: 'USD'
                        })}
                      </span>

                    </summary>

                    <div className="dayTrades">

                      {day.trades.map(trade => (
                        <article className="tradeRow" key={trade.id}>

                          <span className="tradeTime">
                            {trade.entryTime.split('T')[1].slice(0, 5)}
                          </span>

                          <div className="tradeDetails">

                            <h4>{trade.instrument}</h4>

                            {trade.violations.length === 0 ? (
                              <span className="primaryText">
                                Assessed rules followed
                              </span>
                            ) : (
                              trade.violations.map(violation => (
                                <span
                                  className="negativeText"
                                  key={violation}
                                >
                                  {violation}
                                </span>
                              ))
                            )}

                          </div>

                          <span className={`tradePnl ${trade.pnl < 0
                            ? 'negativeText'
                            : 'primaryText'
                            }`}>
                            {trade.pnl.toLocaleString('en-IE', {
                              style: 'currency',
                              currency: 'USD'
                            })}
                          </span>

                        </article>
                      ))}

                    </div>

                  </details>
                ))}

              </div>

            </section>
          </section>
        </>
      )}
      {activeTab === 'entry' && (//react entry tab
        <>
          <section className="introduction">
            <span className="sectionLabel">
              A moment to reflect
            </span>

            <h1>Record a trade.</h1>

            <p>Focus on your execution, not just the outcome.</p>
          </section>
          <form className="tradeForm" onSubmit={addTrade}>

            <h2>Trade Details</h2>

            <div className="formGrid">

              <div className="formGroup">
                <label htmlFor="instrument">Instrument</label>
                <input
                  id="instrument"
                  name="instrument"
                  placeholder="e.g. MNQ"
                  required
                />
              </div>

              <div className="formGroup">
                <label htmlFor="entryTime">Entry Date & Time</label>
                <input
                  id="entryTime"
                  name="entryTime"
                  type="datetime-local"
                  required
                />
              </div>

              <div className="formGroup">
                <label htmlFor="pnl">Net P&L (USD)</label>
                <input
                  id="pnl"
                  name="pnl"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  required
                />
              </div>

            </div>

            <hr className="formDivider" />

            <h2>Reflect on your decision</h2>

            <div className="formGroup">
              <label htmlFor="followedCriteria">
                Did you follow your entry criteria?
              </label>

              <span className="formHint">
                Be honest with yourself, regardless of the outcome.
              </span>

              <select
                id="followedCriteria"
                name="followedCriteria"
                defaultValue=""
                required
              >
                <option value="" disabled>Select an answer</option>
                <option value="yes">Yes, I followed my criteria</option>
                <option value="no">No, I deviated from my plan</option>
              </select>
            </div>

            <button
              className="saveButton"
              type="submit"
              disabled={loading || saving}
            >
              {saving ? 'Saving...' : 'Save Journal Entry'}
            </button>

          </form>
        </>
      )}
      {error && <p role="alert">{error}</p>}



    </main>
  )
}