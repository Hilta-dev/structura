// Memory table overlay — shows the linked list as an address/data/next table.
// Rendered as an HTML overlay on top of the Canvas, positioned top-right.
// Updates live as the walkthrough plays.

import { useState } from 'react';
import { useLinkedListStore, getAddress } from '../store/useLinkedListStore';
import type { LLPointers } from '../engine/linkedList';

// ─── pointer colours (match the 3D scene tags) ────────────────────────────────
const PTR_COLORS: Record<keyof Omit<LLPointers, 'i' | 'position'>, string> = {
  newNode:  '#c2b2fd', // purple
  temp:     '#c7f36b', // lime
  prevNode: '#7ec8e3', // cyan
  nextNode: '#f9a870', // orange
};

function getRowHighlight(nodeId: string, ptrs: LLPointers): string | null {
  if (ptrs.newNode  === nodeId) return PTR_COLORS.newNode;
  if (ptrs.temp     === nodeId) return PTR_COLORS.temp;
  if (ptrs.prevNode === nodeId) return PTR_COLORS.prevNode;
  if (ptrs.nextNode === nodeId) return PTR_COLORS.nextNode;
  return null;
}

/** Which pointer names point at this node, for the badge column. */
function getPointerBadges(nodeId: string, ptrs: LLPointers): string[] {
  const badges: string[] = [];
  if (ptrs.newNode  === nodeId) badges.push('newNode');
  if (ptrs.temp     === nodeId) badges.push('temp');
  if (ptrs.prevNode === nodeId) badges.push('prevNode');
  if (ptrs.nextNode === nodeId) badges.push('nextNode');
  return badges;
}

// ─── component ────────────────────────────────────────────────────────────────

