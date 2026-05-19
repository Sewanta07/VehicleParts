import React, { ReactNode } from 'react'
import { motion, HTMLMotionProps } from 'framer-motion'
import { LucideIcon } from 'lucide-react'

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children?: ReactNode
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'warning'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  loading?: boolean
  icon?: LucideIcon
  iconPosition?: 'left' | 'right'
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  loading = false, 
  icon: Icon,
  iconPosition = 'left',
  ...props 
}) => {
  const baseStyles = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed'
  
  const variants = {
    primary: 'text-white shadow-lg hover:opacity-90 hover:shadow-xl',
    secondary: 'bg-slate-900 text-white shadow-lg hover:bg-slate-800',
    outline: 'border-2 border-slate-200 bg-transparent text-slate-800 hover:border-orange-500 hover:text-orange-500',
    ghost: 'text-slate-500 hover:bg-slate-100 hover:text-slate-900',
    danger: 'bg-red-500 text-white shadow-lg hover:bg-red-600',
    success: 'bg-emerald-500 text-white shadow-lg hover:bg-emerald-600',
    warning: 'bg-amber-500 text-white shadow-lg hover:bg-amber-600'
  }

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: { background: '#FF5A1F', boxShadow: '0 4px 16px rgba(255,90,31,0.25)' },
    secondary: {}, outline: {}, ghost: {}, danger: {}, success: {}, warning: {}
  }

  const sizes = {
    sm: 'px-3.5 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
    xl: 'px-9 py-4 text-lg'
  }

  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      style={variantStyles[variant]}
      disabled={loading}
      {...props}
    >
      {loading ? (
        <div className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="opacity-80">Loading...</span>
        </div>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon size={size === 'sm' ? 14 : 18} className="shrink-0" />}
          <span className="whitespace-nowrap">{children}</span>
          {Icon && iconPosition === 'right' && <Icon size={size === 'sm' ? 14 : 18} className="shrink-0" />}
        </>
      )}
    </motion.button>
  )
}

export default Button

