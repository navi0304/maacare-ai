import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { getNotifications, markAsRead as markAsReadSvc, markAllRead as markAllReadSvc, deleteNotification as deleteNotifSvc } from '../../services/notificationService';
import type { Notification } from '../../types';
import GlassCard from '../ui/GlassCard';
import {
  Bell, BellOff, CheckCircle2, AlertTriangle, TrendingUp,
  TrendingDown, Clock, ClipboardCheck, Users, Shield, Trash2
} from 'lucide-react';

const notifIcons: Record<string, { icon: typeof Bell; color: string; bg: string }> = {
  checkin_reminder: { icon: ClipboardCheck, color: 'text-lavender-600', bg: 'bg-lavender-100' },
  checkin_missed: { icon: Clock, color: 'text-warm-600', bg: 'bg-warm-100' },
  recovery_improved: { icon: TrendingUp, color: 'text-mint-600', bg: 'bg-mint-100' },
  recovery_declined: { icon: TrendingDown, color: 'text-rose-600', bg: 'bg-rose-100' },
  profile_incomplete: { icon: AlertTriangle, color: 'text-warm-600', bg: 'bg-warm-100' },
  guardian_pending: { icon: Users, color: 'text-medical-600', bg: 'bg-medical-100' },
  risk_alert: { icon: Shield, color: 'text-rose-600', bg: 'bg-rose-100' },
  default: { icon: Bell, color: 'text-gray-600', bg: 'bg-gray-100' },
};

export default function NotificationCenter() {
  const { mother } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  useEffect(() => {
    if (!mother) return;
    loadNotifications();
  }, [mother]);

  const loadNotifications = async () => {
    if (!mother) return;
    try {
      const data = await getNotifications(mother.id);
      setNotifications(data);
    } catch { /* empty */ }
    setLoading(false);
  };

  const markAsRead = async (id: string) => {
    await markAsReadSvc(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = async () => {
    if (!mother) return;
    await markAllReadSvc(mother.id);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = async (id: string) => {
    await deleteNotifSvc(id);
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const filtered = filter === 'all'
    ? notifications
    : filter === 'unread'
      ? notifications.filter(n => !n.read)
      : notifications.filter(n => n.read);

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 rounded-full border-4 border-lavender-200 border-t-lavender-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="section-title">Notifications</h1>
            <p className="text-gray-500 text-sm mt-1">{unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}</p>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="btn-ghost text-sm flex items-center gap-2">
              <CheckCircle2 size={16} /> Mark all as read
            </button>
          )}
        </div>
      </motion.div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {(['all', 'unread', 'read'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === f ? 'bg-lavender-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-lavender-200'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f === 'unread' && unreadCount > 0 && (
              <span className="ml-1.5 bg-lavender-400 text-white text-[10px] px-1.5 py-0.5 rounded-full">{unreadCount}</span>
            )}
          </button>
        ))}
      </div>

      {/* Notification List */}
      {filtered.length === 0 ? (
        <GlassCard className="text-center py-12">
          <BellOff size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {filter === 'unread' ? 'No Unread Notifications' : 'No Notifications'}
          </h3>
          <p className="text-sm text-gray-500">You're all caught up!</p>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((notif, i) => {
              const config = notifIcons[notif.type] || notifIcons.default;
              return (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ delay: i * 0.05 }}
                  className={`glass-card p-4 flex items-start gap-4 ${!notif.read ? 'border-lavender-200 bg-lavender-50/30' : ''}`}
                >
                  <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center shrink-0`}>
                    <config.icon size={18} className={config.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className={`text-sm font-medium ${!notif.read ? 'text-gray-900' : 'text-gray-700'}`}>
                        {notif.title}
                        {!notif.read && <span className="ml-2 w-2 h-2 rounded-full bg-lavender-500 inline-block" />}
                      </h4>
                      <span className="text-[10px] text-gray-400 whitespace-nowrap">
                        {new Date(notif.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
                    <div className="flex items-center gap-2 mt-2">
                      {!notif.read && (
                        <button onClick={() => markAsRead(notif.id)} className="text-xs text-lavender-600 font-medium hover:text-lavender-700">
                          Mark as read
                        </button>
                      )}
                      <button onClick={() => deleteNotification(notif.id)} className="text-xs text-gray-400 hover:text-rose-500 flex items-center gap-1">
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
