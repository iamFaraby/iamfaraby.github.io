/* fingerprint.to replica — landing page behaviour */
(function () {
  'use strict';

  /* ---------------- toast for placeholder links ---------------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-toast]');
    if (t) { e.preventDefault(); toast(t.getAttribute('data-toast')); }
  });

  /* ---------------- hero segmented control ---------------- */
  var PLACEHOLDERS = {
    username: 'Enter a username...',
    email: 'Enter an email address...',
    phone: 'Enter a phone number...'
  };
  var seg = document.querySelector('[data-segmented]');
  var heroInput = document.getElementById('hero-query');
  if (seg) {
    seg.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-type]');
      if (!btn) return;
      seg.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      var type = btn.getAttribute('data-type');
      if (heroInput) {
        heroInput.placeholder = PLACEHOLDERS[type];
        heroInput.setAttribute('aria-label', type.charAt(0).toUpperCase() + type.slice(1));
      }
    });
  }

  /* ---------------- hero search -> demo ---------------- */
  var heroForm = document.querySelector('[data-hero-search]');
  if (heroForm) {
    heroForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = (heroInput && heroInput.value || '').trim();
      var active = seg ? seg.querySelector('button[aria-pressed="true"]') : null;
      var type = active ? active.getAttribute('data-type') : 'username';
      var url = 'demo.html?type=' + encodeURIComponent(type);
      if (q) url += '&q=' + encodeURIComponent(q);
      window.location.href = url;
    });
  }

  /* ---------------- FAQ accordion ---------------- */
  document.querySelectorAll('#faq-list .faq-item').forEach(function (item) {
    var btn = item.querySelector('button');
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ---------------- profile card interactions ---------------- */
  var banner = document.getElementById('profile-banner');
  if (banner) {
    banner.addEventListener('click', function () { banner.classList.toggle('expanded'); });
  }
  var showMore = document.getElementById('show-more');
  var bio = document.getElementById('profile-bio');
  if (showMore && bio) {
    showMore.addEventListener('click', function (e) {
      e.preventDefault();
      var clamped = bio.classList.toggle('clamped');
      showMore.textContent = clamped ? 'Show more' : 'Show less';
    });
  }
  var moreBtn = document.getElementById('more-fields-btn');
  var extra = document.getElementById('extra-fields');
  var moreLabel = document.getElementById('more-fields-label');
  if (moreBtn && extra) {
    moreBtn.addEventListener('click', function () {
      var open = extra.classList.toggle('open');
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      moreLabel.textContent = open ? 'Show fewer fields' : '+7 more fields';
    });
  }

  /* ---------------- coverage dot grid ---------------- */
  var cov = document.getElementById('cov-grid');
  if (cov) {
    // deterministic pattern: a loose "cluster" of hits, like the live site
    var COLS = 24, ROWS = 9;
    var hits = {};
    function blob(cx, cy, r) {
      for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
        var dx = (x - cx) / 1.25, dy = y - cy;
        if (dx * dx + dy * dy <= r * r && ((x * 7 + y * 13) % 5 !== 0)) hits[x + ',' + y] = ((x + y) % 3 === 0) ? 2 : 1;
      }
    }
    blob(13, 4.5, 3.4);
    blob(8, 3, 1.8);
    blob(17, 6, 1.6);
    for (var y = 0; y < ROWS; y++) {
      for (var x = 0; x < COLS; x++) {
        var i = document.createElement('i');
        var h = hits[x + ',' + y];
        if (h === 1) i.className = 'hit';
        else if (h === 2) i.className = 'hit hit2';
        cov.appendChild(i);
      }
    }
  }

  /* ---------------- real-time bento animation ---------------- */
  var rtRows = document.querySelectorAll('#rt-list .rt-row');
  if (rtRows.length) {
    var durations = [2100, 16200, 0, 4600, 11300, 0];
    rtRows.forEach(function (row, idx) {
      var bar = row.querySelector('.bar i');
      if (!bar) return;
      var ms = durations[idx] || 0;
      if (ms > 0) {
        bar.style.transition = 'width ' + (ms / 1000 * 1.4) + 's linear';
        bar.style.width = '100%';
      } else {
        bar.style.width = '0%';
      }
    });
  }

  /* ---------------- API code tabs ---------------- */
  var SNIPPETS = {
    go: {
      file: 'main.go',
      cmd: 'go get github.com/valyala/fasthttp',
      code: [
        'package main',
        '',
        'import (',
        '\t"fmt"',
        '',
        '\t"github.com/valyala/fasthttp"',
        ')',
        '',
        'func main() {',
        '\treq := fasthttp.AcquireRequest()',
        '\tres := fasthttp.AcquireResponse()',
        '\tdefer fasthttp.ReleaseRequest(req)',
        '\tdefer fasthttp.ReleaseResponse(res)',
        '',
        '\treq.SetRequestURI("https://api.fingerprint.to/v1/linkedin/johndoe")',
        '\treq.Header.Set("Authorization", "Bearer fp_live_xxxxxxxxxxxxxxxx")',
        '',
        '\tif err := fasthttp.Do(req, res); err != nil {',
        '\t\tpanic(err)',
        '\t}',
        '',
        '\tfmt.Println(string(res.Body()))',
        '}'
      ]
    },
    node: {
      file: 'index.mjs',
      cmd: 'node index.mjs',
      code: [
        'const res = await fetch("https://api.fingerprint.to/v1/linkedin/johndoe", {',
        '  headers: {',
        '    Authorization: "Bearer fp_live_xxxxxxxxxxxxxxxx",',
        '  },',
        '});',
        '',
        'if (!res.ok) {',
        '  throw new Error(`Request failed: ${res.status}`);',
        '}',
        '',
        'console.log(await res.json());'
      ]
    },
    python: {
      file: 'main.py',
      cmd: 'pip install requests',
      code: [
        'import requests',
        '',
        'res = requests.get(',
        '    "https://api.fingerprint.to/v1/linkedin/johndoe",',
        '    headers={"Authorization": "Bearer fp_live_xxxxxxxxxxxxxxxx"},',
        '    timeout=15,',
        ')',
        'res.raise_for_status()',
        '',
        'print(res.json())'
      ]
    },
    ruby: {
      file: 'main.rb',
      cmd: 'ruby main.rb',
      code: [
        'require "net/http"',
        'require "json"',
        '',
        'uri = URI("https://api.fingerprint.to/v1/linkedin/johndoe")',
        'req = Net::HTTP::Get.new(uri)',
        'req["Authorization"] = "Bearer fp_live_xxxxxxxxxxxxxxxx"',
        '',
        'res = Net::HTTP.start(uri.hostname, uri.port, use_ssl: true) { |http| http.request(req) }',
        'puts JSON.parse(res.body)'
      ]
    },
    curl: {
      file: 'request.sh',
      cmd: 'curl --version',
      code: [
        'curl https://api.fingerprint.to/v1/linkedin/johndoe \\',
        '  -H "Authorization: Bearer fp_live_xxxxxxxxxxxxxxxx"'
      ]
    }
  };

  var KEYWORDS = {
    go: ['package', 'import', 'func', 'defer', 'if', 'err', 'nil', 'panic', 'return', 'var'],
    node: ['const', 'await', 'new', 'if', 'throw', 'return', 'function'],
    python: ['import', 'def', 'return', 'if', 'with', 'as', 'None', 'True', 'False'],
    ruby: ['require', 'def', 'end', 'if', 'puts', 'do'],
    curl: []
  };

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // minimal tokenizer: strings, comments, keywords
  function highlight(line, lang) {
    var kw = KEYWORDS[lang] || [];
    var out = '';
    var i = 0;
    while (i < line.length) {
      var ch = line[i];
      // comments
      if (ch === '#' && lang !== 'node' && lang !== 'go' && lang !== 'curl') {
        out += '<span class="c">' + escapeHtml(line.slice(i)) + '</span>';
        break;
      }
      if (ch === '/' && line[i + 1] === '/' && lang !== 'go') {
        out += '<span class="c">' + escapeHtml(line.slice(i)) + '</span>';
        break;
      }
      // strings
      if (ch === '"' || ch === "'" || ch === '`') {
        var j = i + 1;
        while (j < line.length) {
          if (line[j] === '\\') { j += 2; continue; }
          if (line[j] === ch) { j++; break; }
          j++;
        }
        out += '<span class="s">' + escapeHtml(line.slice(i, j)) + '</span>';
        i = j;
        continue;
      }
      // identifiers
      if (/[A-Za-z_$]/.test(ch)) {
        var k = i;
        while (k < line.length && /[A-Za-z0-9_$]/.test(line[k])) k++;
        var word = line.slice(i, k);
        if (kw.indexOf(word) !== -1) out += '<span class="k">' + escapeHtml(word) + '</span>';
        else if (lang === 'go' && /^[A-Z][a-z]/.test(word)) out += '<span class="f">' + escapeHtml(word) + '</span>';
        else out += escapeHtml(word);
        i = k;
        continue;
      }
      out += escapeHtml(ch);
      i++;
    }
    return out;
  }

  var codeBlock = document.getElementById('code-block');
  var codeFname = document.getElementById('code-fname');
  var codeCmd = document.getElementById('code-cmd');
  var currentLang = 'go';

  function renderCode(lang) {
    var snip = SNIPPETS[lang];
    if (!snip || !codeBlock) return;
    currentLang = lang;
    codeBlock.innerHTML = snip.code.map(function (line, idx) {
      return '<span class="ln">' + (idx + 1) + '</span>' + highlight(line, lang);
    }).join('\n');
    if (codeFname) codeFname.textContent = snip.file;
    if (codeCmd) codeCmd.textContent = snip.cmd;
  }

  document.querySelectorAll('.code-tabs [role="tab"]').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.code-tabs [role="tab"]').forEach(function (t) { t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
      renderCode(tab.getAttribute('data-lang'));
    });
  });
  renderCode('go');

  var copyBtn = document.getElementById('copy-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var snip = SNIPPETS[currentLang];
      var text = snip.code.join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast('Copied to clipboard'); }, function () { toast('Copy failed'); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); toast('Copied to clipboard'); } catch (e) { toast('Copy failed'); }
        document.body.removeChild(ta);
      }
    });
  }
})();
