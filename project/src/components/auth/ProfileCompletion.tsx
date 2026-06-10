import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { updateMotherProfile, getGuardians } from '../../services/authService';
import { User, Heart, Users, Bell, CheckCircle, ArrowRight, ChevronRight } from 'lucide-react';

interface Section {
  id: string;
  title: string;
  icon: typeof User;
  completed: boolean;
  fields: string[];
}

export default function ProfileCompletion() {
  const { mother, refreshMother } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [personal, setPersonal] = useState({
    full_name: mother?.full_name || '', age: mother?.age?.toString() || '',
    phone_number: mother?.phone_number || '', address: mother?.address || '',
    pregnancy_month: mother?.pregnancy_month?.toString() || '',
    delivery_date: mother?.delivery_date || '', height: mother?.height?.toString() || '',
    weight: mother?.weight?.toString() || '', blood_group: mother?.blood_group || '',
  });

  const [medical, setMedical] = useState({
    diabetes: mother?.diabetes || false, hypertension: mother?.hypertension || false,
    thyroid: mother?.thyroid || false, cholesterol: mother?.cholesterol || false,
    anxiety_history: mother?.anxiety_history || false, depression_history: mother?.depression_history || false,
    sleep_disorders: mother?.sleep_disorders || false,
  });

  const sections: Section[] = [
    {
      id: 'personal', title: 'Personal Details', icon: User,
      completed: !!(personal.full_name && personal.age && personal.phone_number && personal.address && personal.blood_group),
      fields: ['full_name', 'age', 'phone_number', 'address', 'height', 'weight', 'blood_group', 'pregnancy_month', 'delivery_date'],
    },
    {
      id: 'medical', title: 'Medical History', icon: Heart,
      completed: !!(medical.diabetes || medical.hypertension || medical.thyroid || medical.cholesterol || medical.anxiety_history || medical.depression_history || medical.sleep_disorders || mother?.diabetes === false),
      fields: ['diabetes', 'hypertension', 'thyroid', 'cholesterol', 'anxiety_history', 'depression_history', 'sleep_disorders'],
    },
    {
      id: 'guardians', title: 'Guardian Details', icon: Users,
      completed: false,
      fields: ['guardian_verification'],
    },
    {
      id: 'notifications', title: 'Notification Preferences', icon: Bell,
      completed: true,
      fields: ['preferences'],
    },
  ];

  useEffect(() => {
    checkGuardianCompletion();
  }, []);

  const checkGuardianCompletion = async () => {
    if (!mother) return;
    try {
      const data = await getGuardians(mother.id);
      if (data.length > 0) {
        sections[2].completed = true;
      }
    } catch { /* empty */ }
  };

  const completedCount = sections.filter(s => s.completed).length;
  const completionPercent = mother?.profile_completion ?? Math.round((completedCount / sections.length) * 100);

  const savePersonal = async () => {
    setSaving(true);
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
        profile_completion: Math.min(100, completionPercent + 25),
      });
      await refreshMother();
      setActiveSection(null);
    } catch { /* empty */ }
    setSaving(false);
  };

  const saveMedical = async () => {
    setSaving(true);
    if (!mother) return;
    try {
      await updateMotherProfile(mother.id, {
        ...medical,
        profile_completion: Math.min(100, completionPercent + 25),
      });
      await refreshMother();
      setActiveSection(null);
    } catch { /* empty */ }
    setSaving(false);
  };

  const handleContinue = () => {
    navigate('/app/dashboard');
  };

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card-lg p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-display font-bold text-gray-900">Complete Your Profile</h2>
            <p className="text-gray-500 mt-2 text-sm">Help us provide accurate predictions and recommendations</p>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Profile Completion</span>
              <span className="text-sm font-bold text-lavender-600">{completionPercent}%</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-lavender-500 to-medical-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${completionPercent}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Notifications */}
          {completionPercent < 100 && (
            <div className="mb-6 p-4 bg-warm-50 border border-warm-200 rounded-xl">
              <p className="text-sm text-warm-700">Complete your profile to improve prediction accuracy and unlock all features.</p>
            </div>
          )}

          {/* Sections */}
          <div className="space-y-3 mb-8">
            {sections.map(section => (
              <button
                key={section.id}
                onClick={() => setActiveSection(activeSection === section.id ? null : section.id)}
                className="w-full flex items-center gap-4 p-4 rounded-xl bg-white border border-gray-100 hover:border-lavender-200 transition-all text-left"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  section.completed ? 'bg-mint-100 text-mint-600' : 'bg-gray-100 text-gray-400'
                }`}>
                  {section.completed ? <CheckCircle size={20} /> : <section.icon size={20} />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{section.title}</p>
                  <p className="text-xs text-gray-400">{section.completed ? 'Completed' : 'Pending'}</p>
                </div>
                <ChevronRight size={18} className={`text-gray-300 transition-transform ${activeSection === section.id ? 'rotate-90' : ''}`} />
              </button>
            ))}
          </div>

          {/* Active Section Form */}
          {activeSection === 'personal' && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3 mb-6">
              <input type="text" value={personal.full_name} onChange={e => setPersonal(p => ({ ...p, full_name: e.target.value }))} className="input-field" placeholder="Full Name" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" value={personal.age} onChange={e => setPersonal(p => ({ ...p, age: e.target.value }))} className="input-field" placeholder="Age" />
                <input type="tel" value={personal.phone_number} onChange={e => setPersonal(p => ({ ...p, phone_number: e.target.value }))} className="input-field" placeholder="Phone" />
              </div>
              <input type="text" value={personal.address} onChange={e => setPersonal(p => ({ ...p, address: e.target.value }))} className="input-field" placeholder="Address" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" value={personal.height} onChange={e => setPersonal(p => ({ ...p, height: e.target.value }))} className="input-field" placeholder="Height (cm)" />
                <input type="number" value={personal.weight} onChange={e => setPersonal(p => ({ ...p, weight: e.target.value }))} className="input-field" placeholder="Weight (kg)" />
              </div>
              <select value={personal.blood_group} onChange={e => setPersonal(p => ({ ...p, blood_group: e.target.value }))} className="input-field">
                <option value="">Blood Group</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" value={personal.pregnancy_month} onChange={e => setPersonal(p => ({ ...p, pregnancy_month: e.target.value }))} className="input-field" placeholder="Pregnancy Month" />
                <input type="date" value={personal.delivery_date} onChange={e => setPersonal(p => ({ ...p, delivery_date: e.target.value }))} className="input-field" />
              </div>
              <button onClick={savePersonal} disabled={saving} className="btn-primary w-full">
                {saving ? 'Saving...' : 'Save Personal Details'}
              </button>
            </motion.div>
          )}

          {activeSection === 'medical' && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3 mb-6">
              <p className="text-sm text-gray-600 mb-2">Select any conditions that apply:</p>
              {[
                { key: 'diabetes', label: 'Diabetes' },
                { key: 'hypertension', label: 'Hypertension' },
                { key: 'thyroid', label: 'Thyroid Issues' },
                { key: 'cholesterol', label: 'High Cholesterol' },
                { key: 'anxiety_history', label: 'Anxiety History' },
                { key: 'depression_history', label: 'Depression History' },
                { key: 'sleep_disorders', label: 'Sleep Disorders' },
              ].map(item => (
                <label key={item.key} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 cursor-pointer hover:border-lavender-200 transition-colors">
                  <input
                    type="checkbox" checked={medical[item.key as keyof typeof medical] as boolean}
                    onChange={e => setMedical(m => ({ ...m, [item.key]: e.target.checked }))}
                    className="w-5 h-5 rounded border-gray-300 text-lavender-500 focus:ring-lavender-400"
                  />
                  <span className="text-sm text-gray-700">{item.label}</span>
                </label>
              ))}
              <button onClick={saveMedical} disabled={saving} className="btn-primary w-full">
                {saving ? 'Saving...' : 'Save Medical History'}
              </button>
            </motion.div>
          )}

          {activeSection === 'guardians' && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6">
              <div className="p-4 bg-medical-50/50 rounded-xl border border-medical-100">
                <p className="text-sm text-gray-600">
                  Guardian details were collected during registration. You can manage guardians from the app settings.
                </p>
                <button onClick={() => { setActiveSection(null); }} className="btn-ghost mt-2 text-sm">Got it</button>
              </div>
            </motion.div>
          )}

          {activeSection === 'notifications' && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6">
              <div className="p-4 bg-lavender-50/50 rounded-xl border border-lavender-100">
                <p className="text-sm text-gray-600">Notification preferences are enabled by default. You can customize them in Settings.</p>
                <button onClick={() => setActiveSection(null)} className="btn-ghost mt-2 text-sm">Got it</button>
              </div>
            </motion.div>
          )}

          {/* Continue Button */}
          <button onClick={handleContinue} className="btn-primary w-full flex items-center justify-center gap-2">
            Continue to Dashboard <ArrowRight size={18} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
