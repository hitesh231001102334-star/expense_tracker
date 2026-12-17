import { ArrowDownLeft, ArrowUpRight, PieChart, Scale } from 'lucide-react'
import { formatCurrency, formatMonthLabel } from '../utils/format'

export default function SummaryCards({
  selectedMonth,
  totalIncome,
  totalExpense,
  incomeCount,
  expenseCount,
  topCategory,
  currency,
}) {
  const netBalance = totalIncome - totalExpense
  const savingsRate =
    totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : null

  return (
    <section className="summary-section" aria-label="Monthly summary">
      <div className="section-heading-row">
        <h2 className="section-heading">
          {selectedMonth === 'all'
            ? 'Overall Summary'
            : `${formatMonthLabel(selectedMonth)} Summary`}
        </h2>
        <span className="summary-count-tag">
          {incomeCount + expenseCount}{' '}
          {incomeCount + expenseCount === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      <div className="summary-grid">
        <article className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Total Income</span>
            <span className="summary-icon income">
              <ArrowDownLeft size={16} />
            </span>
          </div>
          <p className="summary-value mono income-text">
            {formatCurrency(totalIncome, currency)}
          </p>
          <p className="summary-meta">
            {incomeCount} {incomeCount === 1 ? 'deposit' : 'deposits'}
          </p>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Total Expenses</span>
            <span className="summary-icon expense">
              <ArrowUpRight size={16} />
            </span>
          </div>
          <p className="summary-value mono expense-text">
            {formatCurrency(totalExpense, currency)}
          </p>
          <p className="summary-meta">
            {expenseCount} {expenseCount === 1 ? 'expense' : 'expenses'}
          </p>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Net Balance</span>
            <span className="summary-icon neutral">
              <Scale size={16} />
            </span>
          </div>
          <p
            className={`summary-value mono ${
              netBalance > 0
                ? 'income-text'
                : netBalance < 0
                  ? 'expense-text'
                  : ''
            }`}
          >
            {formatCurrency(netBalance, currency)}
          </p>
          <p className="summary-meta">
            {savingsRate === null
              ? 'Add income to track savings rate'
              : savingsRate >= 0
                ? `${savingsRate}% of income saved`
                : `${Math.abs(savingsRate)}% over income`}
          </p>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Top Expense Category</span>
            <span className="summary-icon accent">
              <PieChart size={16} />
            </span>
          </div>
          <p className="summary-value summary-category-name">
            {topCategory ? topCategory.name : '—'}
          </p>
          <p className="summary-meta">
            {topCategory
              ? `${formatCurrency(topCategory.amount, currency)} (${topCategory.percentage}%)`
              : 'No expenses recorded'}
          </p>
        </article>
      </div>
    </section>
  )
}
