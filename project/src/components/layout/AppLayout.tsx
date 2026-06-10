import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import {
  Home, ClipboardCheck, BarChart3, Heart, MessageCircle,
  Bell, Users, Settings, LogOut, Menu, X, ChevronRight
} from 'lucide-react';

const navItems = [
  { to: '/app/dashboard', icon: Home, label: 'Dashboard' },
  { to: '/app/checkin', icon: ClipboardCheck, label: 'Check-In' },
  { to: '/app/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/app/wellness', icon: Heart, label: 'Wellness' },
  { to: '/app/companion', icon: MessageCircle, label: 'Companion' },
  { to: '/app/notifications', icon: Bell, label: 'Notifications' },
  { to: '/app/guardians', icon: Users, label: 'Guardians' },
  { to: '/app/settings', icon: Settings, label: 'Settings' },
];

export default function AppLayout() {
  const { mother, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleSignOut = async () => {
    setLoggingOut(true);
    await signOut();
    navigate('/');
  };

  const NavLinkItem = ({ item }: { item: typeof navItems[0] }) => (
    <NavLink
      to={item.to}
      onClick={() => setSidebarOpen(false)}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
          isActive
            ? 'bg-lavender-100 text-lavender-700 font-semibold'
            : 'text-gray-600 hover:bg-lavender-50 hover:text-lavender-600'
        }`
      }
    >
      <item.icon size={20} />
      <span className="text-sm">{item.label}</span>
      <ChevronRight size={16} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
    </NavLink>
  );

  return (
    <div className="min-h-screen gradient-hero flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white/80 backdrop-blur-xl border-r border-white/60 p-6">
        <div className="mb-8">
          <h1 className="text-xl font-display font-bold bg-gradient-to-r from-lavender-600 to-medical-600 bg-clip-text text-transparent">
            MaaCare AI
          </h1>
          <p className="text-xs text-gray-400 mt-1">Postpartum Recovery</p>
        </div>

        <div className="flex-1 space-y-1">
          {navItems.map(item => <NavLinkItem key={item.to} item={item} />)}
        </div>

        <div className="mt-auto pt-6 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-4 px-4">
            <div className="w-10 h-10 rounded-full bg-lavender-100 flex items-center justify-center">
              <span className="text-lavender-600 font-semibold text-sm">
                {mother?.full_name?.charAt(0) || 'M'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{mother?.full_name || 'Mother'}</p>
              <p className="text-xs text-gray-400 truncate">{mother?.email}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            disabled={loggingOut}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:text-rose-600 hover:bg-rose-50 transition-all w-full"
          >
            <LogOut size={20} />
            <span className="text-sm">{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-b border-white/60 px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-display font-bold bg-gradient-to-r from-lavender-600 to-medical-600 bg-clip-text text-transparent">
            MaaCare AI
          </h1>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-xl hover:bg-lavender-50">
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black/20 z-40" onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="lg:hidden fixed top-0 left-0 bottom-0 w-72 bg-white/95 backdrop-blur-2xl z-50 p-6 shadow-soft-lg"
            >
              <div className="mb-8 mt-12">
                <h1 className="text-xl font-display font-bold bg-gradient-to-r from-lavender-600 to-medical-600 bg-clip-text text-transparent">
                  MaaCare AI
                </h1>
                <p className="text-xs text-gray-400 mt-1">Postpartum Recovery</p>
              </div>
              <div className="space-y-1">
                {navItems.map(item => <NavLinkItem key={item.to} item={item} />)}
              </div>
              <div className="mt-8 pt-6 border-t border-gray-100">
                <button onClick={handleSignOut} className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:text-rose-600 hover:bg-rose-50 transition-all w-full">
                  <LogOut size={20} />
                  <span className="text-sm">Sign Out</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 lg:ml-0 mt-14 lg:mt-0 overflow-auto">
        <div className="max-w-6xl mx-auto p-4 lg:p-8 pb-24 lg:pb-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-white/60 z-30">
        <div className="flex items-center justify-around py-2 px-2">
          {navItems.slice(0, 5).map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${
                  isActive ? 'text-lavender-600' : 'text-gray-400'
                }`
              }
            >
              <item.icon size={20} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
