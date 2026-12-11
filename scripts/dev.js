import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const children = [];
let stopping = false;

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) {
    if (child.exitCode === null && !child.killed) child.kill();
  }
}

function start(label, entry, args = []) {
  const child = spawn(process.execPath, [entry, ...args], {
    cwd: root,
    stdio: "inherit",
    env: process.env,
  });
  children.push(child);
  child.on("error", (error) => {
    console.error(`${label} failed to start: ${error.message}`);
    stop(1);
  });
  child.on("exit", (code, signal) => {
    if (!stopping) {
      console.error(`${label} stopped (${signal || (code ?? "unknown")}).`);
      stop(code || 1);
    }
  });
}

start("FAQiRi API", path.join(root, "server", "index.js"));
start("Vite", path.join(root, "node_modules", "vite", "bin", "vite.js"), process.argv.slice(2));

process.once("SIGINT", () => stop(130));
process.once("SIGTERM", () => stop(143));
