import { supabase } from '../lib/supabase';
import type { Guardian } from '../types';

// --- Guardian Service ---
// FastAPI: GET/POST/PATCH/DELETE /api/guardians

export async function getGuardians(motherId: string): Promise<Guardian[]> {
  const { data, error } = await supabase
    .from('guardians')
    .select('*')
    .eq('mother_id', motherId)
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function addGuardian(motherId: string, guardian: { guardian_name: string; relationship: string; email?: string; phone_number?: string }): Promise<Guardian> {
  const { data, error } = await supabase
    .from('guardians')
    .insert({
      mother_id: motherId,
      guardian_name: guardian.guardian_name,
      relationship: guardian.relationship,
      email: guardian.email || null,
      phone_number: guardian.phone_number || null,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateGuardian(guardianId: string, updates: Partial<Guardian>): Promise<Guardian> {
  const { data, error } = await supabase
    .from('guardians')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', guardianId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteGuardian(guardianId: string): Promise<void> {
  const { error } = await supabase
    .from('guardians')
    .delete()
    .eq('id', guardianId);
  if (error) throw new Error(error.message);
}
