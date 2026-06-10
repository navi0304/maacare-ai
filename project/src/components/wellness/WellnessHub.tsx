import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { getLatestRiskLevel } from '../../services/wellnessService';
import GlassCard from '../ui/GlassCard';
import type { CheckInLog, RiskLevel } from '../../types';
import {
  Heart, Sun, Moon, Droplets, Apple, Wind, BookOpen,
  Sparkles, Shield, Phone, MessageCircle, Play,
  Coffee, Leaf, Eye
} from 'lucide-react';

interface WellnessCard {
  id: string;
  title: string;
  description: string;
  icon: typeof Heart;
  color: string;
  bgColor: string;
  category: string;
  duration?: string;
}

const lowRiskCards: WellnessCard[] = [
  { id: 'affirm1', title: 'Daily Affirmation', description: '"I am strong, I am capable, and I am doing my best for my baby."', icon: Sparkles, color: 'text-lavender-600', bgColor: 'bg-lavender-100', category: 'affirmations' },
  { id: 'affirm2', title: 'You Are Enough', description: '"Every day I show up for my child, I am already a wonderful mother."', icon: Heart, color: 'text-rose-500', bgColor: 'bg-rose-100', category: 'affirmations' },
  { id: 'motiv1', title: 'Daily Motivation', description: '"Small steps every day lead to big changes. Celebrate your progress."', icon: Sun, color: 'text-warm-500', bgColor: 'bg-warm-100', category: 'motivation' },
  { id: 'lifestyle1', title: 'Healthy Lifestyle Tip', description: 'Try a 10-minute walk outdoors today. Fresh air and gentle movement boost mood.', icon: Leaf, color: 'text-mint-600', bgColor: 'bg-mint-100', category: 'lifestyle' },
  { id: 'lifestyle2', title: 'Stay Connected', description: 'Share a moment with a friend today. Social connections strengthen recovery.', icon: MessageCircle, color: 'text-medical-500', bgColor: 'bg-medical-100', category: 'lifestyle' },
];

const moderateRiskCards: WellnessCard[] = [
  { id: 'breathe1', title: '4-7-8 Breathing', description: 'Inhale 4 seconds, hold 7 seconds, exhale 8 seconds. Repeat 3 times for calm.', icon: Wind, color: 'text-medical-500', bgColor: 'bg-medical-100', category: 'breathing', duration: '3 min' },
  { id: 'breathe2', title: 'Box Breathing', description: 'Inhale 4s, hold 4s, exhale 4s, hold 4s. Calms your nervous system.', icon: Wind, color: 'text-lavender-500', bgColor: 'bg-lavender-100', category: 'breathing', duration: '5 min' },
  { id: 'sleep1', title: 'Sleep Hygiene Tips', description: 'Keep a consistent bedtime, dim lights 1 hour before sleep, avoid screens.', icon: Moon, color: 'text-indigo-500', bgColor: 'bg-indigo-100', category: 'sleep' },
  { id: 'sleep2', title: 'Evening Wind-Down', description: 'Try a warm bath and gentle stretching before bed tonight.', icon: Coffee, color: 'text-warm-500', bgColor: 'bg-warm-100', category: 'sleep', duration: '15 min' },
  { id: 'stress1', title: 'Stress Management', description: 'Write down 3 things you are grateful for today. Gratitude reduces stress.', icon: BookOpen, color: 'text-mint-600', bgColor: 'bg-mint-100', category: 'stress' },
  { id: 'stress2', title: 'Progressive Relaxation', description: 'Tense and release each muscle group, starting from your toes upward.', icon: Eye, color: 'text-lavender-500', bgColor: 'bg-lavender-100', category: 'stress', duration: '10 min' },
];

const highRiskCards: WellnessCard[] = [
  { id: 'mental1', title: 'Crisis Support', description: 'If you are in crisis, please call the National Suicide Prevention Lifeline: 988', icon: Phone, color: 'text-rose-600', bgColor: 'bg-rose-100', category: 'crisis' },
  { id: 'mental2', title: 'Professional Guidance', description: 'Consider reaching out to a licensed therapist specializing in postpartum care.', icon: Shield, color: 'text-medical-600', bgColor: 'bg-medical-100', category: 'professional' },
  { id: 'guardian1', title: 'Talk to Your Guardian', description: 'Share how you are feeling with your guardian. You do not have to go through this alone.', icon: MessageCircle, color: 'text-warm-600', bgColor: 'bg-warm-100', category: 'guardian' },
  { id: 'breathe3', title: 'Grounding Exercise', description: 'Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.', icon: Wind, color: 'text-mint-600', bgColor: 'bg-mint-100', category: 'breathing', duration: '5 min' },
  { id: 'mental3', title: 'Safety Plan', description: 'Create a list of people and resources you can contact when feeling overwhelmed.', icon: Shield, color: 'text-lavender-600', bgColor: 'bg-lavender-100', category: 'professional' },
];

