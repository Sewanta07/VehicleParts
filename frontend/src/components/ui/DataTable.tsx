import React from 'react';
import { ChevronUp, ChevronDown, MoreVertical } from 'lucide-react';

interface Column<T> {
  header: string;
  accessor?: keyof T | ((item: T) => React.ReactNode);
  accessorKey?: keyof T;
  cell?: (item: T, index?: number) => React.ReactNode;
  id?: string;
  className?: string;
  sortable?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  onRowClick?: (item: T) => void;
  emptyMessage?: string;
}

const DataTable = <T extends { id: number | string }>({ 
  columns, 
  data, 
  loading, 
  onRowClick,
  emptyMessage = "No data found."
}: DataTableProps<T>) => {
  if (loading) {
    return (
      <div className="w-full space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 w-full bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border flex flex-col items-center justify-center py-12 text-center shadow-sm">
        <p className="text-muted-foreground font-medium">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-muted border-b border-border">
            {columns.map((col, idx) => (
              <th 
                key={idx} 
                className={`px-6 py-4 text-[11px] uppercase tracking-widest font-bold text-muted-foreground ${col.className}`}
              >
                <div className="flex items-center gap-2">
                  {col.header}
                  {col.sortable && <ChevronDown className="w-3 h-3" />}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.map((item, rowIdx) => (
            <tr 
              key={item.id || rowIdx} 
              onClick={() => onRowClick?.(item)}
              className={`group hover:bg-muted/50 transition-colors cursor-pointer ${rowIdx % 2 === 1 ? 'bg-muted/20' : ''}`}
            >
              {columns.map((col, colIdx) => {
                const cellContent = col.cell 
                  ? col.cell(item, rowIdx)
                  : typeof col.accessor === 'function' 
                    ? col.accessor(item) 
                    : (item[(col.accessor || col.accessorKey) as keyof T] as React.ReactNode);

                return (
                  <td key={colIdx} className={`px-6 py-4 text-sm text-foreground font-medium ${col.className}`}>
                    {cellContent}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
