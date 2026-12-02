'use client';
import { useState } from 'react';

export default function Home() {
  const [passcode, setPasscode] = useState('');
  const [loading, setLoading] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [sandboxId, setSandboxId] = useState(null);
  const [idePath, setIdePath] = useState(null);
  const [error, setError] = useState(null);

  async function launchSandbox() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/sandbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to start sandbox');

      const host = new URL(data.targetUrl).host;
      setSandboxId(data.sandboxId);
      setIdePath(`/ide/${host}/`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function stopSandbox() {
    if (!sandboxId) return;
    setStopping(true);
    try {
      await fetch('/api/sandbox', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sandboxId }),
      });
    } finally {
      setIdePath(null);
      setSandboxId(null);
      setStopping(false);
    }
  }

  return (
    <main style={{ fontFamily: 'sans-serif', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!idePath ? (
        <div style={{ padding: '2rem', maxWidth: '420px' }}>
          <h1>Cloud Dev Sandbox</h1>
          <p>Enter your access code to launch an isolated 15-minute VS Code environment.</p>
          <input
            type="password"
            placeholder="Access passcode"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            style={{ padding: '10px', fontSize: '16px', width: '100%', marginBottom: '12px', boxSizing: 'border-box' }}
          />
          <button
            onClick={launchSandbox}
            disabled={loading}
            style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer', width: '100%' }}
          >
            {loading ? 'Booting microVM (~15s)...' : 'Launch Sandbox'}
          </button>
          {error && <p style={{ color: 'red', marginTop: '12px' }}>Error: {error}</p>}
        </div>
      ) : (
        <>
          <div style={{ padding: '8px 16px', background: '#111', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Sandbox ID: {sandboxId} (Auto-stops in 15m)</span>
            <button
              onClick={stopSandbox}
              disabled={stopping}
              style={{ padding: '6px 14px', background: '#e11d48', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              {stopping ? 'Stopping...' : 'Stop Sandbox'}
            </button>
          </div>
          <iframe
            src={idePath}
            style={{ width: '100%', flex: 1, border: 'none' }}
            title="VS Code Sandbox"
          />
        </>
      )}
    </main>
  );
}
