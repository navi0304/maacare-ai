import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getCheckInResult } from '../../services/assessmentService';
import type { CheckInLog, QuestionKey } from '../../types';
import { questionKeys } from '../../types';
import { getSentimentBgClass } from '../../lib/sentiment';
import ScoreRing from '../ui/ScoreRing';
import GlassCard from '../ui/GlassCard';
import { ArrowRight, BarChart3, Heart, MessageCircle, ShieldCheck, Activity, Mic, SmilePlus, FileText, Brain } from 'lucide-react';

type InputMode = 'voice_text' | 'text_only' | 'options_only';

const questionMeta: Record<QuestionKey, {
  label: string;
  inputMode: InputMode;
  icon: typeof Heart;
  analyzeSentiment: boolean;
}> = {
  q_sad_tearful: { label: 'Feeling sad or tearful', inputMode: 'voice_text', icon: Heart, analyzeSentiment: true },
  q_irritable: { label: 'Irritable towards baby & partner', inputMode: 'voice_text', icon: Heart, analyzeSentiment: true },
  q_trouble_sleeping: { label: 'Trouble sleeping at night', inputMode: 'options_only', icon: Brain, analyzeSentiment: false },
  q_concentration: { label: 'Problems concentrating', inputMode: 'text_only', icon: Brain, analyzeSentiment: false },
  q_appetite: { label: 'Overeating or loss of appetite', inputMode: 'options_only', icon: Brain, analyzeSentiment: false },
  q_anxious: { label: 'Feeling anxious', inputMode: 'voice_text', icon: Heart, analyzeSentiment: true },
  q_guilt: { label: 'Feeling of guilt', inputMode: 'voice_text', icon: Heart, analyzeSentiment: true },
  q_bonding: { label: 'Problems bonding with baby', inputMode: 'text_only', icon: Brain, analyzeSentiment: false },
  q_suicide_attempt: { label: 'Suicide attempt or thoughts', inputMode: 'voice_text', icon: Heart, analyzeSentiment: true },
};

