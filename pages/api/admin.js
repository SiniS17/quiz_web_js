// /api/admin - server-side admin session
//   GET    -> { admin: boolean }
//   POST   -> { username, password } ; sets the session cookie
//   DELETE -> sign out
//
// Login defaults to admin / admin. This is public (anyone can read the repo);
// set ADMIN_USER and ADMIN_PASSWORD environment variables to override it.
import crypto from 'crypto';

const COOKIE = 'quiz_admin';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

const sign = (value, key) => crypto.createHmac('sha256', key).update(value).digest('hex');

// Constant-time comparison (hashing first makes both sides the same length)
const same = (a, b) => crypto.timingSafeEqual(
  crypto.createHash('sha256').update(a).digest(),
  crypto.createHash('sha256').update(b).digest()
);

// Token = "<expiry>.<signature>". Changing the login invalidates every session.
function isValidToken(token, key) {
  const [expires, signature] = String(token || '').split('.');
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  return same(signature, sign(expires, key));
}

function setCookie(res, value, maxAge) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie',
    `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const username = process.env.ADMIN_USER || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'admin';
  const key = `${username}:${password}`; // changing either signs everyone out

  if (req.method === 'GET') {
    return res.status(200).json({
      admin: isValidToken(req.cookies[COOKIE], key),
    });
  }

  if (req.method === 'POST') {
    const { username: user, password: pass } = req.body || {};
    if (typeof user !== 'string' || typeof pass !== 'string'
        || !same(user, username) || !same(pass, password)) {
      await new Promise(resolve => setTimeout(resolve, 1000)); // slow down guessing
      return res.status(401).json({ error: 'Wrong username or password.' });
    }
    const expires = String(Date.now() + MAX_AGE * 1000);
    setCookie(res, `${expires}.${sign(expires, key)}`, MAX_AGE);
    return res.status(200).json({ admin: true });
  }

  if (req.method === 'DELETE') {
    setCookie(res, '', 0);
    return res.status(200).json({ admin: false });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).end();
}
