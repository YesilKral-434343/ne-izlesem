export async function onRequestGet({ env }) {
  const result = await env.DB.prepare(
    "SELECT * FROM movies ORDER BY id DESC"
  ).all();

  return Response.json(result.results);
}

export async function onRequestPost({ request, env }) {
  const token = request.headers.get("Authorization")?.replace("Bearer ", "");

  const session = await env.DB.prepare(
    "SELECT token FROM admin_sessions WHERE token = ? AND expires_at > ?"
  ).bind(token, Date.now()).first();

  if (!session) {
    return Response.json({ error: "Yetkisiz erişim" }, { status: 401 });
  }

  const { title, description, poster, year } = await request.json();

  if (!title || !poster) {
    return Response.json({ error: "Film adı ve afiş gerekli" }, { status: 400 });
  }

  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS movies (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT, poster TEXT NOT NULL, year INTEGER)"
  ).run();

  await env.DB.prepare(
    "INSERT INTO movies (title, description, poster, year) VALUES (?, ?, ?, ?)"
  ).bind(title, description || "", poster, year || null).run();

  return Response.json({ success: true });
}

export async function onRequestDelete({ request, env }) {
  const token = request.headers.get("Authorization")?.replace("Bearer ", "");

  const session = await env.DB.prepare(
    "SELECT token FROM admin_sessions WHERE token = ? AND expires_at > ?"
  ).bind(token, Date.now()).first();

  if (!session) {
    return Response.json({ error: "Yetkisiz erişim" }, { status: 401 });
  }

  const { id } = await request.json();

  await env.DB.prepare("DELETE FROM movies WHERE id = ?").bind(id).run();

  return Response.json({ success: true });
}
