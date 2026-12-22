import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import {
  packageDirectories,
  packageNames,
  repositoryRoot,
} from "./package-manifest.mjs";

const execFileAsync = promisify(execFile);
const outputDirectory = await mkdtemp(resolve(tmpdir(), "veydeck-ui-pack-"));
const selectedPackage = process.argv[2];
const selectedIndex = selectedPackage
  ? packageNames.indexOf(selectedPackage)
  : -1;
if (selectedPackage && selectedIndex === -1) {
  throw new Error(`未知发布包：${selectedPackage}`);
}
const directories = selectedPackage
  ? [packageDirectories[selectedIndex]]
  : packageDirectories;

try {
  for (const directory of directories) {
    const cwd = resolve(repositoryRoot, directory);
    const { stdout } = await execFileAsync(
      "pnpm",
      ["pack", "--json", "--pack-destination", outputDirectory],
      { cwd },
    );
    const result = JSON.parse(stdout);
    // 使用与发布工作流相同的归档，校验工作区依赖已转换为确切版本。
    const { stdout: manifest } = await execFileAsync("tar", [
      "-xOf",
      result.filename,
      "package/package.json",
    ]);
    const { dependencies = {} } = JSON.parse(manifest);
    for (const [name, version] of Object.entries(dependencies)) {
      const index = packageNames.indexOf(name);
      if (index === -1) continue;
      const expected = JSON.parse(
        await readFile(
          resolve(repositoryRoot, packageDirectories[index], "package.json"),
          "utf8",
        ),
      ).version;
      if (version !== expected)
        throw new Error(
          `${result.name} 归档依赖 ${name}@${version}，预期 ${expected}`,
        );
    }
    const files = result.files.map((file) => file.path);
    const unexpected = files.filter(
      (file) =>
        file !== "package.json" &&
        file !== "README.md" &&
        file !== "LICENSE" &&
        file !== "CHANGELOG.md" &&
        !file.startsWith("dist/"),
    );
    if (unexpected.length) {
      throw new Error(
        `${result.name} 包含非发布文件：${unexpected.join(", ")}`,
      );
    }
    if (!files.some((file) => file.startsWith("dist/"))) {
      throw new Error(`${result.name} 缺少 dist 构建产物`);
    }
    console.log(
      `${result.name}@${result.version} 归档检查通过，共 ${files.length} 个文件`,
    );
  }
} finally {
  await rm(outputDirectory, { recursive: true, force: true });
}
