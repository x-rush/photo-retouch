#!/usr/bin/env node
/** photo-retouch 离线自检：description 长度、过期定价/脚本引用、必填章节、reference 文件存在 */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
let fails = 0, checks = 0;
const bad = (m) => { fails++; console.error('✗ ' + m); };
const good = (m) => { checks++; if (process.argv.includes('-v')) console.log('✓ ' + m); };

const skill = readFileSync(join(ROOT, 'SKILL.md'), 'utf8');
const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
const fm = skill.match(/^---\n([\s\S]*?)\n---/);
if (!fm) bad('SKILL.md 缺少 frontmatter');
else {
  const name = (fm[1].match(/name: ([^\n]+)/) || [])[1];
  const desc = (fm[1].match(/description: ([^\n]+)/) || [])[1] || '';
  if (name !== 'photo-retouch') bad(`frontmatter name 应为 photo-retouch（当前 ${name}）`);
  else good('name');
  // DSH 默认把 catalog description 截到 500 字符
  if (desc.length > 500) bad(`description ${desc.length} 字符 > 500（会被宿主截断）`);
  else good(`description ${desc.length} 字符`);
}

// 过期引用：固定按张价、旧脚本名、旧 provider 术语
for (const s of ['$0.08', '≈$0.08/img', 'gen-image.js', 'fal/nb21 tier']) if (skill.includes(s) || readme.includes(s)) bad(`含过期引用 ${s}`);
good('无过期定价/脚本引用');

// 必需章节
for (const h of ['Three Edit Classes', 'Identity-anchor', 'Pitfall Archive', 'Execution engine']) if (!skill.includes(h)) bad(`SKILL.md 缺少章节/关键词：${h}`);
good('章节完整');

// reference 文件
for (const f of ['reference/color-grading.md']) if (!existsSync(join(ROOT, f))) bad(`缺少 ${f}`);
good('reference 文件存在');

// 引擎映射：必须提到 --dry-run 与通道选择
if (!/--dry-run/.test(skill)) bad('SKILL.md 未提到 --dry-run 预检');
if (!/replicate/i.test(skill)) bad('SKILL.md 未说明通道差异（Replicate 编辑保真较弱）');
good('引擎使用说明');

console.log(`${fails ? '❌' : '✅'} verify: ${checks} 项通过, ${fails} 项失败`);
process.exit(fails ? 2 : 0);
