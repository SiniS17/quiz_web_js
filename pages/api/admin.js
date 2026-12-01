// /api/admin - server-side admin session
//   GET    -> { admin: boolean }
//   POST   -> { password } ; sets the session cookie
//   DELETE -> sign out
//
// The password lives ONLY in the ADMIN_PASSWORD environment variable.
// If it is not set, nobody can become admin.
import crypto from 'crypto';

const COOKIE = 'quiz_admin';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

const sign = (value, key) => crypto.createHmac('sha256', key).update(value).digest('hex');

// Constant-time comparison (hashing first makes both sides the same length)
const same = (a, b) => crypto.timingSafeEqual(
  crypto.createHash('sha256').update(a).digest(),
  crypto.createHash('sha256').update(b).digest()
);

// Token = "<expiry>.<signature>". Changing the password invalidates every session.
function isValidToken(token, password) {
  const [expires, signature] = String(token || '').split('.');
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  return same(signature, sign(expires, password));
}

function setCookie(res, value, maxAge) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie',
    `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const password = process.env.ADMIN_PASSWORD;

  if (req.method === 'GET') {
    return res.status(200).json({
      admin: Boolean(password) && isValidToken(req.cookies[COOKIE], password),
    });
  }

  if (req.method === 'POST') {
    if (!password) {
      return res.status(503).json({ error: 'ADMIN_PASSWORD is not set on the server.' });
    }
    const attempt = req.body?.password;
    if (typeof attempt !== 'string' || !same(attempt, password)) {
      await new Promise(resolve => setTimeout(resolve, 1000)); // slow down guessing
      return res.status(401).json({ error: 'Wrong password.' });
    }
    const expires = String(Date.now() + MAX_AGE * 1000);
    setCookie(res, `${expires}.${sign(expires, password)}`, MAX_AGE);
    return res.status(200).json({ admin: true });
  }

  if (req.method === 'DELETE') {
    setCookie(res, '', 0);
    return res.status(200).json({ admin: false });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).end();
}
