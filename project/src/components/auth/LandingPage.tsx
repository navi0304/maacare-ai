import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Shield, BarChart3, MessageCircle, ArrowRight, Baby } from 'lucide-react';

const features = [
  {
    icon: Heart,
    title: 'Mental Wellbeing Tracking',
    description: 'Daily check-ins with AI-powered postpartum depression prediction',
    color: 'bg-lavender-100 text-lavender-600',
  },
  {
    icon: BarChart3,
    title: 'Recovery Analytics',
    description: 'Visualize your recovery journey with professional analytics',
    color: 'bg-medical-100 text-medical-600',
  },
  {
    icon: MessageCircle,
    title: 'AI Companion',
    description: 'Emotional support and wellness guidance available 24/7',
    color: 'bg-mint-100 text-mint-600',
  },
  {
    icon: Shield,
    title: 'Guardian Support',
    description: 'Keep loved ones informed about your recovery progress',
    color: 'bg-warm-100 text-warm-600',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen gradient-hero overflow-hidden">
      {/* Hero */}
      <div className="relative">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-lavender-200/30 rounded-full blur-3xl" />
          <div className="absolute top-60 -left-20 w-60 h-60 bg-medical-200/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-40 h-40 bg-mint-200/20 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 pt-8 pb-16">
          <nav className="flex items-center justify-between mb-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-lavender-500 flex items-center justify-center">
                <Baby size={24} className="text-white" />
              </div>
              <span className="text-xl font-display font-bold text-gray-900">MaaCare AI</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
              <Link to="/register" className="btn-primary text-sm">Get Started</Link>
            </div>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 bg-lavender-100 text-lavender-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Heart size={14} />
              Trusted Postpartum Recovery Platform
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-bold text-gray-900 leading-tight mb-6">
              Your Journey to Recovery,
              <br />
              <span className="bg-gradient-to-r from-lavender-600 via-medical-600 to-mint-600 bg-clip-text text-transparent">
                Guided by AI
              </span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-10 leading-relaxed max-w-2xl mx-auto">
              Monitor your mental wellbeing, predict postpartum depression risk, and receive personalized wellness recommendations through intelligent AI assistance.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="btn-primary text-lg px-8 py-4 flex items-center gap-2">
                Start Your Recovery Journey
                <ArrowRight size={20} />
              </Link>
              <Link to="/login" className="btn-secondary text-lg px-8 py-4">
                Sign In
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl font-display font-bold text-gray-900 mb-4">Comprehensive Postpartum Care</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">Everything you need for a healthy recovery, powered by evidence-based AI</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="glass-card p-6 hover:shadow-glass-lg transition-shadow"
            >
              <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4`}>
                <feature.icon size={24} />
              </div>
              <h3 className="card-title mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-6xl mx-auto px-4 pb-20">
        <div className="glass-card-lg p-8 md:p-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '98%', label: 'Prediction Accuracy' },
              { value: '15K+', label: 'Mothers Helped' },
              { value: '24/7', label: 'AI Companion' },
              { value: '92%', label: 'Recovery Success' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1 + i * 0.1 }}
              >
                <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-lavender-600 to-medical-600 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600 mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200/60 py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">MaaCare AI - Intelligent Postpartum Recovery Platform</p>
          <p className="text-xs text-gray-400">This is a wellness tracking tool, not a substitute for professional medical advice.</p>
        </div>
      </footer>
    </div>
  );
}
