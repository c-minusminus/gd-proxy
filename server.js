import http from "node:http";

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "*");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const reqUrl = new URL(req.url, `http://${req.headers.host}`);
  const targetUrl = reqUrl.searchParams.get("url");

  if (!targetUrl || !targetUrl.startsWith("https://www.boomlings.com/")) {
    res.writeHead(400, { "Content-Type": "text/plain" });
    res.end("Invalid target URL");
    return;
  }

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;

  const upstream = await fetch(targetUrl, {
    method: req.method,
    headers: {
      "Content-Type": req.headers["content-type"] || "application/x-www-form-urlencoded",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      "Accept": "*/*",
      "Accept-Language": "en-US,en;q=0.9",
    },
    body: req.method === "POST" ? body : undefined,
  });

  const text = await upstream.text();
  res.writeHead(upstream.status, { "Content-Type": "text/plain; charset=UTF-8" });
  res.end(text);
});

server.listen(process.env.PORT || 3000);
