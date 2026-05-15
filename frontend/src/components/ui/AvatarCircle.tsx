import React from 'react';

interface AvatarCircleProps {
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const AvatarCircle: React.FC<AvatarCircleProps> = ({ name = 'User', size = 'md', className = '' }) => {
  const getInitials = (str: string) => {
    if (!str) return '?';
    return str
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getColorFromName = (str: string) => {
    if (!str) return 'bg-brand';
    const colors = [
      'bg-brand',
      'bg-info',
      'bg-success',
      'bg-warning',
      'bg-indigo-500',
      'bg-purple-500',
      'bg-rose-500',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const sizes = {
    sm: 'w-7 h-7 text-[10px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-13 h-13 text-base',
    xl: 'w-18 h-18 text-xl',
  };

  return (
    <div className={`flex items-center justify-center rounded-full font-bold text-white shadow-sm shrink-0 ${sizes[size]} ${getColorFromName(name)} ${className}`}>
      {getInitials(name)}
    </div>
  );
};

export default AvatarCircle;
