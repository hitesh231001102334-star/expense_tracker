import { useEffect, useMemo, useRef, useState } from 'react'
import { Undo2, X } from 'lucide-react'
import './App.css'
import AnalyticsCharts from './components/AnalyticsCharts'
import FilterBar from './components/FilterBar'
import Header from './components/Header'
import SummaryCards from './components/SummaryCards'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'
import { exportTransactionsToCsv } from './utils/csv'
import { formatCurrency, getCurrentMonthKey } from './utils/format'
import {
  loadCurrency,
  loadTransactions,
  saveCurrency,
  saveTransactions,
} from './utils/storage'

export default function App() {
  const [transactions, setTransactions] = useState(() => loadTransactions())
  const [currency, setCurrency] = useState(() => loadCurrency())
  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentMonthKey())
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState('date-desc')
  const [deletedEntry, setDeletedEntry] = useState(null)
  const undoTimerRef = useRef(null)

  useEffect(() => {
    saveTransactions(transactions)
  }, [transactions])

  useEffect(() => {
    saveCurrency(currency)
  }, [currency])

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) {
        clearTimeout(undoTimerRef.current)
      }
    }
  }, [])

  const periodTransactions = useMemo(() => {
    if (selectedMonth === 'all') return transactions
    return transactions.filter((item) => item.date.startsWith(selectedMonth))
  }, [transactions, selectedMonth])

  const summaryStats = useMemo(() => {
    let totalIncome = 0
    let totalExpense = 0
    let incomeCount = 0
    let expenseCount = 0
    const expenseByCategory = new Map()

    for (const item of periodTransactions) {
      if (item.type === 'income') {
        totalIncome += item.amount
        incomeCount += 1
      } else {
        totalExpense += item.amount
        expenseCount += 1
        expenseByCategory.set(
          item.category,
          (expenseByCategory.get(item.category) || 0) + item.amount
        )
      }
    }

    let topCategory = null
    if (totalExpense > 0) {
      let bestName = ''
      let bestAmount = 0
      for (const [name, amount] of expenseByCategory.entries()) {
        if (amount > bestAmount) {
          bestName = name
          bestAmount = amount
        }
      }
      if (bestName) {
        topCategory = {
          name: bestName,
          amount: bestAmount,
          percentage: Math.round((bestAmount / totalExpense) * 100),
        }
      }
    }

    return {
      totalIncome,
      totalExpense,
      incomeCount,
      expenseCount,
      topCategory,
    }
  }, [periodTransactions])

  const availableCategories = useMemo(() => {
    const names = new Set(periodTransactions.map((item) => item.category))
    return Array.from(names).sort((a, b) => a.localeCompare(b))
  }, [periodTransactions])

  const effectiveCategoryFilter =
    categoryFilter === 'all' || availableCategories.includes(categoryFilter)
      ? categoryFilter
      : 'all'

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = periodTransactions.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false
      if (
        effectiveCategoryFilter !== 'all' &&
        item.category !== effectiveCategoryFilter
      ) {
        return false
      }
      if (query) {
        const matchesTitle = item.title.toLowerCase().includes(query)
        const matchesCategory = item.category.toLowerCase().includes(query)
        const matchesNote = (item.note || '').toLowerCase().includes(query)
        const matchesMethod = (item.paymentMethod || '').toLowerCase().includes(query)
        if (!matchesTitle && !matchesCategory && !matchesNote && !matchesMethod) {
          return false
        }
      }
      return true
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'date-asc') {
        return a.date.localeCompare(b.date) || (a.createdAt || 0) - (b.createdAt || 0)
      }
      if (sortBy === 'amount-desc') {
        return b.amount - a.amount
      }
      if (sortBy === 'amount-asc') {
        return a.amount - b.amount
      }
      return b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0)
    })
  }, [
    periodTransactions,
    typeFilter,
    effectiveCategoryFilter,
    searchQuery,
    sortBy,
  ])

  const filteredNet = useMemo(() => {
    return filteredTransactions.reduce((acc, item) => {
      return item.type === 'income' ? acc + item.amount : acc - item.amount
    }, 0)
  }, [filteredTransactions])

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'all' ||
    effectiveCategoryFilter !== 'all' ||
    sortBy !== 'date-desc'

  function handleResetFilters() {
    setSearchQuery('')
    setTypeFilter('all')
    setCategoryFilter('all')
    setSortBy('date-desc')
  }

  function handleAddTransaction(newTransaction) {
    setTransactions((prev) => [newTransaction, ...prev])

    const txMonth = newTransaction.date.slice(0, 7)
    if (selectedMonth !== 'all' && txMonth !== selectedMonth) {
      setSelectedMonth(txMonth)
    }

    if (typeFilter !== 'all' && typeFilter !== newTransaction.type) {
      setTypeFilter('all')
    }
    if (
      effectiveCategoryFilter !== 'all' &&
      effectiveCategoryFilter !== newTransaction.category
    ) {
      setCategoryFilter('all')
    }
  }

  function handleDeleteTransaction(id) {
    const target = transactions.find((item) => item.id === id)
    if (!target) return

    setTransactions((prev) => prev.filter((item) => item.id !== id))
    setDeletedEntry(target)

    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current)
    }
    undoTimerRef.current = setTimeout(() => {
      setDeletedEntry(null)
    }, 5000)
  }

  function handleUndoDelete() {
    if (!deletedEntry) return
    setTransactions((prev) => [deletedEntry, ...prev])
    setDeletedEntry(null)
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current)
    }
  }

  function handleDismissUndo() {
    setDeletedEntry(null)
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current)
    }
  }

  function handleExportCsv() {
    const suffix = selectedMonth === 'all' ? 'all-months' : selectedMonth
    exportTransactionsToCsv(filteredTransactions, `ledgerly-${suffix}.csv`)
  }

  return (
    <div className="app-shell">
      <Header
        selectedMonth={selectedMonth}
        onMonthChange={setSelectedMonth}
        currency={currency}
        onCurrencyChange={setCurrency}
        onExportCsv={handleExportCsv}
        canExport={filteredTransactions.length > 0}
      />

      <main className="app-main">
        <SummaryCards
          selectedMonth={selectedMonth}
          totalIncome={summaryStats.totalIncome}
          totalExpense={summaryStats.totalExpense}
          incomeCount={summaryStats.incomeCount}
          expenseCount={summaryStats.expenseCount}
          topCategory={summaryStats.topCategory}
          currency={currency}
        />

        <div className="workspace-grid">
          <aside className="workspace-sidebar">
            <TransactionForm
              onAddTransaction={handleAddTransaction}
              currency={currency}
            />
          </aside>

          <div className="workspace-content">
            <AnalyticsCharts
              allTransactions={transactions}
              periodTransactions={periodTransactions}
              selectedMonth={selectedMonth}
              currency={currency}
            />

            <section className="panel ledger-panel" aria-label="Transaction history">
              <div className="panel-header ledger-header">
                <div>
                  <h2 className="panel-title">Transactions</h2>
                  <p className="panel-subtitle">
                    Showing {filteredTransactions.length} of{' '}
                    {periodTransactions.length}{' '}
                    {periodTransactions.length === 1 ? 'entry' : 'entries'}
                    {filteredTransactions.length > 0 && (
                      <>
                        {' '}
                        &middot; Net{' '}
                        <span
                          className={`mono ${
                            filteredNet >= 0 ? 'income-text' : 'expense-text'
                          }`}
                        >
                          {filteredNet >= 0 ? '+' : ''}
                          {formatCurrency(filteredNet, currency)}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <FilterBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                typeFilter={typeFilter}
                onTypeFilterChange={setTypeFilter}
                categoryFilter={effectiveCategoryFilter}
                onCategoryFilterChange={setCategoryFilter}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                onResetFilters={handleResetFilters}
                hasActiveFilters={hasActiveFilters}
                availableCategories={availableCategories}
              />

              <TransactionList
                transactions={filteredTransactions}
                totalInPeriod={periodTransactions.length}
                onDeleteTransaction={handleDeleteTransaction}
                currency={currency}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={handleResetFilters}
              />
            </section>
          </div>
        </div>
      </main>

      {deletedEntry && (
        <div className="undo-toast" role="status" aria-live="polite">
          <span>
            Removed <strong>{deletedEntry.title}</strong>
          </span>
          <div className="undo-toast-actions">
            <button
              type="button"
              className="undo-btn"
              onClick={handleUndoDelete}
            >
              <Undo2 size={14} />
              <span>Undo</span>
            </button>
            <button
              type="button"
              className="dismiss-toast-btn"
              onClick={handleDismissUndo}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
