export interface Mother {
  id: string;
  full_name: string | null;
  age: number | null;
  email: string | null;
  phone_number: string | null;
  pregnancy_month: number | null;
  delivery_date: string | null;
  address: string | null;
  height: number | null;
  weight: number | null;
  blood_group: string | null;
  diabetes: boolean;
  hypertension: boolean;
  thyroid: boolean;
  cholesterol: boolean;
  anxiety_history: boolean;
  depression_history: boolean;
  sleep_disorders: boolean;
  profile_completion: number;
  created_at: string;
  updated_at: string;
}

export interface Guardian {
  id: string;
  mother_id: string;
  guardian_name: string;
  relationship: string;
  email: string | null;
  phone_number: string | null;
  verification_status: 'pending' | 'verified' | 'rejected';
  created_at: string;
  updated_at: string;
}

export type QuestionKey =
  | 'q_sad_tearful' | 'q_irritable' | 'q_trouble_sleeping'
  | 'q_concentration' | 'q_appetite' | 'q_anxious'
  | 'q_guilt' | 'q_bonding' | 'q_suicide_attempt';

const questionKeys: QuestionKey[] = [
  'q_sad_tearful', 'q_irritable', 'q_trouble_sleeping',
  'q_concentration', 'q_appetite', 'q_anxious',
  'q_guilt', 'q_bonding', 'q_suicide_attempt',
];

export { questionKeys };

export interface CheckInLog {
  id: string;
  mother_id: string;
  date: string;
  time: string;
  q_sad_tearful: string | null;
  q_irritable: string | null;
  q_trouble_sleeping: string | null;
  q_concentration: string | null;
  q_appetite: string | null;
  q_anxious: string | null;
  q_guilt: string | null;
  q_bonding: string | null;
  q_suicide_attempt: string | null;
  additional_notes: string | null;
  voice_transcript: string | null;
  sentiment_score: number;
  depression_score: number;
  recovery_score: number;
  risk_level: 'low' | 'moderate' | 'high';
  confidence_score: number;
  // Per-question voice transcripts
  v_sad_tearful: string | null;
  v_irritable: string | null;
  v_trouble_sleeping: string | null;
  v_concentration: string | null;
  v_appetite: string | null;
  v_anxious: string | null;
  v_guilt: string | null;
  v_bonding: string | null;
  v_suicide_attempt: string | null;
  // Per-question sentiment scores
  s_sad_tearful: number | null;
  s_irritable: number | null;
  s_trouble_sleeping: number | null;
  s_concentration: number | null;
  s_appetite: number | null;
  s_anxious: number | null;
  s_guilt: number | null;
  s_bonding: number | null;
  s_suicide_attempt: number | null;
  // Per-question sentiment categories
  sc_sad_tearful: string | null;
  sc_irritable: string | null;
  sc_trouble_sleeping: string | null;
  sc_concentration: string | null;
  sc_appetite: string | null;
  sc_anxious: string | null;
  sc_guilt: string | null;
  sc_bonding: string | null;
  sc_suicide_attempt: string | null;
  // Overall sentiment category
  sentiment_category: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  mother_id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export type RiskLevel = 'low' | 'moderate' | 'high';

export interface CheckInAnswers {
  q_sad_tearful: string;
  q_irritable: string;
  q_trouble_sleeping: string;
  q_concentration: string;
  q_appetite: string;
  q_anxious: string;
  q_guilt: string;
  q_bonding: string;
  q_suicide_attempt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// Helper type: voice transcript per question
export type VoiceTranscripts = Record<QuestionKey, string>;

// Helper type: sentiment data per question
export interface QuestionSentiment {
  score: number;
  category: string;
}

export type QuestionSentiments = Record<QuestionKey, QuestionSentiment>;
