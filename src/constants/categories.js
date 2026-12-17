export const EXPENSE_CATEGORIES = [
  { name: 'Food & Dining', color: '#0a0a0a' },
  { name: 'Groceries', color: '#262626' },
  { name: 'Housing & Rent', color: '#404040' },
  { name: 'Utilities', color: '#525252' },
  { name: 'Transportation', color: '#6b6b6b' },
  { name: 'Shopping', color: '#828282' },
  { name: 'Healthcare', color: '#999999' },
  { name: 'Entertainment', color: '#b0b0b0' },
  { name: 'Education', color: '#c4c4c4' },
  { name: 'Travel', color: '#d8d8d8' },
  { name: 'Other', color: '#ebebeb' },
]

export const INCOME_CATEGORIES = [
  { name: 'Salary', color: '#0a0a0a' },
  { name: 'Freelance', color: '#2e2e2e' },
  { name: 'Business', color: '#4d4d4d' },
  { name: 'Investments', color: '#6e6e6e' },
  { name: 'Gift', color: '#8f8f8f' },
  { name: 'Refund', color: '#b5b5b5' },
  { name: 'Other', color: '#d9d9d9' },
]

export const PAYMENT_METHODS = [
  'UPI',
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
  'Cash',
]

export const CURRENCY_OPTIONS = [
  { code: 'INR', locale: 'en-IN', label: 'INR (₹)' },
  { code: 'USD', locale: 'en-US', label: 'USD ($)' },
  { code: 'EUR', locale: 'de-DE', label: 'EUR (€)' },
  { code: 'GBP', locale: 'en-GB', label: 'GBP (£)' },
]

export const ALL_CATEGORY_NAMES = Array.from(
  new Set([
    ...EXPENSE_CATEGORIES.map((item) => item.name),
    ...INCOME_CATEGORIES.map((item) => item.name),
  ])
)

export const CATEGORY_COLOR_MAP = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].reduce(
  (acc, item) => {
    if (!acc[item.name]) {
      acc[item.name] = item.color
    }
    return acc
  },
  {}
)
