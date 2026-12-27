import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_LICENSES = new Set(['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', 'CC0-1.0', 'CC-BY-4.0', 'CC-BY-SA-4.0', 'MPL-2.0']);
const ID_RE = /^[a-z0-9][a-z0-9._-]{1,63}$/;

const targets = [];
for (const group of ['plugins', 'templates']) {
  if (!fs.existsSync(group)) continue;
  for (const name of fs.readdirSync(group).sort()) {
    const full = path.join(group, name);
    if (fs.statSync(full).isDirectory()) targets.push({ group, name, dir: full });
  }
}

let errors = 0;
let warnings = 0;
for (const t of targets) {
  const err = (msg) => { console.error(`✖ [${t.group}/${t.name}] ${msg}`); errors++; };
  const warn = (msg) => { console.warn(`! [${t.group}/${t.name}] ${msg}`); warnings++; };

  const mp = path.join(t.dir, 'manifest.json');
  if (!fs.existsSync(mp)) { err('missing manifest.json'); continue; }
  const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
  if (m.schemaVersion !== 1) err(`schemaVersion must be 1, got ${m.schemaVersion}`);
  if (!ID_RE.test(m.id || '')) err(`invalid id: ${m.id}`);
  if (m.id !== t.name) err(`folder name (${t.name}) must match manifest.id (${m.id})`);
  if (!/^\d+\.\d+\.\d+/.test(m.version || '')) err(`invalid semver version: ${m.version}`);
  if (!m.name?.zh || !m.name?.en) err('manifest.name must include both zh and en');
  if (!ALLOWED_LICENSES.has(m.license)) err(`license must be an approved OSI/CC SPDX id, got ${m.license}`);

  const chars = m.contributes?.characters || [];
  if (!Array.isArray(chars) || chars.length === 0) err('contributes.characters must declare at least one character dir');
  for (const rel of chars) {
    const cdir = path.join(t.dir, rel);
    const cmp = path.join(cdir, 'manifest.json');
    if (!fs.existsSync(cmp)) { err(`missing character manifest: ${rel}/manifest.json`); continue; }
    const cm = JSON.parse(fs.readFileSync(cmp, 'utf8'));
    const mode = cm.assets?.mode || 'static';
    if (mode === 'static') {
      const ok = ['static/character.webp', 'static/character.png', 'static/character.svg'].some((f) => fs.existsSync(path.join(cdir, f)));
      if (!ok) err(`${rel}: static mode requires static/character.{webp,png,svg}`);
    } else if (mode === 'sprite') {
      if (!fs.existsSync(path.join(cdir, cm.assets?.sprite || 'sprite', 'manifest.json'))) {
        err(`${rel}: sprite mode requires sprite/manifest.json`);
      }
    } else if (mode === 'rive') {
      if (t.group === 'plugins' && !fs.existsSync(path.join(cdir, cm.assets?.rive || 'rive/character.riv'))) {
        err(`${rel}: rive mode requires rive/character.riv`);
      } else if (!fs.existsSync(path.join(cdir, cm.assets?.rive || 'rive/character.riv'))) {
        warn(`${rel}: template omits binary character.riv (add your own before publishing as a plugin)`);
      }
    }
    const voiceDir = path.join(cdir, 'voice', 'zh');
    if (fs.existsSync(voiceDir) && !fs.existsSync(path.join(voiceDir, 'manifest.json'))) {
      err(`${rel}: voice/zh present without voice/zh/manifest.json`);
    }
  }
  console.log(`✓ [${t.group}/${t.name}] v${m.version} (${m.license})`);
}

if (errors > 0) {
  console.error(`Validation failed: ${errors} error(s), ${warnings} warning(s)`);
  process.exit(1);
}
console.log(`Validation passed: ${targets.length} item(s), ${warnings} warning(s)`);
