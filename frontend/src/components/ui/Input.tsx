import React, { useState, InputHTMLAttributes } from 'react'
import { Eye, EyeOff, LucideIcon } from 'lucide-react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: LucideIcon
  containerClassName?: string
}

const Input: React.FC<InputProps> = ({ 
  label, 
  error, 
  type = 'text', 
  icon: Icon, 
  className = '', 
  containerClassName = '',
  ...props 
}) => {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type

  return (
    <div className={`w-full ${containerClassName}`}>
      {label && (
        <label className="block text-sm font-semibold text-foreground mb-1.5 ml-1">
          {label}
        </label>
      )}
      <div className="relative group">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors duration-300">
            <Icon size={19} />
          </div>
        )}
        <input
          type={inputType}
          className={`
            w-full bg-card border border-border transition-all duration-300 outline-none rounded-md text-sm
            ${Icon ? 'pl-12' : 'pl-4'}
            ${isPassword ? 'pr-12' : 'pr-4'}
            py-3 text-foreground placeholder:text-muted-foreground/60
            ${error 
              ? 'border-destructive focus:border-destructive focus:ring-2 focus:ring-destructive/20' 
              : 'focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-muted-foreground/30'
            }
            ${className}
          `}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-300"
          >
            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-xs font-medium text-destructive ml-1">
          {error}
        </p>
      )}
    </div>
  )
}

export default Input

