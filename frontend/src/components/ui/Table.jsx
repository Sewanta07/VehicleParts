const Table = ({ columns, data, loading, className = '', containerClassName = '' }) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
        <p className="text-sm font-bold text-slate-500 animate-pulse">Retrieving encrypted data...</p>
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
        <p className="text-sm font-bold text-slate-500">No records found in the current ledger.</p>
      </div>
    )
  }

  return (
    <div className={`overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm ${containerClassName}`}>
      <table className={`w-full border-collapse text-sm text-left ${className}`}>
        <thead className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
          <tr>
            {columns.map((col, i) => (
              <th 
                key={i} 
                className="px-6 py-4 font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-[10px]"
              >
                {typeof col === 'string' ? col : col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {data.map((row, rowIndex) => (
            <tr 
              key={rowIndex}
              className="transition-colors duration-150 hover:bg-slate-50/50 dark:hover:bg-slate-800/50"
            >
              {columns.map((col, colIndex) => (
                <td key={colIndex} className="px-6 py-4 text-slate-700 dark:text-slate-300 font-medium">
                  {col.accessor ? col.accessor(row) : row[col.field || col]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const TableRow = ({ children, className = '', onClick }) => (
  <tr 
    onClick={onClick}
    className={`
      transition-colors duration-150 hover:bg-slate-50/50 dark:hover:bg-slate-800/50
      ${onClick ? 'cursor-pointer' : ''}
      ${className}
    `}
  >
    {children}
  </tr>
)

export const TableCell = ({ children, className = '' }) => (
  <td className={`px-6 py-4 text-slate-700 dark:text-slate-300 ${className}`}>
    {children}
  </td>
)

export default Table
