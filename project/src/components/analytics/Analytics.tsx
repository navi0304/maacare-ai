import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { getCheckInLogs, filterLogsByView, computeAverages, computeRecoveryTrend } from '../../services/analyticsService';
import { getSentimentBgClass } from '../../lib/sentiment';
import GlassCard from '../ui/GlassCard';
import type { CheckInLog, QuestionKey } from '../../types';
import { BarChart3, TrendingUp, TrendingDown, Calendar, Activity, SmilePlus } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, BarChart, Bar
} from 'recharts';

type ViewMode = 'weekly' | 'monthly';

export default function Analytics() {
  const { mother } = useAuth();
  const [logs, setLogs] = useState<CheckInLog[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('weekly');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!mother) return;
    getCheckInLogs(mother.id).then(data => { setLogs(data); setLoading(false); }).catch(() => setLoading(false));
  }, [mother]);

  const filteredLogs = filterLogsByView(logs, viewMode);

  const chartData = filteredLogs.map(log => ({
    date: new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    recovery: log.recovery_score,
    depression: log.depression_score,
    sentiment: log.sentiment_score,
    confidence: log.confidence_score,
  }));

  const avg = computeAverages(logs);
  const latestRisk = logs.length > 0 ? logs[logs.length - 1].risk_level : 'low';
  const trendRecovery = computeRecoveryTrend(logs);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 rounded-full border-4 border-lavender-200 border-t-lavender-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="section-title">Recovery Analytics</h1>
            <p className="text-gray-500 text-sm mt-1">Track your progress over time</p>
          </div>
          <div className="flex items-center gap-2 bg-white rounded-xl p-1 border border-gray-100">
            {(['weekly', 'monthly'] as ViewMode[]).map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === mode ? 'bg-lavender-500 text-white' : 'text-gray-600 hover:text-lavender-600'
                }`}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {logs.length === 0 ? (
        <GlassCard className="text-center py-12">
          <BarChart3 size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Data Yet</h3>
          <p className="text-gray-500 text-sm">Complete your first daily check-in to start tracking your recovery.</p>
        </GlassCard>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <GlassCard delay={0.1}>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp size={16} className="text-lavender-500" />
                <span className="text-xs font-medium text-gray-500">Avg Recovery</span>
              </div>
              <p className="text-2xl font-bold text-lavender-600">{avg.recovery}%</p>
              <div className="flex items-center gap-1 mt-1">
                {trendRecovery >= 0 ? (
                  <TrendingUp size={12} className="text-mint-500" />
                ) : (
                  <TrendingDown size={12} className="text-rose-500" />
                )}
                <span className={`text-xs font-medium ${trendRecovery >= 0 ? 'text-mint-600' : 'text-rose-600'}`}>
                  {trendRecovery >= 0 ? '+' : ''}{trendRecovery} from last
                </span>
              </div>
            </GlassCard>

            <GlassCard delay={0.2}>
              <div className="flex items-center gap-2 mb-2">
                <Activity size={16} className="text-medical-500" />
                <span className="text-xs font-medium text-gray-500">Avg Depression</span>
              </div>
              <p className="text-2xl font-bold text-medical-600">{avg.depression}%</p>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-md mt-1 inline-block ${
                latestRisk === 'low' ? 'bg-mint-100 text-mint-700' :
                latestRisk === 'moderate' ? 'bg-warm-100 text-warm-700' : 'bg-rose-100 text-rose-700'
              }`}>
                {latestRisk} risk
              </span>
            </GlassCard>

            <GlassCard delay={0.3}>
              <div className="flex items-center gap-2 mb-2">
                <Calendar size={16} className="text-mint-500" />
                <span className="text-xs font-medium text-gray-500">Check-ins</span>
              </div>
              <p className="text-2xl font-bold text-mint-600">{logs.length}</p>
              <span className="text-xs text-gray-400">total entries</span>
            </GlassCard>

            <GlassCard delay={0.4}>
              <div className="flex items-center gap-2 mb-2">
                <Activity size={16} className="text-warm-500" />
                <span className="text-xs font-medium text-gray-500">Avg Sentiment</span>
              </div>
              <p className="text-2xl font-bold text-warm-600">{avg.sentiment}%</p>
              <span className="text-xs text-gray-400">emotional score</span>
            </GlassCard>
          </div>

          {/* Recovery Trend Chart */}
          <GlassCard delay={0.5}>
            <h3 className="card-title mb-4">Recovery Trend</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="recoveryGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3e8ff" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#d8b4fe" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#d8b4fe" domain={[0, 100]} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #f3e8ff', boxShadow: '0 4px 20px rgba(168,85,247,0.1)' }} />
                  <Area type="monotone" dataKey="recovery" stroke="#a855f7" fill="url(#recoveryGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Depression & Sentiment Trends */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassCard delay={0.6}>
              <h3 className="card-title mb-4">Depression Trend</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#93c5fd" />
                    <YAxis tick={{ fontSize: 10 }} stroke="#93c5fd" domain={[0, 100]} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #dbeafe' }} />
                    <Line type="monotone" dataKey="depression" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard delay={0.7}>
              <h3 className="card-title mb-4 flex items-center gap-2">
                <SmilePlus size={18} className="text-mint-500" />
                Sentiment Trend
              </h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#86efac" />
                    <YAxis tick={{ fontSize: 10 }} stroke="#86efac" domain={[0, 100]} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #dcfce7' }} />
                    <Line type="monotone" dataKey="sentiment" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e', r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>

          {/* Sentiment Category Breakdown - Latest Check-in */}
          {logs.length > 0 && (() => {
            const latestLog = logs[logs.length - 1];
            // Only emotional questions get sentiment analysis
            const emotionalQuestions: QuestionKey[] = ['q_sad_tearful', 'q_irritable', 'q_anxious', 'q_guilt', 'q_suicide_attempt'];
            const sentimentBreakdown = emotionalQuestions.map(qKey => {
              const voiceKey = `v_${qKey.slice(2)}` as keyof CheckInLog;
              const scoreKey = `s_${qKey.slice(2)}` as keyof CheckInLog;
              const catKey = `sc_${qKey.slice(2)}` as keyof CheckInLog;
              return {
                key: qKey,
                hasInput: !!(latestLog[voiceKey] as string),
                score: latestLog[scoreKey] as number | null,
                category: latestLog[catKey] as string | null,
              };
            }).filter(s => s.hasInput && s.category);

            if (sentimentBreakdown.length === 0) return null;

            const counts = { positive: 0, neutral: 0, negative: 0 };
            sentimentBreakdown.forEach(s => {
              if (s.category) counts[s.category as keyof typeof counts]++;
            });

            return (
              <GlassCard delay={0.75}>
                <h3 className="card-title mb-4 flex items-center gap-2">
                  <SmilePlus size={18} className="text-lavender-500" />
                  Sentiment Breakdown (Latest)
                </h3>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="text-center p-3 rounded-xl bg-mint-50 border border-mint-100">
                    <p className="text-xl font-bold text-mint-600">{counts.positive}</p>
                    <p className="text-[10px] font-medium text-mint-500">Positive</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-warm-50 border border-warm-100">
                    <p className="text-xl font-bold text-warm-600">{counts.neutral}</p>
                    <p className="text-[10px] font-medium text-warm-500">Neutral</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-rose-50 border border-rose-100">
                    <p className="text-xl font-bold text-rose-600">{counts.negative}</p>
                    <p className="text-[10px] font-medium text-rose-500">Negative</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {sentimentBreakdown.map(s => (
                    <div key={s.key} className="flex items-center gap-3 py-1.5 px-3 rounded-lg bg-white border border-gray-50">
                      <span className="text-xs text-gray-600 flex-1 capitalize">
                        {s.key.replace('q_', '').replace(/_/g, ' ')}
                      </span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${s.category ? getSentimentBgClass(s.category as 'positive' | 'neutral' | 'negative') : 'bg-gray-100 text-gray-400'}`}>
                        {s.category || 'N/A'}
                      </span>
                      <span className="text-[10px] text-gray-400 min-w-[28px] text-right">{s.score ?? '-'}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            );
          })()}

          {/* Check-in Consistency */}
          <GlassCard delay={0.8}>
            <h3 className="card-title mb-4">Check-in Consistency</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffedd5" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#fdba74" />
                  <YAxis tick={{ fontSize: 10 }} stroke="#fdba74" domain={[0, 100]} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #ffedd5' }} />
                  <Bar dataKey="confidence" fill="#f97316" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Risk Level History */}
          <GlassCard delay={0.9}>
            <h3 className="card-title mb-4">Risk Level History</h3>
            <div className="space-y-2">
              {logs.slice(-10).reverse().map((log) => (
                <div key={log.id} className="flex items-center gap-4 p-3 rounded-xl bg-white border border-gray-50">
                  <span className="text-sm text-gray-500 w-24">
                    {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        log.risk_level === 'low' ? 'bg-mint-400' :
                        log.risk_level === 'moderate' ? 'bg-warm-400' : 'bg-rose-400'
                      }`}
                      style={{ width: `${100 - log.recovery_score}%` }}
                    />
                  </div>
                  <span className={`text-xs font-semibold capitalize min-w-[80px] text-right ${
                    log.risk_level === 'low' ? 'text-mint-600' :
                    log.risk_level === 'moderate' ? 'text-warm-600' : 'text-rose-600'
                  }`}>
                    {log.risk_level}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
}
