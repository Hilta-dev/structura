import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import StackScene from './scene/StackScene';
import LinkedListScene from './scene/LinkedListScene';
import QueueScene from './scene/QueueScene';
import StackControls from './components/StackControls';
import QueueControls from './components/QueueControls';
import LinkedListControls from './components/LinkedListControls';
import MemoryTable, { StackMemoryTable, QueueMemoryTable } from './components/MemoryTable';
import Timeline from './components/Timeline';
import PseudocodePanel from './components/PseudocodePanel';
import StepCaption from './components/StepCaption';
import RightPanel from './components/RightPanel';
import Home from './pages/Home';
import Practice from './pages/Practice';
import { useLinkedListStore } from './store/useLinkedListStore';
import { usePlaygroundStore } from './store/usePlaygroundStore';

type Route = 'home' | 'playground' | 'practice';
type Structure = 'linkedlist' | 'stack' | 'queue';

function LLPseudocodePanel() {
  const pseudocode  = useLinkedListStore((s) => s.pseudocode);
  const walkSteps   = useLinkedListStore((s) => s.walkSteps);
  const walkIndex   = useLinkedListStore((s) => s.walkIndex);
  const walkStarted = useLinkedListStore((s) => s.walkStarted);

  // only highlight once the user has navigated into the walkthrough
  const activeLine = walkStarted && walkSteps.length > 0
    ? (walkSteps[walkIndex]?.codeLine ?? -1)
    : -1;

  // Substitute the real address for the placeholder "400" in "newNode = 400"
  // when the current step has ptrs.newNode set.
  const curStep = walkSteps.length > 0 ? walkSteps[walkIndex] : null;
  const realAddr = (curStep as { ptrs?: { newNode?: string | null } } | null)?.ptrs?.newNode ?? null;
  const displayCode: readonly string[] = realAddr
    ? pseudocode.map((line) => line.replace(/\bnewNode\s*=\s*400\b/, `newNode = ${realAddr}`))
    : pseudocode;

  return (
    <PseudocodePanel
      pseudocode={displayCode}
      activeLine={activeLine}
      steps={walkSteps}
      currentStep={walkIndex}
    />
  );
}

const NAV_TABS: { id: Route; label: string }[] = [
  { id: 'home',       label: 'Home' },
  { id: 'playground', label: 'Playground' },
  { id: 'practice',   label: 'Practice' },
];

const STRUCTURES: { id: Structure; label: string; disabled?: boolean }[] = [
  { id: 'linkedlist', label: 'Linked list' },
  { id: 'stack',      label: 'Stack' },
  { id: 'queue',      label: 'Queue' },
];

const HASH_STRUCTURES: Record<string, Structure> = {
  'linked-list': 'linkedlist',
  linkedlist:    'linkedlist',
  stack:         'stack',
  queue:         'queue',
};

