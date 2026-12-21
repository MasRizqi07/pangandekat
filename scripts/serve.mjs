import { spawn } from "node:child_process";
const apps = [
  ["--env-file-if-exists=.env", "apps/api/dist/main.js"],
  [
    "apps/web/node_modules/next/dist/bin/next",
    "start",
    "apps/web",
    "-H",
    "127.0.0.1",
    "-p",
    "3410",
  ],
];
const children = apps.map((args) =>
  spawn(process.execPath, args, { stdio: "inherit" }),
);
function stop() {
  for (const child of children)
    if (child.exitCode === null && !child.killed) child.kill();
}
for (const child of children)
  child.once("exit", (code) => {
    if (code) process.exitCode = code;
    stop();
  });
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
