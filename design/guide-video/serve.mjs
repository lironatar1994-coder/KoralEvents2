import { spawn } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { PORT, shift } from "./hours.mjs";
const V = process.cwd(), base = { ...process.env, DATABASE_PATH: `${V}/data/video-demo.sqlite`, UPLOAD_DIR: `${V}/uploads`, APP_ORIGIN: "https://lawebs.co.il", ADMIN_PASSWORD: fs.readFileSync("pw.txt", "utf8").trim(), NODE_ENV: "production", HOSTNAME: "127.0.0.1" };
const kids = Object.entries(PORT).map(([k, port]) => spawn(process.execPath, ["-r", path.resolve("clock.cjs"), "server.js"], { cwd: path.resolve("app"), env: { ...base, PORT: String(port), SHIFT_MS: String(shift(k)) }, stdio: "inherit" }));
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { kids.forEach((c) => c.kill()); process.exit(); });
