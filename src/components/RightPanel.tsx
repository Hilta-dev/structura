import { useState, useRef, useEffect } from 'react';
import { buildSnapshot } from '../ai/buildSnapshot';
import type { StructureKind } from '../ai/buildSnapshot';

// styles

const panelHeader: React.CSSProperties = {
  padding:       '10px 14px 8px',
  borderBottom:  '1px solid var(--border)',
  fontSize:      10,
  fontWeight:    700,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color:         'var(--text-muted)',
  flexShrink:    0,
};

// types

type Message = { role: 'user' | 'assistant'; content: string };

type Props = { structure: StructureKind };

// one greeting per structure, shown when the chat is empty
const GREETINGS: Record<StructureKind, string> = {
  linkedlist: "Hey, I'm Luna. Linked lists are my thing: head pointers, next pointers, all of it. Fire away.",
  stack:      "Hey, I'm Luna. Stacks are my thing: push, pop, top. Fire away.",
  queue:      "Hey, I'm Luna. Queues are my thing: front, rear, enqueue, dequeue. Fire away.",
};

// component

export default function RightPanel({ structure }: Props) {
  // per-structure message histories; keyed by StructureKind
  const historiesRef = useRef<Record<string, Message[]>>({});
  const [, forceRender] = useState(0);
  const [input,   setInput]   = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const messages: Message[] = historiesRef.current[structure] ?? [];

  function setMessages(updater: (prev: Message[]) => Message[]) {
    historiesRef.current[structure] = updater(historiesRef.current[structure] ?? []);
    forceRender((n) => n + 1);
  }

  // auto-scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // reset input when switching structures
  useEffect(() => {
    setInput('');
    setError(null);
  }, [structure]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    // snapshot built at send time so it reflects the current state
    const snap = buildSnapshot(structure);
    const nextMessages: Message[] = [...messages, { role: 'user', content: trimmed }];

    setMessages(() => nextMessages);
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* panel header */}
      <div style={panelHeader}>Luna</div>

      {/* messages area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {/* greeting shown when no messages yet */}
        {messages.length === 0 && !loading && (
          <div
            style={{
              alignSelf:    'flex-start',
              maxWidth:     '90%',
              background:   'var(--bg2)',
              border:       '1px solid var(--border)',
              borderRadius: 'var(--r-md)',
              padding:      '7px 11px',
              fontSize:     12,
              lineHeight:   1.6,
              color:        'var(--text-muted)',
            }}
          >
            {GREETINGS[structure]}
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf:    m.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth:     '88%',
              background:   m.role === 'user'
                ? 'rgba(185,237,101,0.12)'
                : 'var(--bg2)',
              border:       m.role === 'user'
                ? '1px solid rgba(185,237,101,0.25)'
                : '1px solid var(--border)',
              borderRadius: m.role === 'user'
                ? 'var(--r-md) var(--r-md) 2px var(--r-md)'
                : 'var(--r-md) var(--r-md) var(--r-md) 2px',
              padding:      '7px 11px',
              fontSize:     12,
              lineHeight:   1.6,
              color:        m.role === 'user' ? 'var(--accent)' : 'var(--text)',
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
              background:   'var(--bg2)',
              border:       '1px solid var(--border)',
              borderRadius: 'var(--r-md) var(--r-md) var(--r-md) 2px',
              padding:      '7px 11px',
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

      {/* quick-action buttons */}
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
        <button className="btn-ghost" disabled={loading} onClick={() => sendMessage('Explain this step')}>
          Explain this step
        </button>
        <button className="btn-ghost" disabled={loading} onClick={() => sendMessage('Why did this happen?')}>
          Why did this happen?
        </button>
      </div>

      {/* chat input */}
      <div
        style={{
          borderTop:  '1px solid var(--border)',
          padding:    '8px 12px 10px',
          flexShrink: 0,
        }}
      >
        <div className="luna-input-wrap">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Luna…"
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
            className="btn-primary"
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            style={{ padding: '3px 10px', fontSize: 12 }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
