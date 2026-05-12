import React, { useState, useEffect } from 'react'
import { Bell } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

import { useAuth } from '../../context/AuthContext'

const NotificationBell: React.FC = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [unreadCount, setUnreadCount] = useState(0)

  // Mock polling logic for unread count
  useEffect(() => {
    // In a real app, you would fetch from /api/notifications/unread-count
    setUnreadCount(0) 
    
    const interval = setInterval(() => {
      // Refresh count every 30s
    }, 30000)
    
    return () => clearInterval(interval)
  }, [])

  return (
    <button 
      onClick={() => {
        const role = user?.role?.toLowerCase() || 'customer'
        navigate(`/${role}/notifications`)
      }}
      className="relative p-2 rounded-xl bg-surface-2 hover:bg-surface-3 text-text transition-all duration-300 group"
    >
      <Bell size={20} className="group-hover:rotate-12 transition-transform" />
      
      <AnimatePresence>
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute top-1.5 right-1.5 w-4 h-4 bg-danger text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-surface shadow-sm"
          >
            {unreadCount}
          </motion.span>
        )}
      </AnimatePresence>
      
      {unreadCount > 0 && (
        <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-danger rounded-full animate-ping opacity-20" />
      )}
    </button>
  )
}

export default NotificationBell
