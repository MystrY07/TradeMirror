//sort trades by entry time, count how many trades on each calender day
// flag trades exceeding limit, return original info with its assessment
export function assessTrades(trades, dailyLimit = 2) {
    const dailyCounts = {}

    const sortedTrades = [...trades].sort(
        (a, b) =>
            new Date(a.entryTime) - new Date(b.entryTime) ||
            a.id - b.id
    )

    return sortedTrades.map((trade) => {
        const date = trade.entryTime.split('T')[0]

        dailyCounts[date] = (dailyCounts[date] || 0) + 1

        const violations = []

        if (dailyCounts[date] > dailyLimit) {
            violations.push('Daily trade limit exceeded')
        }
        if (trade.followedCriteria === false) {
            violations.push('Entry criteria not followed')
        }

        return {
            ...trade,
            tradeNumber: dailyCounts[date],
            violations,
        }
    })
}