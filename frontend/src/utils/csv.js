const escapeCsvValue = (value) => {
  const text = value == null ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

export const downloadCsv = ({ filename, title, metadata = [], headers = [], rows = [] }) => {
  const lines = []

  if (title) {
    lines.push([escapeCsvValue(title)])
  }

  if (metadata.length > 0) {
    metadata.forEach(([label, value]) => {
      lines.push([escapeCsvValue(label), escapeCsvValue(value)].join(','))
    })
    lines.push('')
  }

  if (headers.length > 0) {
    lines.push(headers.map(escapeCsvValue).join(','))
  }

  rows.forEach(row => {
    lines.push(row.map(escapeCsvValue).join(','))
  })

  const blob = new Blob([`\ufeff${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(url)
}