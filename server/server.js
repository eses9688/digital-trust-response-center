const http = require("http");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const DIST_DIR = path.join(path.dirname(process.execPath), "dist");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".json": "application/json; charset=utf-8",
  ".ico": "image/x-icon",
};

function serve(req, res) {
  let urlPath = decodeURIComponent(req.url.split("?")[0]);
  if (urlPath === "/") urlPath = "/index.html";

  let filePath = path.join(DIST_DIR, urlPath);
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      // SPA fallback: serve index.html for unknown paths
      fs.readFile(path.join(DIST_DIR, "index.html"), (err2, indexData) => {
        if (err2) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        res.writeHead(200, { "Content-Type": MIME[".html"] });
        res.end(indexData);
      });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(data);
  });
}

function startServer(port) {
  const server = http.createServer(serve);
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      startServer(port + 1);
    } else {
      console.error(err);
    }
  });
  server.listen(port, "127.0.0.1", () => {
    const url = `http://localhost:${port}/`;
    console.log("====================================");
    console.log(" 디지털 신뢰 대응 센터 (DTRC)");
    console.log(" 서버가 실행되었습니다: " + url);
    console.log(" 종료하려면 이 창을 닫으세요.");
    console.log("====================================");
    exec(`start "" "${url}"`);
  });
}

if (!fs.existsSync(DIST_DIR)) {
  console.error("dist 폴더를 찾을 수 없습니다. DTRC.exe와 같은 폴더에 dist 폴더가 있어야 합니다.");
  process.exit(1);
}

startServer(8787);
