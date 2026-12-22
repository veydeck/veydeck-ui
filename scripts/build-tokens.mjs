import { copyFile, mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";

const packageRoot = resolve(import.meta.dirname, "../packages/tokens");
const outputDirectory = resolve(packageRoot, "dist");

// 每次只打包当前公开的样式入口，避免旧构建产物混入发布包。
await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });
for (const entry of ["index.css", "scrollbar.css"]) {
  await copyFile(
    resolve(packageRoot, "src", entry),
    resolve(outputDirectory, entry),
  );
}

console.log("已构建 @veydeck/tokens");
