const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".m4a": "audio/mp4",
  ".mp3": "audio/mpeg",
};

http.createServer((request, response) => {
  const pathname = decodeURIComponent(request.url.split("?")[0]);
  const relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const filePath = path.resolve(root, relativePath);

  if (!filePath.startsWith(root)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  const extension = path.extname(filePath).toLowerCase();
  if (extension === ".mp4" || extension === ".m4a" || extension === ".mp3") {
    fs.stat(filePath, (error, stat) => {
      if (error || !stat.isFile()) return response.writeHead(404).end("Not found");
      const size = stat.size;
      const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range || "");
      const headers = { "Content-Type": contentTypes[extension], "Accept-Ranges": "bytes" };
      let start = 0;
      let end = size - 1;
      if (range) {
        start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
        if (range[1] && range[2]) end = Math.min(end, Number(range[2]));
        if (start >= size || start > end) {
          return response.writeHead(416, { "Content-Range": `bytes */${size}` }).end();
        }
        headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
      }
      headers["Content-Length"] = end - start + 1;
      response.writeHead(range ? 206 : 200, headers);
      if (request.method === "HEAD") return response.end();
      const stream = fs.createReadStream(filePath, { start, end });
      response.on("close", () => stream.destroy());
      stream.on("error", () => response.destroy());
      stream.pipe(response);
    });
    return;
  }

  fs.readFile(filePath, (error, contents) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500).end("Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Type": contentTypes[extension] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    response.end(contents);
  });
}).listen(4177, "127.0.0.1");
