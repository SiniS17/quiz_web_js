// /admin - sign in / sign out. Not linked from anywhere on the public site.
import Head from 'next/head';
import { useEffect, useState } from 'react';

export default function Admin() {
  const [admin, setAdmin] = useState(null); // null = still checking
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin')
      .then(r => r.json())
      .then(d => setAdmin(d.admin))
      .catch(() => setAdmin(false));
  }, []);

  async function signIn(e) {
    e.preventDefault();
    setError('');
    try {
      const r = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (r.ok) window.location.href = '/'; // full reload so the quiz app restarts
      else setError((await r.json()).error);
    } catch {
      setError('Could not reach the server.');
    }
  }

  async function signOut() {
    await fetch('/api/admin', { method: 'DELETE' });
    setAdmin(false);
  }

  const box = { maxWidth: 340, margin: '15vh auto', padding: 24, display: 'flex',
                flexDirection: 'column', gap: 12, fontFamily: 'var(--font-family)' };
  const field = { padding: 12, borderRadius: 8, border: '1px solid var(--border-color)', fontSize: 16 };

  return (
    <>
      <Head>
        <title>Admin</title>
        <meta name="robots" content="noindex" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      {admin === false && (
        <form style={box} onSubmit={signIn}>
          <h2>Admin sign in</h2>
          <input style={field} type="text" placeholder="Username" autoComplete="username" autoCapitalize="none"
                 value={username} onChange={e => setUsername(e.target.value)} autoFocus required />
          <input style={field} type="password" placeholder="Password" autoComplete="current-password"
                 value={password} onChange={e => setPassword(e.target.value)} required />
          <button className="nav-btn" type="submit">Sign in</button>
          {error && <p style={{ color: 'var(--error-color)' }}>{error}</p>}
        </form>
      )}

      {admin === true && (
        <div style={box}>
          <h2>Admin mode is ON</h2>
          <p>Validation flags are visible in this browser only.</p>
          <a className="nav-btn" href="/">Go to quizzes</a>
          <button className="nav-btn" onClick={signOut}>Sign out</button>
        </div>
      )}
    </>
  );
}
