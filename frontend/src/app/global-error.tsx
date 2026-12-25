'use client';

/** Last resort: shown when the root layout itself fails, so it cannot rely on any styles. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', color: '#12302E', padding: '15vh 24px', maxWidth: 560, margin: '0 auto' }}>
        <h1>The site could not load</h1>
        <p>Try again in a moment.</p>
        <button type="button" onClick={reset} style={{ font: 'inherit', fontWeight: 600, padding: '12px 20px', border: 0, borderRadius: 6, background: '#F8BD1C', color: '#12302E', cursor: 'pointer' }}>
          Try again
        </button>
      </body>
    </html>
  );
}