export default function MemoryTable() {
  const [hidden, setHidden] = useState(false);

  const listState  = useLinkedListStore((s) => s.listState);
  const walkSteps  = useLinkedListStore((s) => s.walkSteps);
  const walkIndex  = useLinkedListStore((s) => s.walkIndex);

  const walkActive = walkSteps.length > 0;
  const curStep    = walkActive ? walkSteps[walkIndex] : null;

  const ptrs: LLPointers = curStep
    ? (curStep as { ptrs: LLPointers }).ptrs
    : { temp: null, prevNode: null, newNode: null, nextNode: null, i: null, position: null };

  // Determine the freed node: the one that was removed in this step.
  // A freed node is no longer in listState.nodes but was pointed to by ptrs.temp or ptrs.nextNode.
  const freedId: string | null = (() => {
    if (!curStep) return null;
    if (curStep.explanation.includes('free') || curStep.explanation.includes('deleted')) {
      const candidate = ptrs.nextNode ?? ptrs.temp ?? null;
      if (candidate && !listState.nodes.find((n) => n.id === candidate)) return candidate;
    }
    return null;
  })();

  // Build ordered list from head
  type Row = { id: string; data: number | null; next: string | null; freed: boolean };
  const rows: Row[] = [];
  let cur = listState.head;
  while (cur !== null) {
    const node = listState.nodes.find((n) => n.id === cur!);
    if (!node) break;
    rows.push({ id: node.id, data: node.data, next: node.next, freed: false });
    cur = node.next;
  }

  // Add freed node as a greyed row if present
  if (freedId) {
    rows.push({ id: freedId, data: null, next: null, freed: true });
  }

  const headAddr = listState.head !== null ? String(getAddress(listState.head)) : 'NULL';

  if (hidden) {
    return (
      <div style={containerStyle}>
        <button style={hideBtnStyle} onClick={() => setHidden(false)} title="Show memory table">
          MEM
        </button>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      {/* header row */}
      <div style={headerRowStyle}>
        <span style={headerTextStyle}>Memory</span>
        <button style={hideBtnStyle} onClick={() => setHidden(true)} title="Hide memory table">
          Hide
        </button>
      </div>

      {/* head pointer line */}
      <div style={headLineStyle}>
        <span style={{ color: '#c7f36b', fontWeight: 700 }}>head</span>
        <span style={{ color: 'var(--text-dim)' }}>{' → '}</span>
        <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{headAddr}</span>
      </div>

      {rows.length === 0 ? (
        <div style={{ color: 'var(--text-dim)', fontSize: 10, padding: '4px 0' }}>List is empty</div>
      ) : (
        <table style={tableStyle}>
          <thead>
            <tr>
              {(['Address', 'Data', 'Next'] as const).map((h) => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
              <th style={{ ...thStyle, minWidth: 0, padding: '2px 0' }} />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const hl    = getRowHighlight(row.id, ptrs);
              const freed = row.freed;
              const badges = getPointerBadges(row.id, ptrs);
              return (
                <tr
                  key={row.id}
                  style={{
                    background:   hl   ? `${hl}22` : freed ? 'rgba(80,40,80,0.3)' : 'transparent',
                    borderLeft:   hl   ? `2px solid ${hl}` : freed ? '2px solid #443344' : '2px solid transparent',
                    opacity:      freed ? 0.5 : 1,
                    transition:   'background 0.2s',
                  }}
                >
                  <td style={tdStyle(freed)}>{row.id}</td>
                  <td style={{ ...tdStyle(freed), fontWeight: 700 }}>
                    {freed ? '—' : String(row.data)}
                  </td>
                  <td style={tdStyle(freed)}>
                    {freed ? '—' : (row.next !== null ? String(getAddress(row.next)) : 'NULL')}
                  </td>
                  <td style={{ padding: '1px 2px 1px 4px', verticalAlign: 'middle' }}>
                    {badges.map((b) => (
                      <span
                        key={b}
                        style={{
                          display:      'inline-block',
                          fontSize:     8,
                          fontWeight:   700,
                          letterSpacing: '0.03em',
                          color:        PTR_COLORS[b as keyof typeof PTR_COLORS],
                          border:       `1px solid ${PTR_COLORS[b as keyof typeof PTR_COLORS]}`,
                          borderRadius: 2,
                          padding:      '0 3px',
                          marginRight:  2,
                          lineHeight:   '14px',
                          whiteSpace:   'nowrap',
                        }}
                      >
                        {b}
                      </span>
                    ))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ─── styles ───────────────────────────────────────────────────────────────────

const containerStyle: React.CSSProperties = {
  position:     'absolute',
  top:          10,
  right:        10,
  zIndex:       10,
  background:   'rgba(10,12,16,0.88)',
  border:       '1px solid var(--border)',
  borderRadius: 'var(--r-md)',
  padding:      '8px 10px',
  backdropFilter: 'blur(6px)',
  minWidth:     140,
  maxWidth:     220,
  pointerEvents: 'auto',
};

const headerRowStyle: React.CSSProperties = {
  display:        'flex',
  justifyContent: 'space-between',
  alignItems:     'center',
  marginBottom:   4,
};

const headerTextStyle: React.CSSProperties = {
  fontSize:      10,
  fontWeight:    700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color:         'var(--text-muted)',
};

const hideBtnStyle: React.CSSProperties = {
  fontSize:     9,
  fontWeight:   600,
  letterSpacing: '0.07em',
  textTransform: 'uppercase',
  color:        'var(--text-dim)',
  background:   'transparent',
  border:       '1px solid var(--border)',
  borderRadius: 'var(--r-sm)',
  padding:      '1px 5px',
  cursor:       'pointer',
};

const headLineStyle: React.CSSProperties = {
  fontSize:     10,
  fontFamily:   'var(--font-mono)',
  marginBottom: 5,
  paddingBottom: 4,
  borderBottom: '1px solid var(--border)',
};

const tableStyle: React.CSSProperties = {
  width:           '100%',
  borderCollapse:  'collapse',
  fontFamily:      'var(--font-mono)',
  fontSize:        10,
};

const thStyle: React.CSSProperties = {
  textAlign:     'left',
  color:         'var(--text-dim)',
  fontWeight:    600,
  letterSpacing: '0.07em',
  textTransform: 'uppercase',
  fontSize:      8,
  padding:       '2px 6px 4px 6px',
  borderBottom:  '1px solid var(--border)',
};

function tdStyle(freed: boolean): React.CSSProperties {
  return {
    padding:  '2px 6px',
    color:    freed ? '#443344' : 'var(--text-muted)',
    whiteSpace: 'nowrap',
  };
}
