import { useEffect, useState } from 'react'
import { assessTrades } from './rules'

export default function App() {
  const [trades, setTrades] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const assessedTrades = assessTrades(trades)
    .reverse()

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
    } catch {
      setError('Could not save the trade. Check the form and that FastAPI is running.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main>
      <h1>TradeMirror</h1>
      <p>Log a simulated trade and review the decision behind it.</p>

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
      {error && <p role="alert">{error}</p>}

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
    </main>
  )
}