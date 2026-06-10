import { supabase } from '../lib/supabase';
import type { CheckInLog, CheckInAnswers, QuestionKey, VoiceTranscripts, QuestionSentiments } from '../types';
import { analyzeSentiment } from '../lib/sentiment';

// --- Assessment Service ---
// Wraps check-in (assessment) operations. Ready for FastAPI migration:
// Replace supabase calls with fetch('/api/assessments/*') endpoints.

const scoreMap: Record<string, Record<string, number>> = {
  q_sad_tearful: { Yes: 30, No: 0, Sometimes: 15 },
  q_irritable: { Yes: 25, No: 0, Sometimes: 12 },
  q_trouble_sleeping: { Yes: 25, No: 0, 'Two or more days a week': 15 },
  q_concentration: { Yes: 20, No: 0, Often: 15 },
  q_appetite: { Yes: 20, No: 0, 'Not at all': 0 },
  q_anxious: { Yes: 30, No: 0 },
  q_guilt: { Yes: 25, No: 0, Maybe: 12 },
  q_bonding: { Yes: 30, No: 0, Sometimes: 15 },
  q_suicide_attempt: { Yes: 100, No: 0 },
};

export interface AssessmentScores {
  depressionScore: number;
  recoveryScore: number;
  sentimentScore: number;
  riskLevel: 'low' | 'moderate' | 'high';
  confidenceScore: number;
  sentimentCategory: string;
}

export function calculateScores(answers: CheckInAnswers, sentiments: QuestionSentiments): AssessmentScores {
  let depressionRaw = 0;
  for (const [key, answer] of Object.entries(answers)) {
    depressionRaw += scoreMap[key]?.[answer] ?? 0;
  }

  const sentimentValues = Object.values(sentiments).map(s => s.score);
  const avgSentiment = sentimentValues.length > 0
    ? sentimentValues.reduce((a, b) => a + b, 0) / sentimentValues.length
    : 50;
  const sentimentModifier = (100 - avgSentiment) / 100;

  const depressionScore = Math.min(100, Math.round((depressionRaw / 205) * 100 * (0.7 + 0.3 * sentimentModifier)));
  const recoveryScore = Math.max(0, Math.round(100 - depressionScore));
  const sentimentScore = Math.round(avgSentiment);
  const confidenceScore = Math.min(100, 70 + Math.round(sentimentValues.length * 3));

  let riskLevel: 'low' | 'moderate' | 'high' = 'low';
  if (answers.q_suicide_attempt === 'Yes') riskLevel = 'high';
  else if (depressionScore >= 60) riskLevel = 'high';
  else if (depressionScore >= 30) riskLevel = 'moderate';

  let sentimentCategory: string;
  if (sentimentScore >= 65) sentimentCategory = 'positive';
  else if (sentimentScore >= 35) sentimentCategory = 'neutral';
  else sentimentCategory = 'negative';

  return { depressionScore, recoveryScore, sentimentScore, riskLevel, confidenceScore, sentimentCategory };
}

export function analyzeQuestionSentiment(transcript: string): { score: number; category: string } {
  if (!transcript?.trim()) return { score: 50, category: 'neutral' };
  const result = analyzeSentiment(transcript);
  return { score: result.score, category: result.category };
}

export async function submitCheckIn(
  motherId: string,
  answers: CheckInAnswers,
  voiceTranscripts: VoiceTranscripts,
  sentiments: QuestionSentiments,
  reflection: string,
): Promise<CheckInLog> {
  const scores = calculateScores(answers, sentiments);

  const insertData: Record<string, unknown> = {
    mother_id: motherId,
    q_sad_tearful: answers.q_sad_tearful,
    q_irritable: answers.q_irritable,
    q_trouble_sleeping: answers.q_trouble_sleeping,
    q_concentration: answers.q_concentration,
    q_appetite: answers.q_appetite,
    q_anxious: answers.q_anxious,
    q_guilt: answers.q_guilt,
    q_bonding: answers.q_bonding,
    q_suicide_attempt: answers.q_suicide_attempt,
    additional_notes: reflection || null,
    voice_transcript: Object.values(voiceTranscripts).filter(t => t.trim()).join('\n') || null,
    depression_score: scores.depressionScore,
    recovery_score: scores.recoveryScore,
    sentiment_score: scores.sentimentScore,
    sentiment_category: scores.sentimentCategory,
    risk_level: scores.riskLevel,
    confidence_score: scores.confidenceScore,
  };

  const questionIds: QuestionKey[] = [
    'q_sad_tearful', 'q_irritable', 'q_trouble_sleeping',
    'q_concentration', 'q_appetite', 'q_anxious',
    'q_guilt', 'q_bonding', 'q_suicide_attempt',
  ];

  questionIds.forEach(qId => {
    const suffix = qId.slice(2);
    insertData[`v_${suffix}`] = voiceTranscripts[qId] || null;
    insertData[`s_${suffix}`] = sentiments[qId].score;
    insertData[`sc_${suffix}`] = sentiments[qId].category;
  });

  const { data, error } = await supabase
    .from('check_in_logs')
    .insert(insertData)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function getCheckInResult(logId: string): Promise<CheckInLog | null> {
  const { data, error } = await supabase
    .from('check_in_logs')
    .select('*')
    .eq('id', logId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function getLatestCheckIn(motherId: string): Promise<CheckInLog | null> {
  const { data, error } = await supabase
    .from('check_in_logs')
    .select('*')
    .eq('mother_id', motherId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function getCheckInCount(motherId: string): Promise<number> {
  const { count, error } = await supabase
    .from('check_in_logs')
    .select('*', { count: 'exact', head: true })
    .eq('mother_id', motherId);
  if (error) throw new Error(error.message);
  return count || 0;
}
