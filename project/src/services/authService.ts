import { supabase } from '../lib/supabase';
import type { Mother, Guardian } from '../types';

// --- Auth Service ---
// Wraps Supabase auth operations. Ready for FastAPI migration:
// Replace supabase.auth.* calls with fetch('/api/auth/*') endpoints.

export async function signUp(email: string, password: string, metadata: Record<string, unknown>) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: metadata },
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function getSession() {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function getUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

// --- Mother Profile ---
// FastAPI: GET /api/mothers/me, POST /api/mothers, PATCH /api/mothers/me

export async function getMotherProfile(userId: string): Promise<Mother | null> {
  const { data, error } = await supabase
    .from('mothers')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function createMotherProfile(profile: Partial<Omit<Mother, 'id' | 'created_at' | 'updated_at'>> & { id: string; profile_completion?: number }): Promise<Mother> {
  const defaults: Omit<Mother, 'id' | 'created_at' | 'updated_at'> = {
    full_name: null, age: null, email: null, phone_number: null,
    pregnancy_month: null, delivery_date: null, address: null,
    height: null, weight: null, blood_group: null,
    diabetes: false, hypertension: false, thyroid: false, cholesterol: false,
    anxiety_history: false, depression_history: false, sleep_disorders: false,
    profile_completion: 30,
  };
  const { data, error } = await supabase
    .from('mothers')
    .insert({ ...defaults, ...profile, profile_completion: profile.profile_completion ?? 30 })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateMotherProfile(userId: string, updates: Partial<Mother>): Promise<Mother> {
  const { data, error } = await supabase
    .from('mothers')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

// --- Guardian CRUD ---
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

export async function addGuardian(motherId: string, guardian: Omit<Guardian, 'id' | 'mother_id' | 'verification_status' | 'created_at' | 'updated_at'>): Promise<Guardian> {
  const { data, error } = await supabase
    .from('guardians')
    .insert({ mother_id: motherId, ...guardian })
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
