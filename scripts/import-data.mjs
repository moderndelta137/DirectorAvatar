import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { spawnSync } from "node:child_process";

const rootDir = process.cwd();
const dataDir = join(rootDir, "data");
const outDir = join(rootDir, ".wrangler", "tmp");
const outFile = join(outDir, "import-official-data.sql");
const wranglerConfigDir = join(rootDir, ".wrangler-config");
const mode = process.argv.includes("--remote") ? "--remote" : "--local";

const supportedExtensions = new Set([".md", ".csv"]);

const files = (await readdir(dataDir, { withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => join(dataDir, entry.name))
  .filter((file) => supportedExtensions.has(extname(file).toLowerCase()))
  .sort((a, b) => a.localeCompare(b));

if (!files.length) {
  throw new Error("No supported files found in data/");
}

await mkdir(outDir, { recursive: true });

const statements = [
  "PRAGMA foreign_keys = ON;",
  "DELETE FROM document_chunks WHERE document_id IN (SELECT id FROM documents WHERE source_path LIKE 'data/%');",
  "DELETE FROM documents WHERE source_path LIKE 'data/%';"
];

for (const file of files) {
  const content = await readFile(file, "utf8");
  const sourcePath = relative(rootDir, file).replaceAll("\\", "/");
  const id = slugId(`doc_${sourcePath}`);
  const title = titleFromPath(sourcePath);
  const hash = createHash("sha256").update(content).digest("hex");
  const chunks = chunkFile(sourcePath, content);

  statements.push(
    `INSERT INTO documents (id, title, source_path, content_hash, status) VALUES (${sql(id)}, ${sql(title)}, ${sql(sourcePath)}, ${sql(hash)}, 'active');`
  );

  chunks.forEach((chunk, index) => {
    statements.push(
      [
        "INSERT INTO document_chunks (id, document_id, chunk_index, heading, content, token_estimate, status) VALUES (",
        [
          sql(`${id}_chunk_${String(index + 1).padStart(3, "0")}`),
          sql(id),
          String(index),
          sql(chunk.heading),
          sql(chunk.content),
          String(Math.ceil(chunk.content.length / 4)),
          "'active'"
        ].join(", "),
        ");"
      ].join("")
    );
  });
}

await writeFile(outFile, `${statements.join("\n")}\n`, "utf8");

const env = {
  ...process.env,
  XDG_CONFIG_HOME: wranglerConfigDir
};
const wranglerBin =
  process.platform === "win32"
    ? join(rootDir, "node_modules", ".bin", "wrangler.cmd")
    : join(rootDir, "node_modules", ".bin", "wrangler");
const command = process.platform === "win32" ? "cmd.exe" : wranglerBin;
const wranglerArgs = [
  "d1",
  "execute",
  "director-avatar",
  mode,
  "--config",
  "wrangler.toml",
  "--file",
  outFile
];
const result = spawnSync(
  command,
  process.platform === "win32" ? ["/c", wranglerBin, ...wranglerArgs] : wranglerArgs,
  {
    cwd: rootDir,
    env,
    stdio: "inherit",
    shell: false
  }
);

if (result.status !== 0) {
  if (result.error) {
    console.error(result.error);
  }
  process.exit(result.status ?? 1);
}

console.log(`Imported ${files.length} official data files into D1 (${mode}).`);
console.log(`SQL written to ${outFile}`);

function chunkFile(sourcePath, content) {
  if (sourcePath.endsWith(".csv")) {
    return chunkCsv(sourcePath, content);
  }

  return chunkMarkdown(content);
}

function chunkMarkdown(content) {
  const sections = [];
  const lines = content.split(/\r?\n/);
  let heading = "Document";
  let buffer = [];

  for (const line of lines) {
    const match = line.match(/^(#{1,4})\s+(.+)$/);

    if (match && buffer.join("\n").trim()) {
      sections.push({ heading, content: buffer.join("\n").trim() });
      heading = match[2].trim();
      buffer = [line];
    } else {
      if (match) {
        heading = match[2].trim();
      }
      buffer.push(line);
    }
  }

  if (buffer.join("\n").trim()) {
    sections.push({ heading, content: buffer.join("\n").trim() });
  }

  return splitLargeChunks(sections, 2600);
}

function chunkCsv(sourcePath, content) {
  const lines = content.trim().split(/\r?\n/);
  const header = lines[0] ?? "";
  const rows = lines.slice(1);
  const chunks = [];
  const rowsPerChunk = 12;

  for (let i = 0; i < rows.length; i += rowsPerChunk) {
    chunks.push({
      heading: `${titleFromPath(sourcePath)} rows ${i + 1}-${Math.min(
        rows.length,
        i + rowsPerChunk
      )}`,
      content: [header, ...rows.slice(i, i + rowsPerChunk)].join("\n")
    });
  }

  return chunks.length ? chunks : [{ heading: titleFromPath(sourcePath), content }];
}

function splitLargeChunks(chunks, maxChars) {
  const result = [];

  for (const chunk of chunks) {
    if (chunk.content.length <= maxChars) {
      result.push(chunk);
      continue;
    }

    const paragraphs = chunk.content.split(/\n\s*\n/);
    let part = "";
    let partIndex = 1;

    for (const paragraph of paragraphs) {
      if (part && `${part}\n\n${paragraph}`.length > maxChars) {
        result.push({
          heading: `${chunk.heading} part ${partIndex}`,
          content: part
        });
        part = paragraph;
        partIndex += 1;
      } else {
        part = part ? `${part}\n\n${paragraph}` : paragraph;
      }
    }

    if (part) {
      result.push({
        heading: `${chunk.heading} part ${partIndex}`,
        content: part
      });
    }
  }

  return result;
}

function titleFromPath(sourcePath) {
  return sourcePath
    .split("/")
    .pop()
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function slugId(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function sql(value) {
  if (value === null || value === undefined) {
    return "NULL";
  }

  return `'${String(value).replaceAll("'", "''")}'`;
}
