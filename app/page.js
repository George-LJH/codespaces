'use client';
import { useState } from 'react';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [idePath, setIdePath] = useState(null);
  const [error, setError] = useState(null);

  async function launchSandbox() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/sandbox', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to start sandbox');

      // Extract hostname from targetUrl (e.g., https://vercel.run -> xyz.vercel.run)
      const host = new URL(data.targetUrl).host;
      setIdePath(`/ide/${host}/`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem', height: '100vh', boxSizing: 'border-box' }}>
      {!idePath ? (
        <div>
          <h1>Cloud Dev Sandbox</h1>
          <p>Spin up an isolated browser VS Code environment.</p>
          <button
            onClick={launchSandbox}
            disabled={loading}
            style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer' }}
          >
            {loading ? 'Booting microVM (takes ~15s)...' : 'Launch My Sandbox'}
          </button>
          {error && <p style={{ color: 'red' }}>Error: {error}</p>}
        </div>
      ) : (
        <iframe
          src={idePath}
          style={{ width: '100%', height: '90vh', border: '1px solid #333', borderRadius: '8px' }}
          title="VS Code Sandbox"
        />
      )}
    </main>
  );
}
