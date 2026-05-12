import React, { ReactNode } from 'react'
import { motion, HTMLMotionProps } from 'framer-motion'
import { LucideIcon } from 'lucide-react'

// Omit standard children to avoid conflict with ReactNode
interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children?: ReactNode
  title?: string
  subtitle?: string
  icon?: LucideIcon
  action?: ReactNode
  glass?: boolean
  hover?: boolean
  padding?: boolean
}

const Card: React.FC<CardProps> = ({ 
  children, 
  title, 
  subtitle, 
  icon: Icon,
  action,
  className = '', 
  glass = false, 
  hover = true,
  padding = true,
  ...props 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={hover ? { y: -4, boxShadow: 'var(--shadow-lg)' } : {}}
      className={`
        relative overflow-hidden rounded-2xl border border-border dark:border-border-hover bg-card dark:bg-card transition-all duration-300
        ${glass ? 'glass' : 'shadow-sm'}
        ${className}
      `}
      {...props}
    >
      {(title || Icon || action) && (
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="p-2 rounded-lg bg-primary-light dark:bg-primary/10 text-primary">
                <Icon size={20} />
              </div>
            )}
            <div>
              {title && <h3 className="text-base font-bold text-text-primary dark:text-text-primary leading-none">{title}</h3>}
              {subtitle && <p className="text-xs text-text-secondary dark:text-text-muted mt-1">{subtitle}</p>}
            </div>
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className={`${padding ? 'p-6' : ''}`}>
        {children as ReactNode}
      </div>
    </motion.div>
  )
}

export default Card
