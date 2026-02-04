"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Book, BookOpen, GraduationCap, History, Loader2, Info } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function Home() {
  const [messages, setMessages] = useState([
    { role: 'tutor', content: 'Greeting, scholar. I am your JEPA-powered academic guide. What shall we study today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mastery, setMastery] = useState(0.5); // Initial 50%
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg }),
      });

      if (!response.ok) throw new Error('Archives connection failed');

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'tutor', content: data.reply }]);
      if (data.mastery !== undefined) {
        setMastery(data.mastery);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'tutor', content: "Forgive me, it seems my archives are temporarily unreachable." }]);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    try {
      await fetch('http://localhost:8000/reset', { method: 'POST' });
      setMessages([{ role: 'tutor', content: 'The study has been reset. What new topic shall we explore, scholar?' }]);
      setMastery(0.5);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <main style={styles.container}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <GraduationCap size={28} color="var(--accent-gold)" />
          <h1 className="serif" style={styles.title}>The Scholar's Study</h1>
        </div>

        <div style={styles.sidebarSection}>
          <div style={styles.sectionTitle}>
            <History size={14} />
            <span>SESSION LOGS</span>
          </div>
          <div style={styles.historyList}>
            <div className="history-item" onClick={handleReset}>+ New Session</div>
            <div className="history-item">Current Research Topic</div>
          </div>
        </div>

        <div style={{ marginTop: 'auto', padding: '1.5rem' }}>
          <div className="glass-panel" style={styles.masteryCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={styles.cardLabel}>STUDENT MASTERY</span>
              <div title="Mastery is predicted by the JEPA-based model in models/mastery.py">
                <Info size={14} color="var(--accent-gold)" />
              </div>
            </div>
            <div style={styles.masteryProgress}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${mastery * 100}%` }}
                style={styles.progressBar}
              ></motion.div>
            </div>
            <div style={styles.masteryValue}>
              {Math.round(mastery * 100)}% Proficiency
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <section style={styles.chatArea}>
        <header style={styles.chatHeader}>
          <div style={styles.statusIndicator}>
            <div style={styles.pulseDot}></div>
            <span style={styles.statusText}>Archives Connected</span>
          </div>
          <div style={styles.headerIcons}>
            <Book size={18} />
            <BookOpen size={18} />
          </div>
        </header>

        <div ref={scrollRef} className="custom-scrollbar" style={styles.messageContainer}>
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                style={{
                  ...styles.messageWrapper,
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                <div
                  className="glass-panel"
                  style={{
                    ...styles.message,
                    background: msg.role === 'user' ? 'var(--bubble-user)' : 'var(--bubble-tutor)',
                    borderLeft: msg.role === 'tutor' ? '4px solid var(--accent-gold)' : 'none',
                    borderRight: msg.role === 'user' ? '4px solid var(--bg-sidebar)' : 'none',
                    textAlign: msg.role === 'user' ? 'right' : 'left',
                  }}
                >
                  <div style={{
                    ...styles.roleLabel,
                    textAlign: msg.role === 'user' ? 'right' : 'left'
                  }}>
                    {msg.role === 'tutor' ? 'Scholar-Master' : 'Learner'}
                  </div>
                  <div className={msg.role === 'tutor' ? 'serif' : ''} style={styles.content}>
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </motion.div>
            ))}
            {loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={styles.loader}>
                <Loader2 size={20} className="animate-spin" color="var(--accent-gold)" />
                <span className="serif" style={{ fontStyle: 'italic', marginLeft: '10px', fontSize: '1rem' }}>Scribing response...</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer style={styles.inputArea}>
          <div className="glass-panel" style={styles.inputWrapper}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Inquire with a question..."
              style={styles.input}
            />
            <button onClick={handleSend} className="send-button" style={styles.sendButton} disabled={loading}>
              <Send size={18} />
            </button>
          </div>
          <div style={styles.footerNote}>Adaptive learning powered by JEPA Layer Architecture</div>
        </footer>
      </section>
    </main>
  );
}

const styles = {
  container: {
    display: 'flex',
    height: '100vh',
    width: '100vw',
    position: 'relative',
    background: 'var(--bg-main)',
  },
  sidebar: {
    width: '320px',
    background: 'var(--bg-sidebar)',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '4px 0 20px rgba(0,0,0,0.1)',
    zIndex: 20,
  },
  sidebarHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '2.5rem 1.5rem',
  },
  title: {
    fontSize: '1.4rem',
    color: '#ffffff',
    letterSpacing: '0.5px',
  },
  sidebarSection: {
    padding: '0 1.5rem',
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: '2px',
    fontWeight: '600',
    marginBottom: '1.2rem',
  },
  historyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  cardLabel: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    letterSpacing: '1px',
  },
  masteryCard: {
    padding: '1.2rem',
    border: 'none',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
  },
  masteryProgress: {
    height: '8px',
    background: 'rgba(0,0,0,0.05)',
    borderRadius: '10px',
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    background: 'linear-gradient(90deg, #b8860b, #daa520)',
    borderRadius: '10px',
  },
  masteryValue: {
    fontSize: '0.8rem',
    textAlign: 'right',
    marginTop: '6px',
    color: 'var(--text-primary)',
    fontWeight: '500',
  },
  chatArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: '1.5rem 3rem',
    position: 'relative',
  },
  chatHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '1rem',
    borderBottom: '1px solid var(--border)',
    marginBottom: '2rem',
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  pulseDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#27ae60',
    boxShadow: '0 0 8px rgba(39, 174, 96, 0.4)',
  },
  statusText: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    fontWeight: '500',
  },
  headerIcons: {
    display: 'flex',
    gap: '20px',
    color: 'var(--text-secondary)',
    opacity: 0.6,
  },
  messageContainer: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
    paddingRight: '1rem',
    paddingBottom: '2rem',
  },
  messageWrapper: {
    display: 'flex',
    width: '100%',
  },
  message: {
    maxWidth: '75%',
    padding: '1.2rem 1.6rem',
    borderRadius: '16px',
  },
  roleLabel: {
    fontSize: '0.7rem',
    color: 'var(--accent-gold)',
    letterSpacing: '1px',
    marginBottom: '8px',
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  content: {
    lineHeight: '1.7',
    fontSize: '1.05rem',
    color: 'var(--text-primary)',
  },
  loader: {
    display: 'flex',
    alignItems: 'center',
    padding: '1rem',
    color: 'var(--text-secondary)',
  },
  inputArea: {
    marginTop: 'auto',
    paddingTop: '1rem',
  },
  inputWrapper: {
    display: 'flex',
    padding: '6px 6px 6px 24px',
    gap: '12px',
    alignItems: 'center',
    margin: '0 auto',
    maxWidth: '850px',
    borderRadius: '30px',
    background: '#ffffff',
    border: '1px solid var(--border)',
  },
  input: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    color: 'var(--text-primary)',
    fontSize: '1rem',
    outline: 'none',
    padding: '14px 0',
  },
  sendButton: {
    background: 'var(--bg-sidebar)',
    color: '#ffffff',
    border: 'none',
    width: '46px',
    height: '46px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  footerNote: {
    textAlign: 'center',
    fontSize: '0.7rem',
    color: 'var(--text-secondary)',
    marginTop: '12px',
    opacity: 0.6,
    letterSpacing: '0.5px',
  }
};
