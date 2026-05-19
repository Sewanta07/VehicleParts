import React, { useState } from 'react'
import { motion, AnimatePresence, Variants } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  Car, 
  ShieldCheck, 
  Zap, 
  BarChart3, 
  Users, 
  Package, 
  ArrowRight, 
  CheckCircle2,
  Menu,
  X,
  Star,
  Calendar,
  MessageSquare,
  ChevronRight,
  UserCircle
} from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

const Landing: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const fadeIn: Variants = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6, ease: "easeOut" }
  } as any

  const staggeredContainer: Variants = {
    initial: { opacity: 0 },
    whileInView: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1
      }
    },
    viewport: { once: true }
  } as any

  return (
    <div className="min-h-screen bg-background text-foreground font-sans overflow-x-hidden">
      {/* Premium Navbar */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110" style={{ background: '#FF5A1F', boxShadow: '0 4px 16px rgba(255,90,31,0.35)' }}>
              <Car className="text-white" size={24} strokeWidth={2.5} />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight leading-none">
                VEHICLE<span style={{ color: '#FF5A1F' }}>PARTS</span>
              </span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Management</span>
            </div>
          </Link>
          
          <div className="hidden md:flex items-center gap-10">
            {['Features', 'Solutions', 'Testimonials', 'FAQ'].map(item => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                className="text-sm font-bold text-muted-foreground hover:text-primary transition-all duration-300 relative group"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/customer/register">
              <Button>Get Started</Button>
            </Link>
          </div>

          <button className="md:hidden p-2 text-foreground" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-card border-b border-border overflow-hidden"
            >
              <div className="p-6 flex flex-col gap-5">
                {['Features', 'Solutions', 'Testimonials', 'FAQ'].map(item => (
                  <a 
                    key={item} 
                    href={`#${item.toLowerCase()}`} 
                    className="text-lg font-bold text-foreground hover:text-primary transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item}
                  </a>
                ))}
                <div className="flex flex-col gap-3 pt-4 border-t border-border">
                  <Link to="/login" className="w-full"><Button variant="outline" className="w-full">Sign In</Button></Link>
                  <Link to="/customer/register" className="w-full"><Button className="w-full">Get Started</Button></Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-40">
        {/* Background Accents */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none -z-10 overflow-hidden">
          <div className="absolute top-[15%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px] animate-pulse" />
          <div className="absolute top-[30%] right-[-10%] w-[400px] h-[400px] rounded-full bg-blue-500/5 blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-bold mb-8" style={{ background: 'rgba(255,90,31,0.10)', color: '#FF5A1F', border: '1px solid rgba(255,90,31,0.20)' }}
            >
              <Zap size={16} className="animate-pulse" />
              <span className="uppercase tracking-wider">Next-Gen Inventory Solutions</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl lg:text-7xl font-bold leading-[1.1] mb-8 tracking-tight"
            >
              Modernize Your <br/>
              <span className="text-primary italic">Automotive</span> Business.
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg lg:text-xl text-muted-foreground mb-12 leading-relaxed max-w-xl font-medium"
            >
              The premium SaaS platform designed specifically for vehicle parts management, real-time inventory, and seamless customer operations.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center gap-5"
            >
              <Link to="/customer/register" className="w-full sm:w-auto">
                <Button size="xl" className="w-full h-16 px-10 shadow-2xl shadow-primary/30">
                  Launch Dashboard <ArrowRight className="ml-2" size={20} />
                </Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button variant="outline" size="xl" className="w-full h-16 px-10 bg-white/50 backdrop-blur-sm">
                  Watch Demo
                </Button>
              </Link>
            </motion.div>

            {/* Stats Badge */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-16 flex items-center gap-10"
            >
              <div>
                <p className="text-3xl font-bold">12K+</p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Active Users</p>
              </div>
              <div className="w-[1px] h-10 bg-border" />
              <div>
                <p className="text-3xl font-bold">1.4M</p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Parts Tracked</p>
              </div>
              <div className="w-[1px] h-10 bg-border" />
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-muted flex items-center justify-center text-[10px] font-bold overflow-hidden">
                    <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="user" />
                  </div>
                ))}
                <div className="w-10 h-10 rounded-full border-2 border-background bg-primary flex items-center justify-center text-[10px] font-bold text-white">
                  +2k
                </div>
              </div>
            </motion.div>
          </div>

          {/* Hero Image Section */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative"
          >
            <div className="absolute inset-0 bg-primary/20 rounded-radius-xl blur-3xl -z-10 translate-x-10 translate-y-10 opacity-30" />
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/20 p-2 bg-white/10 backdrop-blur-sm">
              <img 
                src="/automotive_dashboard_hero_1778863978213.png"
                alt="Dashboard Preview" 
                className="rounded-xl w-full h-auto shadow-2xl transition-transform duration-700 hover:scale-[1.02]"
              />
              
              {/* Floating Element 1 */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-10 -left-10 p-5 rounded-radius-lg bg-card shadow-elevated border border-border hidden xl:block"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-success/10 text-success flex items-center justify-center">
                    <BarChart3 size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Daily Revenue</p>
                    <p className="text-xl font-bold">$12,450.00</p>
                  </div>
                </div>
              </motion.div>

              {/* Floating Element 2 */}
              <motion.div 
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-10 -right-10 p-5 rounded-radius-lg bg-secondary text-white shadow-elevated border border-white/10 hidden xl:block"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                    <Package size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-white/50 uppercase tracking-wider">Low Stock Alerts</p>
                    <p className="text-xl font-bold">24 Items</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-10 border-y border-border bg-white/50">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-center items-center gap-10 lg:gap-20 opacity-30 grayscale contrast-125">
          <span className="text-2xl font-black tracking-tighter">AUTOZONE</span>
          <span className="text-2xl font-black tracking-tighter">CARPARTS</span>
          <span className="text-2xl font-black tracking-tighter">NAPA AUTO</span>
          <span className="text-2xl font-black tracking-tighter">ADVANCE</span>
          <span className="text-2xl font-black tracking-tighter">MOBIL 1</span>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 bg-background relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <motion.h2 {...(fadeIn as any)} className="text-4xl lg:text-5xl font-bold mb-6 tracking-tight">
              Engineered for <span className="text-primary italic">Excellence.</span>
            </motion.h2>
            <motion.p {...(fadeIn as any)} transition={{ delay: 0.1 }} className="text-lg text-muted-foreground font-medium">
              Everything you need to manage a high-performance automotive business in one unified, cloud-native platform.
            </motion.p>
          </div>

          <motion.div 
            variants={staggeredContainer}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {[
              { icon: Package, title: 'Smart Inventory', desc: 'Automated stock tracking with AI-driven reordering alerts and multi-warehouse support.' },
              { icon: BarChart3, title: 'Deep Analytics', desc: 'Granular financial reporting, margin analysis, and sales projections at your fingertips.' },
              { icon: Users, title: 'Unified CRM', desc: 'Manage customer service history, vehicle records, and loyalty programs seamlessly.' },
              { icon: ShieldCheck, title: 'Bank-Grade Security', desc: 'Secure data encryption with role-based access control and detailed activity audit logs.' },
              { icon: Zap, title: 'Instant Billing', desc: 'Professional, automated invoicing system with integrated payment tracking and history.' },
              { icon: Calendar, title: 'Smart Booking', desc: 'An intuitive appointment calendar for service tracking and customer notifications.' }
            ].map((f, i) => (
              <motion.div key={i} variants={fadeIn}>
                <Card title={f.title} icon={f.icon} className="h-full group hover:border-primary/50 transition-colors duration-500">
                  <p className="text-muted-foreground leading-relaxed font-medium group-hover:text-foreground transition-colors duration-500">
                    {f.desc}
                  </p>
                  <div className="mt-6 flex items-center gap-2 text-primary font-bold text-sm opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-[-10px] group-hover:translate-x-0">
                    Learn More <ChevronRight size={16} />
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Solutions Section */}
      <section id="solutions" className="py-32 bg-slate-950 text-white relative overflow-hidden">
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] rounded-full blur-[150px] -z-0 translate-x-1/2 -translate-y-1/2" style={{ background: 'rgba(255,90,31,0.08)' }} />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <motion.div {...(fadeIn as any)}>
              <h2 className="text-4xl lg:text-5xl font-bold mb-8 tracking-tight leading-tight">
                A System Built for <br/> <span style={{ color: '#FF5A1F' }} className="italic">Every Workflow.</span>
              </h2>
              
              <div className="space-y-5">
                {[
                  { role: 'Administrators', desc: 'Full control over finances, staff performance, and global inventory strategy.', icon: ShieldCheck, features: ['Financial Reports', 'Staff Management', 'Vendor Control'], color: '#FF5A1F', glow: 'rgba(255,90,31,0.15)', badge: 'Admin' },
                  { role: 'Service Staff', desc: 'Fast-track workflows for point-of-sale, stock entry, and customer intake.', icon: Zap, features: ['Quick Invoicing', 'Customer Lookup', 'Sales History'], color: '#3B82F6', glow: 'rgba(59,130,246,0.15)', badge: 'Staff' },
                  { role: 'Customers', desc: 'Self-service portal for history tracking, appointments, and requests.', icon: UserCircle, features: ['Order History', 'Book Appointments', 'Part Requests'], color: '#10B981', glow: 'rgba(16,185,129,0.15)', badge: 'Customer' }
                ].map((item, i) => (
                  <div key={i} className="flex gap-5 p-6 rounded-2xl bg-white/5 hover:bg-white/10 transition-all duration-300 group border border-white/5" style={{ borderLeft: `3px solid ${item.color}` }}>
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform" style={{ background: item.glow }}>
                      <item.icon size={26} style={{ color: item.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-xl font-bold">{item.role}</h4>
                        <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full" style={{ background: item.glow, color: item.color }}>{item.badge}</span>
                      </div>
                      <p className="text-white/60 font-medium leading-relaxed mb-3">{item.desc}</p>
                      <div className="flex flex-wrap gap-2">
                        {item.features.map(f => (
                          <span key={f} className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white/5 border border-white/10" style={{ color: item.color }}>{f}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Role Dashboard Previews */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-white/5 backdrop-blur-md p-2"
            >
              <div className="bg-black/40 p-4 flex items-center justify-between">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/50" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                  <div className="w-3 h-3 rounded-full bg-green-500/50" />
                </div>
                <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Role Dashboards</span>
              </div>
              <div className="bg-slate-900 p-6 flex flex-col gap-4">
                {/* Admin */}
                <div className="rounded-xl p-4" style={{ background: 'rgba(255,90,31,0.07)', border: '1px solid rgba(255,90,31,0.2)' }}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: 'rgba(255,90,31,0.25)' }}>
                      <ShieldCheck size={14} style={{ color: '#FF5A1F' }} />
                    </div>
                    <span className="text-xs font-bold" style={{ color: '#FF5A1F' }}>Admin Portal</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {['Revenue', 'Stock', 'Staff'].map(l => (
                      <div key={l} className="h-9 rounded-lg flex items-center justify-center text-[10px] font-bold text-white/40" style={{ background: 'rgba(255,90,31,0.10)' }}>{l}</div>
                    ))}
                  </div>
                </div>
                {/* Staff */}
                <div className="rounded-xl p-4" style={{ background: 'rgba(59,130,246,0.07)', border: '1px solid rgba(59,130,246,0.2)' }}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.25)' }}>
                      <Zap size={14} style={{ color: '#3B82F6' }} />
                    </div>
                    <span className="text-xs font-bold" style={{ color: '#3B82F6' }}>Staff Portal</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {['Invoices', 'Customers', 'Reports'].map(l => (
                      <div key={l} className="h-9 rounded-lg flex items-center justify-center text-[10px] font-bold text-white/40" style={{ background: 'rgba(59,130,246,0.10)' }}>{l}</div>
                    ))}
                  </div>
                </div>
                {/* Customer */}
                <div className="rounded-xl p-4" style={{ background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.2)' }}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.25)' }}>
                      <UserCircle size={14} style={{ color: '#10B981' }} />
                    </div>
                    <span className="text-xs font-bold" style={{ color: '#10B981' }}>Customer Portal</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {['Orders', 'Bookings', 'Requests'].map(l => (
                      <div key={l} className="h-9 rounded-lg flex items-center justify-center text-[10px] font-bold text-white/40" style={{ background: 'rgba(16,185,129,0.10)' }}>{l}</div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-32 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <motion.h2 {...(fadeIn as any)} className="text-4xl font-bold tracking-tight mb-4">Trusted by the Professionals.</motion.h2>
            <motion.div {...(fadeIn as any)} transition={{ delay: 0.1 }} className="flex justify-center gap-1.5 text-primary">
              {[1, 2, 3, 4, 5].map(i => <Star key={i} size={20} fill="currentColor" />)}
            </motion.div>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            {[
              { name: 'Sarah Jenkins', role: 'Owner, Precision Auto', text: 'VehicleParts transformed how we handle our massive inventory. The real-time tracking is flawlessly accurate.' },
              { name: 'Marcus Chen', role: 'Operations, TurboHub', text: 'The staff dashboard is so intuitive. We reduced our invoice processing time by over 40% in the first month.' },
              { name: 'David Miller', role: 'Fleet Manager', text: 'Being able to track service history across our entire fleet from my phone is a game changer for maintenance.' }
            ].map((t, i) => (
              <motion.div 
                key={i} 
                {...(fadeIn as any)} 
                transition={{ delay: i * 0.1 }} 
                className="p-10 rounded-radius-xl bg-card border border-border shadow-premium hover:shadow-elevated transition-all duration-500"
              >
                <MessageSquare className="text-primary/20 mb-8" size={40} />
                <p className="text-lg text-foreground italic mb-10 font-medium leading-relaxed">"{t.text}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-muted border border-border overflow-hidden">
                    <img src={`https://i.pravatar.cc/150?u=${t.name}`} alt={t.name} />
                  </div>
                  <div>
                    <h5 className="font-bold text-foreground leading-none">{t.name}</h5>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1.5">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-6 pb-40">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-7xl mx-auto rounded-radius-xl bg-slate-950 overflow-hidden relative p-16 lg:p-32 text-center shadow-elevated"
        >
          {/* Background Decor */}
          <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary rounded-full blur-[150px] translate-x-1/3 -translate-y-1/3" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600 rounded-full blur-[150px] -translate-x-1/3 translate-y-1/3" />
          </div>

          <div className="relative z-10">
            <h2 className="text-5xl lg:text-7xl font-bold text-white mb-8 tracking-tight">Drive Your <br/> <span className="text-primary">Business</span> Forward.</h2>
            <p className="text-xl lg:text-2xl text-white/60 mb-12 max-w-2xl mx-auto font-medium leading-relaxed">Join the high-performance network of automotive professionals today.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
              <Link to="/customer/register" className="w-full sm:w-auto">
                <Button size="xl" className="w-full h-16 px-12 shadow-2xl shadow-primary/30">Get Started Now</Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button variant="outline" size="xl" className="w-full h-16 px-12 text-white border-white/20 hover:bg-white/10">View Pricing</Button>
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-10 text-white/40 font-bold text-xs uppercase tracking-[0.2em]">
              <span className="flex items-center gap-2"><CheckCircle2 size={16} /> No Credit Card</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={16} /> 14-Day Trial</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={16} /> Full Support</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-border bg-card">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-16 mb-20">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#FF5A1F', boxShadow: '0 4px 12px rgba(255,90,31,0.25)' }}>
                  <Car className="text-white" size={24} />
                </div>
                <span className="text-2xl font-bold tracking-tight">VEHICLE<span style={{ color: '#FF5A1F' }}>PARTS</span></span>
              </div>
              <p className="text-muted-foreground font-medium leading-relaxed max-w-sm mb-10 text-lg">
                The global standard in high-performance automotive inventory and operational management systems.
              </p>
              <div className="flex gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full bg-muted hover:bg-primary transition-colors flex items-center justify-center cursor-pointer group">
                    <div className="w-5 h-5 bg-muted-foreground group-hover:bg-white transition-colors rounded-sm" />
                  </div>
                ))}
              </div>
            </div>

            {[
              { title: 'Product', links: ['Dashboard', 'Inventory', 'Analytics', 'Invoicing'] },
              { title: 'Resources', links: ['Documentation', 'API Reference', 'Community', 'Support'] },
              { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Security'] }
            ].map((col, i) => (
              <div key={i}>
                <h5 className="font-bold text-foreground mb-8 uppercase tracking-[0.15em] text-[11px]">{col.title}</h5>
                <ul className="space-y-4">
                  {col.links.map(link => (
                    <li key={link}>
                      <a href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-all duration-300">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          <div className="pt-10 border-t border-border flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest italic opacity-50">Precision Performance Management.</p>
            <p className="text-sm font-bold text-muted-foreground">© 2026 VehicleParts Systems Global Inc. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing


