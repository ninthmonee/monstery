// 页面模板：纯函数，输入数据，输出 HTML 字符串。
import { esc } from './markdown.mjs';
import { monsterSVG, MASCOT } from './monster-svg.mjs';

const FONTS = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Noto+Sans+SC:wght@400;500;700&family=ZCOOL+XiaoWei&display=swap';

function analytics(a = {}) {
  let out = '';
  if (a.umamiSrc && a.umamiWebsiteId) out += `<script defer src="${esc(a.umamiSrc)}" data-website-id="${esc(a.umamiWebsiteId)}"></script>`;
  if (a.baiduId) out += `<script>var _hmt=_hmt||[];(function(){var hm=document.createElement("script");hm.src="https://hm.baidu.com/hm.js?${esc(a.baiduId)}";var s=document.getElementsByTagName("script")[0];s.parentNode.insertBefore(hm,s);})();</script>`;
  return out;
}

export function layout(ctx, { title, description, path = '/', body, scripts = '', active = '' }) {
  const { config: c, u } = ctx;
  const fullTitle = title ? `${title} · ${c.siteName} ${c.siteNameEn}` : `${c.siteName} ${c.siteNameEn} · ${c.tagline}`;
  const desc = description || c.description;
  const canonical = c.url.replace(/\/$/, '') + u(path);
  const nav = [
    ['/atlas/', '怪兽图鉴', 'atlas'],
    ['/quiz/', '怪兽测试', 'quiz'],
    ['/#about', '关于所长', 'about'],
  ].map(([href, label, key]) => `<a href="${u(href)}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canonical)}">
<meta name="theme-color" content="#F3F0FA">
<link rel="icon" href="${u('/favicon.svg')}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${esc(FONTS)}">
<link rel="stylesheet" href="${u('/assets/styles.css')}">
${analytics(c.analytics)}
</head>
<body>
<a class="skip" href="#main">跳到正文</a>
<header class="site-header wrap">
  <a class="brand" href="${u('/')}">
    ${monsterSVG({ ...MASCOT, sparkle: false, arms: false }, { size: 44 })}
    <span class="brand-text"><span class="brand-cn">${esc(c.siteName)}</span><span class="brand-en">${esc(c.siteNameEn.toUpperCase())}</span></span>
  </a>
  <nav class="site-nav" aria-label="主导航">${nav}<a class="btn btn-dark btn-sm" href="${u('/#follow')}">关注我</a></nav>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer wrap">
  <span>© ${new Date().getFullYear()} ${esc(c.siteName)} ${esc(c.siteNameEn)}</span>
  <span>内容仅为分享与陪伴，不能替代专业心理咨询或治疗。如果你正处在危机中，请及时联系身边的人或当地的专业机构。</span>
</footer>
${scripts}
</body>
</html>`;
}

export function monsterCard(ctx, m) {
  return `<a class="monster-card" href="${ctx.u(`/atlas/${m.slug}/`)}">
  ${monsterSVG(m, { size: 96 })}
  <span class="mono">${esc(m.no)}</span>
  <h3>${esc(m.name)}</h3>
  <p>栖息地：${esc(m.home)}<br>技能：${esc(m.skill)}</p>
</a>`;
}

function followSection(ctx) {
  const { config: c } = ctx;
  const social = c.social.map((s) => s.url
    ? `<a class="pill" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`
    : `<span class="pill pill-muted">${esc(s.name)} · 即将开通</span>`).join('');
  const n = c.newsletter || {};
  let subscribe;
  if (n.provider === 'buttondown' && n.username) {
    subscribe = `<form class="subscribe" action="https://buttondown.com/api/emails/embed-subscribe/${esc(n.username)}" method="post" target="_blank">
      <label for="email">${esc(n.title)}</label>
      <span class="muted">${esc(n.text)}</span>
      <div class="subscribe-row"><input id="email" name="email" type="email" required placeholder="你的邮箱" autocomplete="email"><button class="btn btn-dark" type="submit">订阅</button></div>
    </form>`;
  } else {
    subscribe = `<div class="subscribe"><span class="label">${esc(n.title || '订阅')}</span><span class="muted">邮件订阅即将开放，先在社交平台关注我吧。</span></div>`;
  }
  const w = c.wechat || {};
  const wechat = w.qr
    ? `<div class="wechat"><img src="${ctx.u(w.qr)}" width="140" height="140" alt="${esc(w.name || '公众号')}二维码"><span>${esc(w.title)}${w.name ? `：${esc(w.name)}` : ''}</span></div>`
    : '';
  return `<section id="follow" class="band-white"><div class="wrap follow">
  <div class="follow-col"><h2 class="display">在这些地方找到我</h2><div class="pills">${social}</div>${wechat}</div>
  <div class="follow-col">${subscribe}</div>
</div></section>`;
}

export function homePage(ctx) {
  const { config: c, u, monsters } = ctx;
  const cards = monsters.slice(0, 5).map((m) => monsterCard(ctx, m)).join('');
  const avatar = c.author.avatar
    ? `<img class="about-photo" src="${u(c.author.avatar)}" alt="所长">`
    : `<div class="about-photo about-photo-empty">${monsterSVG({ ...MASCOT, color: '#A99BF0' }, { size: 180 })}</div>`;
  const body = `
<section class="wrap hero">
  <div class="hero-text">
    <span class="eyebrow">MONSTER + MYSTERY</span>
    <h1 class="display">每个人心里，<br>都住着一只小怪兽</h1>
    <p class="lead">${esc(c.description)}</p>
    <div class="actions">
      <a class="btn btn-dark" href="${u('/quiz/')}">测测你心里住着哪只怪兽</a>
      <a class="btn btn-outline" href="${u('/atlas/')}">逛逛怪兽图鉴</a>
    </div>
  </div>
  <div class="hero-art"><div class="hero-circle">${monsterSVG({ ...MASCOT, shadow: true }, { size: 340, label: '闭眼冥想、捧着心的小怪兽', className: 'hero-svg' })}</div></div>
</section>

<section class="band-white"><div class="wrap section">
  <div class="section-head"><span class="eyebrow">MONSTER ATLAS</span><h2 class="display">内心怪兽图鉴</h2><p class="muted">每期收录一只怪兽：它住在哪里、什么时候出没、会什么技能，以及怎样温柔地驯服它。</p></div>
  <div class="card-grid">${cards}</div>
  <a class="text-link" href="${u('/atlas/')}">查看全部 ${monsters.length} 只怪兽 →</a>
</div></section>

<section class="wrap section">
  <div class="section-head"><span class="eyebrow">COLUMNS</span><h2 class="display">修心所的三个房间</h2></div>
  <div class="room-grid">
    <article class="room"><span class="room-dot" style="background:#7ED9C3"></span><h3>内心怪兽图鉴</h3><p>反内耗、认知成长、原生家庭与自我疗愈。把说不清的情绪，变成看得见的怪兽。</p></article>
    <article class="room"><span class="room-dot" style="background:#A99BF0"></span><h3>幻想朋友</h3><p>AI 的另一种用法：用 AI 陪伴自己、整理情绪，做一些温柔又好玩的小工具。</p></article>
    <article class="room room-dark"><span class="room-dot" style="background:#FF8B6B"></span><h3>心魔研究所</h3><p>更深、更犀利的专题与直播，直面那些不太好说出口的问题。</p></article>
  </div>
</section>

<section class="band-dark"><div class="wrap cta">
  <div><h2 class="display">你心里住着哪只怪兽？</h2><p>10 道小问题，认识你的专属怪兽，还能领一张怪兽档案卡。</p></div>
  <a class="btn btn-mint" href="${u('/quiz/')}">开始测试</a>
</div></section>

<section id="about" class="wrap section about">
  ${avatar}
  <div class="about-text"><span class="eyebrow">ABOUT</span><h2 class="display">${esc(c.author.title)}</h2><p class="lead">${esc(c.author.bio)}</p><p class="muted">${esc(c.author.tag)}</p></div>
</section>

${followSection(ctx)}`;
  return layout(ctx, { path: '/', body });
}

export function atlasPage(ctx) {
  const { monsters } = ctx;
  const body = `<section class="wrap section">
  <div class="section-head"><span class="eyebrow">MONSTER ATLAS</span><h1 class="display">内心怪兽图鉴</h1><p class="muted">已收录 ${monsters.length} 只。说不清的情绪，先给它起个名字。</p></div>
  <div class="card-grid">${monsters.map((m) => monsterCard(ctx, m)).join('')}</div>
</section>
<section class="band-dark"><div class="wrap cta"><div><h2 class="display">不知道自己是哪只？</h2><p>做个小测试，找到住在你心里的那只怪兽。</p></div><a class="btn btn-mint" href="${ctx.u('/quiz/')}">开始测试</a></div></section>`;
  return layout(ctx, { title: '内心怪兽图鉴', path: '/atlas/', body, active: 'atlas' });
}

export function monsterPage(ctx, m, prev, next) {
  const { u } = ctx;
  const rows = [['栖息地', m.home], ['出没时间', m.time], ['技能', m.skill], ['弱点', m.weakness]]
    .filter(([, v]) => v).map(([k, v]) => `<div class="file-row"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  const tame = (m.tame || []).map((t) => `<li>${esc(t)}</li>`).join('');
  const nav = `<nav class="pager" aria-label="上一只与下一只">
    ${prev ? `<a href="${u(`/atlas/${prev.slug}/`)}">← ${esc(prev.no)} ${esc(prev.name)}</a>` : '<span></span>'}
    ${next ? `<a href="${u(`/atlas/${next.slug}/`)}">${esc(next.no)} ${esc(next.name)} →</a>` : '<span></span>'}
  </nav>`;
  const body = `<article class="wrap section monster-page">
  <a class="text-link" href="${u('/atlas/')}">← 返回图鉴</a>
  <header class="monster-hero">
    <div class="monster-portrait" style="background:${esc(m.color)}33">${monsterSVG(m, { size: 260, label: `${m.name}的形象` })}</div>
    <div class="monster-file">
      <span class="mono">${esc(m.no)}</span>
      <h1 class="display">${esc(m.name)}</h1>
      <p class="lead">${esc(m.summary || '')}</p>
      <dl class="file">${rows}</dl>
    </div>
  </header>
  ${tame ? `<section class="tame"><h2>驯服方法</h2><ol>${tame}</ol></section>` : ''}
  <div class="prose">${m.html}</div>
  ${nav}
</article>
<section class="band-dark"><div class="wrap cta"><div><h2 class="display">你心里也住着${esc(m.name)}吗？</h2><p>做个小测试，看看你的主怪兽是谁。</p></div><a class="btn btn-mint" href="${u('/quiz/')}">开始测试</a></div></section>`;
  return layout(ctx, { title: `${m.no} ${m.name}`, description: `${m.name}：${m.summary || m.skill}`, path: `/atlas/${m.slug}/`, body, active: 'atlas' });
}

export function quizPage(ctx, dataJSON) {
  const body = `<section class="wrap section quiz-wrap">
  <div class="section-head center"><span class="eyebrow">MONSTER QUIZ</span><h1 class="display">你心里住着哪只怪兽？</h1><p class="muted">10 道题，凭第一感觉选就好。没有对错，也不是心理诊断。</p></div>
  <div id="quiz" class="quiz" aria-live="polite">
    <noscript><p>这个测试需要开启 JavaScript 才能使用。</p></noscript>
  </div>
</section>`;
  const scripts = `<script type="application/json" id="quiz-data">${dataJSON}</script>
<script src="${ctx.u('/assets/quiz.js')}" defer></script>`;
  return layout(ctx, { title: '怪兽测试', description: '10 道小问题，找到住在你心里的那只怪兽。', path: '/quiz/', body, scripts, active: 'quiz' });
}

export function notFoundPage(ctx) {
  const body = `<section class="wrap section center notfound">
  ${monsterSVG({ color: '#A99BF0', eyes: 'spiral', mouth: 'wobble' }, { size: 200, label: '迷路的小怪兽' })}
  <h1 class="display">这只怪兽迷路了</h1>
  <p class="muted">你要找的页面不存在，可能被某只怪兽藏起来了。</p>
  <a class="btn btn-dark" href="${ctx.u('/')}">回到修心所</a>
</section>`;
  return layout(ctx, { title: '页面走丢了', path: '/404.html', body });
}
