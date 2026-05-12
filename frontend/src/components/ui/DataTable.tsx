import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Column {
  header: string
  accessor: string | ((row: any) => React.ReactNode)
}

interface DataTableProps {
  columns: Column[]
  data: any[]
  loading?: boolean
  emptyMessage?: string
}

const DataTable: React.FC<DataTableProps> = ({ 
  columns, 
  data, 
  loading = false, 
  emptyMessage = 'No data available.' 
}) => {
  return (
    <div className="w-full overflow-hidden rounded-lg border border-border">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-2 border-b border-border">
              {columns.map((col, idx) => (
                <th 
                  key={idx} 
                  className="px-6 py-4 text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-surface">
            <AnimatePresence mode="popLayout">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={`skeleton-${i}`} className="animate-pulse">
                    {columns.map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 bg-surface-2 rounded w-3/4"></div>
                      </td>
                    ))}
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center text-text-muted italic">
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                data.map((row, i) => (
                  <motion.tr 
                    key={row.id || i}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="hover:bg-surface-2 transition-colors duration-200"
                  >
                    {columns.map((col, j) => (
                      <td key={j} className="px-6 py-4 text-sm text-text font-medium">
                        {typeof col.accessor === 'function' 
                          ? col.accessor(row) 
                          : row[col.accessor]}
                      </td>
                    ))}
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default DataTable
