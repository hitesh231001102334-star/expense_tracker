const STORAGE_KEY = 'ledgerly_transactions_v1'
const CURRENCY_KEY = 'ledgerly_currency_v1'

export function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.amount === 'number' &&
        (item.type === 'expense' || item.type === 'income') &&
        typeof item.category === 'string' &&
        typeof item.date === 'string'
    )
  } catch {
    return []
  }
}

export function saveTransactions(transactions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
  } catch {
    return
  }
}

export function loadCurrency() {
  try {
    return localStorage.getItem(CURRENCY_KEY) || 'INR'
  } catch {
    return 'INR'
  }
}

export function saveCurrency(currencyCode) {
  try {
    localStorage.setItem(CURRENCY_KEY, currencyCode)
  } catch {
    return
  }
}
