export async function onRequestGet({ request, env }) {
  const token = request.headers.get("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return Response.json({ authenticated: false }, { status: 401 });
  }

  const session = await env.DB.prepare(
    "SELECT token FROM admin_sessions WHERE token = ? AND expires_at > ?"
  ).bind(token, Date.now()).first();

  return Response.json({ authenticated: !!session });
}
