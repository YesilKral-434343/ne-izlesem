const ALLOWED_PREFIXES = ["movie/", "tv/", "search/", "genre/"];

export async function onRequest(context) {
  const { request, env, params } = context;
  if (request.method !== "GET") {
    return new Response("Method not allowed", { status: 405, headers: { "Allow": "GET" } });
  }
  if (!env.TMDB_READ_ACCESS_TOKEN) {
    return Response.json({ error: "Site yöneticisi TMDB API anahtarını Cloudflare ayarlarına eklemeli." }, { status: 503 });
  }

  const rawPath = Array.isArray(params.path) ? params.path.join("/") : String(params.path || "");
  if (!ALLOWED_PREFIXES.some(prefix => rawPath.startsWith(prefix)) ||
      rawPath.includes("..") || rawPath.includes("\\")) {
    return Response.json({ error: "Geçersiz API yolu." }, { status: 400 });
  }

  const incoming = new URL(request.url);
  const target = new URL(`https://api.themoviedb.org/3/${rawPath}`);
  incoming.searchParams.forEach((value, key) => target.searchParams.set(key, value));

  try {
    const upstream = await fetch(target.toString(), {
      headers: {
        Authorization: `Bearer ${env.TMDB_READ_ACCESS_TOKEN}`,
        accept: "application/json"
      }
    });
    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("Content-Type") || "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=120, s-maxage=300",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch {
    return Response.json({ error: "Film verilerine şu anda ulaşılamıyor. Lütfen tekrar dene." }, { status: 502 });
  }
}
