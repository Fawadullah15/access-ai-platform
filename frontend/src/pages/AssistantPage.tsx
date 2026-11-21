import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AppShell } from '../components/layout/AppShell';
import { Icon } from '../components/common/Icon';
import { assistantApi, type AssistantMessage, type OpportunitySummary } from '../api/client';

interface ChatTurn {
  sender: 'user' | 'assistant';
  text: string;
  citedOpportunities?: OpportunitySummary[];
  language?: 'en' | 'ur' | 'ps';
}

export const AssistantPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [inputText, setInputText] = useState('');
  const [language, setLanguage] = useState<'en' | 'ur' | 'ps'>('en');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const conversationEndRef = useRef<HTMLDivElement>(null);
  const displayName = user?.email?.split('@')[0] || 'Learner';

  const isRTL = language === 'ur' || language === 'ps';

  const scrollToBottom = () => {
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (overrideText?: string) => {
    const textToSend = overrideText || inputText;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatTurn = {
      sender: 'user',
      text: textToSend.trim(),
      language,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);
    setError(null);

    try {
      const response = await assistantApi.chat({
        message: textToSend.trim(),
        language,
      });

      const assistantTurn: ChatTurn = {
        sender: 'assistant',
        text: (response as any).reply || (response as any).content || '',
        citedOpportunities: (response as any).grounded_records || (response as any).cited_opportunities || [],
        language: (response as any).language || language,
      };

      setMessages((prev) => [...prev, assistantTurn]);
    } catch (err: any) {
      setError(err?.message || 'Failed to get a response from Assistant.');
    } finally {
      setLoading(false);
    }
  };

  const suggestions: Record<'en' | 'ur' | 'ps', string[]> = {
    en: [
      'Which scholarships are open right now?',
      'Tell me about IT training programs in KP',
      'What are the requirements for PEEF scholarship?',
      'How does the eligibility check work?',
    ],
    ur: [
      'اس وقت کون سے وظائف کھلے ہیں؟',
      'کے پی میں آئی ٹی ٹریننگ پروگرامز کے بارے میں بتائیں',
      'پیف اسکالرشپ کے لیے کیا شرائط ہیں؟',
      'اہلیت کی جانچ کیسے کام کرتی ہے؟',
    ],
    ps: [
      'اوس مهال کوم سکالرشپونه شتون لري؟',
      'په خیبر پښتونخوا کې د آی ټي روزنیزو پروګرامونو په اړه ووایاست',
      'د PEEF سکالرشپ لپاره کوم شرایط دي؟',
      'د وړتیا معلومول څنګه کار کوي؟',
    ],
  };

  const getGreeting = () => {
    switch (language) {
      case 'ur':
        return `ہیلو ${displayName}۔ میں آپ کو پاکستان بھر کے تصدیق شدہ تعلیمی وظائف، انٹرنشپس اور ملازمتوں کی تفصیلات اور اہلیت سمجھنے میں مدد کر سکتا ہوں۔`;
      case 'ps':
        return `سلامونه ${displayName}۔ زه کولی شم تاسو سره د تصدیق شویو بورسونو، انټرنشپونو او کاري فرصتونو په موندلو او د شرایطو په پوهیدو کې مرسته وکړم۔`;
      default:
        return `Hello ${displayName}. I am your grounded AccessAI Assistant. I can help you find verified scholarships, internships, and understand eligibility requirements using official sources.`;
    }
  };

  return (
    <AppShell>
      <div className={`assistant-page ${isRTL ? 'rtl-mode' : ''}`}>
        <header>
          <div>
            <span className="assistant-mark">
              <Icon name="spark" />
            </span>
            <div>
              <h1>AccessAI Assistant</h1>
              <p>
                <i /> Grounded Verification Engine · {language === 'en' ? 'English' : language === 'ur' ? 'اردو (Urdu)' : 'پښتو (Pashto)'}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <select
              aria-label="Select language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'en' | 'ur' | 'ps')}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                fontSize: '12px',
                fontWeight: 600,
                background: 'white',
                color: 'var(--ink)',
                cursor: 'pointer',
              }}
            >
              <option value="en">English</option>
              <option value="ur">اردو (Urdu)</option>
              <option value="ps">پښتو (Pashto)</option>
            </select>
          </div>
        </header>

        <div className="conversation">
          {/* Welcome Message */}
          <div className="ai-message">
            <span className="assistant-mark">
              <Icon name="spark" size={17} />
            </span>
            <div>
              <p>{getGreeting()}</p>
              <strong style={{ fontSize: '13px', display: 'block', marginTop: '6px' }}>
                {language === 'ur'
                  ? 'آپ کس بارے میں جاننا چاہتے ہیں؟'
                  : language === 'ps'
                  ? 'تاسو د څه شي په اړه پوښتنه کول غواړئ؟'
                  : 'What would you like to explore today?'}
              </strong>
            </div>
          </div>

          {/* Quick Suggestions */}
          {messages.length === 0 && (
            <div className="suggestions">
              {suggestions[language].map((q) => (
                <button key={q} type="button" onClick={() => handleSend(q)}>
                  <span>{q}</span>
                  <Icon name="arrow" size={16} />
                </button>
              ))}
            </div>
          )}

          {/* Conversation History */}
          {messages.map((turn, i) => (
            <div key={i} style={{ marginBottom: '16px' }}>
              {turn.sender === 'user' ? (
                <div className="user-message" style={{ whiteSpace: 'pre-wrap' }}>
                  {turn.text}
                </div>
              ) : (
                <div className="ai-message">
                  <span className="assistant-mark">
                    <Icon name="spark" size={17} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <p style={{ whiteSpace: 'pre-line', lineHeight: 1.6 }}>{turn.text}</p>

                    {/* Grounded Opportunity Citations */}
                    {turn.citedOpportunities && turn.citedOpportunities.length > 0 && (
                      <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px solid var(--line)' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#0d8b68', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          Verified Opportunities Cited:
                        </span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                          {turn.citedOpportunities.map((opp) => (
                            <div
                              key={opp.id}
                              onClick={() => navigate(`/opportunities/${opp.id}`)}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '10px 14px',
                                background: '#f8fafc',
                                border: '1px solid var(--line)',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                              }}
                            >
                              <div>
                                <strong style={{ fontSize: '13px', color: 'var(--ink)' }}>{opp.title}</strong>
                                <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>
                                  {opp.organization} · {opp.province || 'All Pakistan'} · Deadline: {opp.application_deadline}
                                </p>
                              </div>
                              <span style={{ color: '#0d8b68', fontSize: '12px', fontWeight: 600 }}>
                                View Details →
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="ai-message">
              <span className="assistant-mark">
                <Icon name="spark" size={17} />
              </span>
              <div>
                <p style={{ color: '#64748b', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="animate-spin" style={{ width: '14px', height: '14px', border: '2px solid #cbd5e1', borderTopColor: '#0d8b68', borderRadius: '50%', display: 'inline-block' }} />
                  Consulting verified opportunity records...
                </p>
              </div>
            </div>
          )}

          {error && (
            <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#991b1b', fontSize: '13px', margin: '10px 0' }}>
              {error}
            </div>
          )}

          <div ref={conversationEndRef} />
        </div>

        <form
          className="message-composer"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              language === 'ur'
                ? 'اپنا سوال یہاں درج کریں...'
                : language === 'ps'
                ? 'خپله پوښتنه دلته ولیکئ...'
                : 'Ask about scholarships, eligibility, deadlines...'
            }
            aria-label="Ask assistant"
            disabled={loading}
          />
          <button type="submit" disabled={!inputText.trim() || loading} aria-label="Send message">
            <Icon name="arrow" />
          </button>
        </form>
      </div>
    </AppShell>
  );
};
