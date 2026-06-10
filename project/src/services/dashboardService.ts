import { supabase } from '../lib/supabase';
import type { CheckInLog, Notification } from '../types';

// --- Dashboard Service ---
// FastAPI: GET /api/dashboard/summary

export interface DashboardData {
  latestLog: CheckInLog | null;
  logCount: number;
  unreadNotifications: Notification[];
}

export async function getDashboardData(motherId: string): Promise<DashboardData> {
  const [logsResult, countResult, notifsResult] = await Promise.all([
    supabase.from('check_in_logs').select('*').eq('mother_id', motherId).order('created_at', { ascending: false }).limit(1),
    supabase.from('check_in_logs').select('*', { count: 'exact', head: true }).eq('mother_id', motherId),
    supabase.from('notifications').select('*').eq('mother_id', motherId).eq('read', false).order('created_at', { ascending: false }).limit(5),
  ]);

  if (logsResult.error) throw new Error(logsResult.error.message);
  if (countResult.error) throw new Error(countResult.error.message);
  if (notifsResult.error) throw new Error(notifsResult.error.message);

  return {
    latestLog: logsResult.data?.[0] || null,
    logCount: countResult.count || 0,
    unreadNotifications: notifsResult.data || [],
  };
}
