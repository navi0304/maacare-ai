import { supabase } from '../lib/supabase';
import type { Notification } from '../types';

// --- Notification Service ---
// FastAPI: GET/POST/PATCH/DELETE /api/notifications

export async function getNotifications(motherId: string): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('mother_id', motherId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function getUnreadCount(motherId: string): Promise<number> {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('mother_id', motherId)
    .eq('read', false);
  if (error) throw new Error(error.message);
  return count || 0;
}

export async function markAsRead(notificationId: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', notificationId);
  if (error) throw new Error(error.message);
}

export async function markAllRead(motherId: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('mother_id', motherId)
    .eq('read', false);
  if (error) throw new Error(error.message);
}

export async function deleteNotification(notificationId: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('id', notificationId);
  if (error) throw new Error(error.message);
}

export async function createNotification(motherId: string, type: string, title: string, message: string): Promise<Notification> {
  const { data, error } = await supabase
    .from('notifications')
    .insert({ mother_id: motherId, type, title, message })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}
