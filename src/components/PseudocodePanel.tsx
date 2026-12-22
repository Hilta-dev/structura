import { useState } from 'react';
import { usePlaygroundStore } from '../store/usePlaygroundStore';
import type { Step } from '../engine/types';
import DryRunTable from './DryRunTable';

type Props = {
  pseudocode?: readonly string[];
  activeLine?: number;
  steps?: readonly Step[];
  currentStep?: number;
};

type PanelTab = 'pseudocode' | 'dryrun';

export default function PseudocodePanel(props: Props) {
  const [tab, setTab] = useState<PanelTab>('pseudocode');

  const storePseudocode = usePlaygroundStore((s) => s.pseudocode);
  const storeSteps      = usePlaygroundStore((s) => s.steps);
  const storeCurrent    = usePlaygroundStore((s) => s.currentStep);

  const pseudocode = props.pseudocode ?? storePseudocode;
  const steps = props.steps ?? storeSteps;
  const currentStep = props.currentStep ?? storeCurrent;
  const activeLine = props.activeLine ?? (steps[currentStep]?.codeLine ?? -1);

  const tabStyle = (active: boolean): React.CSSProperties => ({
    fontSize: 10,
    fontWeight: active ? 600 : 400,
    letterSpacing: '0.04em',
    padding: '2px 6px',
    borderRadius: 'var(--r-sm)',
    border: active ? '1px solid var(--accent)' : '1px solid var(--border)',
    background: active ? 'var(--accent-dim)' : 'transparent',
    color: active ? 'var(--accent)' : 'var(--text-muted)',
    cursor: 'pointer',
  });

  return (
    <div
      style={{
        display:        'flex',
        flexDirection:  'column',
        height:         '100%',
        overflow:       'hidden',
      }}
    >
      {/* Panel header */}
      <div
        style={{
          padding:      '10px 14px 8px',
          borderBottom: '1px solid var(--border)',
          display:      'flex',
          alignItems:   'center',
          justifyContent: 'space-between',
          gap:          8,
          flexShrink:   0,
        }}
      >
        <span
          style={{
            fontSize:     10,
            fontWeight:   700,
            letterSpacing:'0.1em',
            textTransform:'uppercase',
            color:        'var(--text-dim)',
          }}
        >
          01 / Pseudocode
        </span>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            type="button"
            onClick={() => setTab('pseudocode')}
            style={tabStyle(tab === 'pseudocode')}
          >
            Pseudocode
          </button>
          <button
            type="button"
            onClick={() => setTab('dryrun')}
            style={tabStyle(tab === 'dryrun')}
          >
            Dry run
          </button>
        </div>
      </div>

      {tab === 'pseudocode' ? (
        /* Code listing or placeholder */
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 14px' }}>
          {pseudocode.length === 0 ? (
            <span style={{ fontSize: 11, color: 'var(--text-dim)', fontStyle: 'italic' }}>
              Run an operation to see pseudocode.
            </span>
          ) : (
            <ol style={{ listStyle: 'none', margin: 0, padding: 0, fontFamily: 'var(--font-mono)', fontSize: 14, lineHeight: '22px' }}>
              {pseudocode.map((line, i) => {
                const lineNumber = i + 1;
                const isActive   = lineNumber === activeLine;
                return (
                  <li
                    key={i}
                    className="pseudo-line"
                    style={{
                      display:        'flex',
                      gap:            8,
                      borderRadius:   'var(--r-sm)',
                      padding:        '2px 4px',
                      paddingLeft:    isActive ? 8 : 4,
                      borderLeft:     isActive ? '2px solid var(--accent)' : '2px solid transparent',
                      background:     isActive ? 'var(--active-line-bg)' : 'transparent',
                      color:          isActive ? 'var(--accent)' : 'var(--text-muted)',
                      fontWeight:     isActive ? 700 : 400,
                    }}
                  >
                    <span style={{ width: 20, textAlign: 'right', flexShrink: 0, opacity: isActive ? 0.7 : 0.35, userSelect: 'none' }}>
                      {lineNumber}
                    </span>
                    <span>{line}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      ) : (
        <DryRunTable steps={steps} currentStep={currentStep} pseudocode={pseudocode} />
      )}

      {/* Explanation removed — StepCaption in the scene area shows this prominently */}
    </div>
  );
}
