import { useState } from 'react'
import { Link } from 'react-router-dom'

const Landing = () => {
  const [hoveredRole, setHoveredRole] = useState(null)
  const [hoveredFeature, setHoveredFeature] = useState(null)

  const colors = {
    primary: '#4F46E5',
    secondary: '#7C3AED',
    accent: '#06B6D4',
    lightBg: '#F9FAFB',
    border: '#E5E7EB',
    text: '#1F2937',
    textLight: '#6B7280',
    danger: '#EF4444'
  }

  // Navbar
  const Navbar = () => (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: '#FFFFFF',
      borderBottom: `1px solid ${colors.border}`,
      backdropFilter: 'blur(10px)',
      backgroundColor: 'rgba(255, 255, 255, 0.95)'
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: colors.primary }}>
          ⚙️ VehicleParts Pro
        </div>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <a href="#home" style={{ textDecoration: 'none', color: colors.text, fontWeight: 600 }}>Home</a>
          <a href="#features" style={{ textDecoration: 'none', color: colors.text, fontWeight: 600 }}>Features</a>
          <Link to="/login" style={{
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            border: `2px solid ${colors.primary}`,
            borderRadius: '0.5rem',
            color: colors.primary,
            fontWeight: 700,
            transition: 'all 0.3s ease'
          }}>
            Login
          </Link>
          <Link to="/customer/register" style={{
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            background: colors.primary,
            color: 'white',
            borderRadius: '0.5rem',
            fontWeight: 700,
            transition: 'all 0.3s ease'
          }}>
            Register
          </Link>
        </div>
      </div>
    </nav>
  )

  // Hero Section
  const Hero = () => (
    <section id="home" style={{
      background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 50%, #6D28D9 100%)`,
      color: 'white',
      padding: '6rem 2rem',
      textAlign: 'center',
      minHeight: '600px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <h1 style={{
        fontSize: '3.5rem',
        fontWeight: 'bold',
        marginBottom: '1rem',
        lineHeight: 1.2,
        color: '#FFFFFF'
      }}>
        Manage Your Vehicle Parts Business with Ease
      </h1>
      <p style={{
        fontSize: '1.3rem',
        marginBottom: '2rem',
        maxWidth: '600px',
        color: '#FFFFFF',
        lineHeight: 1.6,
        fontWeight: 500
      }}>
        Complete inventory, sales, and customer management system for vehicle parts dealers. Streamline operations, boost sales, and gain insights.
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/customer/register" style={{
          padding: '0.75rem 2rem',
          background: 'white',
          color: colors.primary,
          textDecoration: 'none',
          borderRadius: '0.5rem',
          fontWeight: 'bold',
          fontSize: '1rem',
          transition: 'transform 0.2s, box-shadow 0.2s',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          cursor: 'pointer'
        }}>
          Get Started Free
        </Link>
        <Link to="/login" style={{
          padding: '0.75rem 2rem',
          background: 'transparent',
          color: 'white',
          textDecoration: 'none',
          border: '2px solid white',
          borderRadius: '0.5rem',
          fontWeight: 'bold',
          fontSize: '1rem',
          transition: 'all 0.3s ease',
          cursor: 'pointer'
        }}>
          Sign In
        </Link>
      </div>
      <div style={{
        marginTop: '4rem',
        background: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '1rem',
        padding: '2rem',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        maxWidth: '800px'
      }}>
        <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: 600, color: '#FFFFFF' }}>Dashboard Preview</p>
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '0.5rem',
          padding: '2rem',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          fontSize: '2rem',
          color: '#FFFFFF',
          fontWeight: 500
        }}>
          📊 System Dashboard & Analytics
        </div>
      </div>
    </section>
  )

  // User Roles Section
  const roles = [
    {
      title: 'Admin',
      icon: '👨‍💼',
      color: colors.primary,
      features: ['Full system control', 'Staff management', 'Financial reports']
    },
    {
      title: 'Staff',
      icon: '👨‍🔧',
      color: colors.accent,
      features: ['Create invoices', 'Register customers', 'Manage inventory']
    },
    {
      title: 'Customer',
      icon: '👤',
      color: '#10B981',
      features: ['View purchase history', 'Track orders', 'Loyalty discounts']
    }
  ]

  const UserRoles = () => (
    <section style={{
      padding: '4rem 2rem',
      background: colors.lightBg,
      maxWidth: '1280px',
      margin: '0 auto'
    }}>
      <h2 style={{
        fontSize: '2.5rem',
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: '3rem',
        color: colors.text
      }}>
        Designed for All User Roles
      </h2>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '2rem'
      }}>
        {roles.map((role, idx) => (
          <div
            key={idx}
            onMouseEnter={() => setHoveredRole(idx)}
            onMouseLeave={() => setHoveredRole(null)}
            style={{
              background: 'white',
              borderRadius: '1rem',
              padding: '2rem',
              boxShadow: hoveredRole === idx ? '0 20px 25px rgba(0,0,0,0.1)' : '0 4px 6px rgba(0,0,0,0.07)',
              border: `2px solid transparent`,
              borderColor: hoveredRole === idx ? role.color : colors.border,
              transition: 'all 0.3s ease',
              transform: hoveredRole === idx ? 'translateY(-5px)' : 'translateY(0)',
              cursor: 'pointer'
            }}
          >
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{role.icon}</div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', color: colors.text }}>
              {role.title}
            </h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {role.features.map((feature, i) => (
                <li key={i} style={{
                  marginBottom: '0.75rem',
                  color: colors.textLight,
                  paddingLeft: '1.5rem',
                  position: 'relative',
                  fontWeight: 500
                }}>
                  <span style={{ position: 'absolute', left: 0, color: role.color, fontWeight: 'bold' }}>✓</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )

  // Features Section
  const features = [
    { icon: '📦', title: 'Inventory Management', desc: 'Track stock levels, monitor low inventory alerts' },
    { icon: '💰', title: 'Sales Tracking', desc: 'Record and manage all transactions and invoices' },
    { icon: '📊', title: 'Advanced Reports', desc: 'Financial and performance analytics' },
    { icon: '🤖', title: 'Smart Predictions', desc: 'AI-powered demand forecasting' },
    { icon: '📅', title: 'Appointment Booking', desc: 'Schedule customer service appointments' },
    { icon: '📧', title: 'Email Notifications', desc: 'Automated alerts and customer communications' },
    { icon: '🎁', title: 'Loyalty Program', desc: 'Build customer retention with rewards' },
    { icon: '🔐', title: 'Secure Access', desc: 'Role-based permissions and data protection' }
  ]

  const Features = () => (
    <section id="features" style={{
      padding: '4rem 2rem',
      maxWidth: '1280px',
      margin: '0 auto'
    }}>
      <h2 style={{
        fontSize: '2.5rem',
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: '1rem',
        color: colors.text
      }}>
        Powerful Features
      </h2>
      <p style={{
        textAlign: 'center',
        fontSize: '1.1rem',
        color: colors.textLight,
        marginBottom: '3rem',
        maxWidth: '600px',
        margin: '0 auto 3rem',
        fontWeight: 500
      }}>
        Everything you need to run a successful vehicle parts business
      </p>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '2rem'
      }}>
        {features.map((feature, idx) => (
          <div
            key={idx}
            onMouseEnter={() => setHoveredFeature(idx)}
            onMouseLeave={() => setHoveredFeature(null)}
            style={{
              background: 'white',
              borderRadius: '0.75rem',
              padding: '2rem',
              boxShadow: hoveredFeature === idx ? '0 10px 15px rgba(0,0,0,0.1)' : '0 2px 4px rgba(0,0,0,0.05)',
              border: `1px solid ${colors.border}`,
              transition: 'all 0.3s ease',
              transform: hoveredFeature === idx ? 'translateY(-4px)' : 'translateY(0)'
            }}
          >
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{feature.icon}</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '0.5rem', color: colors.text }}>
              {feature.title}
            </h3>
            <p style={{ color: colors.textLight, fontSize: '0.95rem', lineHeight: 1.5, fontWeight: 500 }}>
              {feature.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  )

  // How It Works Section
  const HowItWorks = () => (
    <section style={{
      padding: '4rem 2rem',
      background: colors.lightBg,
      maxWidth: '1280px',
      margin: '0 auto'
    }}>
      <h2 style={{
        fontSize: '2.5rem',
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: '3rem',
        color: colors.text
      }}>
        How It Works
      </h2>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '2rem',
        position: 'relative'
      }}>
        {[
          { step: '1', title: 'Sign Up', desc: 'Create your account in seconds' },
          { step: '2', title: 'Setup', desc: 'Configure your business details' },
          { step: '3', title: 'Manage', desc: 'Start managing inventory & sales' },
          { step: '4', title: 'Grow', desc: 'Track performance and grow revenue' }
        ].map((item, idx) => (
          <div key={idx} style={{ textAlign: 'center' }}>
            <div style={{
              width: '60px',
              height: '60px',
              background: colors.primary,
              color: 'white',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 'bold',
              margin: '0 auto 1rem'
            }}>
              {item.step}
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '0.5rem', color: colors.text }}>
              {item.title}
            </h3>
            <p style={{ color: colors.textLight, fontSize: '0.95rem', fontWeight: 500 }}>
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  )

  const CTA = () => (
    <section style={{
      padding: '4rem 2rem',
      background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)`,
      color: 'white',
      textAlign: 'center',
      maxWidth: '1280px',
      margin: '0 auto',
      borderRadius: '1rem'
    }}>
      <h2 style={{
        fontSize: '2.5rem',
        fontWeight: 'bold',
        marginBottom: '1rem',
        color: '#FFFFFF'
      }}>
        Ready to Grow Your Business?
      </h2>
      <p style={{
        fontSize: '1.1rem',
        marginBottom: '2rem',
        color: '#FFFFFF',
        fontWeight: 500
      }}>
        Join hundreds of vehicle parts businesses using VehicleParts Pro
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/customer/register" style={{
          padding: '0.75rem 2rem',
          background: 'white',
          color: colors.primary,
          textDecoration: 'none',
          borderRadius: '0.5rem',
          fontWeight: 'bold',
          fontSize: '1rem',
          transition: 'all 0.3s ease'
        }}>
          Start Free Trial
        </Link>
        <Link to="/login" style={{
          padding: '0.75rem 2rem',
          background: 'transparent',
          color: 'white',
          textDecoration: 'none',
          border: '2px solid white',
          borderRadius: '0.5rem',
          fontWeight: 'bold',
          fontSize: '1rem',
          transition: 'all 0.3s ease'
        }}>
          Sign In
        </Link>
      </div>
    </section>
  )

  // Footer
  const Footer = () => (
    <footer style={{
      background: colors.text,
      color: 'white',
      padding: '3rem 2rem 1rem',
      marginTop: '3rem'
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '2rem',
        marginBottom: '2rem'
      }}>
        <div>
          <h4 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '1rem', color: '#FFFFFF' }}>VehicleParts Pro</h4>
          <p style={{ fontSize: '0.9rem', color: '#D1D5DB', fontWeight: 500 }}>The complete solution for vehicle parts management</p>
        </div>
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '1rem', color: '#FFFFFF' }}>Product</h4>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '0.5rem' }}><a href="#features" style={{ color: '#D1D5DB', textDecoration: 'none', fontWeight: 500 }}>Features</a></li>
            <li style={{ marginBottom: '0.5rem' }}><a href="/" style={{ color: '#D1D5DB', textDecoration: 'none', fontWeight: 500 }}>Pricing</a></li>
          </ul>
        </div>
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '1rem', color: '#FFFFFF' }}>Company</h4>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '0.5rem' }}><a href="/" style={{ color: '#D1D5DB', textDecoration: 'none', fontWeight: 500 }}>About</a></li>
            <li style={{ marginBottom: '0.5rem' }}><a href="/" style={{ color: '#D1D5DB', textDecoration: 'none', fontWeight: 500 }}>Contact</a></li>
          </ul>
        </div>
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '1rem', color: '#FFFFFF' }}>Follow Us</h4>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '1.5rem' }}>
            <a href="#" style={{ textDecoration: 'none', opacity: 0.8 }}>📱</a>
            <a href="#" style={{ textDecoration: 'none', opacity: 0.8 }}>💼</a>
            <a href="#" style={{ textDecoration: 'none', opacity: 0.8 }}>🐦</a>
          </div>
        </div>
      </div>
      <div style={{
        borderTop: `1px solid rgba(255, 255, 255, 0.2)`,
        paddingTop: '1.5rem',
        textAlign: 'center',
        color: '#9CA3AF',
        fontSize: '0.9rem',
        fontWeight: 500
      }}>
        <p>© 2026 VehicleParts Pro. All rights reserved.</p>
      </div>
    </footer>
  )

  return (
    <div style={{ background: 'white', minHeight: '100vh' }}>
      <Navbar />
      <Hero />
      <UserRoles />
      <Features />
      <HowItWorks />
      <CTA />
      <Footer />
    </div>
  )
}

export default Landing
