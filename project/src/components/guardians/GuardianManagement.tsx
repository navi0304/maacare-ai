import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { getGuardians, addGuardian, updateGuardian, deleteGuardian } from '../../services/guardianService';
import type { Guardian } from '../../types';
import GlassCard from '../ui/GlassCard';
import {
  Users, Plus, Edit3, Trash2, CheckCircle2, Clock, XCircle,
  Mail, Phone, User, Shield, AlertCircle, X
} from 'lucide-react';

const statusConfig = {
  verified: { icon: CheckCircle2, color: 'text-mint-600', bg: 'bg-mint-100', label: 'Verified' },
  pending: { icon: Clock, color: 'text-warm-600', bg: 'bg-warm-100', label: 'Pending' },
  rejected: { icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-100', label: 'Rejected' },
};

export default function GuardianManagement() {
  const { mother } = useAuth();
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingGuardian, setEditingGuardian] = useState<Guardian | null>(null);
  const [form, setForm] = useState({ guardian_name: '', relationship: '', email: '', phone_number: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!mother) return;
    loadGuardians();
  }, [mother]);

  const loadGuardians = async () => {
    if (!mother) return;
    try {
      const data = await getGuardians(mother.id);
      setGuardians(data);
    } catch { /* empty */ }
    setLoading(false);
  };

  const openAddModal = () => {
    setForm({ guardian_name: '', relationship: '', email: '', phone_number: '' });
    setEditingGuardian(null);
    setError('');
    setShowAddModal(true);
  };

  const openEditModal = (guardian: Guardian) => {
    setForm({
      guardian_name: guardian.guardian_name,
      relationship: guardian.relationship,
      email: guardian.email || '',
      phone_number: guardian.phone_number || '',
    });
    setEditingGuardian(guardian);
    setError('');
    setShowAddModal(true);
  };

  const handleSave = async () => {
    if (!mother) return;
    setError('');

    if (!form.guardian_name || !form.relationship) {
      setError('Name and relationship are required');
      return;
    }

    if (editingGuardian) {
      try {
        await updateGuardian(editingGuardian.id, {
          guardian_name: form.guardian_name,
          relationship: form.relationship,
          email: form.email || null,
          phone_number: form.phone_number || null,
        });
      } catch {
        setError('Failed to update guardian');
        return;
      }
    } else {
      if (guardians.length >= 3) {
        setError('Maximum 3 guardians allowed');
        return;
      }
      try {
        await addGuardian(mother.id, {
          guardian_name: form.guardian_name,
          relationship: form.relationship,
          email: form.email,
          phone_number: form.phone_number,
        });
      } catch {
        setError('Failed to add guardian');
        return;
      }
    }

    setShowAddModal(false);
    await loadGuardians();
  };

  const handleDelete = async (id: string) => {
    await deleteGuardian(id);
    setGuardians(prev => prev.filter(g => g.id !== id));
  };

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
            <h1 className="section-title">Guardian Management</h1>
            <p className="text-gray-500 text-sm mt-1">Manage your support network</p>
          </div>
          <button onClick={openAddModal} disabled={guardians.length >= 3} className="btn-primary flex items-center gap-2 text-sm disabled:opacity-50">
            <Plus size={18} /> Add Guardian
          </button>
        </div>
      </motion.div>

      {/* Guardian Cards */}
      {guardians.length === 0 ? (
        <GlassCard className="text-center py-12">
          <Users size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Guardians Added</h3>
          <p className="text-sm text-gray-500 mb-4">Add a guardian to your support network. They'll receive updates about your recovery.</p>
          <button onClick={openAddModal} className="btn-primary text-sm">Add Your First Guardian</button>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {guardians.map((guardian, i) => {
            const sc = statusConfig[guardian.verification_status];
            return (
              <GlassCard key={guardian.id} delay={i * 0.1}>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-lavender-100 flex items-center justify-center">
                    <span className="text-lavender-600 font-semibold text-lg">
                      {guardian.guardian_name.charAt(0)}
                    </span>
                  </div>
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg ${sc.bg}`}>
                    <sc.icon size={14} className={sc.color} />
                    <span className={`text-xs font-medium ${sc.color}`}>{sc.label}</span>
                  </div>
                </div>

                <h3 className="card-title mb-1">{guardian.guardian_name}</h3>
                <p className="text-sm text-gray-500 capitalize mb-4">{guardian.relationship}</p>

                <div className="space-y-2">
                  {guardian.email && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail size={14} className="text-gray-400" />
                      <span className="truncate">{guardian.email}</span>
                    </div>
                  )}
                  {guardian.phone_number && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone size={14} className="text-gray-400" />
                      <span>{guardian.phone_number}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                  <button onClick={() => openEditModal(guardian)} className="flex items-center gap-1.5 text-xs text-lavender-600 font-medium hover:text-lavender-700">
                    <Edit3 size={12} /> Edit
                  </button>
                  <button onClick={() => handleDelete(guardian.id)} className="flex items-center gap-1.5 text-xs text-rose-500 font-medium hover:text-rose-600 ml-auto">
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              </GlassCard>
            );
          })}

          {/* Add More Card */}
          {guardians.length < 3 && (
            <button
              onClick={openAddModal}
              className="glass-card p-6 border-2 border-dashed border-lavender-200 hover:border-lavender-400 transition-colors flex flex-col items-center justify-center gap-2 min-h-[200px]"
            >
              <Plus size={24} className="text-lavender-400" />
              <span className="text-sm font-medium text-lavender-600">Add Guardian</span>
              <span className="text-xs text-gray-400">{3 - guardians.length} slot{3 - guardians.length > 1 ? 's' : ''} remaining</span>
            </button>
          )}
        </div>
      )}

      {/* Info Card */}
      <GlassCard delay={0.5}>
        <div className="flex items-start gap-3">
          <Shield size={20} className="text-medical-500 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Guardian Support</h3>
            <p className="text-sm text-gray-600 mt-1">
              Guardians receive important notifications about your recovery progress and can provide support when needed.
              Your data is always shared securely and with your consent.
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showAddModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 z-40" onClick={() => setShowAddModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-[10%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-md z-50 glass-card-lg p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingGuardian ? 'Edit Guardian' : 'Add Guardian'}
                </h2>
                <button onClick={() => setShowAddModal(false)} className="p-2 rounded-xl hover:bg-gray-100">
                  <X size={20} className="text-gray-500" />
                </button>
              </div>

              {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl mb-4 text-sm flex items-center gap-2">
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="label-text">Name *</label>
                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" value={form.guardian_name} onChange={e => setForm(f => ({ ...f, guardian_name: e.target.value }))} className="input-field pl-11" placeholder="Guardian name" />
                  </div>
                </div>

                <div>
                  <label className="label-text">Relationship *</label>
                  <select value={form.relationship} onChange={e => setForm(f => ({ ...f, relationship: e.target.value }))} className="input-field">
                    <option value="">Select relationship</option>
                    <option value="spouse">Spouse</option>
                    <option value="mother">Mother</option>
                    <option value="father">Father</option>
                    <option value="sibling">Sibling</option>
                    <option value="friend">Friend</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="label-text">Email</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="input-field pl-11" placeholder="Guardian email" />
                  </div>
                </div>

                <div>
                  <label className="label-text">Phone Number</label>
                  <div className="relative">
                    <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="tel" value={form.phone_number} onChange={e => setForm(f => ({ ...f, phone_number: e.target.value }))} className="input-field pl-11" placeholder="Phone number" />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-6">
                <button onClick={() => setShowAddModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button onClick={handleSave} className="btn-primary flex-1">
                  {editingGuardian ? 'Save Changes' : 'Add Guardian'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
