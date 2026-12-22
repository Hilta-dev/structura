import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import type { Step } from '../engine/types';
import { buildTraceRows } from './traceRows';

type Props = {
  steps: readonly Step[];
  currentStep: number;
  pseudocode: readonly string[];
};

const thStyle: CSSProperties = {
  position: 'sticky',
  top: 0,
  zIndex: 1,
  background: 'var(--panel)',
  border: '1px solid var(--border-subtle)',
  padding: '3px 6px',
  textAlign: 'left',
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: 'var(--text-dim)',
  whiteSpace: 'nowrap',
};

const tdStyle: CSSProperties = {
  border: '1px solid var(--border-subtle)',
  padding: '3px 6px',
  whiteSpace: 'nowrap',
  lineHeight: '16px',
};

const changedCellStyle: CSSProperties = {
  background: 'var(--accent-dim)',
  color: 'var(--accent)',
  fontWeight: 700,
};

export default function DryRunTable({ steps, currentStep, pseudocode }: Props) {
  const table = buildTraceRows(steps, currentStep, pseudocode);
  const scrollRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLTableSectionElement>(null);
  const currentRowRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    const container = scrollRef.current;
    const row = currentRowRef.current;
    if (!container || !row) return;
    const cRect = container.getBoundingClientRect();
    const rRect = row.getBoundingClientRect();
    const headerH = headRef.current?.offsetHeight ?? 0;
    const visibleTop = cRect.top + headerH;
    if (rRect.top < visibleTop) {
      container.scrollTop -= visibleTop - rRect.top;
    } else if (rRect.bottom > cRect.bottom) {
      container.scrollTop += rRect.bottom - cRect.bottom;
    }
  }, [currentStep, table.rows.length]);

  if (table.rows.length === 0) {
    return (
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 14px' }}>
        <span style={{ fontSize: 11, color: 'var(--text-dim)', fontStyle: 'italic' }}>
          Run an operation to see the dry run.
        </span>
      </div>
    );
  }

  const currentRowIndex = table.rows.length - 1;

  return (
    <div
      ref={scrollRef}
      style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: '10px 14px' }}
    >
      <table
        style={{
          borderCollapse: 'collapse',
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          width: 'max-content',
          minWidth: '100%',
        }}
      >
        <thead ref={headRef}>
          <tr>
            <th style={thStyle}>#</th>
            <th style={thStyle}>Line</th>
            {table.columns.map((col) => (
              <th key={col} style={thStyle}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, idx) => {
            const isCurrent = idx === currentRowIndex;
            return (
              <tr
                key={row.step}
                ref={isCurrent ? currentRowRef : undefined}
                style={{
                  background: isCurrent ? 'var(--active-line-bg)' : 'transparent',
                  color: isCurrent ? 'var(--accent)' : 'var(--text-muted)',
                  fontWeight: isCurrent ? 700 : 400,
                }}
              >
                <td
                  style={{
                    ...tdStyle,
                    borderLeft: isCurrent ? '2px solid var(--accent)' : tdStyle.borderLeft,
                    textAlign: 'right',
                    opacity: isCurrent ? 1 : 0.7,
                  }}
                >
                  {row.step}
                </td>
                <td
                  style={{
                    ...tdStyle,
                    maxWidth: 180,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  <span style={{ opacity: 0.6, marginRight: 4 }}>{row.line}</span>
                  {row.lineText}
                </td>
                {table.columns.map((col) => {
                  const cell = row.cells[col];
                  return (
                    <td
                      key={col}
                      style={{
                        ...tdStyle,
                        ...(cell.changed ? changedCellStyle : null),
                        color: cell.changed || isCurrent
                          ? 'var(--accent)'
                          : cell.value === '-'
                            ? 'var(--text-dim)'
                            : 'var(--text-muted)',
                        fontWeight: cell.changed || isCurrent ? 700 : 400,
                      }}
                    >
                      {cell.value}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
