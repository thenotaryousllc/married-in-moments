// Abuse guard shared by the public forms and the chatbot (Dec 26, 2026, after an automated scan of the
// apostille order form). Counts requests per visitor in Supabase (public.rate_hit) and says no past the limit.
//   - The visitor's IP is hashed before it is stored; the raw address never leaves this function.
//   - Fails OPEN: if Supabase is slow or down, the client's request goes through. A lost client costs more than a bot.
// Env (already set in Vercel): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
import crypto from 'node:crypto';

export function visitorIp(req) {
  const h = req.headers || {};
  return String(h['x-real-ip'] || h['x-vercel-forwarded-for'] || h['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
}

async function hit(key, max, windowSec) {
  const url = process.env.SUPABASE_URL, k = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !k) return true;
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 1500);
  try {
    const r = await fetch(url + '/rest/v1/rpc/rate_hit', {
      method: 'POST', signal: ctl.signal,
      headers: { apikey: k, Authorization: 'Bearer ' + k, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_key: key, p_max: max, p_window: windowSec })
    });
    if (!r.ok) return true;
    return (await r.json()) !== false;
  } catch (e) { return true; } finally { clearTimeout(t); }
}

// true = go ahead, false = this visitor is over the limit.
export async function allow(req, name, max, windowSec) {
  const id = crypto.createHash('sha256').update('v1|' + visitorIp(req)).digest('hex').slice(0, 24);
  return hit(name + ':' + id, max, windowSec);
}
// Whole-site ceiling, e.g. on the chatbot, so a bot using many addresses can't run up the AI bill.
export async function allowTotal(name, max, windowSec) { return hit(name + ':all', max, windowSec); }

// A real request has a name with a letter in it, plus an email or a phone number we could actually use.
export function realContact(b) {
  const nameOk = /\p{L}/u.test(String(b.name || ''));
  const emailOk = /^[^\s@"'<>()]+@[^\s@"'<>()]+\.[^\s@"'<>()]{2,}$/.test(String(b.email || '').trim());
  const digits = String(b.phone || '').replace(/\D/g, '');
  return nameOk && (emailOk || (digits.length >= 10 && digits.length <= 15));
}

// Chat history as the widget sends it: text turns only, sizes capped, starting with the visitor.
export function cleanMessages(m) {
  const out = (Array.isArray(m) ? m : []).slice(-40)
    .filter(x => x && (x.role === 'user' || x.role === 'assistant') && typeof x.content === 'string' && x.content.trim())
    .map(x => ({ role: x.role, content: x.content.slice(0, 4000) }));
  while (out.length && out[0].role !== 'user') out.shift();
  return out;
}

export function politePage(res, code, heading, text) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (code === 429) res.setHeader('Retry-After', '600');
  res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + heading +
    '</title></head><body style="font-family:Georgia,serif;font-size:18px;line-height:1.55;color:#143540;background:#fff;max-width:560px;margin:0 auto;padding:48px 20px"><main><h1 style="font-size:26px;line-height:1.25">' +
    heading + '</h1><p>' + text + '</p></main></body></html>');
}
