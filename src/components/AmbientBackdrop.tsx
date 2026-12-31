/**
 * Theme-adaptive drifting ambient mesh orbs behind the frosted glass UI.
 */
export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div
        className="animate-orb-1 absolute -top-[14%] -left-[8%] h-[48vw] max-h-[660px] w-[48vw] max-w-[660px] rounded-full opacity-75 blur-[92px]"
        style={{ background: 'var(--c-orb-1)' }}
      />
      <div
        className="animate-orb-2 absolute -top-[6%] -right-[8%] h-[44vw] max-h-[600px] w-[44vw] max-w-[600px] rounded-full opacity-70 blur-[92px]"
        style={{ background: 'var(--c-orb-2)' }}
      />
      <div
        className="animate-orb-3 absolute top-[38%] -left-[12%] h-[38vw] max-h-[500px] w-[38vw] max-w-[500px] rounded-full opacity-60 blur-[100px]"
        style={{ background: 'var(--c-orb-3)' }}
      />
      <div
        className="animate-orb-1 absolute -right-[8%] -bottom-[16%] h-[46vw] max-h-[620px] w-[46vw] max-w-[620px] rounded-full opacity-65 blur-[105px]"
        style={{ background: 'var(--c-orb-4)' }}
      />
      <div
        className="absolute inset-0 opacity-[0.3]"
        style={{
          backgroundImage: 'radial-gradient(var(--c-dot) 0.85px, transparent 0.85px)',
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  );
}
