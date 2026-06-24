import cors from "cors";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { convertRouter } from "./api/convertRouter.js";
import { catalogRouter } from "./api/catalogRouter.js";
import { modifierRouter } from "./api/modifierRouter.js";
import { finishRouter } from "./api/finishRouter.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", convertRouter);
app.use("/api", catalogRouter);
app.use("/api", modifierRouter);
app.use("/api", finishRouter);

const frontendDist = path.join(__dirname, "..", "..", "frontend", "dist");
const hasFrontendBuild = fs.existsSync(path.join(frontendDist, "index.html"));

if (hasFrontendBuild) {
  app.use(express.static(frontendDist));

  app.get("*", (_req, res) => {
    res.sendFile(path.join(frontendDist, "index.html"));
  });
}

const server = app.listen(PORT, () => {
  console.log(`Backend beží na http://localhost:${PORT}`);
});

server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;
