import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

const Input = ({ 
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
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ml-0.5">
          {label}
        </label>
      )}
      <div className="relative group">
        {Icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors">
            <Icon size={18} />
          </div>
        )}
        <input
          type={inputType}
          className={`
            w-full bg-white dark:bg-slate-900 border-2 transition-all duration-200 outline-none rounded-xl text-sm
            ${Icon ? 'pl-11' : 'pl-4'}
            ${isPassword ? 'pr-11' : 'pr-4'}
            py-3 text-slate-900 dark:text-white
            ${error 
              ? 'border-danger focus:border-danger focus:ring-4 focus:ring-danger/10' 
              : 'border-border dark:border-border focus:border-primary focus:ring-4 focus:ring-primary/10'
            }
            ${className}
          `}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-500 ml-1 flex items-center gap-1">
          <span className="w-1 h-1 bg-red-500 rounded-full" />
          {error}
        </p>
      )}
    </div>
  )
}

export default Input
