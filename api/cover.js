// server/cover.ts
import { get as get2, put as put2 } from "@vercel/blob";

// server/store.ts
import { get, put, BlobPreconditionFailedError } from "@vercel/blob";
var reply = (data, status = 200) => Response.json(data, { status, headers: { "cache-control": "private, no-store" } });
var sameOrigin = (req) => req.headers.get("origin") === new URL(req.url).origin;
var dispatch = (handlers) => ({
  async fetch(req) {
    try {
      if (process.env.VERCEL_ENV === "production") return reply({}, 403);
      if (req.method === "GET" && handlers.GET) return await handlers.GET(req);
      if (req.method === "POST" && handlers.POST) return sameOrigin(req) ? await handlers.POST(req) : reply({}, 403);
      return reply({}, 405);
    } catch (e) {
      console.error("staging request failed", e instanceof Error ? e.name : "error");
      return reply({ error: "Server tidak dapat memproses permintaan." }, 503);
    }
  }
});

// server/cover.ts
var cover_default = dispatch({
  async GET(req) {
    const id = new URL(req.url).searchParams.get("id") || "";
    if (!/^[a-f0-9-]{36}$/.test(id)) return reply({}, 400);
    const file = await get2("staging/covers/" + id, { access: "private", useCache: false });
    if (!file || file.statusCode !== 200) return reply({}, 404);
    return new Response(file.stream, { headers: { "Content-Type": file.blob.contentType, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
  },
  async POST(req) {
    const type = req.headers.get("content-type") || "";
    const data = Buffer.from(await req.arrayBuffer());
    const kind = data.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" ? "image/png" : data.subarray(0, 3).toString("hex") === "ffd8ff" ? "image/jpeg" : data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP" ? "image/webp" : null;
    if (data.length > 4e6 || type !== kind) return reply({}, 400);
    const id = crypto.randomUUID();
    await put2("staging/covers/" + id, data, { access: "private", contentType: type, addRandomSuffix: false });
    return reply({ id });
  }
});
export {
  cover_default as default
};
