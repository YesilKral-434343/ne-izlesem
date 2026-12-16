export async function onRequestPost({ request, env }) {
  const { password } = await request.json();

  if (!env.ADMIN_PASSWORD || password !== env.ADMIN_PASSWORD) {
    return Response.json({ error: "Şifre hatalı" }, { status: 401 });
  }

  const token = crypto.randomUUID();

  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS admin_sessions (token TEXT PRIMARY KEY, expires_at INTEGER NOT NULL)"
  ).run();

  await env.DB.prepare(
    "INSERT INTO admin_sessions (token, expires_at) VALUES (?, ?)"
  ).bind(token, Date.now() + 86400000).run();

  return Response.json({ token });
}
