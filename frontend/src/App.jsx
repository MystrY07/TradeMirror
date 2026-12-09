import { useState } from 'react'

export default function App() {
  const [trades, setTrades] = useState([])

  function addTrade(event) {
    event.preventDefault()

    const form = event.currentTarget
    const fields = new FormData(form)
    const instrument = fields.get('instrument').trim().toUpperCase()

    if (!instrument) {
      form.elements.instrument.focus()
      return
    }

    const trade = {
      id: crypto.randomUUID(),
      instrument,
      entryTime: fields.get('entryTime'),
      pnl: Number(fields.get('pnl')),
      followedCriteria: fields.get('followedCriteria') === 'yes',
    }

    setTrades((previous) => [trade, ...previous])
    form.reset()
  }

  return (
    <main>
      <h1>Trading Journal</h1>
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
        <button type="submit">Add trade</button>
      </form>

      <h2>Trade history</h2>
      {trades.length === 0 && <p>No trades logged yet.</p>}
      <ul>
        {trades.map((trade) => (
          <li key={trade.id}>
            {trade.instrument} · {trade.entryTime.replace('T', ' ')} ·{' '}
            {trade.pnl.toLocaleString('en-IE', {
              style: 'currency',
              currency: 'USD',
            })}{' '}
            · Entry criteria {trade.followedCriteria ? 'met' : 'missed'}
          </li>
        ))}
      </ul>
    </main>
  )
}