const meditationSessions = [
  { id: 'med1', title: 'Morning Calm', duration: '5 min', icon: Sun, color: 'text-warm-500', bgColor: 'bg-warm-100' },
  { id: 'med2', title: 'Self-Compassion', duration: '10 min', icon: Heart, color: 'text-rose-500', bgColor: 'bg-rose-100' },
  { id: 'med3', title: 'Body Scan', duration: '15 min', icon: Eye, color: 'text-lavender-500', bgColor: 'bg-lavender-100' },
  { id: 'med4', title: 'Sleep Meditation', duration: '20 min', icon: Moon, color: 'text-indigo-500', bgColor: 'bg-indigo-100' },
];

export default function WellnessHub() {
  const { mother } = useAuth();
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('low');
  const [latestLog, setLatestLog] = useState<CheckInLog | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');

  useEffect(() => {
    if (!mother) return;
    getLatestRiskLevel(mother.id).then(({ riskLevel: rl, latestLog: log }) => {
      if (log) {
        setLatestLog(log);
        setRiskLevel(rl);
      }
    }).catch(() => {});
  }, [mother]);

  const getCards = () => {
    switch (riskLevel) {
      case 'high': return highRiskCards;
      case 'moderate': return moderateRiskCards;
      default: return lowRiskCards;
    }
  };

  const categories = ['all', ...new Set(getCards().map(c => c.category))];

  const filteredCards = activeCategory === 'all'
    ? getCards()
    : getCards().filter(c => c.category === activeCategory);

  const riskBanner = {
    low: { bg: 'bg-mint-50', border: 'border-mint-200', text: 'text-mint-700', label: 'Low Risk - Keep up the great work!', icon: Sun },
    moderate: { bg: 'bg-warm-50', border: 'border-warm-200', text: 'text-warm-700', label: 'Moderate Risk - Focus on self-care', icon: Moon },
    high: { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', label: 'High Risk - Please reach out for support', icon: Phone },
  };

  const rb = riskBanner[riskLevel];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="section-title">Wellness Hub</h1>
        <p className="text-gray-500 text-sm mt-1">Personalized recommendations for your recovery</p>
      </motion.div>

      {/* Risk Status Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-5 rounded-2xl border ${rb.bg} ${rb.border}`}
      >
        <div className="flex items-center gap-3">
          <rb.icon size={24} className={rb.text} />
          <div>
            <p className={`font-semibold ${rb.text}`}>{rb.label}</p>
            <p className="text-sm text-gray-600 mt-0.5">
              Based on your latest check-in {latestLog ? `(${new Date(latestLog.date).toLocaleDateString()})` : ''}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              activeCategory === cat
                ? 'bg-lavender-500 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-lavender-200'
            }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {/* Wellness Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence>
          {filteredCards.map((card, i) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: i * 0.05 }}
            >
              <GlassCard hover className="relative overflow-hidden">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl ${card.bgColor} flex items-center justify-center shrink-0`}>
                    <card.icon size={22} className={card.color} />
                  </div>
                  <div className="flex-1">
                    <h3 className="card-title text-base">{card.title}</h3>
                    <p className="text-sm text-gray-600 mt-1 leading-relaxed">{card.description}</p>
                    {card.duration && (
                      <span className="text-xs text-gray-400 mt-2 inline-flex items-center gap-1">
                        <Play size={10} /> {card.duration}
                      </span>
                    )}
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Breathing Exercise */}
      <GlassCard delay={0.5}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="card-title">Breathing Exercise</h3>
          <button
            onClick={() => setBreathingActive(!breathingActive)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              breathingActive ? 'bg-rose-100 text-rose-600' : 'bg-lavender-100 text-lavender-600'
            }`}
          >
            {breathingActive ? 'Stop' : 'Start'}
          </button>
        </div>

        <div className="flex items-center justify-center py-8">
          <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-1000 ${
            breathingActive
              ? breathingPhase === 'inhale' ? 'bg-lavender-200 scale-110' :
                breathingPhase === 'hold' ? 'bg-medical-200 scale-105' :
                'bg-mint-200 scale-90'
              : 'bg-gray-100'
          }`}>
            <div className="text-center">
              <Wind size={24} className={breathingActive ? 'text-lavender-600' : 'text-gray-400'} />
              <p className="text-sm font-medium mt-1 text-gray-700">
                {breathingActive ? breathingPhase.charAt(0).toUpperCase() + breathingPhase.slice(1) : 'Ready'}
              </p>
            </div>
          </div>
        </div>

        {breathingActive && (
          <BreathingAnimation
            phase={breathingPhase}
            setPhase={setBreasingPhase => {
              setBreathingPhase(setBreasingPhase);
            }}
          />
        )}
      </GlassCard>

      {/* Meditation Sessions */}
      <GlassCard delay={0.6}>
        <h3 className="card-title mb-4">Meditation Sessions</h3>
        <div className="grid grid-cols-2 gap-3">
          {meditationSessions.map(session => (
            <div key={session.id} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-100 hover:border-lavender-200 transition-colors cursor-pointer">
              <div className={`w-10 h-10 rounded-lg ${session.bgColor} flex items-center justify-center`}>
                <session.icon size={18} className={session.color} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{session.title}</p>
                <p className="text-xs text-gray-400">{session.duration}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Hydration & Nutrition */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <HydrationTracker />
        <NutritionGuidance />
      </div>

      {/* Daily Motivation Card */}
      <GlassCard delay={0.8} className="bg-gradient-to-br from-lavender-50 to-medical-50">
        <div className="text-center py-4">
          <Sparkles size={32} className="mx-auto text-lavender-500 mb-3" />
          <h3 className="text-lg font-display font-semibold text-gray-900 mb-2">Today's Motivation</h3>
          <p className="text-gray-700 italic leading-relaxed max-w-md mx-auto">
            "The fact that you are here, taking care of yourself, shows incredible strength. Your baby is lucky to have you."
          </p>
        </div>
      </GlassCard>
    </div>
  );
}

function BreathingAnimation({ phase, setPhase }: { phase: 'inhale' | 'hold' | 'exhale'; setPhase: (p: 'inhale' | 'hold' | 'exhale') => void }) {
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (phase === 'inhale') {
      timers.push(setTimeout(() => setPhase('hold'), 4000));
    } else if (phase === 'hold') {
      timers.push(setTimeout(() => setPhase('exhale'), 7000));
    } else {
      timers.push(setTimeout(() => setPhase('inhale'), 8000));
    }
    return () => timers.forEach(clearTimeout);
  }, [phase, setPhase]);

  return (
    <div className="text-center">
      <p className="text-sm text-gray-500">
        {phase === 'inhale' ? 'Breathe in slowly...' :
         phase === 'hold' ? 'Hold your breath...' :
         'Breathe out slowly...'}
      </p>
    </div>
  );
}

