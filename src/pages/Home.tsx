export default function Home() {
  return (
    <div className="home">
      {/* hero part */}
      <section className="home-hero">
        <div className="home-hero-copy">
          <span className="home-badge">DSA 1 · Pseudocode</span>

          <h1 className="home-h1">
            Think in algorithms.
            <br />
            <span className="home-h1-green">Understand</span> through structure.
          </h1>

          <p className="home-sub">
            Watch linked lists, stacks and queues come to life in 3D, one step at a time.
          </p>

          <div className="home-actions">
            <a className="btn-primary home-btn" href="#/playground">
              Explore Playground
            </a>
            <a className="btn-ghost home-btn" href="#/practice">
              Start Practising
            </a>
          </div>
        </div>

        <div className="home-scene" aria-hidden="true">
          <div className="home-scene-glow" />

          <div className="home-list">
            {[1, 2, 3, 4].map((n) => (
              <div className="home-cube" key={n}>
                {n}
              </div>
            ))}
          </div>

          <div className="home-stack-wrap">
            <div className="home-stack">
              {[3, 2, 1].map((n) => (
                <div className="home-cube home-cube--stack" key={n}>
                  {n}
                </div>
              ))}
            </div>
            <div className="home-stack-base" />
          </div>
        </div>
      </section>

      {/* strip part */}
      <div className="home-strip">
        <span className="home-strip-item">Visualise</span>
        <span className="home-strip-sep" aria-hidden="true" />
        <span className="home-strip-item">Understand</span>
        <span className="home-strip-sep" aria-hidden="true" />
        <span className="home-strip-item">Master</span>
      </div>

      {/* learn part */}
      <section className="home-section">
        <div className="home-section-head">
          <span className="home-label">Curriculum</span>
          <h2 className="home-h2">What you will learn</h2>
        </div>

        <div className="home-cards">
          <a className="panel home-card" href="#/playground/linked-list">
            <div className="home-card-art">
              <svg viewBox="0 0 168 56" className="home-diagram" aria-hidden="true">
                <rect x="6" y="16" width="34" height="26" rx="6" />
                <rect x="67" y="16" width="34" height="26" rx="6" />
                <rect x="128" y="16" width="34" height="26" rx="6" />
                <line className="home-diagram-line" x1="40" y1="29" x2="67" y2="29" />
                <line className="home-diagram-line" x1="101" y1="29" x2="128" y2="29" />
                <circle className="home-diagram-dot" cx="46" cy="9" r="2.5" />
              </svg>
            </div>
            <h3 className="home-card-title">Linked Lists</h3>
            <p className="home-card-text">Nodes and pointers.</p>
            <ul className="home-ops">
              <li className="home-op">Insert</li>
              <li className="home-op">Delete</li>
              <li className="home-op">Traverse</li>
              <li className="home-op">Find</li>
            </ul>
            <span className="home-card-link">
              Explore in Playground
            </span>
          </a>

          <a className="panel home-card" href="#/playground/stack">
            <div className="home-card-art">
              <svg viewBox="0 0 168 56" className="home-diagram" aria-hidden="true">
                <rect x="62" y="33" width="44" height="15" rx="5" />
                <rect x="62" y="17" width="44" height="15" rx="5" />
                <rect className="home-diagram-hi" x="62" y="1" width="44" height="15" rx="5" />
              </svg>
            </div>
            <h3 className="home-card-title">Stacks</h3>
            <p className="home-card-text">Last in, first out.</p>
            <ul className="home-ops">
              <li className="home-op">Push</li>
              <li className="home-op">Pop</li>
              <li className="home-op">Peek</li>
              <li className="home-op">isEmpty</li>
            </ul>
            <span className="home-card-link">
              Explore in Playground
            </span>
          </a>

          <a className="panel home-card" href="#/playground/queue">
            <div className="home-card-art">
              <svg viewBox="0 0 168 56" className="home-diagram" aria-hidden="true">
                <rect x="44" y="16" width="30" height="26" rx="6" />
                <rect x="82" y="16" width="30" height="26" rx="6" />
                <rect x="120" y="16" width="30" height="26" rx="6" />
                <line className="home-diagram-line" x1="20" y1="29" x2="38" y2="29" />
                <line className="home-diagram-line" x1="156" y1="29" x2="164" y2="29" />
              </svg>
            </div>
            <h3 className="home-card-title">Queues</h3>
            <p className="home-card-text">First in, first out.</p>
            <ul className="home-ops">
              <li className="home-op">Enqueue</li>
              <li className="home-op">Dequeue</li>
              <li className="home-op">Peek</li>
              <li className="home-op">isEmpty</li>
            </ul>
            <span className="home-card-link">
              Explore in Playground
            </span>
          </a>
        </div>
      </section>

      {/* process part */}
      <section className="home-section">
        <div className="home-section-head">
          <span className="home-label">Process</span>
          <h2 className="home-h2">How Structura works</h2>
        </div>

        <ol className="home-steps">
          <li className="home-step">
            <span className="home-step-num">01</span>
            <h3 className="home-step-title">Explore</h3>
            <p className="home-step-text">Choose a data structure.</p>
          </li>
          <li className="home-step">
            <span className="home-step-num">02</span>
            <h3 className="home-step-title">Visualise</h3>
            <p className="home-step-text">Follow each operation step by step.</p>
          </li>
          <li className="home-step">
            <span className="home-step-num">03</span>
            <h3 className="home-step-title">Practise</h3>
            <p className="home-step-text">Test what you learned.</p>
          </li>
        </ol>
      </section>

      {/* closing part */}
      <section className="home-final">
        <div className="panel home-final-panel">
          <h2 className="home-final-title">Stop memorising. Start understanding.</h2>
          <a className="btn-primary home-btn" href="#/playground">
            Enter Structura
          </a>
        </div>
      </section>

      {/* footer part */}
      <footer className="home-footer">
        <span className="home-wordmark">Structura</span>
        <span className="home-footer-note">Visualise • Practice • Master</span>
      </footer>
    </div>
  );
}
