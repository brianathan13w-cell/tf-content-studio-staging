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
async function read(path2, fallback) {
  const obj = await get(path2, { access: "private", useCache: false });
  if (obj === null) return { value: fallback, etag: void 0 };
  if (obj.statusCode !== 200) throw Error("Read failed");
  return { value: await new Response(obj.stream).json(), etag: obj.blob.etag };
}
async function write(path2, value, etag) {
  try {
    await put(path2, JSON.stringify(value), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: !!etag, ...etag ? { ifMatch: etag } : {} });
    return true;
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError || !etag && e instanceof Error && /already exists|overwrite/i.test(e.message)) return false;
    throw e;
  }
}

// server/data.ts
var path = "staging/workspace.json";
var load = () => read(path, { rev: 0, data: null });
var data_default = dispatch({
  async GET() {
    return reply((await load()).value);
  },
  async POST(req) {
    if (!req.headers.get("content-type")?.includes("application/json")) return reply({}, 415);
    const body = await req.text();
    if (Buffer.byteLength(body) > 16e5) return reply({}, 413);
    const { rev, data } = JSON.parse(body);
    if (!Number.isInteger(rev) || rev < 0 || typeof data?.brand !== "string" || !["cards", "products", "research", "ideas", "metrics", "notes"].every((k) => Array.isArray(data?.[k]))) return reply({}, 400);
    const { value, etag } = await load();
    if (value.rev !== rev || !await write(path, { rev: rev + 1, data }, etag)) return reply({}, 409);
    return reply({ rev: rev + 1 });
  }
});
export {
  data_default as default,
  load
};
