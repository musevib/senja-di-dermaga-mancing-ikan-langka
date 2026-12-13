// Senja di Dermaga — Mancing Ikan Langka: program penyerahan entri (Node 22).
// Menyalin game/ dan screenshots/ ke /output lalu menulis dossier.json
// (skema makefun/dossier/v1): blok Game, sumber game dalam urutan muat,
// dan gambar tangkapan layar sebagai base64, sebagai JSON kanonis.
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const TEXT_MAX_BYTES = 163840;
const DOSSIER_MAX_BYTES = 4 * 1024 * 1024;
const SHOTS_MAX = 4;
const SHOT_MAX_BYTES = 262144;
const GAME_MAX_ENTRIES = 993;
const GAME_MAX_BYTES = 50331648;
const GAME_PATH_MAX_BYTES = 1000;
const INDEX_MAX_BYTES = 1024 * 1024;
const SOURCE_EXTS = new Set(['html', 'js', 'mjs', 'css', 'glsl', 'vert', 'frag', 'wgsl', 'json']);
const IMAGE_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

const utf8 = new TextDecoder('utf-8');
const byCodeUnit = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const byteLength = (s) => Buffer.byteLength(s, 'utf8');
const sha256Hex = (bytes) => createHash('sha256').update(bytes).digest('hex');

function fail(message) {
  console.error(`main.ts: no dossier.json written: ${message}`);
  process.exitCode = 1;
  throw new Error(message);
}

function classify(path) {
  const segs = path.split('/');
  const base = segs[segs.length - 1] ?? '';
  const dirs = segs.slice(0, -1);
  if (dirs.includes('vendor') || /\.min\.(?:js|mjs|css)$/i.test(base)) return 'vendored';
  const dot = base.lastIndexOf('.');
  const ext = dot > 0 ? base.slice(dot + 1).toLowerCase() : '';
  return SOURCE_EXTS.has(ext) ? 'source' : 'asset';
}

function readGameTree(gameDir) {
  let root;
  try {
    root = lstatSync(gameDir);
  } catch {
    fail('game/: no such directory');
  }
  if (!root.isDirectory()) fail('game/: not a directory');
  const files = [];
  const directories = [];
  let count = 0;
  let totalBytes = 0;
  const stack = [''];
  while (stack.length > 0) {
    const rel = stack.pop();
    let entries;
    try {
      entries = readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true });
    } catch (err) {
      fail(`game/${rel}: cannot be read (${err.message})`);
    }
    for (const e of entries) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      if (byteLength(path) > GAME_PATH_MAX_BYTES) fail(`game/${path}: path over ${GAME_PATH_MAX_BYTES} bytes`);
      const st = lstatSync(join(gameDir, path));
      count += 1;
      if (count > GAME_MAX_ENTRIES) fail(`game/: more than ${GAME_MAX_ENTRIES} files and directories`);
      if (st.isDirectory()) {
        directories.push(path);
        stack.push(path);
      } else if (st.isFile()) {
        totalBytes += st.size;
        if (totalBytes > GAME_MAX_BYTES) fail(`game/: files over ${GAME_MAX_BYTES} bytes in all`);
        files.push({ path, bytes: st.size, cls: classify(path) });
      } else {
        fail(`game/${path}: a symbolic link or special file`);
      }
    }
  }
  files.sort((a, b) => byCodeUnit(a.path, b.path));
  directories.sort(byCodeUnit);
  return { files, directories, count, totalBytes };
}

function lineCount(bytes) {
  if (bytes.length === 0) return 0;
  let n = 0;
  for (const b of bytes) if (b === 0x0a) n += 1;
  return bytes[bytes.length - 1] === 0x0a ? n : n + 1;
}

