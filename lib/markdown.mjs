// 极简 Markdown + frontmatter 解析器（零依赖），够写怪兽档案用。
export function esc(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** 解析文件开头 --- 包裹的 key: value；值里用 | 分隔的视为列表（仅限 listKeys） */
export function parseFrontmatter(src, listKeys = []) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: src };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i < 0 || line.trim().startsWith('#')) continue;
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).trim();
    if (/^".*"$/.test(val)) val = val.slice(1, -1);
    data[key] = listKeys.includes(key) ? val.split('|').map((s) => s.trim()).filter(Boolean) : val;
  }
  return { data, body: m[2] };
}

function inline(text) {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
      const safe = /^(https?:|\/|#|mailto:)/.test(u) ? u : '#';
      return `<a href="${safe}">${t}</a>`;
    });
}

/** 支持：## / ### 标题、- 列表、1. 列表、> 引用、段落、行内粗体/斜体/代码/链接 */
export function markdown(src = '') {
  const blocks = src.replace(/\r\n/g, '\n').trim().split(/\n\s*\n/);
  return blocks.map((block) => {
    const lines = block.split('\n');
    if (/^###\s/.test(block)) return `<h3>${inline(block.replace(/^###\s+/, ''))}</h3>`;
    if (/^##\s/.test(block)) return `<h2>${inline(block.replace(/^##\s+/, ''))}</h2>`;
    if (lines.every((l) => /^\s*-\s/.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*-\s+/, ''))}</li>`).join('')}</ul>`;
    if (lines.every((l) => /^\s*\d+\.\s/.test(l))) return `<ol>${lines.map((l) => `<li>${inline(l.replace(/^\s*\d+\.\s+/, ''))}</li>`).join('')}</ol>`;
    if (lines.every((l) => /^>\s?/.test(l))) return `<blockquote><p>${lines.map((l) => inline(l.replace(/^>\s?/, ''))).join('<br>')}</p></blockquote>`;
    return `<p>${lines.map(inline).join('<br>')}</p>`;
  }).join('\n');
}
