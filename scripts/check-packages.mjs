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

/** 检查交付给消费方的入口、样式、类型和示例，历史发布记录保留原文。 */
async function checkThemeContract(archive, files) {
  const removed =
    /veyglass|liquid[-_ ]?glass|glass(?:enabled|provider|surface|profile|options|mode|value)|(?:^|[./_:-])glass(?:[./_:-]|$)|\bglass\b|液态玻璃|液体玻璃|backdrop-filter\s*:|feDisplacementMap/i;
  for (const file of files) {
    if (removed.test(file)) throw new Error(`废弃的主题路径：${file}`);
    if (
      file === "CHANGELOG.md" ||
      !/\.(?:[cm]?js|[cm]?ts|css|map|json|md|svg)$/i.test(file)
    )
      continue;
    const { stdout } = await execFileAsync(
      "tar",
      ["-xOf", archive, `package/${file}`],
      { maxBuffer: 16 * 1024 * 1024 },
    );
    const match = stdout.match(removed);
    if (match)
      throw new Error(`${file} 仍包含废弃的主题接口或样式：${match[0]}`);
  }
}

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
    await checkThemeContract(result.filename, files);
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
