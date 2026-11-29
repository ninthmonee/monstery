// 构建脚本：node build.mjs  →  生成 dist/（零依赖，Node 18+）
import { readFile, writeFile, mkdir, readdir, rm, cp, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter, markdown } from './lib/markdown.mjs';
import { monsterInner } from './lib/monster-svg.mjs';
import { homePage, atlasPage, monsterPage, quizPage, notFoundPage } from './lib/templates.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');
const REQUIRED = ['no', 'slug', 'name', 'color', 'home', 'skill'];

async function exists(p) { try { await stat(p); return true; } catch { return false; } }

async function out(path, html) {
  const file = join(DIST, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

async function loadMonsters() {
  const dir = join(ROOT, 'content/monsters');
  const files = (await readdir(dir)).filter((f) => f.endsWith('.md') && !f.startsWith('_')).sort();
  const monsters = [];
  for (const f of files) {
    const { data, body } = parseFrontmatter(await readFile(join(dir, f), 'utf8'), ['tame']);
    const missing = REQUIRED.filter((k) => !data[k]);
    if (missing.length) throw new Error(`${f} 缺少字段：${missing.join(', ')}`);
    if (!/^[a-z0-9-]+$/.test(data.slug)) throw new Error(`${f} 的 slug 只能用小写字母、数字和 -`);
    if (data.draft === 'true') continue;
    monsters.push({ ...data, html: markdown(body), file: f });
  }
  const slugs = new Set();
  for (const m of monsters) {
    if (slugs.has(m.slug)) throw new Error(`slug 重复：${m.slug}`);
    slugs.add(m.slug);
  }
  return monsters;
}

async function loadQuiz(monsters) {
  const quiz = JSON.parse(await readFile(join(ROOT, 'content/quiz.json'), 'utf8'));
  const slugs = new Set(monsters.map((m) => m.slug));
  quiz.questions.forEach((q, i) => q.options.forEach((o) => {
    if (!slugs.has(o.monster)) throw new Error(`quiz.json 第 ${i + 1} 题引用了不存在的怪兽：${o.monster}`);
  }));
  return quiz;
}

export async function build() {
  const t0 = Date.now();
  const config = JSON.parse(await readFile(join(ROOT, 'site.config.json'), 'utf8'));
  const base = (config.basePath || '').replace(/\/$/, '');
  const u = (p) => base + p;
  const monsters = await loadMonsters();
  const quiz = await loadQuiz(monsters);
  const ctx = { config, u, monsters };

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });
  if (await exists(join(ROOT, 'public'))) await cp(join(ROOT, 'public'), DIST, { recursive: true });

  await out('index.html', homePage(ctx));
  await out('atlas/index.html', atlasPage(ctx));
  for (let i = 0; i < monsters.length; i++) {
    await out(`atlas/${monsters[i].slug}/index.html`, monsterPage(ctx, monsters[i], monsters[i - 1], monsters[i + 1]));
  }

  const quizData = {
    site: { name: config.siteName, en: config.siteNameEn, url: config.url.replace(/^https?:\/\//, '').replace(/\/$/, '') },
    questions: quiz.questions,
    monsters: Object.fromEntries(monsters.map((m) => [m.slug, {
      slug: m.slug, no: m.no, name: m.name, color: m.color, home: m.home, time: m.time || '', skill: m.skill,
      weakness: m.weakness || '', summary: m.summary || '', tame: m.tame || [], url: u(`/atlas/${m.slug}/`),
      inner: monsterInner(m),
    }])),
  };
  // 防止 </script> 截断内联 JSON
  const json = JSON.stringify(quizData).replace(/</g, '\\u003c');
  await out('quiz/index.html', quizPage(ctx, json));
  await out('404.html', notFoundPage(ctx));

  const site = config.url.replace(/\/$/, '');
  const paths = ['/', '/atlas/', '/quiz/', ...monsters.map((m) => `/atlas/${m.slug}/`)];
  await out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${site}${u(p)}</loc></url>`).join('\n')}\n</urlset>\n`);
  await out('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}${u('/sitemap.xml')}\n`);

  console.log(`✓ 构建完成：${monsters.length} 只怪兽，${quiz.questions.length} 道测试题，用时 ${Date.now() - t0}ms → dist/`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  build().catch((e) => { console.error('✗ 构建失败：', e.message); process.exit(1); });
}
