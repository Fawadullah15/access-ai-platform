import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AppShell } from '../components/layout/AppShell';
import { Icon } from '../components/common/Icon';

export const AssistantPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState<string[]>([]);
  const [text, setText] = useState('');

  const displayName = user?.email?.split('@')[0] || 'Learner';

  const handleSend = (preset?: string) => {
    const value = preset || text;
    if (value.trim()) {
      setMessages((prev) => [...prev, value.trim()]);
      setText('');
    }
  };

  const suggestions = [
    'Which scholarships can I apply for?',
    'Help me prepare for an internship',
    'What documents do I need?',
    'Show opportunities closing soon',
  ];

  return (
    <AppShell>
      <div className="assistant-page">
        <header>
          <div>
            <span className="assistant-mark">
              <Icon name="spark" />
            </span>
            <div>
              <h1>AccessAI Assistant</h1>
              <p>
                <i /> Ready to help · English
              </p>
            </div>
          </div>
          <button type="button" className="language">
            <Icon name="globe" size={17} /> English ⌄
          </button>
        </header>

        <div
          style={{
            padding: '10px 16px',
            background: 'rgba(59, 130, 246, 0.08)',
            border: '1px solid rgba(59, 130, 246, 0.25)',
            borderRadius: '10px',
            color: '#1e40af',
            fontSize: '13px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <span style={{ fontSize: '16px' }}>ℹ️</span>
          <span>
            <strong>Design Preview:</strong> This interactive chat screen represents the Figma conversational interface. In accordance with Phase 1 offline boundaries, external AI model endpoints (Gemini / Qwen) remain unintegrated and will connect in future phases.
          </span>
        </div>

        <div className="conversation">
          <div className="ai-message">
            <span className="assistant-mark">
              <Icon name="spark" size={17} />
            </span>
            <div>
              <p>
                Hello {displayName}. I can help you find opportunities, understand
                eligibility criteria, or prepare an application.
              </p>
              <strong>What would you like help with?</strong>
            </div>
          </div>

          <div className="suggestions">
            {suggestions.map((q) => (
              <button key={q} type="button" onClick={() => handleSend(q)}>
                {q}
                <Icon name="arrow" size={16} />
              </button>
            ))}
          </div>

          {messages.map((msg, i) => (
            <div key={i}>
              <div className="user-message">{msg}</div>
              <div className="ai-message">
                <span className="assistant-mark">
                  <Icon name="spark" size={17} />
                </span>
                <div>
                  <p>
                    Based on your profile, I found{' '}
                    <strong>three verified opportunities</strong> that look
                    relevant. The HEC Need-Based Scholarship is your strongest
                    match.
                  </p>
                  <button
                    type="button"
                    className="inline-recommendation"
                    onClick={() => navigate('/details')}
                  >
                    <span className="org-mark mark-0">HEC</span>
                    <span>
                      <strong>HEC Need-Based Scholarship</strong>
                      <small>Strong match · 18 days left</small>
                    </span>
                    <Icon name="arrow" />
                  </button>
                  <div className="source-chip">
                    <Icon name="check" size={13} /> Based on verified opportunity
                    records
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="message-composer">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask about opportunities, eligibility or applications..."
          />
          <button
            type="button"
            onClick={() => handleSend()}
            aria-label="Send question"
          >
            <Icon name="arrow" />
          </button>
          <small>
            AccessAI can make mistakes. Always confirm application details from
            the official source.
          </small>
        </div>
      </div>
    </AppShell>
  );
};
