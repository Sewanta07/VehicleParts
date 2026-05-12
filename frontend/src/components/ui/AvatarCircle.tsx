import React from 'react'

interface AvatarCircleProps {
  name: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const AvatarCircle: React.FC<AvatarCircleProps> = ({ name, size = 'md', className = '' }) => {
  const getInitials = (n: string) => {
    return n.split(' ').map(part => part[0]).join('').toUpperCase().slice(0, 2)
  }

  const getColor = (n: string) => {
    const colors = [
      'bg-blue-500', 'bg-emerald-500', 'bg-orange-500', 
      'bg-rose-500', 'bg-purple-500', 'bg-amber-500', 
      'bg-teal-500', 'bg-indigo-500'
    ]
    let hash = 0
    for (let i = 0; i < n.length; i++) {
      hash = n.charCodeAt(i) + ((hash << 5) - hash)
    }
    return colors[Math.abs(hash) % colors.length]
  }

  const sizes = {
    sm: 'w-8 h-8 text-[10px]',
    md: 'w-10 h-10 text-xs',
    lg: 'w-16 h-16 text-lg',
    xl: 'w-24 h-24 text-2xl'
  }

  return (
    <div className={`
      ${sizes[size]} 
      ${getColor(name)} 
      rounded-full flex items-center justify-center text-white font-black shadow-inner
      ${className}
    `}>
      {getInitials(name)}
    </div>
  )
}

export default AvatarCircle
