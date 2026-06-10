import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { submitCheckIn, analyzeQuestionSentiment } from '../../services/assessmentService';
import { createNotification } from '../../services/notificationService';
import { getSentimentBgClass } from '../../lib/sentiment';
import type { CheckInAnswers, QuestionKey, VoiceTranscripts, QuestionSentiments } from '../../types';
import {
  ArrowRight, ArrowLeft, Mic, Square, Play, Pause,
  Save, AlertCircle, CheckCircle2, FileText, Trash2, Heart, Brain
} from 'lucide-react';

type InputMode = 'voice_text' | 'text_only' | 'options_only';

interface QuestionDef {
  id: QuestionKey;
  question: string;
  options: string[];
  inputMode: InputMode;
  textPlaceholder?: string;
  textLabel?: string;
  icon: typeof Heart;
  analyzeSentiment?: boolean;
}

const questions: QuestionDef[] = [
  { id: 'q_sad_tearful', question: 'Feeling sad or tearful?', options: ['Yes', 'No', 'Sometimes'], inputMode: 'voice_text', textPlaceholder: 'Would you like to tell us more about how you are feeling?', textLabel: 'Share your feelings', icon: Heart, analyzeSentiment: true },
  { id: 'q_irritable', question: 'Irritable towards baby & partner?', options: ['Yes', 'No', 'Sometimes'], inputMode: 'voice_text', textPlaceholder: 'What situations make you feel this way?', textLabel: 'Describe situations', icon: Heart, analyzeSentiment: true },
  { id: 'q_trouble_sleeping', question: 'Trouble sleeping at night?', options: ['No', 'Sometimes', 'Two or more days a week'], inputMode: 'options_only', icon: Brain },
  { id: 'q_concentration', question: 'Problems concentrating or making decisions?', options: ['Yes', 'No', 'Often'], inputMode: 'text_only', textPlaceholder: 'Describe any difficulties you experienced.', textLabel: 'Describe difficulties', icon: Brain },
  { id: 'q_appetite', question: 'Overeating or loss of appetite?', options: ['Yes', 'No', 'Not at all'], inputMode: 'options_only', icon: Brain },
  { id: 'q_anxious', question: 'Feeling anxious?', options: ['Yes', 'No'], inputMode: 'voice_text', textPlaceholder: 'What is making you feel anxious?', textLabel: 'Share what worries you', icon: Heart, analyzeSentiment: true },
  { id: 'q_guilt', question: 'Feeling of guilt?', options: ['Yes', 'No', 'Maybe'], inputMode: 'voice_text', textPlaceholder: 'Would you like to share more about this feeling?', textLabel: 'Share more', icon: Heart, analyzeSentiment: true },
  { id: 'q_bonding', question: 'Problems bonding with baby?', options: ['Yes', 'No', 'Sometimes'], inputMode: 'text_only', textPlaceholder: 'Describe your bonding experience.', textLabel: 'Describe your experience', icon: Brain },
  { id: 'q_suicide_attempt', question: 'Suicide attempt or self-harm thoughts?', options: ['Yes', 'No'], inputMode: 'voice_text', textPlaceholder: 'Would you like to tell us more? You are not alone.', textLabel: 'We are here for you', icon: Heart, analyzeSentiment: true },
];

