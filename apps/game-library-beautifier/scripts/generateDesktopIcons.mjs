import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import pngToIco from "png-to-ico";
import sharp from "sharp";

const execFileAsync = promisify(execFile);
const rootDirectoryPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const resourcesDirectoryPath = path.join(rootDirectoryPath, "resources");
const sourceSvgPath = path.join(resourcesDirectoryPath, "app-icon.svg");
const linuxIconsDirectoryPath = path.join(resourcesDirectoryPath, "icons");
const outputPngPath = path.join(resourcesDirectoryPath, "icon.png");
const outputIcoPath = path.join(resourcesDirectoryPath, "icon.ico");
const outputIcnsPath = path.join(resourcesDirectoryPath, "icon.icns");

const rasterSizes = [16, 24, 32, 48, 64, 128, 256, 512, 1024];
const icoSizes = [16, 24, 32, 48, 64, 128, 256];
const iconsetFileNames = new Map([
  [16, "icon_16x16.png"],
  [32, "icon_16x16@2x.png"],
  [32.1, "icon_32x32.png"],
  [64, "icon_32x32@2x.png"],
  [128, "icon_128x128.png"],
  [256, "icon_128x128@2x.png"],
  [256.1, "icon_256x256.png"],
  [512, "icon_256x256@2x.png"],
  [512.1, "icon_512x512.png"],
  [1024, "icon_512x512@2x.png"]
]);

await mkdir(resourcesDirectoryPath, { recursive: true });
await mkdir(linuxIconsDirectoryPath, { recursive: true });

const rasterOutputs = new Map();
for (const size of rasterSizes) {
  const buffer = await sharp(sourceSvgPath)
    .resize(size, size)
    .png()
    .toBuffer();

  rasterOutputs.set(size, buffer);
  await writeFile(path.join(linuxIconsDirectoryPath, `${size}x${size}.png`), buffer);
}

await writeFile(outputPngPath, rasterOutputs.get(512));

const tempDirectoryPath = await mkdtemp(path.join(os.tmpdir(), "top10-icons-"));

try {
  const icoInputPaths = [];
  for (const size of icoSizes) {
    const outputPath = path.join(tempDirectoryPath, `icon-${size}.png`);
    icoInputPaths.push(outputPath);
    await writeFile(outputPath, rasterOutputs.get(size));
  }

  const icoBuffer = await pngToIco(icoInputPaths);
  await writeFile(outputIcoPath, icoBuffer);

  if (process.platform === "darwin") {
    const iconsetDirectoryPath = path.join(tempDirectoryPath, "icon.iconset");
    await mkdir(iconsetDirectoryPath, { recursive: true });

    for (const [sizeKey, fileName] of iconsetFileNames.entries()) {
      const size = Math.round(sizeKey);
      const buffer = rasterOutputs.get(size);
      if (buffer) {
        await writeFile(path.join(iconsetDirectoryPath, fileName), buffer);
      }
    }

    await execFileAsync("iconutil", ["-c", "icns", iconsetDirectoryPath, "-o", outputIcnsPath]);
  } else {
    console.log("Skipping ICNS generation on non-macOS host.");
  }
} finally {
  await rm(tempDirectoryPath, { recursive: true, force: true });
}

console.log(`Desktop icons generated in ${resourcesDirectoryPath}`);