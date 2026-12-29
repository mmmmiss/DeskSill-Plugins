#!/usr/bin/env node
/**
 * Zero-dependency builder & validator for DeskSill-Plugins.
 * Validates plugins/<id>/{manifest.json,index.html} with parity to DeskSill's
 * electron/plugins/pluginManager.ts, then generates:
 *   - plugins/<id>/bundle.json   (paste into DeskSill AI Agent Plugin Studio)
 *   - dist/<id>.zip              (import directly via DeskSill ZIP installer)
 *   - registry.json              (machine-readable plugin catalog)
 *
 * Usage:
 *   node scripts/build-and-validate.mjs           # validate & write outputs
 *   node scripts/build-and-validate.mjs --check   # CI mode: verify up-to-date
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PLUGINS_DIR = path.join(ROOT, 'plugins');
const DIST_DIR = path.join(ROOT, 'dist');
const REGISTRY_PATH = path.join(ROOT, 'registry.json');

const REPO_OWNER = 'mmmmiss';
const REPO_NAME = 'DeskSill-Plugins';
const BRANCH = 'main';
const RAW_BASE = `https://github.com/${REPO_OWNER}/${REPO_NAME}/raw/${BRANCH}`;
const MIRROR_PREFIX = 'https://gh-proxy.com/';

const IS_CHECK = process.argv.includes('--check');

const ALLOWED_PERMISSIONS = [
  'storage',
  'toast',
  'theme',
  'todos:read',
  'todos:write',
  'notes:read',
  'notes:write',
  'pomodoro:read',
  'checkin:read',
  'navigate',
];
const ALLOWED_PERMISSION_SET = new Set(ALLOWED_PERMISSIONS);
const PLUGIN_ID_RE = /^[a-z0-9][a-z0-9-_]{1,48}$/;
const RESERVED_IDS = new Set(['__sdk', '__proto__', 'constructor', 'prototype', 'core']);

// Deterministic fixed timestamp for reproducible ZIP builds (2026-01-01 00:00:00)
const DOS_TIME = 0x0000;
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;

// Standard CRC-32 lookup table
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipBuffer(entries) {
  // entries: Array<{ name: string, data: Buffer }>
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name.replace(/\\/g, '/'), 'utf-8');
    const raw = entry.data;
    const compressed = zlib.deflateRawSync(raw, { level: 9 });
    const useDeflate = compressed.length < raw.length;
    const payload = useDeflate ? compressed : raw;
    const method = useDeflate ? 8 : 0;
    const crc = crc32(raw);

    // Local file header (30 bytes + name)
    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4); // version needed
    lfh.writeUInt16LE(0x0800, 6); // UTF-8 flag
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(DOS_TIME, 10);
    lfh.writeUInt16LE(DOS_DATE, 12);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(payload.length, 18);
    lfh.writeUInt32LE(raw.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);

    localParts.push(lfh, nameBuf, payload);

    // Central directory header (46 bytes + name)
    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(20, 4); // version made by
    cdh.writeUInt16LE(20, 6); // version needed
    cdh.writeUInt16LE(0x0800, 8); // UTF-8 flag
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt16LE(DOS_TIME, 12);
    cdh.writeUInt16LE(DOS_DATE, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(payload.length, 20);
    cdh.writeUInt32LE(raw.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30); // extra length
    cdh.writeUInt16LE(0, 32); // comment length
    cdh.writeUInt16LE(0, 34); // disk number
    cdh.writeUInt16LE(0, 36); // internal attrs
    cdh.writeUInt32LE(0, 38); // external attrs
    cdh.writeUInt32LE(offset, 42);

    centralParts.push(cdh, nameBuf);
    offset += lfh.length + nameBuf.length + payload.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

function validateManifest(raw, folderName) {
  const errors = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { errors: ['manifest.json 必须是一个 JSON 对象'], manifest: null };
  }

  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!PLUGIN_ID_RE.test(id) || RESERVED_IDS.has(id)) {
    errors.push(`非法插件 id: "${id}"（仅允许小写字母/数字/-/_，2–49 位，禁止保留名）`);
  }
  if (id !== folderName) {
    errors.push(`manifest.id ("${id}") 与目录名 ("${folderName}") 不一致`);
  }

  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (!name || name.length > 40) {
    errors.push(`插件 name 不能为空且不能超过 40 字符（当前长度: ${name.length}）`);
  }

  const version =
    typeof raw.version === 'string' && raw.version.trim() ? raw.version.trim().slice(0, 24) : '1.0.0';
  const description = typeof raw.description === 'string' ? raw.description.trim().slice(0, 200) : '';
  if (!description) {
    errors.push('建议填写一句话 description 描述');
  } else {
    if (description.length > 40) {
      errors.push(`manifest.description 过长（${description.length} 字，上限 40 字，禁止冗长小字）`);
    }
    if (/[（()）]/.test(description)) {
      errors.push(`manifest.description 禁止包含括号解释性小字: "${description}"`);
    }
  }
  const author = typeof raw.author === 'string' && raw.author.trim() ? raw.author.trim().slice(0, 48) : undefined;
  const icon = typeof raw.icon === 'string' && raw.icon.trim() ? raw.icon.trim().slice(0, 8) : '🧩';

  let entry = typeof raw.entry === 'string' && raw.entry.trim() ? raw.entry.trim() : 'index.html';
  entry = entry.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!entry || entry.includes('..') || entry.includes(':') || !entry.toLowerCase().endsWith('.html')) {
    errors.push(`非法 entry: "${entry}"（必须是目录内相对 .html 文件路径且不能包含 .. 或 :）`);
  }

  if (!Array.isArray(raw.permissions)) {
    errors.push('permissions 必须是数组');
  }
  const permissions = [];
  const seen = new Set();
  for (const p of Array.isArray(raw.permissions) ? raw.permissions : []) {
    if (typeof p !== 'string' || !ALLOWED_PERMISSION_SET.has(p)) {
      errors.push(`未授权或未知权限: "${String(p)}"`);
    } else if (!seen.has(p)) {
      seen.add(p);
      permissions.push(p);
    }
  }

  let widget;
  if (raw.widget !== undefined) {
    if (!raw.widget || typeof raw.widget !== 'object' || Array.isArray(raw.widget)) {
      errors.push('widget 配置必须是 JSON 对象');
    } else {
      const w = raw.widget;
      let widgetEntry;
      if (w.entry !== undefined) {
        if (typeof w.entry !== 'string') {
          errors.push('widget.entry 必须是相对 .html 文件路径');
        } else {
          const cleaned = w.entry.trim().replace(/\\/g, '/').replace(/^\/+/, '');
          if (cleaned && (cleaned.includes('..') || cleaned.includes(':') || !cleaned.toLowerCase().endsWith('.html'))) {
            errors.push(`非法 widget.entry: "${w.entry}"`);
          }
          if (cleaned) widgetEntry = cleaned;
        }
      }
      if (w.defaultSpan !== undefined && w.defaultSpan !== 6 && w.defaultSpan !== 12) {
        errors.push(`widget.defaultSpan 必须为 6 或 12（当前: ${String(w.defaultSpan)}）`);
      }
      if (w.defaultRows !== undefined && w.defaultRows !== 1 && w.defaultRows !== 2) {
        errors.push(`widget.defaultRows 必须为 1 或 2（当前: ${String(w.defaultRows)}）`);
      }
      widget = {
        ...(widgetEntry ? { entry: widgetEntry } : {}),
        ...(w.defaultSpan === 6 || w.defaultSpan === 12 ? { defaultSpan: w.defaultSpan } : {}),
        ...(w.defaultRows === 1 || w.defaultRows === 2 ? { defaultRows: w.defaultRows } : {}),
      };
    }
  }

  return {
    errors,
    manifest: errors.length
      ? null
      : {
          id,
          name,
          version,
          description,
          ...(author ? { author } : {}),
          icon,
          entry,
          ...(widget ? { widget } : {}),
          permissions,
        },
  };
}

function validateHtml(html, relPath) {
  const errors = [];
  const trimmed = html.trimStart();
  if (!/^<!doctype\s+html/i.test(trimmed)) {
    errors.push(`${relPath}: 必须以 <!DOCTYPE html> 开头`);
  }
  if (!html.includes('data-desksill-mode="widget"')) {
    errors.push(`${relPath}: 缺少 data-desksill-mode="widget" 首页小组件适配样式`);
  }

  // Dynamic theme canvas guards (prevents dark-mode white bottom half on DeskSill v1.3.0+)
  const styleBlocks = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  if (!/html\s*(?:,\s*body)?\s*\{[^}]*--bg-app/i.test(styleBlocks)) {
    errors.push(`${relPath}: 缺少 html { ... var(--bg-app) } 全画布动态背景规则（暗夜模式切换会出现底白）`);
  }
  if (!/html\[data-desksill-mode="widget"\][^{]*\{[^}]*--bg-card/i.test(styleBlocks)) {
    errors.push(`${relPath}: 缺少 widget 模式下 var(--bg-card) 画布背景覆盖规则`);
  }
  if (!/\[hidden\]\s*\{[^}]*display\s*:\s*none\s*!important/i.test(styleBlocks)) {
    errors.push(`${relPath}: 缺少 [hidden] { display: none !important; } 规则`);
  }
  if (/data-desksill-theme\s*=\s*["']dark["']/i.test(styleBlocks)) {
    errors.push(`${relPath}: 检测到无效的 data-desksill-theme="dark" 选择器（应使用 html.dark）`);
  }
  if (/<select\b|<datalist\b|<input\b[^>]*\btype\s*=\s*["']date["']/i.test(html)) {
    errors.push(`${relPath}: 禁止使用原生 <select> / <datalist> / <input type="date">`);
  }

  // Offline zero-CDN checks
  const scriptSrcRe = /<script\b[^>]*\bsrc\s*=\s*["']\s*(https?:)?\/\//gi;
  const linkHrefRe = /<link\b[^>]*\bhref\s*=\s*["']\s*(https?:)?\/\//gi;
  const cssImportRe = /@import\s+(?:url\s*\(\s*)?["']?\s*(https?:)?\/\//gi;
  const cssUrlRe = /url\s*\(\s*["']?\s*https?:\/\//gi;
  if (scriptSrcRe.test(html)) errors.push(`${relPath}: 检测到外部 <script src="http..."> CDN 引用`);
  if (linkHrefRe.test(html)) errors.push(`${relPath}: 检测到外部 <link href="http..."> CDN 引用`);
  if (cssImportRe.test(html)) errors.push(`${relPath}: 检测到外部 @import CDN 引用`);
  if (cssUrlRe.test(html)) errors.push(`${relPath}: 检测到外部 CSS url(http...) 资源引用`);

  // Syntax-check every inline <script> block
  const inlineScriptRe = /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  let idx = 0;
  while ((match = inlineScriptRe.exec(html)) !== null) {
    idx++;
    const code = match[1];
    try {
      new vm.Script(code, { filename: `${relPath}#script-${idx}` });
    } catch (err) {
      errors.push(`${relPath}: 内联脚本 #${idx} 语法错误: ${err.message}`);
    }
    if (/\b(?:localStorage|sessionStorage)\s*\./.test(code)) {
      errors.push(`${relPath}: 内联脚本 #${idx} 直接调用了 localStorage/sessionStorage（沙箱中会报错，请使用 DeskSill.storage）`);
    }
    if (/(?:^|[^\w.])(?:alert|confirm|prompt)\s*\(/.test(code)) {
      errors.push(`${relPath}: 内联脚本 #${idx} 禁止调用原生 alert/confirm/prompt`);
    }
  }
  if (idx === 0) {
    errors.push(`${relPath}: 未找到任何内联 <script> 脚本`);
  }

  return errors;
}

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function normalizeLf(str) {
  return str.replace(/\r\n/g, '\n');
}

function main() {
  if (!fs.existsSync(PLUGINS_DIR)) {
    console.error('plugins/ directory not found');
    process.exit(1);
  }

  const dirs = fs
    .readdirSync(PLUGINS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b, 'en'));

  if (!dirs.length) {
    console.error('No plugins found inside plugins/');
    process.exit(1);
  }

  if (!IS_CHECK) {
    fs.mkdirSync(DIST_DIR, { recursive: true });
  }

  const allErrors = [];
  const registryPlugins = [];

  for (const dirName of dirs) {
    const pluginDir = path.join(PLUGINS_DIR, dirName);
    const manifestPath = path.join(pluginDir, 'manifest.json');
    if (!fs.existsSync(manifestPath)) {
      allErrors.push(`[${dirName}] 缺少 manifest.json`);
      continue;
    }

    let rawManifest;
    try {
      rawManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    } catch (err) {
      allErrors.push(`[${dirName}] manifest.json JSON 解析失败: ${err.message}`);
      continue;
    }

    const { errors: manifestErrors, manifest } = validateManifest(rawManifest, dirName);
    if (manifestErrors.length) {
      allErrors.push(...manifestErrors.map((e) => `[${dirName}] ${e}`));
      continue;
    }

    const entryPath = path.join(pluginDir, manifest.entry);
    if (!fs.existsSync(entryPath)) {
      allErrors.push(`[${dirName}] 缺少入口文件 ${manifest.entry}`);
      continue;
    }

    const entryHtml = normalizeLf(fs.readFileSync(entryPath, 'utf-8'));
    const htmlErrors = validateHtml(entryHtml, `plugins/${dirName}/${manifest.entry}`);
    if (htmlErrors.length) {
      allErrors.push(...htmlErrors.map((e) => `[${dirName}] ${e}`));
      continue;
    }

    const filesMap = { [manifest.entry]: entryHtml };
    if (manifest.widget?.entry && manifest.widget.entry !== manifest.entry) {
      const widgetPath = path.join(pluginDir, manifest.widget.entry);
      if (!fs.existsSync(widgetPath)) {
        allErrors.push(`[${dirName}] 缺少 widget 入口文件 ${manifest.widget.entry}`);
        continue;
      }
      const widgetHtml = normalizeLf(fs.readFileSync(widgetPath, 'utf-8'));
      const widgetHtmlErrors = validateHtml(widgetHtml, `plugins/${dirName}/${manifest.widget.entry}`);
      if (widgetHtmlErrors.length) {
        allErrors.push(...widgetHtmlErrors.map((e) => `[${dirName}] ${e}`));
        continue;
      }
      filesMap[manifest.widget.entry] = widgetHtml;
    }

    const collectExtraAssets = (dir, relBase = '') => {
      for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
        if (item.name.startsWith('.')) continue;
        const rel = relBase ? `${relBase}/${item.name}` : item.name;
        const abs = path.join(dir, item.name);
        if (item.isDirectory()) {
          collectExtraAssets(abs, rel);
        } else if (
          item.isFile() &&
          rel !== 'manifest.json' &&
          rel !== 'bundle.json' &&
          !(rel in filesMap)
        ) {
          filesMap[rel] = normalizeLf(fs.readFileSync(abs, 'utf-8'));
        }
      }
    };
    collectExtraAssets(pluginDir);

    const bundleObj = { manifest, files: filesMap };
    const bundleJson = JSON.stringify(bundleObj, null, 2) + '\n';
    const bundlePath = path.join(pluginDir, 'bundle.json');

    const manifestNormalized = JSON.stringify(manifest, null, 2) + '\n';
    const zipEntries = [
      { name: `${manifest.id}/manifest.json`, data: Buffer.from(manifestNormalized, 'utf-8') },
      ...Object.entries(filesMap).map(([rel, content]) => ({
        name: `${manifest.id}/${rel}`,
        data: Buffer.from(content, 'utf-8'),
      })),
    ];
    const zipBuf = buildZipBuffer(zipEntries);
    const zipPath = path.join(DIST_DIR, `${manifest.id}.zip`);
    const zipSha256 = sha256Hex(zipBuf);

    if (IS_CHECK) {
      if (!fs.existsSync(bundlePath)) {
        allErrors.push(`[${dirName}] 缺少生成的 bundle.json，请先运行 node scripts/build-and-validate.mjs`);
      } else {
        const existingBundle = normalizeLf(fs.readFileSync(bundlePath, 'utf-8'));
        if (existingBundle !== bundleJson) {
          allErrors.push(`[${dirName}] bundle.json 已过期，请重新运行 node scripts/build-and-validate.mjs`);
        }
      }
      if (!fs.existsSync(zipPath)) {
        allErrors.push(`[${dirName}] 缺少 dist/${manifest.id}.zip，请先运行 node scripts/build-and-validate.mjs`);
      } else {
        const existingZip = fs.readFileSync(zipPath);
        if (existingZip.length < 22 || existingZip.readUInt32LE(0) !== 0x04034b50) {
          allErrors.push(`[${dirName}] dist/${manifest.id}.zip 不是有效的 ZIP 文件`);
        } else if (sha256Hex(existingZip) !== zipSha256) {
          allErrors.push(`[${dirName}] dist/${manifest.id}.zip 与源码不一致，请重新运行构建脚本`);
        }
      }
    } else {
      fs.writeFileSync(bundlePath, bundleJson, 'utf-8');
      fs.writeFileSync(zipPath, zipBuf);
    }

    const zipRel = `dist/${manifest.id}.zip`;
    const bundleRel = `plugins/${manifest.id}/bundle.json`;
    const zipUrl = `${RAW_BASE}/${zipRel}`;
    registryPlugins.push({
      id: manifest.id,
      name: manifest.name,
      version: manifest.version,
      description: manifest.description,
      author: manifest.author || 'DeskSill Official',
      icon: manifest.icon,
      widget: manifest.widget || { defaultSpan: 6, defaultRows: 1 },
      permissions: manifest.permissions,
      bundlePath: bundleRel,
      zipPath: zipRel,
      bundleUrl: `${RAW_BASE}/${bundleRel}`,
      zipUrl,
      mirrorZipUrl: `${MIRROR_PREFIX}${zipUrl}`,
      sha256: zipSha256,
      sizeBytes: zipBuf.length,
    });
  }

  const registry = {
    schemaVersion: 1,
    sdkVersion: '1.1',
    repo: `https://github.com/${REPO_OWNER}/${REPO_NAME}`,
    pluginCount: registryPlugins.length,
    plugins: registryPlugins,
  };
  const registryJson = JSON.stringify(registry, null, 2) + '\n';

  if (IS_CHECK) {
    if (!fs.existsSync(REGISTRY_PATH)) {
      allErrors.push('缺少 registry.json，请先运行 node scripts/build-and-validate.mjs');
    } else {
      const existingRegistry = normalizeLf(fs.readFileSync(REGISTRY_PATH, 'utf-8'));
      if (existingRegistry !== registryJson) {
        allErrors.push('registry.json 已过期，请重新运行 node scripts/build-and-validate.mjs');
      }
    }
  } else {
    fs.writeFileSync(REGISTRY_PATH, registryJson, 'utf-8');
  }

  if (allErrors.length) {
    console.error(`\n❌ 校验失败（共 ${allErrors.length} 项错误）：`);
    for (const err of allErrors) console.error('  -', err);
    process.exit(1);
  }

  const verb = IS_CHECK ? '校验通过' : '构建与校验完成';
  console.log(`\n✅ ${verb}：共 ${registryPlugins.length} 个插件`);
  for (const p of registryPlugins) {
    const kb = (p.sizeBytes / 1024).toFixed(1);
    console.log(
      `  • ${p.icon} ${p.name} (${p.id}@${p.version}) — span ${p.widget.defaultSpan}×${p.widget.defaultRows} — ${kb} KB — sha256:${p.sha256.slice(0, 12)}`
    );
  }
}

main();
