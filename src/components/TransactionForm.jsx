import { useState } from 'react'
import { Plus } from 'lucide-react'
import {
  CURRENCY_OPTIONS,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../constants/categories'
import { getTodayDateInput } from '../utils/format'

export default function TransactionForm({ onAddTransaction, currency }) {
  const [type, setType] = useState('expense')
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].name)
  const [date, setDate] = useState(getTodayDateInput)
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0])
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES
  const currencySymbol =
    CURRENCY_OPTIONS.find((item) => item.code === currency)?.label.match(/\((.+)\)/)?.[1] ||
    '₹'

  function handleTypeChange(nextType) {
    setType(nextType)
    const nextList = nextType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES
    setCategory(nextList[0].name)
    setError('')
  }

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedTitle = title.trim()
    const parsedAmount = Number.parseFloat(amount)

    if (!trimmedTitle) {
      setError('Please enter a title or description.')
      return
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter an amount greater than 0.')
      return
    }

    if (!date) {
      setError('Please choose a valid date.')
      return
    }

    onAddTransaction({
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      type,
      title: trimmedTitle,
      amount: Math.round(parsedAmount * 100) / 100,
      category,
      date,
      paymentMethod,
      note: note.trim(),
      createdAt: Date.now(),
    })

    setTitle('')
    setAmount('')
    setNote('')
    setError('')
  }

  return (
    <section className="panel form-panel" aria-label="Add transaction">
      <div className="panel-header">
        <h2 className="panel-title">New Entry</h2>
        <span className="panel-hint">Saved automatically</span>
      </div>

      <form className="tx-form" onSubmit={handleSubmit} noValidate>
        <div className="type-toggle" role="tablist" aria-label="Transaction type">
          <button
            type="button"
            role="tab"
            aria-selected={type === 'expense'}
            className={`type-btn ${type === 'expense' ? 'active expense' : ''}`}
            onClick={() => handleTypeChange('expense')}
          >
            Expense
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={type === 'income'}
            className={`type-btn ${type === 'income' ? 'active income' : ''}`}
            onClick={() => handleTypeChange('income')}
          >
            Income
          </button>
        </div>

        <div className="field-group">
          <label htmlFor="tx-title" className="field-label">
            Title
          </label>
          <input
            id="tx-title"
            type="text"
            className="field-input"
            placeholder={type === 'expense' ? 'e.g., Dinner with friends' : 'e.g., Monthly salary'}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (error) setError('')
            }}
            maxLength={80}
          />
        </div>

        <div className="field-row">
          <div className="field-group">
            <label htmlFor="tx-amount" className="field-label">
              Amount
            </label>
            <div className="amount-input-wrap">
              <span className="currency-prefix">{currencySymbol}</span>
              <input
                id="tx-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                className="field-input amount-input mono"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value)
                  if (error) setError('')
                }}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="tx-date" className="field-label">
              Date
            </label>
            <input
              id="tx-date"
              type="date"
              className="field-input"
              value={date}
              onChange={(e) => {
                setDate(e.target.value)
                if (error) setError('')
              }}
            />
          </div>
        </div>

        <div className="field-row">
          <div className="field-group">
            <label htmlFor="tx-category" className="field-label">
              Category
            </label>
            <select
              id="tx-category"
              className="field-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="tx-method" className="field-label">
              Payment Method
            </label>
            <select
              id="tx-method"
              className="field-input"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="tx-note" className="field-label">
            Note <span className="optional-tag">(optional)</span>
          </label>
          <input
            id="tx-note"
            type="text"
            className="field-input"
            placeholder="Add a brief memo"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={120}
          />
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className={`submit-btn ${type === 'income' ? 'income' : 'expense'}`}
        >
          <Plus size={16} />
          <span>{type === 'expense' ? 'Add Expense' : 'Add Income'}</span>
        </button>
      </form>
    </section>
  )
}
