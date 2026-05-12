import React from 'react'
import { useAuth } from '../context/AuthContext'
import AdminLayout from './AdminLayout'
import StaffLayout from './StaffLayout'
import CustomerLayout from './CustomerLayout'

interface LayoutProps {
  children: React.ReactNode
  title?: string
  subtitle?: string
}

const Layout: React.FC<LayoutProps> = ({ children, title, subtitle }) => {
  const { user } = useAuth()

  // Determine which layout to use based on role
  if (user?.role === 'Admin') {
    return <AdminLayout>{children}</AdminLayout>
  }

  if (user?.role === 'Staff') {
    return <StaffLayout>{children}</StaffLayout>
  }

  // Default to Customer layout for customers or guests
  return <CustomerLayout>{children}</CustomerLayout>
}

export default Layout
