import React from 'react'
import { LucideIcon } from 'lucide-react'
import Button from './Button'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  message: string
  actionLabel?: string
  onAction?: () => void
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  message,
  actionLabel,
  onAction
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-surface-2/30 rounded-2xl border border-dashed border-border">
      <div className="w-20 h-20 bg-surface-3 text-text-muted rounded-full flex items-center justify-center mb-6">
        <Icon size={40} strokeWidth={1.5} />
      </div>
      <h3 className="text-xl font-display font-bold text-text mb-2 tracking-tight">{title}</h3>
      <p className="text-text-muted max-w-sm mb-8 leading-relaxed">
        {message}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} icon={Icon}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export default EmptyState
