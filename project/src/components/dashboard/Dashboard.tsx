import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { getDashboardData } from '../../services/dashboardService';
import ScoreRing from '../ui/ScoreRing';
import GlassCard from '../ui/GlassCard';
import type { CheckInLog, Notification } from '../../types';
import {
  ClipboardCheck, BarChart3, Heart, MessageCircle, Bell, TrendingUp,
  TrendingDown, AlertTriangle, CheckCircle2, Clock, ArrowRight, Calendar,
  Activity, Smile, Meh, Frown
} from 'lucide-react';

export default function Dashboard() {
  const { mother } = useAuth();
  const navigate = useNavigate();
  const [latestLog, setLatestLog] = useState<CheckInLog | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [logCount, setLogCount] = useState(0);

  useEffect(() => {
    if (!mother) return;
    loadDashboardData();
  }, [mother]);

  const loadDashboardData = async () => {
    if (!mother) return;
    try {
      const data = await getDashboardData(mother.id);
      setLatestLog(data.latestLog);
      setLogCount(data.logCount);
      setNotifications(data.unreadNotifications);
    } catch {
      // Silently handle - shows empty state
    }
  };

  const riskLevelColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-mint-600 bg-mint-50 border-mint-200';
      case 'moderate': return 'text-warm-600 bg-warm-50 border-warm-200';
      case 'high': return 'text-rose-600 bg-rose-50 border-rose-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const riskLevelIcon = (level: string) => {
    switch (level) {
      case 'low': return <CheckCircle2 size={18} className="text-mint-600" />;
      case 'moderate': return <AlertTriangle size={18} className="text-warm-600" />;
      case 'high': return <AlertTriangle size={18} className="text-rose-600" />;
      default: return <CheckCircle2 size={18} className="text-gray-600" />;
    }
  };

  const getMoodIcon = (score: number) => {
    if (score >= 70) return <Smile size={24} className="text-mint-500" />;
    if (score >= 40) return <Meh size={24} className="text-warm-500" />;
    return <Frown size={24} className="text-rose-500" />;
  };

  const recoveryScore = latestLog?.recovery_score ?? 0;
  const depressionScore = latestLog?.depression_score ?? 0;
  const riskLevel = latestLog?.risk_level ?? 'low';
  const sentimentScore = latestLog?.sentiment_score ?? 0;

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="section-title text-xl md:text-2xl">Welcome, {mother?.full_name?.split(' ')[0] || 'Mother'}</h1>
            <p className="text-gray-500 text-xs md:text-sm mt-0.5">Your recovery overview for today</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/app/notifications" className="relative p-2.5 rounded-xl bg-white border border-gray-100 hover:border-lavender-200 transition-colors">
              <Bell size={18} className="text-gray-600" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">{notifications.length}</span>
              )}
            </Link>
            <button onClick={() => navigate('/app/checkin')} className="btn-primary flex items-center gap-2 text-xs md:text-sm px-4 py-2.5">
              <ClipboardCheck size={16} /> Check-In
            </button>
          </div>
        </div>
      </motion.div>

      {/* Score Cards */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <GlassCard delay={0.1} className="text-center py-4 md:py-6">
          <ScoreRing score={recoveryScore} size={90} strokeWidth={7} label="Recovery" color="#a855f7" />
        </GlassCard>
        <GlassCard delay={0.2} className="text-center py-4 md:py-6">
          <ScoreRing score={depressionScore} size={90} strokeWidth={7} label="Depression" color={riskLevel === 'high' ? '#f43f5e' : riskLevel === 'moderate' ? '#f97316' : '#22c55e'} />
        </GlassCard>
        <GlassCard delay={0.3} className="text-center py-4 md:py-6">
          <ScoreRing score={sentimentScore} size={90} strokeWidth={7} label="Sentiment" color="#3b82f6" />
        </GlassCard>
        <GlassCard delay={0.4} className="flex flex-col items-center justify-center py-4 md:py-6">
          <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-lavender-100 flex items-center justify-center mb-1.5">
            {getMoodIcon(recoveryScore)}
          </div>
          <span className="text-xs md:text-sm font-medium text-gray-700">Mood</span>
          <span className={`text-[10px] md:text-xs font-semibold mt-0.5 px-2 py-0.5 rounded-full ${
            recoveryScore >= 70 ? 'bg-mint-100 text-mint-700' : recoveryScore >= 40 ? 'bg-warm-100 text-warm-700' : 'bg-rose-100 text-rose-700'
          }`}>
            {recoveryScore >= 70 ? 'Stable' : recoveryScore >= 40 ? 'Fluctuating' : 'Concerning'}
          </span>
        </GlassCard>
      </div>

      {/* Risk + Profile */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        <GlassCard delay={0.5}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="card-title text-sm md:text-base">Risk Assessment</h3>
            {riskLevelIcon(riskLevel)}
          </div>
          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border ${riskLevelColor(riskLevel)}`}>
            {riskLevelIcon(riskLevel)}
            <span className="text-xs md:text-sm font-semibold capitalize">{riskLevel} Risk</span>
          </div>
          <p className="text-xs text-gray-500 mt-3 leading-relaxed">
            {riskLevel === 'low' && 'Your responses indicate a positive recovery trajectory.'}
            {riskLevel === 'moderate' && 'Some areas need attention. Explore wellness recommendations.'}
            {riskLevel === 'high' && 'Your responses indicate significant concern. Please reach out for support.'}
          </p>
          <Link to="/app/analytics" className="inline-flex items-center gap-1 text-xs text-lavender-600 font-medium mt-2 hover:text-lavender-700">
            View Analytics <ArrowRight size={12} />
          </Link>
        </GlassCard>

        <GlassCard delay={0.6}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="card-title text-sm md:text-base">Profile Completion</h3>
            <span className="text-sm font-bold text-lavender-600">{mother?.profile_completion ?? 0}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
            <motion.div className="h-full bg-gradient-to-r from-lavender-400 to-lavender-600 rounded-full"
              initial={{ width: 0 }} animate={{ width: `${mother?.profile_completion ?? 0}%` }} transition={{ duration: 1, ease: 'easeOut' }} />
          </div>
          {(mother?.profile_completion ?? 0) < 100 && (
            <p className="text-[10px] md:text-xs text-warm-600 bg-warm-50 px-3 py-2 rounded-lg">Complete your profile to improve prediction accuracy</p>
          )}
          <Link to="/app/settings" className="inline-flex items-center gap-1 text-xs text-lavender-600 font-medium mt-2 hover:text-lavender-700">
            Update Profile <ArrowRight size={12} />
          </Link>
        </GlassCard>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-3 gap-2 md:gap-4">
        <GlassCard delay={0.7} className="p-3 md:p-6">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={16} className="text-medical-500" />
            <span className="text-[10px] md:text-xs font-medium text-gray-500">Last Check-In</span>
          </div>
          <p className="text-xs md:text-sm font-semibold text-gray-900">{latestLog ? new Date(latestLog.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'None yet'}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">{logCount} total</p>
        </GlassCard>
        <GlassCard delay={0.8} className="p-3 md:p-6">
          <div className="flex items-center gap-2 mb-2">
            <Calendar size={16} className="text-lavender-500" />
            <span className="text-[10px] md:text-xs font-medium text-gray-500">Next</span>
          </div>
          <button onClick={() => navigate('/app/checkin')} className="btn-primary w-full text-[10px] md:text-xs py-2 mt-1">Start Check-In</button>
        </GlassCard>
        <GlassCard delay={0.9} className="p-3 md:p-6">
          <div className="flex items-center gap-2 mb-2">
            {recoveryScore >= 50 ? <TrendingUp size={16} className="text-mint-500" /> : <TrendingDown size={16} className="text-rose-500" />}
            <span className="text-[10px] md:text-xs font-medium text-gray-500">Trend</span>
          </div>
          <p className={`text-xs md:text-sm font-semibold ${recoveryScore >= 50 ? 'text-mint-600' : 'text-rose-600'}`}>
            {recoveryScore >= 50 ? 'Improving' : 'Needs care'}
          </p>
        </GlassCard>
      </div>

      {/* Quick Actions */}
      <GlassCard delay={1.0}>
        <h3 className="card-title text-sm md:text-base mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
          {[
            { icon: ClipboardCheck, label: 'Check-In', to: '/app/checkin', color: 'bg-lavender-100 text-lavender-600' },
            { icon: BarChart3, label: 'Analytics', to: '/app/analytics', color: 'bg-medical-100 text-medical-600' },
            { icon: Heart, label: 'Wellness', to: '/app/wellness', color: 'bg-mint-100 text-mint-600' },
            { icon: MessageCircle, label: 'Companion', to: '/app/companion', color: 'bg-warm-100 text-warm-600' },
          ].map(action => (
            <Link key={action.label} to={action.to} className="flex flex-col items-center gap-1.5 p-3 md:p-4 rounded-xl bg-white border border-gray-100 hover:border-lavender-200 hover:shadow-soft transition-all">
              <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl ${action.color} flex items-center justify-center`}>
                <action.icon size={16} />
              </div>
              <span className="text-[10px] md:text-xs font-medium text-gray-700">{action.label}</span>
            </Link>
          ))}
        </div>
      </GlassCard>

      {/* Recent Notifications */}
      {notifications.length > 0 && (
        <GlassCard delay={1.1}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="card-title text-sm md:text-base">Notifications</h3>
            <Link to="/app/notifications" className="text-xs text-lavender-600 font-medium hover:text-lavender-700">View All</Link>
          </div>
          <div className="space-y-2">
            {notifications.slice(0, 3).map(n => (
              <div key={n.id} className="flex items-start gap-2 p-2.5 bg-lavender-50/50 rounded-lg">
                <Activity size={14} className="text-lavender-500 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-900 truncate">{n.title}</p>
                  <p className="text-[10px] text-gray-500 truncate">{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
