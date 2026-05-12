import { motion } from 'framer-motion'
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
  MessageSquare
} from 'lucide-react'
import { useState } from 'react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

const Landing = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 font-['Inter'] selection:bg-primary-light selection:text-primary">
      {/* Navbar */}

      <nav className="fixed top-0 w-full z-50 glass border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Car className="text-white" size={22} />
            </div>
            <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight select-none">VehicleParts</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors">Features</a>
            <a href="#solutions" className="text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors">Solutions</a>
            <a href="#testimonials" className="text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors">Testimonials</a>
            <a href="#faq" className="text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors">FAQ</a>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/customer/register">
              <Button>Get Started Free</Button>
            </Link>
          </div>
          <button className="md:hidden text-slate-600 dark:text-slate-400" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Toggle menu">
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-4 shadow-xl"
          >
            {['Features', 'Solutions', 'Testimonials', 'FAQ'].map(item => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-lg font-bold text-slate-900 dark:text-white" onClick={() => setIsMenuOpen(false)}>
                {item}
              </a>
            ))}
            <div className="flex flex-col gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Link to="/login" className="w-full"><Button variant="secondary" className="w-full">Sign In</Button></Link>
              <Link to="/customer/register" className="w-full"><Button className="w-full">Get Started Free</Button></Link>
            </div>
          </motion.div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background Decor */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-orange-500/10 blur-[120px]" />
          <div className="absolute top-[20%] right-[-5%] w-[30%] h-[30%] rounded-full bg-blue-500/5 blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-light dark:bg-primary/10 text-primary text-sm font-bold mb-8 border border-primary/20"
            >
              <Zap size={14} />
              <span>Modern Car Parts Management</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl lg:text-7xl font-black text-slate-900 dark:text-white leading-[1.1] mb-8 tracking-tight"
            >
              The complete system for <br/>
              <span className="text-gradient">Vehicle Parts & Inventory.</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg lg:text-xl text-slate-600 dark:text-slate-400 mb-12 leading-relaxed max-w-2xl mx-auto font-medium"
            >
              Manage stock, generate invoices, and handle customer services with a professional platform designed for modern automotive businesses.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/customer/register">
                <Button size="lg" className="w-full sm:w-auto h-14 px-10 text-lg shadow-xl shadow-orange-500/20">
                  Open Dashboard <ArrowRight className="ml-2" size={20} />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto h-14 px-10 text-lg">
                  View Live Demo
                </Button>
              </Link>
            </motion.div>

            {/* Social Proof */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-16 pt-16 border-t border-slate-100 dark:border-slate-800"
            >
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-8">Trusted by industry leaders</p>
              <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-16 opacity-40 grayscale">
                <span className="text-2xl font-black text-slate-900 dark:text-white">AUTOZONE</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white">CARPARTS</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white">NAPA</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white">ADVANCE</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-slate-900 overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-12 relative z-10">
          {[
            { label: 'Active Users', value: '12K+' },
            { label: 'Parts Managed', value: '1.4M' },
            { label: 'Transactions', value: '$85M' },
            { label: 'Countries', value: '24' }
          ].map((stat, i) => (
            <motion.div key={i} {...fadeIn} transition={{ delay: i * 0.1 }} className="text-center">
              <div className="text-4xl lg:text-5xl font-black text-white mb-2">{stat.value}</div>
              <div className="text-sm font-bold text-slate-500 uppercase tracking-widest">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Powerful Features for <span className="text-primary">Your Business.</span></h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 font-medium">VehicleParts combines advanced backend processing with an intuitive interface to help you manage your operations efficiently.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Package, title: 'Smart Inventory', desc: 'Real-time stock tracking with intelligent low-inventory predictions and automated reordering.' },
              { icon: BarChart3, title: 'Sales Reports', desc: 'Deep-dive financial reports, sales trends, and profit margin analysis in one powerful dashboard.' },
              { icon: Users, title: 'Customer Hub', desc: 'Complete customer history and rewards in one place.' },
              { icon: ShieldCheck, title: 'Enterprise Security', desc: 'Bank-grade security with role-based access control and detailed audit logs for every transaction.' },
              { icon: Zap, title: 'Instant Billing', desc: 'Generate professional, GST-compliant invoices in seconds and send them directly to customers via email.' },
              { icon: Calendar, title: 'Service Booking', desc: 'A modern appointment system for customers to book services and track their vehicle progress.' }
            ].map((f, i) => (
              <Card key={i} title={f.title} icon={f.icon} className="h-full">
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Solutions / Roles */}
      <section id="solutions" className="py-32 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div {...fadeIn}>
              <h2 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white mb-8 tracking-tight">Tailored solutions for <br/> <span className="text-primary">every role.</span></h2>
              
              <div className="space-y-6">
                {[
                  { role: 'Administrators', desc: 'Complete oversight of financial health, staff performance, and global inventory settings.', color: 'bg-orange-500' },
                  { role: 'Staff Members', desc: 'Optimized workflows for quick billing, stock management, and customer registration.', color: 'bg-blue-500' },
                  { role: 'Customers', desc: 'A personal dashboard to view service history, track parts requests, and book appointments.', color: 'bg-emerald-500' }
                ].map((item, i) => (
                  <div key={i} className="flex gap-4 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className={`w-2 h-auto rounded-full ${item.color}`} />
                    <div>
                      <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{item.role}</h4>
                      <p className="text-slate-600 dark:text-slate-400 font-medium">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative rounded-3xl overflow-hidden shadow-2xl shadow-orange-500/10 border border-slate-200 dark:border-slate-800"
            >
              <div className="bg-slate-900 p-4 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <div className="flex-1 text-center text-xs font-bold text-slate-500 tracking-widest uppercase">Admin Dashboard Preview</div>
              </div>
              <div className="aspect-video bg-white dark:bg-slate-950 p-8 flex flex-col gap-6">
                <div className="grid grid-cols-3 gap-4">
                  {[1, 2, 3].map(j => <div key={j} className="h-20 rounded-xl bg-slate-100 dark:bg-slate-900 animate-pulse" />)}
                </div>
                <div className="flex-1 rounded-xl bg-slate-50 dark:bg-slate-900/50 p-6 flex flex-col gap-4">
                  <div className="h-4 w-1/3 rounded-full bg-slate-200 dark:bg-slate-800" />
                  <div className="h-32 w-full rounded-lg bg-slate-100 dark:bg-slate-800/50" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-4">Loved by owners worldwide.</h2>
            <div className="flex justify-center gap-1 text-orange-500">
              {[1, 2, 3, 4, 5].map(i => <Star key={i} size={20} fill="currentColor" />)}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: 'Sarah Jenkins', role: 'Owner, Jenkins Auto', text: 'AutoPartsPro completely transformed how we handle our 40,000+ SKUs. The predictive inventory is a game changer.' },
              { name: 'Marcus Chen', role: 'Operations Lead, CityParts', text: 'The billing speed is incredible. Our staff spends 50% less time on paperwork and more time helping customers.' },
              { name: 'David Miller', role: 'Customer', text: 'I love being able to see my entire service history and get reminders when my vehicle needs parts. Super convenient.' }
            ].map((t, i) => (
              <motion.div key={i} {...fadeIn} transition={{ delay: i * 0.1 }} className="p-8 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <MessageSquare className="text-primary mb-6" size={32} />
                <p className="text-lg text-slate-700 dark:text-slate-300 italic mb-8 font-medium">"{t.text}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800" />
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white leading-none">{t.name}</h5>
                    <p className="text-xs text-slate-500 mt-1">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <motion.div 
          {...fadeIn}
          className="max-w-7xl mx-auto rounded-[3rem] bg-slate-900 overflow-hidden relative p-12 lg:p-24 text-center"
        >
          {/* Background Decor */}
          <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
            <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500 rounded-full blur-[100px]" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500 rounded-full blur-[100px]" />
          </div>

          <div className="relative z-10">
            <h2 className="text-4xl lg:text-6xl font-black text-white mb-8 tracking-tight">Ready to modernize your <br/> automotive business?</h2>
            <p className="text-lg lg:text-xl text-slate-400 mb-12 max-w-2xl mx-auto font-medium">Join 500+ businesses that have upgraded to the future of part management.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/customer/register" className="w-full sm:w-auto">
                <Button size="lg" className="w-full h-14 px-10 text-lg shadow-2xl shadow-orange-500/20">Create Free Account</Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full h-14 px-10 text-lg">Contact Sales</Button>
              </Link>
            </div>
            <div className="mt-12 flex items-center justify-center gap-8 text-slate-500 font-bold text-sm">
              <span className="flex items-center gap-2"><CheckCircle2 size={16} /> No credit card required</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={16} /> 14-day free trial</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-slate-100 dark:border-slate-900">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Car className="text-white" size={18} />
              </div>
              <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight">VehicleParts</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-xs mb-8">
              The professional standard for automotive parts and inventory management systems worldwide.
            </p>
          </div>

          {[
            { title: 'Product', links: ['Features', 'Integrations', 'Analytics', 'Enterprise'] },
            { title: 'Company', links: ['About', 'Careers', 'Privacy', 'Terms'] },
            { title: 'Resources', links: ['Documentation', 'Support', 'API Reference', 'Status'] }
          ].map((col, i) => (
            <div key={i}>
              <h5 className="font-bold text-slate-900 dark:text-white mb-6 uppercase tracking-widest text-xs">{col.title}</h5>
              <ul className="space-y-4">
                {col.links.map(link => (
                  <li key={link}>
                    <a href="#" className="text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-primary transition-colors">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        <div className="max-w-7xl mx-auto px-6 pt-10 border-t border-slate-100 dark:border-slate-900 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-sm font-bold text-slate-400 italic">Built for the future of Automotive.</p>
          <p className="text-sm font-semibold text-slate-400">© 2026 VehicleParts Systems Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default Landing
