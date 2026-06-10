import { supabase } from '../lib/supabase';
import type { CheckInLog, RiskLevel } from '../types';

// --- Wellness Service ---
// FastAPI: GET /api/wellness/recommendations?risk_level=low|moderate|high

export async function getLatestRiskLevel(motherId: string): Promise<{ riskLevel: RiskLevel; latestLog: CheckInLog | null }> {
  const { data, error } = await supabase
    .from('check_in_logs')
    .select('*')
    .eq('mother_id', motherId)
    .order('created_at', { ascending: false })
    .limit(1);
  if (error) throw new Error(error.message);
  const log = data?.[0] || null;
  return { riskLevel: log?.risk_level ?? 'low', latestLog: log };
}

export interface WellnessRecommendation {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  category: string;
  duration?: string;
}

export function getRecommendations(riskLevel: RiskLevel): WellnessRecommendation[] {
  switch (riskLevel) {
    case 'high':
      return [
        { id: 'h1', title: 'Crisis Support', description: 'If you are in crisis, please call the National Suicide Prevention Lifeline: 988', icon: 'Phone', color: 'text-rose-600', bgColor: 'bg-rose-100', category: 'crisis' },
        { id: 'h2', title: 'Professional Guidance', description: 'Consider reaching out to a licensed therapist specializing in postpartum care.', icon: 'Shield', color: 'text-medical-600', bgColor: 'bg-medical-100', category: 'professional' },
        { id: 'h3', title: 'Talk to Your Guardian', description: 'Share how you are feeling with your guardian. You do not have to go through this alone.', icon: 'MessageCircle', color: 'text-warm-600', bgColor: 'bg-warm-100', category: 'guardian' },
        { id: 'h4', title: 'Grounding Exercise', description: 'Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.', icon: 'Wind', color: 'text-mint-600', bgColor: 'bg-mint-100', category: 'breathing', duration: '5 min' },
        { id: 'h5', title: 'Safety Plan', description: 'Create a list of people and resources you can contact when feeling overwhelmed.', icon: 'Shield', color: 'text-lavender-600', bgColor: 'bg-lavender-100', category: 'professional' },
      ];
    case 'moderate':
      return [
        { id: 'm1', title: '4-7-8 Breathing', description: 'Inhale 4 seconds, hold 7 seconds, exhale 8 seconds. Repeat 3 times for calm.', icon: 'Wind', color: 'text-medical-500', bgColor: 'bg-medical-100', category: 'breathing', duration: '3 min' },
        { id: 'm2', title: 'Box Breathing', description: 'Inhale 4s, hold 4s, exhale 4s, hold 4s. Calms your nervous system.', icon: 'Wind', color: 'text-lavender-500', bgColor: 'bg-lavender-100', category: 'breathing', duration: '5 min' },
        { id: 'm3', title: 'Sleep Hygiene Tips', description: 'Keep a consistent bedtime, dim lights 1 hour before sleep, avoid screens.', icon: 'Moon', color: 'text-indigo-500', bgColor: 'bg-indigo-100', category: 'sleep' },
        { id: 'm4', title: 'Evening Wind-Down', description: 'Try a warm bath and gentle stretching before bed tonight.', icon: 'Coffee', color: 'text-warm-500', bgColor: 'bg-warm-100', category: 'sleep', duration: '15 min' },
        { id: 'm5', title: 'Stress Management', description: 'Write down 3 things you are grateful for today. Gratitude reduces stress.', icon: 'BookOpen', color: 'text-mint-600', bgColor: 'bg-mint-100', category: 'stress' },
        { id: 'm6', title: 'Progressive Relaxation', description: 'Tense and release each muscle group, starting from your toes upward.', icon: 'Eye', color: 'text-lavender-500', bgColor: 'bg-lavender-100', category: 'stress', duration: '10 min' },
      ];
    default:
      return [
        { id: 'l1', title: 'Daily Affirmation', description: '"I am strong, I am capable, and I am doing my best for my baby."', icon: 'Sparkles', color: 'text-lavender-600', bgColor: 'bg-lavender-100', category: 'affirmations' },
        { id: 'l2', title: 'You Are Enough', description: '"Every day I show up for my child, I am already a wonderful mother."', icon: 'Heart', color: 'text-rose-500', bgColor: 'bg-rose-100', category: 'affirmations' },
        { id: 'l3', title: 'Daily Motivation', description: '"Small steps every day lead to big changes. Celebrate your progress."', icon: 'Sun', color: 'text-warm-500', bgColor: 'bg-warm-100', category: 'motivation' },
        { id: 'l4', title: 'Healthy Lifestyle Tip', description: 'Try a 10-minute walk outdoors today. Fresh air and gentle movement boost mood.', icon: 'Leaf', color: 'text-mint-600', bgColor: 'bg-mint-100', category: 'lifestyle' },
        { id: 'l5', title: 'Stay Connected', description: 'Share a moment with a friend today. Social connections strengthen recovery.', icon: 'MessageCircle', color: 'text-medical-500', bgColor: 'bg-medical-100', category: 'lifestyle' },
      ];
  }
}
