/**
 * Stable public URL adapter.
 * GitHub Actions publishes the production package to gh-pages/nocturne.
 * This Worker keeps the ChatGPT Sites URL stable and proxies the current build.
 */
const UPSTREAM = "https://wangxp7.github.io/TheBindingOfIsaac/nocturne/";

function upstreamRequest(request: Request): Request {
  const incoming = new URL(request.url);
  const path = incoming.pathname.replace(/^\/+/, "");
  const target = new URL(path, UPSTREAM);
  target.search = incoming.search;
  if (!path || path === "index.html" || path === "release.json") {
    target.searchParams.set("__stable", String(Date.now()));
  }
  return new Request(target, request);
}

const worker = {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    try {
      const response = await fetch(upstreamRequest(request), {
        cf: { cacheEverything: false },
      } as RequestInit & { cf: { cacheEverything: boolean } });
      const headers = new Headers(response.headers);
      headers.set("X-Game-Source", "github-pages-main");
      headers.set("X-Game-Public-URL", "tearfall.yqbros.chatgpt.site");
      if (!new URL(request.url).pathname.replace(/^\/+/, "") ||
          ["index.html", "release.json"].includes(new URL(request.url).pathname.replace(/^\/+/, ""))) {
        headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
        headers.delete("Expires");
      }
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    } catch {
      return new Response("Game source temporarily unavailable", { status: 503 });
    }
  },
};

export default worker;