// --- Voice + Text input for emotional questions ---
function VoiceTextInput({
  transcript, onTranscriptChange, sentiment, textLabel, textPlaceholder,
}: {
  transcript: string;
  onTranscriptChange: (val: string) => void;
  sentiment: { score: number; category: string } | null;
  textLabel: string;
  textPlaceholder: string;
}) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showVoice, setShowVoice] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const hasContent = transcript.trim().length > 0;

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        if (audioRef.current) audioRef.current.src = url;
        // Speech-to-text placeholder: in production, send blob to /api/stt
        onTranscriptChange(
          transcript || 'Voice explanation captured. Edit this transcript to reflect your thoughts and feelings.'
        );
      };
      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
    } catch {
      // Mic unavailable - text entry still works
    }
  }, [transcript, onTranscriptChange]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  const togglePlayback = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
      audioRef.current.onended = () => setIsPlaying(false);
    }
  }, [isPlaying]);

  const clearTranscript = useCallback(() => {
    onTranscriptChange('');
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ''; }
    setIsPlaying(false);
  }, [onTranscriptChange]);

  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-500">{textLabel}</label>
        <textarea
          value={transcript}
          onChange={e => onTranscriptChange(e.target.value)}
          className="input-field text-sm min-h-[56px] resize-y"
          placeholder={textPlaceholder}
        />
      </div>

      {!showVoice && !isRecording && (
        <button
          onClick={() => setShowVoice(true)}
          className="mt-3 inline-flex items-center gap-2 text-sm text-lavender-600 hover:text-lavender-700 font-medium transition-colors"
        >
          <Mic size={16} /> Add Voice Explanation
        </button>
      )}

      {(showVoice || isRecording) && (
        <div className="mt-3 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            {!isRecording ? (
              <button onClick={startRecording} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-lavender-100 text-lavender-700 text-xs font-medium hover:bg-lavender-200 transition-colors">
                <Mic size={14} /> Record
              </button>
            ) : (
              <button onClick={stopRecording} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-medium animate-pulse-soft">
                <Square size={14} /> Stop
              </button>
            )}
            {hasContent && (
              <>
                <button onClick={togglePlayback} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-medical-100 text-medical-700 text-xs font-medium hover:bg-medical-200 transition-colors">
                  {isPlaying ? <Pause size={14} /> : <Play size={14} />}{isPlaying ? 'Pause' : 'Playback'}
                </button>
                <button onClick={clearTranscript} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 text-gray-500 text-xs font-medium hover:bg-gray-200 transition-colors">
                  <Trash2 size={14} /> Clear
                </button>
              </>
            )}
            <button onClick={() => { setShowVoice(false); stopRecording(); }} className="ml-auto text-xs text-gray-400 hover:text-gray-600">Hide</button>
          </div>
          {isRecording && (
            <div className="flex items-center gap-2 text-xs text-rose-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" /> Recording...
            </div>
          )}
          <audio ref={audioRef} className="hidden" />
        </div>
      )}

      {sentiment && hasContent && (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-xs font-medium text-gray-400">Sentiment:</span>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${getSentimentBgClass(sentiment.category as 'positive' | 'neutral' | 'negative')}`}>
            {sentiment.category.charAt(0).toUpperCase() + sentiment.category.slice(1)} ({sentiment.score}%)
          </span>
        </div>
      )}
    </div>
  );
}

// --- Text-only input for semi-emotional questions ---
function TextOnlyInput({ transcript, onTranscriptChange, textLabel, textPlaceholder }: {
  transcript: string; onTranscriptChange: (val: string) => void; textLabel: string; textPlaceholder: string;
}) {
  return (
    <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
      <label className="text-xs font-medium text-gray-500">{textLabel} (Optional)</label>
      <textarea value={transcript} onChange={e => onTranscriptChange(e.target.value)} className="input-field text-sm min-h-[48px] resize-y" placeholder={textPlaceholder} />
    </div>
  );
}