function HydrationTracker() {
  const [glasses, setGlasses] = useState(0);
  const goal = 8;

  return (
    <GlassCard delay={0.7}>
      <div className="flex items-center gap-2 mb-4">
        <Droplets size={18} className="text-medical-500" />
        <h3 className="card-title">Hydration</h3>
      </div>
      <div className="flex items-center gap-2 mb-3">
        {Array.from({ length: goal }).map((_, i) => (
          <button
            key={i}
            onClick={() => setGlasses(i + 1)}
            className={`w-8 h-10 rounded-lg border-2 transition-all ${
              i < glasses ? 'bg-medical-400 border-medical-400' : 'bg-white border-gray-200 hover:border-medical-200'
            }`}
          />
        ))}
      </div>
      <p className="text-sm text-gray-600">{glasses}/{goal} glasses today</p>
    </GlassCard>
  );
}

function NutritionGuidance() {
  const tips = [
    'Eat iron-rich foods like spinach and lentils',
    'Include omega-3 sources like salmon or walnuts',
    'Stay hydrated while breastfeeding',
    'Choose whole grains for sustained energy',
  ];

  return (
    <GlassCard delay={0.75}>
      <div className="flex items-center gap-2 mb-4">
        <Apple size={18} className="text-mint-500" />
        <h3 className="card-title">Nutrition Guidance</h3>
      </div>
      <div className="space-y-2">
        {tips.map((tip, i) => (
          <div key={i} className="flex items-center gap-2 p-2 bg-mint-50/50 rounded-lg">
            <Leaf size={14} className="text-mint-500 shrink-0" />
            <p className="text-sm text-gray-700">{tip}</p>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
