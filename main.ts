import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!inputName) {
  throw new Error(`no .in file found in ${inputDir}`);
}

const data = readFileSync(join(inputDir, inputName));

// Record the start offset of each line. Lines end at LF bytes only;
// every other byte (CR, BOM, NUL, ...) belongs to its line and is
// copied verbatim. A trailing LF ends the last line, so it does not
// start an extra empty line; a final segment without LF is a line.
const starts: number[] = [];
if (data.length > 0) {
  starts.push(0);
  for (let i = 0; i < data.length - 1; i++) {
    if (data[i] === 0x0a) {
      starts.push(i + 1);
    }
  }
}

// Each output line is followed by one LF, so the output is the same
// size as the input, plus one byte when the input lacks a final LF.
const endsWithLf = data.length > 0 && data[data.length - 1] === 0x0a;
const out = Buffer.alloc(data.length === 0 ? 0 : data.length + (endsWithLf ? 0 : 1));
let pos = 0;
for (let i = starts.length - 1; i >= 0; i--) {
  const start = starts[i];
  const end =
    i + 1 < starts.length ? starts[i + 1] - 1 : endsWithLf ? data.length - 1 : data.length;
  pos += data.copy(out, pos, start, end);
  out[pos++] = 0x0a;
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, inputName.slice(0, -3) + ".out"), out);