// --- Main Check-In Page ---
export default function CheckInPage() {
  const { mother } = useAuth();
  const navigate = useNavigate();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Partial<CheckInAnswers>>({});
  const [reflection, setReflection] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [voiceTranscripts, setVoiceTranscripts] = useState<VoiceTranscripts>(() => {
    const initial: Partial<VoiceTranscripts> = {};
    questions.forEach(q => { initial[q.id] = ''; });
    return initial as VoiceTranscripts;
  });

  const [sentiments, setSentiments] = useState<QuestionSentiments>(() => {
    const initial: Partial<QuestionSentiments> = {};
    questions.forEach(q => { initial[q.id] = { score: 50, category: 'neutral' }; });
    return initial as QuestionSentiments;
  });

  const updateTranscript = (questionId: QuestionKey, text: string) => {
    setVoiceTranscripts(prev => {
      const updated = { ...prev, [questionId]: text };
      const question = questions.find(q => q.id === questionId);
      if (question?.analyzeSentiment && text.trim().length > 0) {
        const result = analyzeQuestionSentiment(text);
        setSentiments(s => ({ ...s, [questionId]: { score: result.score, category: result.category } }));
      } else if (!text.trim()) {
        setSentiments(s => ({ ...s, [questionId]: { score: 50, category: 'neutral' } }));
      }
      return updated;
    });
  };

  const selectAnswer = (questionId: QuestionKey, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const isCurrentQuestionAnswered = !!answers[questions[currentQ].id as keyof CheckInAnswers];
  const allQuestionsAnswered = questions.every(q => answers[q.id as keyof CheckInAnswers]);

  const handleSubmit = async () => {
    if (!mother) return;
    if (!allQuestionsAnswered) {
      setError('Please answer all questions before submitting.');
      return;
    }
    setSubmitting(true);
    setError('');

    try {
      const fullAnswers = answers as CheckInAnswers;
      const log = await submitCheckIn(mother.id, fullAnswers, voiceTranscripts, sentiments, reflection);

      if (log.risk_level === 'high') {
        await createNotification(mother.id, 'risk_alert', 'Risk Level Increased', 'Your recent check-in indicates elevated risk. Please reach out for support.');
      } else if (log.risk_level === 'moderate') {
        await createNotification(mother.id, 'recovery_update', 'Moderate Risk Detected', 'Your check-in shows some areas of concern. Visit the Wellness Hub for recommendations.');
      }

      navigate(`/app/checkin/result/${log.id}`);
    } catch {
      setError('Failed to save check-in. Please try again.');
      setSubmitting(false);
    }
  };

  const progress = ((currentQ + 1) / questions.length) * 100;
  const q = questions[currentQ];

  return (
    <div className="max-w-2xl mx-auto space-y-4 md:space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="section-title mb-1 text-xl md:text-2xl">Daily Check-In</h1>
        <p className="text-gray-500 text-xs md:text-sm">Take a moment to reflect on how you're feeling today</p>
      </motion.div>

      {/* Progress */}
      <div className="glass-card p-3 md:p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-gray-600">Question {currentQ + 1} of {questions.length}</span>
          <span className="text-xs font-bold text-lavender-600">{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 md:h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div className="h-full bg-gradient-to-r from-lavender-400 to-medical-500 rounded-full" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
        </div>
        <div className="flex items-center justify-between mt-2 md:mt-3 gap-1">
          {questions.map((question, i) => (
            <button key={question.id} onClick={() => setCurrentQ(i)} className={`h-1.5 md:w-3 md:h-3 flex-1 md:flex-none rounded-full transition-all ${
              i === currentQ ? 'bg-lavender-500 md:scale-125' : answers[question.id as keyof CheckInAnswers] ? 'bg-mint-400' : 'bg-gray-200'
            }`} title={`Question ${i + 1}`} />
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 md:px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div key={currentQ} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}>
          <div className="glass-card-lg p-5 md:p-8">
            <div className="flex items-start gap-3 mb-5">
              <div className={`w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center shrink-0 ${
                q.inputMode === 'options_only' ? 'bg-gray-100 text-gray-500' : q.inputMode === 'text_only' ? 'bg-medical-100 text-medical-600' : 'bg-lavender-100 text-lavender-600'
              }`}>
                <q.icon size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-[10px] md:text-xs font-medium text-lavender-500 bg-lavender-50 px-2 py-0.5 rounded-md">Q{currentQ + 1}</span>
                  {q.inputMode !== 'options_only' && <span className="text-[10px] font-medium text-lavender-400">Optional voice or text</span>}
                </div>
                <h2 className="text-base md:text-xl font-semibold text-gray-900">{q.question}</h2>
              </div>
            </div>

            <div className="space-y-2">
              {q.options.map(option => (
                <button key={option} onClick={() => selectAnswer(q.id, option)} className={`w-full p-3 md:p-4 rounded-xl border text-left transition-all ${
                  answers[q.id as keyof CheckInAnswers] === option
                    ? 'border-lavender-400 bg-lavender-50 text-lavender-700 font-medium shadow-sm'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-lavender-200'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      answers[q.id as keyof CheckInAnswers] === option ? 'border-lavender-500 bg-lavender-500' : 'border-gray-300'
                    }`}>
                      {answers[q.id as keyof CheckInAnswers] === option && <CheckCircle2 size={12} className="text-white" />}
                    </div>
                    <span className="text-sm">{option}</span>
                  </div>
                </button>
              ))}
            </div>

            {q.inputMode === 'voice_text' && (
              <VoiceTextInput transcript={voiceTranscripts[q.id]} onTranscriptChange={(val) => updateTranscript(q.id, val)}
                sentiment={q.analyzeSentiment && voiceTranscripts[q.id].trim() ? sentiments[q.id] : null}
                textLabel={q.textLabel!} textPlaceholder={q.textPlaceholder!} />
            )}
            {q.inputMode === 'text_only' && (
              <TextOnlyInput transcript={voiceTranscripts[q.id]} onTranscriptChange={(val) => updateTranscript(q.id, val)}
                textLabel={q.textLabel!} textPlaceholder={q.textPlaceholder!} />
            )}

            <div className="flex items-center justify-between mt-6 md:mt-8 pt-4 md:pt-6 border-t border-gray-100">
              <button onClick={() => setCurrentQ(prev => Math.max(0, prev - 1))} disabled={currentQ === 0} className="btn-ghost flex items-center gap-2 disabled:opacity-30 text-sm">
                <ArrowLeft size={16} /> Prev
              </button>
              {currentQ < questions.length - 1 ? (
                <button onClick={() => setCurrentQ(prev => prev + 1)} disabled={!isCurrentQuestionAnswered} className="btn-primary flex items-center gap-2 disabled:opacity-50 text-sm">
                  Next <ArrowRight size={16} />
                </button>
              ) : (
                <button onClick={() => {}} disabled={!isCurrentQuestionAnswered} className="btn-primary flex items-center gap-2 disabled:opacity-50 text-sm">
                  Continue <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Reflection & Submit */}
      <AnimatePresence>
        {currentQ === questions.length - 1 && isCurrentQuestionAnswered && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ delay: 0.3 }}>
            <div className="glass-card-lg p-5 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-lavender-100 flex items-center justify-center">
                  <FileText size={20} className="text-lavender-600" />
                </div>
                <div>
                  <h2 className="text-base md:text-xl font-semibold text-gray-900">Daily Reflection</h2>
                  <p className="text-xs md:text-sm text-gray-500">Share anything else on your mind (optional)</p>
                </div>
              </div>
              <textarea value={reflection} onChange={e => setReflection(e.target.value)} className="input-field min-h-[80px] md:min-h-[120px] resize-y" placeholder="Tell us more about how you are feeling today..." />

              {questions.some(q => q.analyzeSentiment && voiceTranscripts[q.id].trim()) && (
                <div className="mt-4 p-3 md:p-4 bg-lavender-50/50 rounded-xl border border-lavender-100">
                  <h4 className="text-[10px] md:text-xs font-semibold text-lavender-700 mb-2">Emotional Insights</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {(() => {
                      const active = questions.filter(q => q.analyzeSentiment && voiceTranscripts[q.id].trim()).map(q => sentiments[q.id]);
                      return (
                        <>
                          <div className="text-center p-2 rounded-lg bg-mint-50"><p className="text-lg font-bold text-mint-600">{active.filter(s => s.category === 'positive').length}</p><p className="text-[10px] text-mint-500">Positive</p></div>
                          <div className="text-center p-2 rounded-lg bg-warm-50"><p className="text-lg font-bold text-warm-600">{active.filter(s => s.category === 'neutral').length}</p><p className="text-[10px] text-warm-500">Neutral</p></div>
                          <div className="text-center p-2 rounded-lg bg-rose-50"><p className="text-lg font-bold text-rose-600">{active.filter(s => s.category === 'negative').length}</p><p className="text-[10px] text-rose-500">Negative</p></div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {answers.q_suicide_attempt === 'Yes' && (
                <div className="mt-4 p-3 md:p-4 bg-rose-50 rounded-xl border border-rose-200">
                  <p className="text-xs md:text-sm text-rose-700 font-medium">If you are having thoughts of self-harm, please know you are not alone. Call 988 (Suicide & Crisis Lifeline) or reach out to your guardian.</p>
                </div>
              )}

              <div className="mt-5 md:mt-6">
                <button onClick={handleSubmit} disabled={submitting || !allQuestionsAnswered} className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 md:py-4 text-sm md:text-base disabled:opacity-50">
                  {submitting ? (
                    <div className="flex items-center gap-2"><div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Analyzing & Submitting...</div>
                  ) : <><Save size={20} /> Submit Check-In</>}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
