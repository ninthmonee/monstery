// 怪兽测试：题目和计分全部在浏览器里完成，不上传任何答案。
(function () {
  'use strict';
  var root = document.getElementById('quiz');
  var dataEl = document.getElementById('quiz-data');
  if (!root || !dataEl) return;
  var data = JSON.parse(dataEl.textContent);
  var questions = data.questions;
  var monsters = data.monsters;
  var answers = [];
  var order = [];

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'onclick') node.addEventListener('click', attrs[k]);
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function svgNode(m, size, label) {
    var wrap = document.createElement('div');
    // m.inner 由构建脚本生成，内容可信
    wrap.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 200 200" ' +
      (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') +
      ' xmlns="http://www.w3.org/2000/svg">' + m.inner + '</svg>';
    return wrap.firstChild;
  }

  function toast(msg) {
    var t = el('div', { class: 'toast', role: 'status', text: msg });
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }

  function start() {
    answers = [];
    order = questions.map(function (q) { return shuffle(q.options); });
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    renderQuestion();
  }

  function renderQuestion() {
    var i = answers.length;
    var q = questions[i];
    var progress = el('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(questions.length), 'aria-valuenow': String(i), 'aria-label': '答题进度' }, [
      el('span', { style: 'width:' + (i / questions.length * 100) + '%' })
    ]);
    var meta = el('div', { class: 'quiz-meta' }, [
      el('span', { text: '第 ' + (i + 1) + ' / ' + questions.length + ' 题' }),
      i > 0 ? el('button', { class: 'link-btn', type: 'button', text: '← 上一题', onclick: function () { answers.pop(); renderQuestion(); } }) : null
    ]);
    var opts = el('div', { class: 'options' }, order[i].map(function (o) {
      return el('button', { class: 'option', type: 'button', text: o.text, onclick: function () { choose(o.monster); } });
    }));
    var heading = el('h2', { class: 'quiz-q', tabindex: '-1', text: q.q });
    root.replaceChildren(progress, meta, heading, opts);
    if (i > 0) heading.focus();
  }

  function choose(slug) {
    answers.push(slug);
    if (answers.length < questions.length) renderQuestion();
    else showResult(score());
  }

  function score() {
    var counts = {};
    answers.forEach(function (s, idx) {
      counts[s] = counts[s] || { slug: s, n: 0, last: 0 };
      counts[s].n++; counts[s].last = idx;
    });
    var ranked = Object.keys(counts).map(function (k) { return counts[k]; })
      .sort(function (a, b) { return b.n - a.n || b.last - a.last; });
    return { main: ranked[0].slug, second: ranked[1] && ranked[1].n >= 2 ? ranked[1].slug : null };
  }

  function fileRows(m) {
    var rows = [['栖息地', m.home], ['出没时间', m.time], ['技能', m.skill], ['弱点', m.weakness]];
    return el('dl', { class: 'file' }, rows.filter(function (r) { return r[1]; }).map(function (r) {
      return el('div', { class: 'file-row' }, [el('dt', { text: r[0] }), el('dd', { text: r[1] })]);
    }));
  }

  function showResult(res, shared) {
    var m = monsters[res.main];
    if (!m) return start();
    if (!shared) history.replaceState(null, '', '#result=' + m.slug);
    var portrait = el('div', { class: 'result-portrait', style: 'background:' + m.color + '33' }, [svgNode(m, 180, m.name + '的形象')]);
    var tame = m.tame.length ? el('section', { class: 'tame' }, [
      el('h3', { text: '驯服方法', style: 'margin:0 0 10px;font-size:20px' }),
      el('ol', {}, m.tame.map(function (t) { return el('li', { text: t }); }))
    ]) : null;
    var second = res.second && monsters[res.second]
      ? el('p', { class: 'result-second', text: '你的副怪兽是：' + monsters[res.second].name + '，它偶尔也会出来串门。' })
      : null;
    var actions = el('div', { class: 'result-actions' }, [
      el('button', { class: 'btn btn-dark', type: 'button', text: '下载怪兽档案卡', onclick: function () { downloadCard(m); } }),
      el('button', { class: 'btn btn-outline', type: 'button', text: shared ? '我也测测' : '分享给朋友', onclick: shared ? start : function () { share(m); } }),
      el('a', { class: 'btn btn-outline', href: m.url, text: '查看完整档案' })
    ]);
    var again = shared ? null : el('button', { class: 'link-btn', type: 'button', text: '重新测试', onclick: start });
    var heading = el('h2', { class: 'display', tabindex: '-1', text: (shared ? 'TA 心里住着' : '你心里住着') + '「' + m.name + '」' });
    root.replaceChildren(el('div', { class: 'result' }, [
      el('span', { class: 'mono', text: m.no }),
      portrait,
      heading,
      m.summary ? el('p', { class: 'lead', text: m.summary }) : null,
      fileRows(m),
      tame,
      second,
      actions,
      again,
      el('p', { class: 'disclaimer', text: '这是一个帮助自我觉察的趣味测试，不是心理诊断。如果情绪长期困扰你，请寻求专业帮助。' })
    ]));
    heading.focus();
  }

  function share(m) {
    var url = location.origin + location.pathname + '#result=' + m.slug;
    var text = '我心里住着「' + m.name + '」，你心里住着哪只怪兽？';
    if (navigator.share) {
      navigator.share({ title: data.site.name, text: text, url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text + ' ' + url).then(function () { toast('链接已复制，发给朋友吧'); }, function () { toast(url); });
    } else {
      toast(url);
    }
  }

  // ---------- 档案卡（1080×1440 PNG） ----------
  function x(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function wrap(text, n, max) {
    var chars = Array.from(text), lines = [];
    for (var i = 0; i < chars.length; i += n) lines.push(chars.slice(i, i + n).join(''));
    if (lines.length > max) { lines = lines.slice(0, max); lines[max - 1] = lines[max - 1].slice(0, -1) + '…'; }
    return lines;
  }

  function cardSVG(m) {
    var font = "'PingFang SC','Hiragino Sans GB','Noto Sans SC','Microsoft YaHei',sans-serif";
    var y = 930, rows = '';
    [['栖息地', m.home], ['技能', m.skill], ['弱点', m.weakness]].forEach(function (r) {
      if (!r[1]) return;
      var lines = wrap(r[1], 17, 2);
      rows += '<text x="160" y="' + y + '" font-size="32" fill="#5B5675">' + r[0] + '</text>';
      lines.forEach(function (l, k) { rows += '<text x="330" y="' + (y + k * 46) + '" font-size="34" fill="#221E3F">' + x(l) + '</text>'; });
      y += 46 * lines.length + 30;
    });
    if (m.tame[0] && y < 1150) {
      y += 10;
      rows += '<text x="160" y="' + y + '" font-size="32" fill="#5B5675">驯服小咒语</text>';
      wrap(m.tame[0], 22, 2).forEach(function (l, k) { rows += '<text x="160" y="' + (y + 56 + k * 46) + '" font-size="32" fill="#221E3F">' + x(l) + '</text>'; });
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440" font-family="' + font + '">' +
      '<rect width="1080" height="1440" fill="#F3F0FA"/>' +
      '<rect x="60" y="60" width="960" height="1320" rx="48" fill="#FFFFFF"/>' +
      '<text x="540" y="150" text-anchor="middle" font-size="32" letter-spacing="6" fill="#5B5675">' + x(data.site.name) + ' · 内心怪兽档案</text>' +
      '<rect x="340" y="200" width="400" height="400" rx="64" fill="' + m.color + '" fill-opacity="0.2"/>' +
      '<svg x="370" y="230" width="340" height="340" viewBox="0 0 200 200">' + m.inner + '</svg>' +
      '<text x="540" y="685" text-anchor="middle" font-size="36" fill="#5B5675">我心里住着</text>' +
      '<text x="540" y="775" text-anchor="middle" font-size="84" font-weight="700" fill="#221E3F">' + x(m.name) + '</text>' +
      '<text x="540" y="835" text-anchor="middle" font-size="30" letter-spacing="4" fill="#5B5675">' + x(m.no) + '</text>' +
      '<line x1="160" y1="870" x2="920" y2="870" stroke="#E2DCF0" stroke-width="2"/>' +
      rows +
      '<text x="540" y="1335" text-anchor="middle" font-size="28" fill="#5B5675">测测你心里住着哪只怪兽 · ' + x(data.site.url) + '</text>' +
      '</svg>';
  }

  function downloadCard(m) {
    var img = new Image();
    img.onload = function () {
      var canvas = document.createElement('canvas');
      canvas.width = 1080; canvas.height = 1440;
      canvas.getContext('2d').drawImage(img, 0, 0);
      canvas.toBlob(function (blob) {
        if (!blob) return toast('生成失败，可以直接截图保存');
        var a = el('a', { href: URL.createObjectURL(blob), download: '怪兽档案-' + m.name + '.png' });
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        toast('档案卡已保存');
      }, 'image/png');
    };
    img.onerror = function () { toast('生成失败，可以直接截图保存'); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cardSVG(m));
  }

  var match = location.hash.match(/^#result=([a-z0-9-]+)$/);
  if (match && monsters[match[1]]) showResult({ main: match[1], second: null }, true);
  else start();
})();
