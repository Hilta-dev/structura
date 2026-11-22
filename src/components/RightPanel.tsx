import { useState, useRef, useEffect } from 'react';
import { buildSnapshot, snapshotSummary } from '../ai/buildSnapshot';
import type { StructureKind } from '../ai/buildSnapshot';

// ── Styles ─────────────────────────────────────────────────────────────────

const panelHeader: React.CSSProperties = {
  padding:       '10px 14px 8px',
  borderBottom:  '1px solid var(--border)',
  fontSize:      10,
  fontWeight:    700,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color:         'var(--text-dim)',
  flexShrink:    0,
};

const quickBtnStyle: React.CSSProperties = {
  background:   'var(--surface-2)',
  border:       '1px solid var(--border)',
  borderRadius: 'var(--r-sm)',
  color:        'var(--text-muted)',
  fontSize:     11,
  padding:      '4px 8px',
  cursor:       'pointer',
  flexShrink:   0,
  textAlign:    'left',
};

// ── Types ──────────────────────────────────────────────────────────────────

type Message = { role: 'user' | 'assistant'; content: string };

type Props = { structure: StructureKind };

// ── Component ──────────────────────────────────────────────────────────────

export default function RightPanel({ structure }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input,    setInput]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const snap = buildSnapshot(structure);
    const nextMessages: Message[] = [...messages, { role: 'user', content: trimmed }];

    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/chat', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages, snapshot: snap }),
      });

      const data = await res.json() as { text?: string; error?: string };

      if (!res.ok || data.error) {
        setError(data.error ?? 'Something went wrong.');
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.text! }]);
      }
    } catch {
      setError('Could not reach the AI. Check your connection.');
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') sendMessage(input);
  }

  const snap = buildSnapshot(structure);
  const summary = snapshotSummary(snap);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* Panel header */}
      <div style={panelHeader}>AI Tutor</div>

      {/* Snapshot summary badge */}
      <div
        style={{
          padding:      '5px 12px',
          borderBottom: '1px solid var(--border)',
          fontSize:     10,
          color:        'var(--text-dim)',
          flexShrink:   0,
        }}
      >
        Seeing: {summary}
      </div>

      {/* Messages area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {messages.length === 0 && !loading && (
          <p style={{ fontSize: 12, color: 'var(--text-dim)', fontStyle: 'italic', margin: 0 }}>
            Ask a question about the current step or operation.
          </p>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf:    m.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth:     '90%',
              background:   m.role === 'user' ? 'var(--accent-dim)' : 'var(--surface-2)',
              border:       '1px solid var(--border)',
              borderRadius: 'var(--r-md)',
              padding:      '6px 10px',
              fontSize:     12,
              lineHeight:   1.5,
              color:        'var(--text)',
              whiteSpace:   'pre-wrap',
              wordBreak:    'break-word',
            }}
          >
            {m.content}
          </div>
        ))}

        {loading && (
          <div
            style={{
              alignSelf:    'flex-start',
              background:   'var(--surface-2)',
              border:       '1px solid var(--border)',
              borderRadius: 'var(--r-md)',
              padding:      '6px 10px',
              fontSize:     12,
              color:        'var(--text-dim)',
              fontStyle:    'italic',
            }}
          >
            Thinking…
          </div>
        )}

        {error && (
          <div
            style={{
              alignSelf:    'flex-start',
              background:   'rgba(220,38,38,0.08)',
              border:       '1px solid rgba(220,38,38,0.3)',
              borderRadius: 'var(--r-md)',
              padding:      '6px 10px',
              fontSize:     12,
              color:        '#dc2626',
            }}
          >
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick-action buttons */}
      <div
        style={{
          borderTop:   '1px solid var(--border)',
          padding:     '8px 12px 4px',
          display:     'flex',
          gap:         6,
          flexWrap:    'wrap',
          flexShrink:  0,
        }}
      >
        <button style={quickBtnStyle} disabled={loading} onClick={() => sendMessage('Explain this step')}>
          Explain this step
        </button>
        <button style={quickBtnStyle} disabled={loading} onClick={() => sendMessage('Why did this happen?')}>
          Why did this happen?
        </button>
      </div>

      {/* Chat input */}
      <div
        style={{
          borderTop:  '1px solid var(--border)',
          padding:    '8px 12px 10px',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display:      'flex',
            alignItems:   'center',
            gap:          8,
            background:   'var(--surface-2)',
            border:       '1px solid var(--border)',
            borderRadius: 'var(--r-md)',
            padding:      '6px 10px',
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI…"
            disabled={loading}
            style={{
              flex:       1,
              background: 'transparent',
              border:     'none',
              outline:    'none',
              color:      'var(--text)',
              fontSize:   13,
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            style={{
              background:   loading || !input.trim() ? 'transparent' : 'var(--accent)',
              border:       'none',
              borderRadius: 'var(--r-sm)',
              color:        loading || !input.trim() ? 'var(--text-dim)' : 'var(--accent-text)',
              fontSize:     12,
              fontWeight:   600,
              padding:      '3px 8px',
              cursor:       loading || !input.trim() ? 'default' : 'pointer',
              flexShrink:   0,
            }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
