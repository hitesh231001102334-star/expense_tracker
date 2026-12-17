function escapeCsvCell(value) {
  const text = String(value ?? '')
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function exportTransactionsToCsv(transactions, filename) {
  if (!transactions.length) return

  const headers = ['Date', 'Type', 'Title', 'Category', 'Payment Method', 'Amount', 'Note']
  const rows = transactions.map((item) => [
    item.date,
    item.type === 'income' ? 'Income' : 'Expense',
    item.title,
    item.category,
    item.paymentMethod || '',
    item.amount.toFixed(2),
    item.note || '',
  ])

  const csvBody = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n')

  const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