function fenceFor(body) {
  let longest = 0;
  for (const run of body.match(/`+/g) ?? []) longest = Math.max(longest, run.length);
  return '`'.repeat(Math.max(3, longest + 1));
}

function languageOf(path) {
  const ext = /\.([A-Za-z0-9]+)$/.exec(path)?.[1]?.toLowerCase() ?? '';
  if (ext === 'mjs' || ext === 'js') return 'js';
  if (ext === 'glsl' || ext === 'vert' || ext === 'frag') return 'glsl';
  if (ext === 'wgsl') return 'wgsl';
  if (ext === 'html') return 'html';
  if (ext === 'css') return 'css';
  if (ext === 'json') return 'json';
  return 'text';
}

function extensionOf(path) {
  const base = path.split('/').pop() ?? '';
  const dot = base.lastIndexOf('.');
  return dot > 0 ? base.slice(dot + 1).toLowerCase() : '(none)';
}

function gameBlockLines(tree) {
  const source = tree.files.filter((f) => f.cls === 'source');
  const vendored = tree.files.filter((f) => f.cls === 'vendored');
  const assets = tree.files.filter((f) => f.cls === 'asset');
  const sum = (list) => list.reduce((n, f) => n + f.bytes, 0);
  const lines = [
    '## Game',
    '',
    `Source files: ${source.length} (${sum(source)} bytes)`,
    `Vendored files: ${vendored.length} (${sum(vendored)} bytes)`,
  ];
  if (vendored.length > 0) {
    const listed = vendored.slice(0, 24).map((f) => `game/${f.path} (${f.bytes} bytes)`);
    const more = vendored.length > 24 ? `, and ${vendored.length - 24} more` : '';
    lines.push(`  ${listed.join(', ')}${more}`);
  }
  const byExt = new Map();
  for (const f of assets) {
    const ext = extensionOf(f.path);
    const at = byExt.get(ext) ?? { n: 0, bytes: 0 };
    at.n += 1;
    at.bytes += f.bytes;
    byExt.set(ext, at);
  }
  const extText = [...byExt]
    .sort((a, b) => byCodeUnit(a[0], b[0]))
    .map(([ext, at]) => `${ext} ${at.n} (${at.bytes} bytes)`)
    .join(', ');
  lines.push(`Assets: ${extText === '' ? 'none' : extText}`);
  lines.push(`Totals: ${tree.count} files and directories (${tree.totalBytes} bytes)`);
  return lines;
}

// Urutan muat: skrip modul di index.html, lalu impor statisnya secara DFS.
function resolveRelative(specifier, fromPath) {
  if (!specifier.startsWith('./') && !specifier.startsWith('../')) return null;
  const parts = fromPath.split('/').slice(0, -1);
  for (const seg of specifier.split('/')) {
    if (seg === '.' || seg === '') continue;
    if (seg === '..') parts.pop();
    else parts.push(seg);
  }
  return parts.join('/');
}

function staticSpecifiers(sourceText) {
  const found = [];
  const re = /^[ \t]*import\s+(?:[^'";]*?\sfrom\s+)?['"]([^'"]+)['"]/gm;
  let m;
  while ((m = re.exec(sourceText)) !== null) found.push(m[1]);
  return found;
}

function importOrder(sources, htmlText) {
  const byPath = new Map(sources.map((s) => [s.path, s]));
  const textOf = (path) => {
    const file = byPath.get(path);
    return file === undefined ? '' : utf8.decode(file.bytes);
  };
  const order = [];
  const seen = new Set();
  const visit = (path) => {
    if (seen.has(path) || !/\.(?:js|mjs)$/i.test(path) || !byPath.has(path)) return;
    seen.add(path);
    order.push(path);
    for (const spec of staticSpecifiers(textOf(path))) {
      const target = resolveRelative(spec, path);
      if (target !== null) visit(target);
    }
  };
  const scriptRe = /<script\b([^>]*)>/gi;
  let m;
  while ((m = scriptRe.exec(htmlText)) !== null) {
    const attrs = m[1];
    const typeMatch = /type\s*=\s*["']([^"']*)["']/i.exec(attrs);
    const type = (typeMatch?.[1] ?? '').trim().toLowerCase();
    const srcMatch = /src\s*=\s*["']([^"']+)["']/i.exec(attrs);
    if (type === 'module' && srcMatch) {
      const target = resolveRelative(`./${srcMatch[1].replace(/^\.\//, '')}`, 'index.html');
      if (target !== null) visit(target);
    } else if (type === '' && srcMatch) {
      const target = resolveRelative(`./${srcMatch[1].replace(/^\.\//, '')}`, 'index.html');
      if (target !== null && /\.(?:js|mjs)$/i.test(target) && byPath.has(target) && !seen.has(target)) {
        seen.add(target);
        order.push(target);
      }
    }
  }
  return order;
}

function canonicalJson(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError('canonicalJson: not a finite number');
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map((v) => canonicalJson(v)).join(',')}]`;
  if (typeof value === 'object') {
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) throw new TypeError('canonicalJson: only plain objects and arrays');
    return `{${Object.keys(value)
      .sort(byCodeUnit)
      .map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`)
      .join(',')}}`;
  }
  throw new TypeError(`canonicalJson: a ${typeof value} has no JSON form`);
}

function buildDossier(dir) {
  const gameDir = join(dir, 'game');
  const tree = readGameTree(gameDir);
  const indexFile = tree.files.find((f) => f.path === 'index.html');
  if (indexFile === undefined) fail('buildDossier: game/index.html: no such file');
  if (indexFile.bytes > INDEX_MAX_BYTES) fail(`buildDossier: game/index.html: ${indexFile.bytes} bytes, over the ${INDEX_MAX_BYTES} allowed`);
  const htmlBytes = new Uint8Array(readFileSync(join(gameDir, 'index.html')));
  const htmlText = utf8.decode(htmlBytes);

  const sources = tree.files
    .filter((f) => f.cls === 'source')
    .map((f) => ({ path: f.path, bytes: new Uint8Array(readFileSync(join(gameDir, f.path))) }));
  const byPath = new Map(sources.map((s) => [s.path, s]));
  const ordered = importOrder(sources, htmlText).filter((p) => p !== 'index.html');
  const seen = new Set(['index.html', ...ordered]);
  const rest = sources.map((s) => s.path).filter((p) => !seen.has(p)).sort(byCodeUnit);
  const order = ['index.html', ...ordered, ...rest];

  const codeOf = (path) => {
    const file = byPath.get(path);
    if (file === undefined) return null;
    const t = utf8.decode(file.bytes);
    const fence = fenceFor(t);
    const block = `${fence}${languageOf(path)}\n${t}${t.endsWith('\n') ? '' : '\n'}${fence}\n\n`;
    return { norm: file.bytes, text: t, fence, block, blockBytes: byteLength(block), lines: lineCount(file.bytes) };
  };

  const shotsDir = join(dir, 'screenshots');
  let shotStat;
  try {
    shotStat = lstatSync(shotsDir);
  } catch {
    fail('buildDossier: no screenshots/ directory');
  }
  if (!shotStat.isDirectory()) fail('buildDossier: screenshots is not a directory');
  const shotNames = readdirSync(shotsDir, { withFileTypes: true })
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort(byCodeUnit);
  if (shotNames.length === 0) fail('buildDossier: screenshots/ holds no image');
  if (shotNames.length > SHOTS_MAX) fail(`buildDossier: screenshots/ holds ${shotNames.length} files, over the ${SHOTS_MAX} allowed`);
  const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const JPEG_MAGIC = [0xff, 0xd8, 0xff];
  const opensWith = (bytes, magic) => bytes.length >= magic.length && magic.every((b, i) => bytes[i] === b);
  const images = shotNames.map((name) => {
    if (!IMAGE_NAME.test(name)) fail(`buildDossier: screenshots/${name}: bad image name`);
    const bytes = new Uint8Array(readFileSync(join(shotsDir, name)));
    if (bytes.length > SHOT_MAX_BYTES) fail(`buildDossier: screenshots/${name} is ${bytes.length} bytes, over the ${SHOT_MAX_BYTES} allowed`);
    const mediaType = opensWith(bytes, PNG_MAGIC) ? 'image/png' : opensWith(bytes, JPEG_MAGIC) ? 'image/jpeg' : null;
    if (mediaType === null) fail(`buildDossier: screenshots/${name} is neither a PNG nor a JPEG`);
    return { name, media_type: mediaType, sha256: sha256Hex(bytes), base64: Buffer.from(bytes).toString('base64') };
  });

  const head = [...gameBlockLines(tree), '', '## Sources', '', ''].join('\n');
  const sections = order.map((path) => {
    const code = codeOf(path);
    const lines = code === null ? 0 : code.lines;
    const bytes = code === null ? 0 : code.norm.length;
    const heading = `### game/${path} (${lines} ${lines === 1 ? 'line' : 'lines'}, ${bytes} bytes)\n\n`;
    const shown = lines === 0 ? null : code;
    return { heading, code: shown, size: byteLength(heading) + (shown === null ? 0 : shown.blockBytes), bytes };
  });
  const restBytes = new Array(sections.length + 1).fill(0);
  for (let k = sections.length - 1; k >= 0; k--) {
    restBytes[k] = restBytes[k + 1] + (k + 1 < sections.length ? sections[k + 1].bytes : 0);
  }
  const cutLine = (files, bytes) => `[Cut at ${TEXT_MAX_BYTES} bytes: ${files} file${files === 1 ? '' : 's'} and ${bytes} bytes of source left out.]\n`;
  let text = head;
  let used = byteLength(head);
  let kept = 0;
  for (; kept < sections.length; kept++) {
    const section = sections[kept];
    const restCount = sections.length - kept - 1;
    const tail = restCount === 0 ? 0 : byteLength(cutLine(restCount, restBytes[kept]));
    if (used + section.size + tail > TEXT_MAX_BYTES) break;
    text += section.code === null ? section.heading : `${section.heading}${section.code.block}`;
    used += section.size;
  }
  if (kept < sections.length) {
    const first = sections[kept];
    const restCount = sections.length - kept - 1;
    const after = restBytes[kept];
    let part = null;
    if (first.code !== null) {
      const total = first.code.lines;
      const lines = first.code.text.split('\n');
      const open = `${first.code.fence}${languageOf(order[kept])}\n`;
      const close = `${first.code.fence}\n\n`;
      const note = (k) => `[${total - k} of this file's ${total} lines not shown.]\n`;
      const fixed = byteLength(first.heading) + byteLength(open) + byteLength(close);
      const room = TEXT_MAX_BYTES - used;
      let best = 0;
      let shown = 0;
      let raw = 0;
      for (let k = 1; k < total; k++) {
        shown += byteLength(lines[k - 1]) + 1;
        raw = first.code.norm.indexOf(0x0a, raw) + 1;
        if (fixed + shown + byteLength(note(k)) + byteLength(cutLine(restCount, after + (first.code.norm.length - raw))) <= room) best = k;
      }
      if (best > 0) {
        let rawEnd = 0;
        for (let k = 0; k < best; k++) rawEnd = first.code.norm.indexOf(0x0a, rawEnd) + 1;
        const headLines = lines.slice(0, best).map((l) => `${l}\n`).join('');
        part = `${first.heading}${open}${headLines}${close}${note(best)}${cutLine(restCount, after + (first.code.norm.length - rawEnd))}`;
      }
    }
    text += part ?? cutLine(restCount + 1, after + first.bytes);
  }
  if (byteLength(text) > TEXT_MAX_BYTES) fail(`buildDossier: text cap ${TEXT_MAX_BYTES} cannot hold the Game block and the cut line`);

  const doc = { schema: 'makefun/dossier/v1', cover: 0, text: text.replace(/\n+$/, '\n'), images };
  const bytes = Buffer.from(canonicalJson(doc), 'utf8');
  if (bytes.length > DOSSIER_MAX_BYTES) fail(`buildDossier: the dossier is ${bytes.length} bytes, over the ${DOSSIER_MAX_BYTES} one holds`);
  return new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.length);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
writeFileSync(join(out, 'dossier.json'), buildDossier(out));
console.log('dossier.json written');