function hashSegments(hash: string): string[] {
  return hash.replace(/^#/, '').split('/').map((s) => s.trim().toLowerCase()).filter(Boolean);
}

function routeFromHash(hash: string): Route {
  const [first] = hashSegments(hash);
  if (first === 'playground') return 'playground';
  if (first === 'practice')   return 'practice';
  return 'home';
}

// #/playground/linked-list -> 'linkedlist'; plain #/playground -> null (keep current tab)
function structureFromHash(hash: string): Structure | null {
  const [first, second] = hashSegments(hash);
  if (first !== 'playground' || !second) return null;
  return HASH_STRUCTURES[second] ?? null;
}

function PlaygroundPage({
  structure,
  onStructureChange,
}: {
  structure: Structure;
  onStructureChange: (id: Structure) => void;
}) {
  return (
    <>
      {/* Sub-header: page title + structure switcher */}
      <div
        style={{
          background:   'var(--panel)',
          borderBottom: '1px solid var(--border)',
          position:     'relative',
          zIndex:        10,
        }}
        className="flex items-center justify-between px-5 h-10 shrink-0"
      >
        <span style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          The Playground
        </span>

        <div className="flex items-center gap-1">
          {STRUCTURES.map((s) => (
            <button
              key={s.id}
              disabled={s.disabled}
              onClick={() => !s.disabled && onStructureChange(s.id)}
              style={{
                color:        s.disabled ? 'var(--text-dim)' : structure === s.id ? 'var(--text)' : 'var(--text-muted)',
                background:   structure === s.id && !s.disabled ? 'var(--accent-dim)' : 'transparent',
                border:       structure === s.id && !s.disabled ? '1px solid var(--accent)' : '1px solid transparent',
                borderRadius: 'var(--r-sm)',
                fontWeight:   structure === s.id && !s.disabled ? 600 : 400,
                fontSize:     12,
                padding:      '2px 10px',
                cursor:       s.disabled ? 'default' : 'pointer',
                transition:   'all 0.15s',
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Three-column body */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* LEFT PANEL: pseudocode */}
        <aside
          style={{
            width: 280,
            minWidth: 220,
            background: 'var(--panel)',
            borderRight: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {structure === 'linkedlist' && <LLPseudocodePanel />}
          {structure === 'stack'      && <PseudocodePanel />}
          {structure === 'queue'      && <PseudocodePanel />}
        </aside>

        {/* MIDDLE PANEL: 3D scene + timeline */}
        <main
          style={{ background: 'transparent' }}
          className="flex flex-col flex-1 min-w-0 relative"
        >
          {/* 3D canvas area — flex-1 so it fills remaining space above caption */}
          <div className="relative flex-1 min-h-0">
            <div className={`absolute inset-0 flex ${structure === 'linkedlist' ? '' : 'hidden'}`}>
              <div className="relative flex-1 min-w-0">
                <Canvas camera={{ fov: 50 }}>
                  <LinkedListScene />
                </Canvas>
              </div>
              <MemoryTable />
            </div>
            <div className={`absolute inset-0 flex ${structure === 'stack' ? '' : 'hidden'}`}>
              <div className="relative flex-1 min-w-0">
                <Canvas camera={{ fov: 50 }}>
                  <StackScene />
                </Canvas>
              </div>
              <StackMemoryTable />
            </div>
            <div className={`absolute inset-0 flex ${structure === 'queue' ? '' : 'hidden'}`}>
              <div className="relative flex-1 min-w-0">
                <Canvas camera={{ fov: 50 }}>
                  <QueueScene />
                </Canvas>
              </div>
              <QueueMemoryTable />
            </div>
          </div>

          {/* caption part — StepCaption sits between the 3D scene and the controls bar */}
          <StepCaption structure={structure} />

          {/* Controls + timeline bar at bottom */}
          <div
            style={{
              background:   'var(--panel)',
              borderTop:    '1px solid var(--border)',
              position:     'relative',
              zIndex:        1,
            }}
          >
            {/* Operation controls */}
            <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-subtle)' }}>
              {structure === 'linkedlist' && <LinkedListControls />}
              {structure === 'stack'      && <StackControls />}
              {structure === 'queue'      && <QueueControls />}
            </div>

            {/* Timeline for stack and queue */}
            {(structure === 'stack' || structure === 'queue') && (
              <div style={{ padding: '8px 14px' }}>
                <Timeline />
              </div>
            )}
          </div>
        </main>

        {/* RIGHT PANEL: learning partner */}
        <aside
          style={{
            width: 260,
            minWidth: 220,
            background: 'var(--panel)',
            borderLeft: '1px solid var(--border)',
            overflow: 'hidden',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <RightPanel structure={structure} />
        </aside>
      </div>
    </>
  );
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => routeFromHash(window.location.hash));
  const [structure, setStructure] = useState<Structure>(() => structureFromHash(window.location.hash) ?? 'linkedlist');
  const structureRef = useRef(structure);

  function selectStructure(id: Structure) {
    if (id === structureRef.current) return;
    // save the current tab's walkthrough and restore the target tab's
    usePlaygroundStore.getState().switchTab(structureRef.current, id);
    structureRef.current = id;
    setStructure(id);
  }

  useEffect(() => {
    const onHashChange = () => {
      setRoute(routeFromHash(window.location.hash));
      const next = structureFromHash(window.location.hash);
      if (next) selectStructure(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  function navigate(id: Route) {
    const hash = id === 'home' ? '#/' : `#/${id}`;
    if (window.location.hash !== hash) window.location.hash = hash;
  }

  return (
    <div
      style={{ color: 'var(--text)', fontFamily: 'var(--font-sans)' }}
      className="app-bg flex flex-col w-screen h-screen overflow-hidden"
    >
      {/* Top bar */}
      <header
        style={{ background: 'var(--panel)', borderBottom: '1px solid var(--border)', position: 'relative', zIndex: 20 }}
        className="flex items-center gap-6 px-5 h-11 shrink-0"
      >
        <span
          style={{ color: 'var(--text)', letterSpacing: '0.12em', fontWeight: 700, fontSize: 13 }}
          className="uppercase tracking-widest select-none"
        >
          STRUCTURA
        </span>

        <nav className="flex items-center gap-1">
          {NAV_TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => navigate(t.id)}
              style={{
                color:        route === t.id ? 'var(--text)' : 'var(--text-muted)',
                background:   route === t.id ? 'var(--surface-2)' : 'transparent',
                borderRadius: 'var(--r-sm)',
                fontWeight:   route === t.id ? 600 : 400,
                fontSize:     12,
                padding:      '3px 10px',
                cursor:       'pointer',
                border:       'none',
                transition:   'color 0.15s, background 0.15s',
              }}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      {route === 'home'       && <Home />}
      {route === 'playground' && <PlaygroundPage structure={structure} onStructureChange={selectStructure} />}
      {route === 'practice'   && <Practice />}
    </div>
  );
}
