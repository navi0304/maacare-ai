import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { getCheckInLogs } from '../../services/analyticsService';
import { generateChatResponse } from '../../services/chatbotService';
import type { ChatMessage, CheckInLog } from '../../types';
import { Send, Mic, MicOff, BarChart3, Heart, Moon, Apple, Clock, Baby, Sparkles } from 'lucide-react';

const quickActions = [
  { label: 'Recovery Score', icon: BarChart3, prompt: 'Show me my recovery score' },
  { label: 'Wellness Tips', icon: Heart, prompt: 'Give me some wellness tips' },
  { label: 'Sleep Guidance', icon: Moon, prompt: 'Help me with sleep advice' },
  { label: 'Nutrition', icon: Apple, prompt: 'What nutrition advice do you have?' },
  { label: 'Mood History', icon: Clock, prompt: 'Show my mood history' },
];

export default function Companion() {
  const { mother } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState<CheckInLog[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    if (!mother) return;
    getCheckInLogs(mother.id, false).then(data => setLogs(data)).catch(() => {});
  }, [mother]);

  useEffect(() => {
    setMessages([{
      id: '1',
      role: 'assistant',
      content: `Hello ${mother?.full_name?.split(' ')[0] || 'there'}! I'm your MaaCare Companion. I'm here to provide emotional support, recovery guidance, and wellness recommendations. How can I help you today?`,
      timestamp: new Date(),
    }]);
  }, [mother]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // FastAPI placeholder: replace with POST /api/chatbot/message
    setTimeout(() => {
      const response = generateChatResponse(text, logs);
      const assistantMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'assistant', content: response, timestamp: new Date() };
      setMessages(prev => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 800);
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch {
      // Microphone not available
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
      setIsRecording(false);
      setInput(prev => prev || 'I was trying to tell you how I am feeling today...');
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7.5rem)] lg:h-[calc(100vh-4rem)]">
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-lavender-100 flex items-center justify-center">
            <Baby size={20} className="text-lavender-600" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-display font-bold text-gray-900">MaaCare Companion</h1>
            <p className="text-[10px] md:text-xs text-gray-500">Your AI wellness assistant</p>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-mint-400 animate-pulse-soft" />
            <span className="text-[10px] md:text-xs text-mint-600 font-medium">Online</span>
          </div>
        </div>
      </motion.div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 md:space-y-4 mb-3 pr-1 md:pr-2">
        <AnimatePresence>
          {messages.map(msg => (
            <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[88%] md:max-w-[70%] ${
                msg.role === 'user'
                  ? 'bg-lavender-500 text-white rounded-2xl rounded-br-md px-3 md:px-4 py-2.5 md:py-3'
                  : 'glass-card rounded-2xl rounded-bl-md px-3 md:px-4 py-2.5 md:py-3'
              }`}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-1.5">
                    <Sparkles size={12} className="text-lavender-500" />
                    <span className="text-[10px] md:text-xs font-medium text-lavender-600">MaaCare Companion</span>
                  </div>
                )}
                <p className={`text-xs md:text-sm whitespace-pre-line leading-relaxed ${msg.role === 'user' ? 'text-white' : 'text-gray-700'}`}>
                  {msg.content}
                </p>
                <p className={`text-[9px] md:text-[10px] mt-1 ${msg.role === 'user' ? 'text-lavender-200' : 'text-gray-400'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isTyping && (
          <div className="flex justify-start">
            <div className="glass-card rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex items-center gap-1.5">
                <Sparkles size={12} className="text-lavender-500" />
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-lavender-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-lavender-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-lavender-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <div className="mb-2 shrink-0">
        <div className="flex items-center gap-1.5 md:gap-2 overflow-x-auto pb-1 md:pb-2 -mx-1 px-1">
          {quickActions.map(action => (
            <button key={action.label} onClick={() => sendMessage(action.prompt)}
              className="flex items-center gap-1.5 px-2.5 md:px-3 py-1.5 md:py-2 bg-white border border-gray-200 rounded-lg md:rounded-xl text-[10px] md:text-xs font-medium text-gray-600 whitespace-nowrap hover:border-lavender-300 hover:text-lavender-600 transition-colors shrink-0">
              <action.icon size={12} />{action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="glass-card p-2 md:p-3 flex items-center gap-2 md:gap-3 shrink-0">
        <button onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
          className={`p-2 md:p-2.5 rounded-lg md:rounded-xl transition-all shrink-0 ${
            isRecording ? 'bg-rose-500 text-white animate-pulse' : 'bg-gray-100 text-gray-500 hover:bg-lavender-100 hover:text-lavender-600'
          }`}>
          {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
          className="flex-1 px-3 md:px-4 py-2 md:py-2.5 bg-gray-50 rounded-lg md:rounded-xl text-xs md:text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lavender-300 min-w-0"
          placeholder="Type your message..." />
        <button onClick={() => sendMessage(input)} disabled={!input.trim()}
          className="p-2 md:p-2.5 rounded-lg md:rounded-xl bg-lavender-500 text-white hover:bg-lavender-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all shrink-0">
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
