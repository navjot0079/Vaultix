import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  HiOutlineCpuChip,
  HiOutlinePaperAirplane,
  HiOutlineSparkles,
  HiOutlineLightBulb,
  HiOutlineArrowPath,
} from 'react-icons/hi2';
import api from '../services/api.js';
import Button from '../components/ui/Button.jsx';
import { staggerContainer, staggerItem } from '../animations/pageTransitions.js';

const AIInsightsPage = () => {
  const [insights, setInsights] = useState([]);
  const [insightsLoading, setInsightsLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const chatEndRef = useRef(null);

  useEffect(() => {
    let active = true;

    api.get('/ai-insights')
      .then(({ data }) => {
        if (!active) return;
        const rawInsights = data.data?.insights || data.data || [];
        setInsights(Array.isArray(rawInsights) ? rawInsights : typeof rawInsights === 'string' ? [{ text: rawInsights }] : []);
      })
      .catch(() => {
        if (active) toast.error('Failed to load insights');
      })
      .finally(() => {
        if (active) setInsightsLoading(false);
      });

    return () => { active = false; };
  }, [refreshKey]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleRefresh = () => {
    setInsightsLoading(true);
    setRefreshKey((key) => key + 1);
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    const q = question.trim();
    setMessages(prev => [...prev, { role: 'user', text: q }]);
    setQuestion('');
    setAsking(true);
    try {
      const { data } = await api.post('/ai-insights/ask', { question: q });
      const answer = data.data?.answer || data.data?.response || 'I couldn\'t generate a response. Please try again.';
      setMessages(prev => [...prev, { role: 'ai', text: answer }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally { setAsking(false); }
  };

  const insightColors = ['#8FB938', '#7D9B6B', '#C08443', '#82908B', '#708F85', '#A6C85C', '#8A775D', '#BA7860'];

  const suggestedQuestions = [
    'How can I reduce my monthly expenses?',
    'What category am I spending the most on?',
    'Am I on track with my savings goals?',
    'What\'s my average daily spending?',
  ];

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-6">
      {/* Header */}
      <motion.div variants={staggerItem}>
        <h1 className="text-2xl md:text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>
          <HiOutlineCpuChip className="inline w-8 h-8 mr-2" style={{ color: '#8FB938' }} />
          AI Insights
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>AI-powered financial analysis and Q&A</p>
      </motion.div>

      {/* Insights Cards */}
      <motion.div variants={staggerItem}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-display font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <HiOutlineLightBulb className="w-5 h-5" style={{ color: '#f59e0b' }} />
            Financial Insights
          </h2>
          <Button variant="ghost" size="sm" icon={HiOutlineArrowPath} onClick={handleRefresh} disabled={insightsLoading}>
            Refresh
          </Button>
        </div>

        {insightsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass-card p-5 animate-pulse">
                <div className="h-4 w-3/4 skeleton rounded mb-3" />
                <div className="h-3 w-full skeleton rounded mb-2" />
                <div className="h-3 w-2/3 skeleton rounded" />
              </div>
            ))}
          </div>
        ) : insights.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <div className="text-4xl mb-3">🤖</div>
            <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Add some expenses and income to get AI-powered insights.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {insights.slice(0, 8).map((insight, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }} className="glass-card p-5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 rounded-full blur-2xl opacity-15"
                  style={{ background: insightColors[i % insightColors.length] }} />
                <div className="relative">
                  <HiOutlineSparkles className="w-5 h-5 mb-2" style={{ color: insightColors[i % insightColors.length] }} />
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {typeof insight === 'string' ? insight : insight.text || insight.message || insight.title || JSON.stringify(insight)}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Chat Section */}
      <motion.div variants={staggerItem} className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <h2 className="text-base font-display font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <HiOutlineCpuChip className="w-5 h-5" style={{ color: '#8FB938' }} />
            Ask AI About Your Finances
          </h2>
        </div>

        {/* Messages */}
        <div className="p-6 space-y-4 max-h-[400px] overflow-y-auto" style={{ minHeight: 200 }}>
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">💬</div>
              <p className="text-sm mb-4" style={{ color: 'var(--text-tertiary)' }}>
                Ask any question about your finances
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {suggestedQuestions.map(q => (
                  <button key={q} onClick={() => setQuestion(q)}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer hover:bg-[var(--bg-tertiary)]"
                    style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm ${msg.role === 'user' ? 'rounded-br-md' : 'rounded-bl-md'}`}
                  style={{
                    background: msg.role === 'user' ? '#C5F36B' : 'var(--bg-secondary)',
                    color: msg.role === 'user' ? '#101110' : 'var(--text-primary)',
                    border: msg.role === 'ai' ? '1px solid var(--border-color)' : 'none',
                  }}>
                  {msg.role === 'ai' && <HiOutlineCpuChip className="w-4 h-4 mb-1 inline-block mr-1" style={{ color: '#8FB938' }} />}
                  <span style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</span>
                </div>
              </motion.div>
            ))
          )}
          {asking && (
            <div className="flex justify-start">
              <div className="px-4 py-3 rounded-2xl rounded-bl-md" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
                  <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleAsk} className="px-6 py-4 border-t flex gap-3" style={{ borderColor: 'var(--border-color)' }}>
          <input type="text" value={question} onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about your finances..."
            disabled={asking}
            className="flex-1 px-4 py-3 rounded-xl text-sm outline-none border-2 transition-all duration-200"
            style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}
          />
          <Button type="submit" icon={HiOutlinePaperAirplane} isLoading={asking} disabled={!question.trim()}>
            Send
          </Button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default AIInsightsPage;
