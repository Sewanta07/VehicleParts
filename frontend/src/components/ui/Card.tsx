import React, { ReactNode } from 'react'
import { motion, HTMLMotionProps } from 'framer-motion'
import { LucideIcon } from 'lucide-react'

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
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      whileHover={hover ? { y: -6 } : {}}
      className={`
        relative overflow-hidden rounded-radius-xl border border-border bg-card transition-all duration-300
        ${glass ? 'glass' : 'shadow-premium hover:shadow-elevated'}
        ${className}
      `}
      {...props}
    >
      {(title || Icon || action) && (
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div className="flex items-center gap-4">
            {Icon && (
              <div className="p-2.5 rounded-radius-md bg-primary/10 text-primary">
                <Icon size={20} />
              </div>
            )}
            <div>
              {title && <h3 className="text-lg font-bold text-foreground leading-none">{title}</h3>}
              {subtitle && <p className="text-sm text-muted-foreground mt-1.5">{subtitle}</p>}
            </div>
          </div>
          {action && <div className="flex items-center">{action}</div>}
        </div>
      )}
      <div className={`${padding ? 'p-6' : ''}`}>
        {children}
      </div>
    </motion.div>
  )
}

export default Card

