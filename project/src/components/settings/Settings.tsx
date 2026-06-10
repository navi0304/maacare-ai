import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { updateMotherProfile } from '../../services/authService';
import GlassCard from '../ui/GlassCard';
import {
  User, Heart, Users, Bell, Shield, Moon, Sun,
  Save, CheckCircle2, AlertCircle, ChevronRight
} from 'lucide-react';

type SettingsSection = 'personal' | 'medical' | 'guardians' | 'notifications' | 'privacy' | 'appearance';

export default function Settings() {
  const { mother, refreshMother } = useAuth();
  const [activeSection, setActiveSection] = useState<SettingsSection>('personal');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(false);

  const [personal, setPersonal] = useState({
    full_name: mother?.full_name || '',
    age: mother?.age?.toString() || '',
    email: mother?.email || '',
    phone_number: mother?.phone_number || '',
    address: mother?.address || '',
    pregnancy_month: mother?.pregnancy_month?.toString() || '',
    delivery_date: mother?.delivery_date || '',
    height: mother?.height?.toString() || '',
    weight: mother?.weight?.toString() || '',
    blood_group: mother?.blood_group || '',
  });

  const [medical, setMedical] = useState({
    diabetes: mother?.diabetes || false,
    hypertension: mother?.hypertension || false,
    thyroid: mother?.thyroid || false,
    cholesterol: mother?.cholesterol || false,
    anxiety_history: mother?.anxiety_history || false,
    depression_history: mother?.depression_history || false,
    sleep_disorders: mother?.sleep_disorders || false,
  });

  const [notifPrefs, setNotifPrefs] = useState({
    daily_reminder: true,
    recovery_updates: true,
    risk_alerts: true,
    guardian_updates: true,
    weekly_summary: true,
  });

  const [privacyPrefs, setPrivacyPrefs] = useState({
    share_with_guardians: true,
    share_analytics: false,
    allow_research: false,
  });

  const savePersonal = async () => {
    setSaving(true);
    setError('');
    if (!mother) return;

    try {
      await updateMotherProfile(mother.id, {
        full_name: personal.full_name || null,
        age: personal.age ? parseInt(personal.age) : null,
        phone_number: personal.phone_number || null,
        address: personal.address || null,
        height: personal.height ? parseFloat(personal.height) : null,
        weight: personal.weight ? parseFloat(personal.weight) : null,
        blood_group: personal.blood_group || null,
        pregnancy_month: personal.pregnancy_month ? parseInt(personal.pregnancy_month) : null,
        delivery_date: personal.delivery_date || null,
      });
      setSuccess(true);
      await refreshMother();
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Failed to save');
    }
    setSaving(false);
  };

  const saveMedical = async () => {
    setSaving(true);
    setError('');
    if (!mother) return;

    try {
      await updateMotherProfile(mother.id, { ...medical });
      setSuccess(true);
      await refreshMother();
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Failed to save');
    }
    setSaving(false);
  };

  const sections: { id: SettingsSection; label: string; icon: typeof User }[] = [
    { id: 'personal', label: 'Personal Information', icon: User },
    { id: 'medical', label: 'Medical Information', icon: Heart },
    { id: 'guardians', label: 'Guardian Information', icon: Users },
    { id: 'notifications', label: 'Notification Preferences', icon: Bell },
    { id: 'privacy', label: 'Privacy Settings', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Moon },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="section-title">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your account and preferences</p>
      </motion.div>

      {/* Status Messages */}
      {success && (
        <div className="bg-mint-50 border border-mint-200 text-mint-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 size={16} /> Settings saved successfully
        </div>
      )}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <GlassCard className="p-2">
            <nav className="space-y-1">
              {sections.map(section => (
                <button
                  key={section.id}
                  onClick={() => { setActiveSection(section.id); setSuccess(false); setError(''); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                    activeSection === section.id
                      ? 'bg-lavender-100 text-lavender-700 font-semibold'
                      : 'text-gray-600 hover:bg-lavender-50 hover:text-lavender-600'
                  }`}
                >
                  <section.icon size={18} />
                  <span>{section.label}</span>
                  <ChevronRight size={14} className="ml-auto opacity-50" />
                </button>
              ))}
            </nav>
          </GlassCard>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {activeSection === 'personal' && (
            <GlassCard>
              <h2 className="card-title mb-6">Personal Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Full Name</label>
                  <input type="text" value={personal.full_name} onChange={e => setPersonal(p => ({ ...p, full_name: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="label-text">Age</label>
                  <input type="number" value={personal.age} onChange={e => setPersonal(p => ({ ...p, age: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="label-text">Email</label>
                  <input type="email" value={personal.email} className="input-field bg-gray-50" disabled />
                </div>
                <div>
                  <label className="label-text">Phone Number</label>
                  <input type="tel" value={personal.phone_number} onChange={e => setPersonal(p => ({ ...p, phone_number: e.target.value }))} className="input-field" />
                </div>
                <div className="md:col-span-2">
                  <label className="label-text">Address</label>
                  <input type="text" value={personal.address} onChange={e => setPersonal(p => ({ ...p, address: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="label-text">Height (cm)</label>
                  <input type="number" value={personal.height} onChange={e => setPersonal(p => ({ ...p, height: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="label-text">Weight (kg)</label>
                  <input type="number" value={personal.weight} onChange={e => setPersonal(p => ({ ...p, weight: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="label-text">Blood Group</label>
                  <select value={personal.blood_group} onChange={e => setPersonal(p => ({ ...p, blood_group: e.target.value }))} className="input-field">
                    <option value="">Select</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">Pregnancy Month</label>
                  <input type="number" value={personal.pregnancy_month} onChange={e => setPersonal(p => ({ ...p, pregnancy_month: e.target.value }))} className="input-field" min="1" max="9" />
                </div>
                <div>
                  <label className="label-text">Delivery Date</label>
                  <input type="date" value={personal.delivery_date} onChange={e => setPersonal(p => ({ ...p, delivery_date: e.target.value }))} className="input-field" />
                </div>
              </div>
              <button onClick={savePersonal} disabled={saving} className="btn-primary mt-6 flex items-center gap-2">
                <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </GlassCard>
          )}

          {activeSection === 'medical' && (
            <GlassCard>
              <h2 className="card-title mb-6">Medical History</h2>
              <p className="text-sm text-gray-600 mb-4">Select any conditions that apply to you:</p>
              <div className="space-y-3">
                {[
                  { key: 'diabetes', label: 'Diabetes' },
                  { key: 'hypertension', label: 'Hypertension' },
                  { key: 'thyroid', label: 'Thyroid Issues' },
                  { key: 'cholesterol', label: 'High Cholesterol' },
                  { key: 'anxiety_history', label: 'Anxiety History' },
                  { key: 'depression_history', label: 'Depression History' },
                  { key: 'sleep_disorders', label: 'Sleep Disorders' },
                ].map(item => (
                  <label key={item.key} className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 cursor-pointer hover:border-lavender-200 transition-colors">
                    <input
                      type="checkbox"
                      checked={medical[item.key as keyof typeof medical] as boolean}
                      onChange={e => setMedical(m => ({ ...m, [item.key]: e.target.checked }))}
                      className="w-5 h-5 rounded border-gray-300 text-lavender-500 focus:ring-lavender-400"
                    />
                    <span className="text-sm text-gray-700 font-medium">{item.label}</span>
                  </label>
                ))}
              </div>
              <button onClick={saveMedical} disabled={saving} className="btn-primary mt-6 flex items-center gap-2">
                <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </GlassCard>
          )}

          {activeSection === 'guardians' && (
            <GlassCard>
              <h2 className="card-title mb-4">Guardian Information</h2>
              <p className="text-sm text-gray-600 mb-4">
                Manage your guardians from the dedicated Guardian Management page.
              </p>
              <a href="/app/guardians" className="btn-primary text-sm inline-flex items-center gap-2">
                <Users size={16} /> Go to Guardian Management
              </a>
            </GlassCard>
          )}

          {activeSection === 'notifications' && (
            <GlassCard>
              <h2 className="card-title mb-6">Notification Preferences</h2>
              <div className="space-y-3">
                {[
                  { key: 'daily_reminder', label: 'Daily Check-In Reminder', desc: 'Get reminded to complete your daily check-in' },
                  { key: 'recovery_updates', label: 'Recovery Score Updates', desc: 'Notifications when your recovery score changes' },
                  { key: 'risk_alerts', label: 'Risk Level Alerts', desc: 'Immediate alerts when risk level increases' },
                  { key: 'guardian_updates', label: 'Guardian Notifications', desc: 'Updates about guardian verification status' },
                  { key: 'weekly_summary', label: 'Weekly Summary', desc: 'Weekly digest of your recovery progress' },
                ].map(item => (
                  <label key={item.key} className="flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-100 cursor-pointer hover:border-lavender-200 transition-colors">
                    <input
                      type="checkbox"
                      checked={notifPrefs[item.key as keyof typeof notifPrefs]}
                      onChange={e => setNotifPrefs(n => ({ ...n, [item.key]: e.target.checked }))}
                      className="w-5 h-5 rounded border-gray-300 text-lavender-500 focus:ring-lavender-400 mt-0.5"
                    />
                    <div>
                      <span className="text-sm text-gray-700 font-medium">{item.label}</span>
                      <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              <button onClick={() => { setSuccess(true); setTimeout(() => setSuccess(false), 3000); }} className="btn-primary mt-6 flex items-center gap-2">
                <Save size={18} /> Save Preferences
              </button>
            </GlassCard>
          )}

          {activeSection === 'privacy' && (
            <GlassCard>
              <h2 className="card-title mb-6">Privacy Settings</h2>
              <div className="space-y-3">
                {[
                  { key: 'share_with_guardians', label: 'Share with Guardians', desc: 'Allow guardians to view your recovery progress' },
                  { key: 'share_analytics', label: 'Anonymous Analytics', desc: 'Help improve MaaCare by sharing anonymous usage data' },
                  { key: 'allow_research', label: 'Research Participation', desc: 'Allow your anonymized data to be used in postpartum research' },
                ].map(item => (
                  <label key={item.key} className="flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-100 cursor-pointer hover:border-lavender-200 transition-colors">
                    <input
                      type="checkbox"
                      checked={privacyPrefs[item.key as keyof typeof privacyPrefs]}
                      onChange={e => setPrivacyPrefs(p => ({ ...p, [item.key]: e.target.checked }))}
                      className="w-5 h-5 rounded border-gray-300 text-lavender-500 focus:ring-lavender-400 mt-0.5"
                    />
                    <div>
                      <span className="text-sm text-gray-700 font-medium">{item.label}</span>
                      <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              <button onClick={() => { setSuccess(true); setTimeout(() => setSuccess(false), 3000); }} className="btn-primary mt-6 flex items-center gap-2">
                <Save size={18} /> Save Privacy Settings
              </button>
            </GlassCard>
          )}

          {activeSection === 'appearance' && (
            <GlassCard>
              <h2 className="card-title mb-6">Appearance</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100">
                  <div className="flex items-center gap-3">
                    {darkMode ? <Moon size={20} className="text-lavender-500" /> : <Sun size={20} className="text-warm-500" />}
                    <div>
                      <p className="text-sm font-medium text-gray-900">Dark Mode</p>
                      <p className="text-xs text-gray-400">Toggle dark mode for comfortable viewing</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setDarkMode(!darkMode)}
                    className={`relative w-12 h-7 rounded-full transition-colors ${
                      darkMode ? 'bg-lavender-500' : 'bg-gray-200'
                    }`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform ${
                      darkMode ? 'translate-x-5' : ''
                    }`} />
                  </button>
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
