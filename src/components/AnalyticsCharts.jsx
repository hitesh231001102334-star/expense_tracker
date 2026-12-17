import { useMemo, useState } from 'react'
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js'
import { BarChart3, PieChart as PieIcon, TrendingUp } from 'lucide-react'
import { Bar, Line, Pie } from 'react-chartjs-2'
import { CATEGORY_COLOR_MAP } from '../constants/categories'
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  formatShortMonthLabel,
  getCurrentMonthKey,
  getDaysInMonth,
  shiftMonthKey,
} from '../utils/format'

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
)

export default function AnalyticsCharts({
  allTransactions,
  periodTransactions,
  selectedMonth,
  currency,
}) {
  const [barView, setBarView] = useState('period')

  const expenseBreakdown = useMemo(() => {
    const totals = new Map()
    for (const item of periodTransactions) {
      if (item.type !== 'expense') continue
      totals.set(item.category, (totals.get(item.category) || 0) + item.amount)
    }
    const entries = Array.from(totals.entries()).sort((a, b) => b[1] - a[1])
    const total = entries.reduce((sum, [, value]) => sum + value, 0)
    return { entries, total }
  }, [periodTransactions])

  const pieData = useMemo(() => {
    const labels = expenseBreakdown.entries.map(([name]) => name)
    const values = expenseBreakdown.entries.map(([, amount]) => amount)
    const colors = labels.map((name) => CATEGORY_COLOR_MAP[name] || '#737373')

    return {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: colors,
          borderColor: '#ffffff',
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    }
  }, [expenseBreakdown])

  const pieOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            boxWidth: 10,
            boxHeight: 10,
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 14,
            color: '#262626',
            font: {
              family: "'Plus Jakarta Sans', sans-serif",
              size: 12,
            },
          },
        },
        tooltip: {
          backgroundColor: '#000000',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label(context) {
              const value = context.parsed || 0
              const pct =
                expenseBreakdown.total > 0
                  ? ((value / expenseBreakdown.total) * 100).toFixed(1)
                  : '0.0'
              return ` ${context.label}: ${formatCurrency(value, currency)} (${pct}%)`
            },
          },
        },
      },
    }),
    [currency, expenseBreakdown.total]
  )

  const barStats = useMemo(() => {
    if (barView === 'period') {
      let income = 0
      let expense = 0
      for (const item of periodTransactions) {
        if (item.type === 'income') income += item.amount
        else expense += item.amount
      }
      return {
        hasData: income > 0 || expense > 0,
        labels: [selectedMonth === 'all' ? 'All Months' : formatShortMonthLabel(selectedMonth)],
        incomeSeries: [income],
        expenseSeries: [expense],
      }
    }

    const anchorMonth =
      selectedMonth === 'all' ? getCurrentMonthKey() : selectedMonth
    const monthKeys = []
    for (let offset = -5; offset <= 0; offset += 1) {
      monthKeys.push(shiftMonthKey(anchorMonth, offset))
    }

    const incomeMap = new Map(monthKeys.map((key) => [key, 0]))
    const expenseMap = new Map(monthKeys.map((key) => [key, 0]))

    for (const item of allTransactions) {
      const monthKey = item.date.slice(0, 7)
      if (!incomeMap.has(monthKey)) continue
      if (item.type === 'income') {
        incomeMap.set(monthKey, incomeMap.get(monthKey) + item.amount)
      } else {
        expenseMap.set(monthKey, expenseMap.get(monthKey) + item.amount)
      }
    }

    const incomeSeries = monthKeys.map((key) => incomeMap.get(key) || 0)
    const expenseSeries = monthKeys.map((key) => expenseMap.get(key) || 0)
    const hasData =
      incomeSeries.some((val) => val > 0) || expenseSeries.some((val) => val > 0)

    return {
      hasData,
      labels: monthKeys.map(formatShortMonthLabel),
      incomeSeries,
      expenseSeries,
    }
  }, [allTransactions, barView, periodTransactions, selectedMonth])

  const barData = useMemo(
    () => ({
      labels: barStats.labels,
      datasets: [
        {
          label: 'Income',
          data: barStats.incomeSeries,
          backgroundColor: '#000000',
          borderColor: '#000000',
          borderWidth: 1.5,
          borderRadius: 6,
          barPercentage: 0.65,
          categoryPercentage: 0.6,
        },
        {
          label: 'Expense',
          data: barStats.expenseSeries,
          backgroundColor: '#d4d4d4',
          borderColor: '#000000',
          borderWidth: 1.5,
          borderRadius: 6,
          barPercentage: 0.65,
          categoryPercentage: 0.6,
        },
      ],
    }),
    [barStats]
  )

  const barOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            boxWidth: 10,
            boxHeight: 10,
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 14,
            color: '#262626',
            font: {
              family: "'Plus Jakarta Sans', sans-serif",
              size: 12,
            },
          },
        },
        tooltip: {
          backgroundColor: '#000000',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label(context) {
              return ` ${context.dataset.label}: ${formatCurrency(
                context.parsed.y || 0,
                currency
              )}`
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#404040', font: { size: 12 } },
        },
        y: {
          beginAtZero: true,
          grid: { color: '#eeeeee' },
          ticks: {
            color: '#737373',
            font: { size: 11 },
            callback(value) {
              return formatCurrency(Number(value), currency)
            },
          },
        },
      },
    }),
    [currency]
  )

  const dailySeries = useMemo(() => {
    const expenses = periodTransactions.filter((item) => item.type === 'expense')
    if (!expenses.length) {
      return { hasData: false, labels: [], values: [], fullDates: [] }
    }

    if (selectedMonth !== 'all') {
      const days = getDaysInMonth(selectedMonth)
      const dayTotals = Array.from({ length: days }, () => 0)

      for (const item of expenses) {
        const dayNum = Number(item.date.slice(8, 10))
        if (dayNum >= 1 && dayNum <= days) {
          dayTotals[dayNum - 1] += item.amount
        }
      }

      const labels = Array.from({ length: days }, (_, idx) => String(idx + 1))
      const fullDates = Array.from(
        { length: days },
        (_, idx) => `${selectedMonth}-${String(idx + 1).padStart(2, '0')}`
      )

      return {
        hasData: true,
        labels,
        values: dayTotals,
        fullDates,
      }
    }

    const byDate = new Map()
    for (const item of expenses) {
      byDate.set(item.date, (byDate.get(item.date) || 0) + item.amount)
    }
    const sortedDates = Array.from(byDate.keys()).sort()

    return {
      hasData: true,
      labels: sortedDates.map((dateStr) => formatDisplayDate(dateStr)),
      values: sortedDates.map((dateStr) => byDate.get(dateStr) || 0),
      fullDates: sortedDates,
    }
  }, [periodTransactions, selectedMonth])

  const lineData = useMemo(
    () => ({
      labels: dailySeries.labels,
      datasets: [
        {
          label: 'Daily Expense',
          data: dailySeries.values,
          borderColor: '#000000',
          backgroundColor: 'rgba(0, 0, 0, 0.08)',
          borderWidth: 2,
          pointRadius: dailySeries.labels.length > 20 ? 2.5 : 4,
          pointHoverRadius: 5,
          pointBackgroundColor: '#000000',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          tension: 0.32,
          fill: true,
        },
      ],
    }),
    [dailySeries]
  )

  const lineOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#000000',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            title(items) {
              const idx = items[0]?.dataIndex
              if (idx === undefined) return ''
              return formatDisplayDate(dailySeries.fullDates[idx])
            },
            label(context) {
              return ` Spent: ${formatCurrency(context.parsed.y || 0, currency)}`
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: '#404040',
            maxTicksLimit: 12,
            font: { size: 11 },
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: '#eeeeee' },
          ticks: {
            color: '#737373',
            font: { size: 11 },
            callback(value) {
              return formatCurrency(Number(value), currency)
            },
          },
        },
      },
    }),
    [currency, dailySeries.fullDates]
  )

  const periodLabel = formatMonthLabel(selectedMonth)

  return (
    <section className="charts-section" aria-label="Spending analytics">
      <div className="charts-top-grid">
        <article className="panel chart-panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Expenses by Category</h2>
              <p className="panel-subtitle">{periodLabel}</p>
            </div>
          </div>
          <div className="chart-box">
            {expenseBreakdown.entries.length > 0 ? (
              <Pie data={pieData} options={pieOptions} />
            ) : (
              <div className="chart-empty">
                <PieIcon size={26} strokeWidth={1.6} />
                <p>Add an expense to see your category breakdown.</p>
              </div>
            )}
          </div>
        </article>

        <article className="panel chart-panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Income vs Expense</h2>
              <p className="panel-subtitle">
                {barView === 'period' ? periodLabel : 'Last 6 months'}
              </p>
            </div>
            <div className="mini-toggle" role="group" aria-label="Bar chart range">
              <button
                type="button"
                className={`mini-toggle-btn ${barView === 'period' ? 'active' : ''}`}
                onClick={() => setBarView('period')}
              >
                Period
              </button>
              <button
                type="button"
                className={`mini-toggle-btn ${barView === 'sixMonths' ? 'active' : ''}`}
                onClick={() => setBarView('sixMonths')}
              >
                6M
              </button>
            </div>
          </div>
          <div className="chart-box">
            {barStats.hasData ? (
              <Bar data={barData} options={barOptions} />
            ) : (
              <div className="chart-empty">
                <BarChart3 size={26} strokeWidth={1.6} />
                <p>Record income or expenses to compare cash flow.</p>
              </div>
            )}
          </div>
        </article>
      </div>

      <article className="panel chart-panel chart-panel-wide">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Daily Expenses Trend</h2>
            <p className="panel-subtitle">
              {selectedMonth === 'all'
                ? 'Per-day spend across all recorded dates'
                : `Day-by-day spend for ${periodLabel}`}
            </p>
          </div>
        </div>
        <div className="chart-box chart-box-line">
          {dailySeries.hasData ? (
            <Line data={lineData} options={lineOptions} />
          ) : (
            <div className="chart-empty">
              <TrendingUp size={26} strokeWidth={1.6} />
              <p>Daily spending trend will appear once you log expenses.</p>
            </div>
          )}
        </div>
      </article>
    </section>
  )
}
