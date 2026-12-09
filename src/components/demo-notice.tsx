export function DemoNotice({ live = false }: { live?: boolean }) {
  if (live) return null;

  return (
    <aside className="demo-notice" role="note">
      <strong>DEMO MODE</strong>
      <span>
        These sample cards are illustrative placeholders, not real or current
        news. No live sources are connected.
      </span>
    </aside>
  );
}
