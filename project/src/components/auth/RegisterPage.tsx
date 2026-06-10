import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { createMotherProfile, addGuardian as addGuardianSvc } from '../../services/authService';
import { supabase } from '../../lib/supabase';
import { Baby, Mail, Lock, User, Phone, Calendar, ArrowRight, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';

interface GuardianForm {
  guardian_name: string;
  relationship: string;
  email: string;
  phone_number: string;
}

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '', age: '', email: '', phone_number: '',
    pregnancy_month: '', password: '', confirm_password: '',
  });

  const [guardians, setGuardians] = useState<GuardianForm[]>([
    { guardian_name: '', relationship: '', email: '', phone_number: '' },
  ]);

  const updateForm = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const addGuardian = () => {
    if (guardians.length < 3) {
      setGuardians(prev => [...prev, { guardian_name: '', relationship: '', email: '', phone_number: '' }]);
    }
  };

  const removeGuardian = (index: number) => {
    setGuardians(prev => prev.filter((_, i) => i !== index));
  };

  const updateGuardian = (index: number, field: keyof GuardianForm, value: string) => {
    setGuardians(prev => prev.map((g, i) => i === index ? { ...g, [field]: value } : g));
  };

  const validateStep1 = () => {
    if (!form.full_name || !form.email || !form.password) {
      setError('Please fill in all required fields');
      return false;
    }
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match');
      return false;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    const g1 = guardians[0];
    if (!g1.guardian_name || !g1.relationship || !g1.email || !g1.phone_number) {
      setError('Guardian 1 details are mandatory');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    setError('');
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      const { error: signUpError } = await signUp(form.email, form.password, {
        full_name: form.full_name,
        age: form.age ? parseInt(form.age) : null,
        phone_number: form.phone_number || null,
        pregnancy_month: form.pregnancy_month ? parseInt(form.pregnancy_month) : null,
      });

      if (signUpError) {
        setError(signUpError);
        setLoading(false);
        return;
      }

      // Insert mother profile
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        try {
          await createMotherProfile({
            id: user.id,
            full_name: form.full_name,
            age: form.age ? parseInt(form.age) : null,
            email: form.email,
            phone_number: form.phone_number || null,
            pregnancy_month: form.pregnancy_month ? parseInt(form.pregnancy_month) : null,
            profile_completion: 30,
          });
        } catch {
          setError('Failed to create profile. Please try again.');
          setLoading(false);
          return;
        }

        // Insert guardians
        const guardianEntries = guardians.filter(g => g.guardian_name && g.relationship);
        for (const g of guardianEntries) {
          try {
            await addGuardianSvc(user.id, {
              guardian_name: g.guardian_name,
              relationship: g.relationship,
              email: g.email,
              phone_number: g.phone_number,
            });
          } catch { /* continue */ }
        }

        navigate('/profile-completion');
      }
    } catch {
      setError('An unexpected error occurred');
    }
    setLoading(false);
  };

  const stepTitles = ['Mother Information', 'Guardian Information', 'Review & Create'];

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-lavender-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-20 -left-20 w-60 h-60 bg-medical-200/20 rounded-full blur-3xl" />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-lg">
        <div className="glass-card-lg p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-lavender-500 flex items-center justify-center">
                <Baby size={24} className="text-white" />
              </div>
              <span className="text-xl font-display font-bold text-gray-900">MaaCare AI</span>
            </Link>
            <h2 className="text-2xl font-display font-bold text-gray-900">Create Account</h2>
            <p className="text-gray-500 mt-1 text-sm">{stepTitles[step - 1]}</p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-3 mb-8">
            {[1, 2, 3].map(s => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                  s < step ? 'bg-mint-500 text-white' : s === step ? 'bg-lavender-500 text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {s < step ? <CheckCircle size={16} /> : s}
                </div>
                {s < 3 && <div className={`w-12 h-0.5 ${s < step ? 'bg-mint-400' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <div>
                  <label className="label-text">Full Name *</label>
                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" value={form.full_name} onChange={e => updateForm('full_name', e.target.value)} className="input-field pl-11" placeholder="Your full name" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Age</label>
                    <input type="number" value={form.age} onChange={e => updateForm('age', e.target.value)} className="input-field" placeholder="Age" min="18" max="50" />
                  </div>
                  <div>
                    <label className="label-text">Pregnancy Month</label>
                    <div className="relative">
                      <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="number" value={form.pregnancy_month} onChange={e => updateForm('pregnancy_month', e.target.value)} className="input-field pl-11" placeholder="Month" min="1" max="9" />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="label-text">Email *</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="email" value={form.email} onChange={e => updateForm('email', e.target.value)} className="input-field pl-11" placeholder="your@email.com" required />
                  </div>
                </div>
                <div>
                  <label className="label-text">Phone Number</label>
                  <div className="relative">
                    <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="tel" value={form.phone_number} onChange={e => updateForm('phone_number', e.target.value)} className="input-field pl-11" placeholder="Phone number" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Password *</label>
                    <div className="relative">
                      <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="password" value={form.password} onChange={e => updateForm('password', e.target.value)} className="input-field pl-11" placeholder="Min 6 chars" required />
                    </div>
                  </div>
                  <div>
                    <label className="label-text">Confirm *</label>
                    <div className="relative">
                      <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="password" value={form.confirm_password} onChange={e => updateForm('confirm_password', e.target.value)} className="input-field pl-11" placeholder="Repeat password" required />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                {guardians.map((g, i) => (
                  <div key={i} className="p-4 bg-lavender-50/50 rounded-xl border border-lavender-100">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-lavender-700">
                        Guardian {i + 1} {i === 0 && <span className="text-lavender-500">(Required)</span>}
                      </h4>
                      {i > 0 && (
                        <button onClick={() => removeGuardian(i)} className="text-xs text-rose-500 hover:text-rose-600">Remove</button>
                      )}
                    </div>
                    <div className="space-y-3">
                      <input type="text" value={g.guardian_name} onChange={e => updateGuardian(i, 'guardian_name', e.target.value)} className="input-field" placeholder="Guardian name" required={i === 0} />
                      <div className="grid grid-cols-2 gap-3">
                        <select value={g.relationship} onChange={e => updateGuardian(i, 'relationship', e.target.value)} className="input-field" required={i === 0}>
                          <option value="">Relationship</option>
                          <option value="spouse">Spouse</option>
                          <option value="mother">Mother</option>
                          <option value="father">Father</option>
                          <option value="sibling">Sibling</option>
                          <option value="friend">Friend</option>
                          <option value="other">Other</option>
                        </select>
                        <input type="tel" value={g.phone_number} onChange={e => updateGuardian(i, 'phone_number', e.target.value)} className="input-field" placeholder="Phone" required={i === 0} />
                      </div>
                      <input type="email" value={g.email} onChange={e => updateGuardian(i, 'email', e.target.value)} className="input-field" placeholder="Guardian email" required={i === 0} />
                    </div>
                  </div>
                ))}
                {guardians.length < 3 && (
                  <button onClick={addGuardian} className="w-full py-3 border-2 border-dashed border-lavender-200 rounded-xl text-lavender-600 hover:bg-lavender-50 transition-colors text-sm font-medium">
                    + Add Guardian ({3 - guardians.length} slots remaining)
                  </button>
                )}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <div className="p-4 bg-lavender-50/50 rounded-xl border border-lavender-100">
                  <h4 className="text-sm font-semibold text-lavender-700 mb-2">Mother Details</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p><span className="font-medium">Name:</span> {form.full_name}</p>
                    <p><span className="font-medium">Email:</span> {form.email}</p>
                    {form.age && <p><span className="font-medium">Age:</span> {form.age}</p>}
                    {form.phone_number && <p><span className="font-medium">Phone:</span> {form.phone_number}</p>}
                    {form.pregnancy_month && <p><span className="font-medium">Pregnancy Month:</span> {form.pregnancy_month}</p>}
                  </div>
                </div>
                {guardians.map((g, i) => g.guardian_name && (
                  <div key={i} className="p-4 bg-medical-50/50 rounded-xl border border-medical-100">
                    <h4 className="text-sm font-semibold text-medical-700 mb-2">Guardian {i + 1}</h4>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p><span className="font-medium">Name:</span> {g.guardian_name}</p>
                      <p><span className="font-medium">Relationship:</span> {g.relationship}</p>
                      <p><span className="font-medium">Email:</span> {g.email}</p>
                      <p><span className="font-medium">Phone:</span> {g.phone_number}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            {step > 1 ? (
              <button onClick={() => { setError(''); setStep(step - 1); }} className="btn-ghost flex items-center gap-2">
                <ArrowLeft size={18} /> Back
              </button>
            ) : (
              <Link to="/login" className="btn-ghost flex items-center gap-2 text-sm">Sign In Instead</Link>
            )}
            {step < 3 ? (
              <button onClick={handleNext} className="btn-primary flex items-center gap-2">
                Next <ArrowRight size={18} />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading} className="btn-primary flex items-center gap-2">
                {loading ? 'Creating Account...' : <>Create Account <CheckCircle size={18} /></>}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
