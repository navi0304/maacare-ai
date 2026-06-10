import { supabase } from '../lib/supabase';
import type { CheckInLog } from '../types';

// --- Analytics Service ---
// FastAPI: GET /api/analytics?view=weekly|monthly

export async function getCheckInLogs(motherId: string, orderAscending = true): Promise<CheckInLog[]> {
  const { data, error } = await supabase
    .from('check_in_logs')
    .select('*')
    .eq('mother_id', motherId)
    .order('date', { ascending: orderAscending });
  if (error) throw new Error(error.message);
  return data || [];
}

export function filterLogsByView(logs: CheckInLog[], view: 'weekly' | 'monthly'): CheckInLog[] {
  return view === 'weekly' ? logs.slice(-7) : logs.slice(-30);
}

export function computeAverages(logs: CheckInLog[]) {
  if (logs.length === 0) return { recovery: 0, depression: 0, sentiment: 0 };
  return {
    recovery: Math.round(logs.reduce((s, l) => s + l.recovery_score, 0) / logs.length),
    depression: Math.round(logs.reduce((s, l) => s + l.depression_score, 0) / logs.length),
    sentiment: Math.round(logs.reduce((s, l) => s + l.sentiment_score, 0) / logs.length),
  };
}

export function computeRecoveryTrend(logs: CheckInLog[]): number {
  if (logs.length < 2) return 0;
  return logs[logs.length - 1].recovery_score - logs[logs.length - 2].recovery_score;
}
