import { motion } from 'framer-motion'
import { 
  HelpCircle, 
  Book, 
  MessageCircle, 
  Mail, 
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Zap,
  Globe,
  Lock
} from 'lucide-react'
import Layout from '../../components/Layout'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'

const HelpSupport = () => {
  const categories = [
    {
      title: 'Documentation',
      desc: 'Learn how to use the system with our guides.',
      icon: Book,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10'
    },
    {
      title: 'Direct Support',
      desc: 'Contact our support team.',
      icon: MessageCircle,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10'
    },
    {
      title: 'Security & Access',
      desc: 'Check your login history and account security.',
      icon: ShieldCheck,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10'
    }
  ]

  const faqs = [
    { q: 'How do I upgrade my service tier?', a: 'Upgrades are automatically calculated based on your total orders and how often you use our services.' },
    { q: 'Is my data secure?', a: 'All communication with the system uses high-level security to protect your data.' },
    { q: 'How can I request a part not in catalog?', a: 'Go to the Part Request page in your dashboard to request a custom part.' }
  ]

  return (
    <Layout 
      title="Help & Support" 
      subtitle="Find answers, guides, and contact information."
    >
      <div className="max-w-5xl mx-auto space-y-12 pb-20">
        {/* Hero Section */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 rounded-3xl bg-primary/10 text-primary flex items-center justify-center mx-auto shadow-2xl shadow-primary/10 border border-primary/20"
          >
            <HelpCircle size={40} />
          </motion.div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">How can we assist you today?</h2>
          <p className="text-slate-500 font-medium max-w-xl mx-auto">Our support network and specialists are standing by to ensure your experience is always smooth.</p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((cat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="h-full hover:border-primary/30 transition-all cursor-pointer group">
                <div className={`w-12 h-12 rounded-2xl ${cat.bg} ${cat.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <cat.icon size={24} />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">{cat.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-6">{cat.desc}</p>
                <div className="flex items-center gap-2 text-xs font-black text-primary uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                  Open <ChevronRight size={14} />
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* FAQ & Contact Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
              <Zap className="text-orange-500" size={24} /> Common Questions
            </h3>
            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <Card key={i} className="p-6 hover:shadow-md transition-shadow">
                  <h4 className="font-black text-slate-900 dark:text-white mb-2">{faq.q}</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">{faq.a}</p>
                </Card>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden p-8">
              <div className="absolute -bottom-4 -right-4 text-white/5">
                <Globe size={150} />
              </div>
              <h3 className="text-xl font-black mb-2 relative z-10">Our Locations</h3>
              <p className="text-sm text-slate-400 mb-8 relative z-10 leading-relaxed">Our support spans multiple regional hubs. You are currently connected via the Asia-Pacific region.</p>
              
              <div className="space-y-4 relative z-10">
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                  <Mail className="text-orange-500" size={20} />
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Email</p>
                    <p className="text-sm font-bold">nexus@autopartspro.io</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                  <ExternalLink className="text-blue-500" size={20} />
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Status</p>
                    <p className="text-sm font-bold">status.autopartspro.io</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-white/5 flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <Lock size={12} className="text-emerald-500" /> Secure Support Channel Active
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default HelpSupport
