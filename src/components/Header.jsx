import { ChevronLeft, ChevronRight, Download, Wallet } from 'lucide-react'
import { CURRENCY_OPTIONS } from '../constants/categories'
import { formatMonthLabel, getCurrentMonthKey, shiftMonthKey } from '../utils/format'

export default function Header({
  selectedMonth,
  onMonthChange,
  currency,
  onCurrencyChange,
  onExportCsv,
  canExport,
}) {
  const isAllMonths = selectedMonth === 'all'
  const activeMonthForStep = isAllMonths ? getCurrentMonthKey() : selectedMonth

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Wallet size={20} strokeWidth={2} />
          </div>
          <div>
            <h1 className="brand-title">Ledgerly</h1>
            <p className="brand-subtitle">Personal income &amp; expense tracker</p>
          </div>
        </div>

        <div className="header-controls">
          <div className="month-switcher" role="group" aria-label="Filter by month">
            <button
              type="button"
              className="icon-btn"
              onClick={() => onMonthChange(shiftMonthKey(activeMonthForStep, -1))}
              title="Previous month"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>

            <label className="month-picker-label">
              <span className="month-display">{formatMonthLabel(selectedMonth)}</span>
              <input
                type="month"
                className="month-native-input"
                value={isAllMonths ? '' : selectedMonth}
                onChange={(e) => {
                  if (e.target.value) {
                    onMonthChange(e.target.value)
                  }
                }}
                aria-label="Select month"
              />
            </label>

            <button
              type="button"
              className="icon-btn"
              onClick={() => onMonthChange(shiftMonthKey(activeMonthForStep, 1))}
              title="Next month"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>

            <button
              type="button"
              className={`pill-toggle ${isAllMonths ? 'active' : ''}`}
              onClick={() =>
                onMonthChange(isAllMonths ? getCurrentMonthKey() : 'all')
              }
            >
              All
            </button>
          </div>

          <select
            className="currency-select"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value)}
            aria-label="Select currency"
          >
            {CURRENCY_OPTIONS.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="export-btn"
            onClick={onExportCsv}
            disabled={!canExport}
            title={canExport ? 'Download transactions as CSV' : 'No transactions to export'}
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>
    </header>
  )
}
