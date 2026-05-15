import React from 'react';

interface Column {
  header?: string;
  field?: string;
  accessor?: (row: any) => React.ReactNode;
}

interface TableProps {
  columns: (string | Column)[];
  data: any[];
  loading?: boolean;
  className?: string;
  containerClassName?: string;
}

const Table: React.FC<TableProps> = ({ columns, data, loading, className = '', containerClassName = '' }) => {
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
              {columns.map((col, colIndex) => {
                const column = typeof col === 'string' ? { field: col } as Column : col;
                return (
                  <td key={colIndex} className="px-6 py-4 text-slate-700 dark:text-slate-300 font-medium">
                    {column.accessor ? column.accessor(row) : row[column.field || '']}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface TableRowProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const TableRow: React.FC<TableRowProps> = ({ children, className = '', onClick }) => (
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

interface TableCellProps {
  children: React.ReactNode;
  className?: string;
}

export const TableCell: React.FC<TableCellProps> = ({ children, className = '' }) => (
  <td className={`px-6 py-4 text-slate-700 dark:text-slate-300 ${className}`}>
    {children}
  </td>
)

export default Table