export default function CheckInResult() {
  const { id } = useParams<{ id: string }>();
  const [log, setLog] = useState<CheckInLog | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getCheckInResult(id).then(data => { setLog(data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 rounded-full border-4 border-lavender-200 border-t-lavender-500 animate-spin" />
      </div>
    );
  }

  if (!log) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Check-in result not found</p>
        <Link to="/app/checkin" className="btn-primary mt-4 inline-flex items-center gap-2">
          New Check-In <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  const riskConfig = {
    low: { color: '#22c55e', bg: 'bg-mint-50', border: 'border-mint-200', text: 'text-mint-700', label: 'Low Risk' },
    moderate: { color: '#f97316', bg: 'bg-warm-50', border: 'border-warm-200', text: 'text-warm-700', label: 'Moderate Risk' },
    high: { color: '#f43f5e', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', label: 'High Risk' },
  };

  const rc = riskConfig[log.risk_level];

  // Build per-question data
  const questionData = questionKeys.map(qKey => {
    const answerKey = qKey as keyof CheckInLog;
    const voiceKey = `v_${qKey.slice(2)}` as keyof CheckInLog;
    const sentimentScoreKey = `s_${qKey.slice(2)}` as keyof CheckInLog;
    const sentimentCatKey = `sc_${qKey.slice(2)}` as keyof CheckInLog;
    const meta = questionMeta[qKey];

    return {
      key: qKey,
      label: meta.label,
      answer: (log[answerKey] as string) || '-',
      voiceTranscript: (log[voiceKey] as string) || null,
      sentimentScore: log[sentimentScoreKey] as number | null,
      sentimentCategory: log[sentimentCatKey] as string | null,
      inputMode: meta.inputMode,
      icon: meta.icon,
      analyzeSentiment: meta.analyzeSentiment,
    };
  });

  // Sentiment summary - only from emotional questions
  const sentimentCounts = { positive: 0, neutral: 0, negative: 0 };
  questionData.forEach(q => {
    if (q.analyzeSentiment && q.sentimentCategory) {
      sentimentCounts[q.sentimentCategory as keyof typeof sentimentCounts]++;
    }
  });

  const hasAnyEmotionalInput = questionData.some(q => q.analyzeSentiment && q.voiceTranscript);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="section-title mb-2">Check-In Results</h1>
        <p className="text-gray-500 text-sm">
          {new Date(log.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </motion.div>

      {/* Risk Level Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className={`p-6 rounded-2xl border ${rc.bg} ${rc.border}`}
      >
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-xl ${rc.bg} flex items-center justify-center`}>
            <ShieldCheck size={28} style={{ color: rc.color }} />
          </div>
          <div>
            <h2 className={`text-2xl font-bold ${rc.text}`}>{rc.label}</h2>
            <p className="text-sm text-gray-600 mt-1">
              {log.risk_level === 'low' && 'Your responses indicate a positive recovery trajectory. Keep up the good work!'}
              {log.risk_level === 'moderate' && 'Some areas need attention. Consider exploring wellness recommendations.'}
              {log.risk_level === 'high' && 'Your responses indicate significant concern. Please reach out for professional support.'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Score Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <GlassCard delay={0.3} className="text-center">
          <ScoreRing score={log.recovery_score} size={110} strokeWidth={8} label="Recovery Score" color="#a855f7" />
        </GlassCard>
        <GlassCard delay={0.4} className="text-center">
          <ScoreRing score={log.depression_score} size={110} strokeWidth={8} label="Depression Risk" color={rc.color} />
        </GlassCard>
        <GlassCard delay={0.5} className="text-center">
          <ScoreRing score={log.sentiment_score} size={110} strokeWidth={8} label="Sentiment" color="#3b82f6" />
        </GlassCard>
        <GlassCard delay={0.6} className="text-center">
          <ScoreRing score={log.confidence_score} size={110} strokeWidth={8} label="Confidence" color="#22c55e" />
        </GlassCard>
      </div>

      {/* Sentiment Summary - only from emotional questions with voice/text */}
      {hasAnyEmotionalInput && (
        <GlassCard delay={0.65}>
          <h3 className="card-title mb-4 flex items-center gap-2">
            <SmilePlus size={20} className="text-lavender-500" />
            Sentiment Analysis
          </h3>
          <p className="text-xs text-gray-500 mb-3">Based on your voice explanations and text responses to emotional questions</p>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center p-4 rounded-xl bg-mint-50 border border-mint-100">
              <p className="text-3xl font-bold text-mint-600">{sentimentCounts.positive}</p>
              <p className="text-xs font-medium text-mint-500 mt-1">Positive</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-warm-50 border border-warm-100">
              <p className="text-3xl font-bold text-warm-600">{sentimentCounts.neutral}</p>
              <p className="text-xs font-medium text-warm-500 mt-1">Neutral</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-rose-50 border border-rose-100">
              <p className="text-3xl font-bold text-rose-600">{sentimentCounts.negative}</p>
              <p className="text-xs font-medium text-rose-500 mt-1">Negative</p>
            </div>
          </div>
          {log.sentiment_category && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-gray-50">
              <span className="text-sm text-gray-600">Overall Sentiment:</span>
              <span className={`text-sm font-semibold px-2.5 py-1 rounded-md ${getSentimentBgClass(log.sentiment_category as 'positive' | 'neutral' | 'negative')}`}>
                {log.sentiment_category.charAt(0).toUpperCase() + log.sentiment_category.slice(1)}
              </span>
              <span className="text-sm text-gray-500">({Math.round(log.sentiment_score)}%)</span>
            </div>
          )}
        </GlassCard>
      )}

      {/* Questionnaire Summary with differentiated display */}
      <GlassCard delay={0.7}>
        <h3 className="card-title mb-4 flex items-center gap-2">
          <Activity size={20} className="text-lavender-500" />
          Questionnaire Summary
        </h3>
        <div className="space-y-3">
          {questionData.map((item) => (
            <div key={item.key} className={`p-4 rounded-xl border ${
              item.inputMode === 'voice_text' ? 'bg-lavender-50/30 border-lavender-100' :
              item.inputMode === 'text_only' ? 'bg-medical-50/20 border-medical-100/50' :
              'bg-white border-gray-100'
            }`}>
              {/* Question Header */}
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-6 h-6 rounded-md flex items-center justify-center ${
                  item.inputMode === 'options_only' ? 'bg-gray-100 text-gray-500' :
                  item.inputMode === 'text_only' ? 'bg-medical-100 text-medical-600' :
                  'bg-lavender-100 text-lavender-600'
                }`}>
                  <item.icon size={12} />
                </div>
                <span className="text-sm font-medium text-gray-900 flex-1">{item.label}</span>
                <span className={`text-sm font-medium px-2.5 py-0.5 rounded-md ${
                  item.answer === 'Yes' ? 'bg-rose-100 text-rose-700' :
                  item.answer === 'No' ? 'bg-mint-100 text-mint-700' :
                  'bg-warm-100 text-warm-700'
                }`}>
                  {item.answer}
                </span>
              </div>

              {/* Voice transcript + sentiment for emotional questions */}
              {item.inputMode === 'voice_text' && item.voiceTranscript && (
                <div className="mt-2 pt-2 border-t border-lavender-100/50 pl-8">
                  <div className="flex items-center gap-2 mb-1">
                    <Mic size={11} className="text-lavender-400" />
                    <span className="text-[10px] font-medium text-gray-400">Voice/Text Explanation</span>
                    {item.sentimentCategory && (
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${getSentimentBgClass(item.sentimentCategory as 'positive' | 'neutral' | 'negative')}`}>
                        {item.sentimentCategory}
                      </span>
                    )}
                    {item.sentimentScore != null && (
                      <span className="text-[10px] text-gray-400">{item.sentimentScore}%</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">{item.voiceTranscript}</p>
                </div>
              )}

              {/* Text-only response for semi-emotional questions */}
              {item.inputMode === 'text_only' && item.voiceTranscript && (
                <div className="mt-2 pt-2 border-t border-medical-100/30 pl-8">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText size={11} className="text-medical-400" />
                    <span className="text-[10px] font-medium text-gray-400">Additional Notes</span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">{item.voiceTranscript}</p>
                </div>
              )}

              {/* Options-only questions have no extra content */}
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Written Reflection */}
      {log.additional_notes && (
        <GlassCard delay={0.8}>
          <h3 className="card-title mb-4">Daily Reflection</h3>
          <div className="p-4 bg-lavender-50/50 rounded-xl border border-lavender-100">
            <p className="text-sm text-gray-700 leading-relaxed">{log.additional_notes}</p>
          </div>
        </GlassCard>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/app/analytics" className="glass-card p-4 hover:shadow-glass-lg transition-shadow flex items-center gap-3">
          <BarChart3 size={20} className="text-medical-500" />
          <div>
            <p className="text-sm font-medium text-gray-900">View Analytics</p>
            <p className="text-xs text-gray-500">Track your trends</p>
          </div>
          <ArrowRight size={16} className="ml-auto text-gray-400" />
        </Link>

        <Link to="/app/wellness" className="glass-card p-4 hover:shadow-glass-lg transition-shadow flex items-center gap-3">
          <Heart size={20} className="text-mint-500" />
          <div>
            <p className="text-sm font-medium text-gray-900">Wellness Hub</p>
            <p className="text-xs text-gray-500">Personalized tips</p>
          </div>
          <ArrowRight size={16} className="ml-auto text-gray-400" />
        </Link>

        <Link to="/app/companion" className="glass-card p-4 hover:shadow-glass-lg transition-shadow flex items-center gap-3">
          <MessageCircle size={20} className="text-warm-500" />
          <div>
            <p className="text-sm font-medium text-gray-900">AI Companion</p>
            <p className="text-xs text-gray-500">Get support</p>
          </div>
          <ArrowRight size={16} className="ml-auto text-gray-400" />
        </Link>
      </div>
    </div>
  );
}
