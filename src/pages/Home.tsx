export default function Home() {
  return (
    <section className="flex flex-1 min-h-0 items-center justify-center px-5">
      <div
        className="panel"
        style={{ borderRadius: 'var(--r-lg)', padding: '28px 32px', maxWidth: 520, textAlign: 'center' }}
      >
        <h1 style={{ color: 'var(--text)', fontSize: 20, fontWeight: 700, margin: 0 }}>
          Structura
        </h1>
        <p style={{ color: 'var(--text-muted)', margin: '8px 0 0' }}>
          Learn data structures by stepping through them in 3D.
        </p>
      </div>
    </section>
  );
}
