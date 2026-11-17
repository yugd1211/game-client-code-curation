#!/usr/bin/env node
// README.md 와 README.template.md 의 모든 외부 링크를 검사합니다.
//  - 모든 URL: HTTP 200
//  - GitHub blob 링크: 40자 커밋 SHA 고정, 원본 파일의 줄 수 안에 #Lx-Ly 범위가 있는지
//  - GitHub commit 링크: 40자 SHA
// 사용법: node check-links.mjs [--show]   (--show: 각 범위의 첫 줄을 콘솔에만 출력)
// 결과: link-check.json, 실패가 있으면 종료 코드 1
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const show = process.argv.includes('--show');
const files = ['README.md', 'README.template.md'].filter(f => existsSync(join(root, f)));

const urls = new Set();
for (const file of files)
  for (const m of readFileSync(join(root, file), 'utf8').matchAll(/https?:\/\/[^\s)\]>"']+/g))
    if (!m[0].includes('{{')) urls.add(m[0]);

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'link-check' }, redirect: 'follow' });
      if (res.status !== 429 && res.status < 500 || attempt === 3) return res;
    } catch (error) {
      if (attempt === 3) return { status: 0, text: async () => '', error: String(error) };
    }
    await new Promise(r => setTimeout(r, 1500 * attempt));
  }
}

const blob = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/([^#]+)(?:#L(\d+)(?:-L(\d+))?)?$/;
const commit = /^https:\/\/github\.com\/[^/]+\/[^/]+\/commit\/([^/#]+)$/;
const sha40 = /^[0-9a-f]{40}$/;

async function check(url) {
  const result = { url, ok: false };
  const page = await get(url);
  result.status = page.status;
  const problems = [];
  if (page.status !== 200) problems.push(`HTTP ${page.status}`);

  const b = url.match(blob);
  const c = url.match(commit);
  if (b) {
    const [, owner, repo, ref, path, from, to] = b;
    result.kind = 'blob';
    if (!sha40.test(ref)) problems.push('커밋 SHA로 고정되지 않음');
    if (!from) problems.push('줄 범위 없음');
    const raw = await get(`https://raw.githubusercontent.com/${owner}/${repo}/${ref}/${path}`);
    if (raw.status !== 200) problems.push(`원본 HTTP ${raw.status}`);
    else if (from) {
      const lines = (await raw.text()).replace(/\n$/, '').split('\n');
      const start = Number(from), end = Number(to ?? from);
      Object.assign(result, { lines: `${start}-${end}`, fileLines: lines.length });
      if (start < 1 || end < start || end > lines.length) problems.push(`줄 범위가 파일(${lines.length}줄)을 벗어남`);
      else if (!lines.slice(start - 1, end).some(line => line.trim())) problems.push('범위가 빈 줄뿐임');
      else if (show) console.log(`  ${path.split('/').pop()}#L${start}: ${lines[start - 1].trim().slice(0, 90)}`);
    }
  } else if (c) {
    result.kind = 'commit';
    if (!sha40.test(c[1])) problems.push('40자 SHA가 아님');
  } else result.kind = 'page';

  if (problems.length) result.problems = problems;
  result.ok = problems.length === 0;
  return result;
}

const results = [];
for (const url of [...urls].sort()) {
  const r = await check(url);
  results.push(r);
  console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.status} ${r.kind.padEnd(6)} ${url}${r.ok ? '' : '  <- ' + r.problems.join('; ')}`);
}

const count = kind => results.filter(r => r.kind === kind).length;
const summary = {
  checkedAt: new Date().toISOString().slice(0, 10),
  files,
  total: results.length,
  blob: count('blob'),
  commit: count('commit'),
  page: count('page'),
  failed: results.filter(r => !r.ok).length,
};
writeFileSync(join(root, 'link-check.json'), JSON.stringify({ summary, results }, null, 2) + '\n');
console.log(JSON.stringify(summary));
process.exit(summary.failed ? 1 : 0);
