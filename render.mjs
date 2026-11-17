#!/usr/bin/env node
// README.template.md -> README.md (선택한 표기) + dist/README.named.md, dist/README.generic.md
// 사용법: node render.mjs [--naming named|generic] [--site-config <site.config.json 경로>] [--package-generic]
// 표기 우선순위: --naming > --site-config 의 employerNaming > curation.config.json 의 employerNaming
// --package-generic: 실명 설정을 뺀 공개용 묶음을 dist/generic/ 에 만들고, 묶음 전체에서 식별어를 검사합니다.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const arg = name => {
  const i = process.argv.indexOf(name);
  return i === -1 ? undefined : process.argv[i + 1];
};
const fail = message => { console.error(`render: ${message}`); process.exit(1); };

const config = json(join(root, 'curation.config.json'));
const sitePath = arg('--site-config');
const packaging = process.argv.includes('--package-generic');
const naming = arg('--naming') ?? (packaging ? 'generic' : undefined)
  ?? (sitePath ? json(sitePath).employerNaming : undefined) ?? config.employerNaming;
const variants = ['named', 'generic'];
if (!variants.includes(naming)) fail(`표기는 named 또는 generic 이어야 합니다: ${naming}`);
if (packaging && naming !== 'generic') fail('--package-generic 은 generic 표기에서만 씁니다.');

const template = readFileSync(join(root, 'README.template.md'), 'utf8');
const header = '<!-- 생성 파일입니다. README.template.md 를 고친 뒤 node render.mjs 를 실행하세요. -->\n';

function render(variant) {
  const path = join(root, 'naming', `${variant}.json`);
  if (!existsSync(path)) return null; // generic 공개용 묶음에는 named.json 이 없습니다.
  const vars = { ...config.vars, ...json(path) };
  const text = template.replace(/\{\{([A-Z_]+)\}\}/g, (_, key) => {
    if (!(key in vars)) fail(`값이 없는 변수: ${key} (${variant})`);
    return vars[key];
  });
  return header + text;
}

const outputs = Object.fromEntries(variants.map(v => [v, render(v)]));
if (!outputs[naming]) fail(`naming/${naming}.json 이 없습니다.`);

// 식별어: named.json 의 _identifiers 와, generic 과 값이 다른 named 값 전체.
const namedPath = join(root, 'naming', 'named.json');
function identifiers() {
  if (!existsSync(namedPath)) return [];
  const named = json(namedPath);
  const generic = json(join(root, 'naming', 'generic.json'));
  const values = Object.entries(named)
    .filter(([key, value]) => typeof value === 'string' && value.trim() && value !== generic[key])
    .map(([, value]) => value.trim());
  return [...new Set([...(named._identifiers ?? []), ...values])];
}
const leaks = text => identifiers().filter(word => text.toLowerCase().includes(word.toLowerCase()));

// generic 결과에 식별어가 하나라도 남으면 중단합니다.
if (outputs.generic) {
  const found = leaks(outputs.generic);
  if (found.length) fail(`generic 결과에 식별어가 남았습니다: ${found.join(', ')}`);
}

mkdirSync(join(root, 'dist'), { recursive: true });
for (const v of variants) if (outputs[v]) writeFileSync(join(root, 'dist', `README.${v}.md`), outputs[v]);

if (!packaging) {
  writeFileSync(join(root, 'README.md'), outputs[naming]);
  console.log(`README.md <- ${naming} (dist/: ${variants.filter(v => outputs[v]).join(', ')})`);
  process.exit(0);
}

// generic 공개용 묶음. 실명 설정(naming/named.json)과 실명 표기 기준의 link-check.json 은 넣지 않습니다.
if (!existsSync(namedPath)) fail('naming/named.json 이 없어 식별어를 검사할 수 없습니다. 원본 폴더에서 실행하세요.');
const out = join(root, 'dist', 'generic');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'naming'), { recursive: true });
for (const file of ['README.template.md', 'TEMPLATE.md', 'LICENSE', '.gitignore', 'render.mjs', 'check-links.mjs', 'naming/generic.json'])
  copyFileSync(join(root, file), join(out, file));
writeFileSync(join(out, 'README.md'), outputs.generic);
writeFileSync(join(out, 'curation.config.json'), JSON.stringify({ ...config, employerNaming: 'generic' }, null, 2) + '\n');

const walk = dir => readdirSync(dir).flatMap(name => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const hits = walk(out).flatMap(path => leaks(readFileSync(path, 'utf8')).map(word => `${relative(out, path)}: ${word}`));
if (hits.length) {
  rmSync(out, { recursive: true, force: true });
  fail(`generic 묶음에 식별어가 남아 묶음을 지웠습니다.\n  ${hits.join('\n  ')}`);
}
console.log(`dist/generic/ <- 파일 ${walk(out).length}개, 식별어 ${identifiers().length}종 검사 0건`);
console.log('이 폴더에서 node check-links.mjs 를 실행해 link-check.json 을 만든 뒤 새 저장소로 올립니다.');
