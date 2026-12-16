import { useEffect } from 'react';
import { usePlaygroundStore } from '../store/usePlaygroundStore';

const SPEED_OPTIONS = [0.5, 1, 2, 4];

export default function Timeline() {
  const steps       = usePlaygroundStore((s) => s.steps);
  const currentStep = usePlaygroundStore((s) => s.currentStep);
  const isPlaying   = usePlaygroundStore((s) => s.isPlaying);
  const speed       = usePlaygroundStore((s) => s.speed);
  const next        = usePlaygroundStore((s) => s.next);
  const prev        = usePlaygroundStore((s) => s.prev);
  const goTo        = usePlaygroundStore((s) => s.goTo);
  const play        = usePlaygroundStore((s) => s.play);
  const pause       = usePlaygroundStore((s) => s.pause);
  const setSpeed    = usePlaygroundStore((s) => s.setSpeed);

  const total = steps.length;
  const atEnd = total === 0 || currentStep >= total - 1;

  useEffect(() => {
    if (!isPlaying) return;
    const ms = 1000 / speed;
    const id = setInterval(() => next(), ms);
    return () => clearInterval(id);
  }, [isPlaying, speed, next, steps]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {/* Label */}
      <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-dim)', flexShrink: 0 }}>
        Time Machine
      </span>

      {/* Prev */}
      <button
        className="btn-icon"
        onClick={() => { pause(); prev(); }}
        disabled={total === 0 || currentStep === 0}
        title="Previous step"
      >
        ◀
      </button>

      {/* Play / Pause */}
      <button
        className="btn-primary"
        onClick={isPlaying ? pause : play}
        disabled={total === 0}
        style={{ width: 28, height: 28, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        title={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? '⏸' : '▶'}
      </button>

      {/* Next */}
      <button
        className="btn-icon"
        onClick={() => { pause(); next(); }}
        disabled={total === 0 || atEnd}
        title="Next step"
      >
        ▶|
      </button>

      {/* Scrubber */}
      <input
        type="range"
        min={0}
        max={Math.max(0, total - 1)}
        value={currentStep}
        onChange={(e) => { pause(); goTo(Number(e.target.value)); }}
        disabled={total === 0}
        className="tm-range"
        style={{ '--pct': total <= 1 ? '0%' : `${(currentStep / (total - 1)) * 100}%` } as React.CSSProperties}
      />

      {/* Step counter */}
      <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0, minWidth: 72, textAlign: 'right' }}>
        {total === 0 ? 'No steps' : `${currentStep + 1} / ${total}`}
      </span>

      {/* Speed */}
      <select
        value={speed}
        onChange={(e) => setSpeed(Number(e.target.value))}
        style={{
          background:   'var(--bg2)',
          border:       '1px solid var(--border)',
          borderRadius: 'var(--r-sm)',
          color:        'var(--text)',
          fontSize:     11,
          padding:      '3px 6px',
          cursor:       'pointer',
        }}
      >
        {SPEED_OPTIONS.map((s) => (
          <option key={s} value={s}>{s}×</option>
        ))}
      </select>
    </div>
  );
}
