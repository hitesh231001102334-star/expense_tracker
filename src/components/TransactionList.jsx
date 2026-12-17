import { Receipt, Trash2 } from 'lucide-react'
import { CATEGORY_COLOR_MAP } from '../constants/categories'
import { formatCurrency, formatDisplayDate } from '../utils/format'

export default function TransactionList({
  transactions,
  totalInPeriod,
  onDeleteTransaction,
  currency,
  hasActiveFilters,
  onResetFilters,
}) {
  return (
    <div className="tx-list-container">
      {transactions.length === 0 ? (
        <div className="empty-list">
          <div className="empty-list-icon" aria-hidden="true">
            <Receipt size={26} strokeWidth={1.6} />
          </div>
          {totalInPeriod === 0 ? (
            <>
              <h3 className="empty-title">No transactions yet</h3>
              <p className="empty-desc">
                Use the form to add your first expense or income entry. Your data stays
                saved in this browser.
              </p>
            </>
          ) : (
            <>
              <h3 className="empty-title">No matching entries</h3>
              <p className="empty-desc">
                Try adjusting your search text, type, or category filter.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="empty-reset-btn"
                  onClick={onResetFilters}
                >
                  Clear filters
                </button>
              )}
            </>
          )}
        </div>
      ) : (
        <ul className="tx-list">
          {transactions.map((item) => {
            const dotColor = CATEGORY_COLOR_MAP[item.category] || '#64748b'
            const isIncome = item.type === 'income'

            return (
              <li key={item.id} className="tx-row">
                <div className="tx-main">
                  <div className="tx-title-line">
                    <span
                      className="category-dot"
                      style={{ backgroundColor: dotColor }}
                      aria-hidden="true"
                    />
                    <span className="tx-title">{item.title}</span>
                    <span className="category-badge">{item.category}</span>
                  </div>

                  <div className="tx-meta-line">
                    <span>{formatDisplayDate(item.date)}</span>
                    {item.paymentMethod && (
                      <>
                        <span className="meta-sep" aria-hidden="true">
                          &middot;
                        </span>
                        <span>{item.paymentMethod}</span>
                      </>
                    )}
                    {item.note && (
                      <>
                        <span className="meta-sep" aria-hidden="true">
                          &middot;
                        </span>
                        <span className="tx-note">{item.note}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="tx-actions">
                  <span
                    className={`tx-amount mono ${isIncome ? 'income-text' : 'expense-text'}`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatCurrency(item.amount, currency)}
                  </span>

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => onDeleteTransaction(item.id)}
                    aria-label={`Delete ${item.title}`}
                    title="Delete entry"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
