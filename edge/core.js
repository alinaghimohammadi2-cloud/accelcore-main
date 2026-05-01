export const config = { runtime: "edge" };

const ORIGIN = (process.env.ORIGIN || "").replace(/\/$/, "");

const SKIP = new Set(["host", "connection", "keep-alive", "te", "upgrade"]);

export default async function handler(req) {
  if (!ORIGIN) {
    return new Response("Config missing", { status: 500 });
  }

  try {
    const url = new URL(req.url);
    const target = ORIGIN + url.pathname + url.search;

    const headers = new Headers();

    for (const [k, v] of req.headers) {
      const key = k.toLowerCase();
      if (SKIP.has(key) || key.startsWith("x-vercel")) continue;
      if (key === "x-real-ip" || key === "x-forwarded-for") {
        headers.set("x-forwarded-for", v);
        continue;
      }
      headers.set(k, v);
    }

    const res = await fetch(target, {
      method: req.method,
      headers,
      body: req.body,
      duplex: "half",
      redirect: "manual"
    });

    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers: res.headers
    });

  } catch (e) {
    return new Response("Unavailable", { status: 502 });
  }
}