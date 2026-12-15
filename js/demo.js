/* fingerprint.to replica — demo search experience (mock data engine) */
(function () {
  'use strict';

  /* ================= toast ================= */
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

  /* ================= platforms ================= */
  var PLATFORMS = [
    { key: 'github', name: 'GitHub', color: '#24292e', letter: 'GH', dark: true },
    { key: 'twitter', name: 'Twitter', color: '#111111', letter: 'X', dark: true },
    { key: 'reddit', name: 'Reddit', color: '#ff4500', letter: 'R' },
    { key: 'instagram', name: 'Instagram', color: '#e1306c', letter: 'IG' },
    { key: 'youtube', name: 'YouTube', color: '#ff0000', letter: 'YT' },
    { key: 'spotify', name: 'Spotify', color: '#1db954', letter: 'S' },
    { key: 'twitch', name: 'Twitch', color: '#9146ff', letter: 'T' },
    { key: 'steam', name: 'Steam', color: '#1b2838', letter: 'ST' },
    { key: 'medium', name: 'Medium', color: '#f0f0f0', letter: 'M', dark: true },
    { key: 'linkedin', name: 'LinkedIn', color: '#0a66c2', letter: 'in' },
    { key: 'pinterest', name: 'Pinterest', color: '#e60023', letter: 'P' },
    { key: 'tiktok', name: 'TikTok', color: '#111111', letter: 'TT', dark: true },
    { key: 'soundcloud', name: 'SoundCloud', color: '#ff5500', letter: 'SC' },
    { key: 'strava', name: 'Strava', color: '#fc4c02', letter: 'SR' },
    { key: 'duolingo', name: 'Duolingo', color: '#58cc02', letter: 'DU' },
    { key: 'etsy', name: 'Etsy', color: '#f1641e', letter: 'E' },
    { key: 'discord', name: 'Discord', color: '#5865f2', letter: 'D' },
    { key: 'telegram', name: 'Telegram', color: '#26a5e4', letter: 'TG' }
  ];

  var CITIES = ['San Francisco, CA', 'Portland, OR', 'Austin, TX', 'Seattle, WA', 'New York, NY', 'Denver, CO', 'Berlin, DE', 'London, UK', 'Toronto, CA', 'Amsterdam, NL', 'Chicago, IL', 'Boston, MA', 'SF Bay Area', 'Oregon'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* deterministic RNG so the same query always yields the same profile set */
  function hashStr(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function fmtCount(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(n);
  }
  function titleCase(s) {
    return s.replace(/[._-]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }).trim();
  }
  function handleFor(q, rng, i) {
    var base = q.toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (i === 0) return base;
    var variants = [base + '_' + Math.floor(rng() * 90 + 10), base.replace(/[._]/g, '') + (rng() > .5 ? Math.floor(rng() * 9 + 1) : ''), base + '_' + pick(rng, ['yt', 'tv', 'hq', 'x', 'dev', 'official', 'real'])];
    return variants[i % variants.length];
  }

  var BIO_TEMPLATES = {
    github: ['backend engineer · rust & go enthusiast', 'building open-source tools · coffee driven', 'systems programmer · distributed infra'],
    twitter: ['SWE @CloudCorp · opinions are my own', 'builder · shipping small tools · views mine', 'infra by day · open source by night'],
    reddit: ['r/rust mod · r/golang contributor', 'asks too many questions on r/selfhosted', 'long-time lurker, occasional poster'],
    instagram: ['photos, coffee & city walks', 'travel · design · minimalism', 'weekend photographer'],
    youtube: ['tech reviews & tutorials · 2M+ total views', 'building things on camera', 'weekly devlogs and deep dives'],
    spotify: ['music lover · 2,400+ saved tracks', 'playlists for every mood', 'indie, electronic & lo-fi'],
    twitch: ['variety streamer · Tues/Thu', 'speedruns and chill chats', 'code, games, coffee'],
    steam: ['mostly strategy games', 'backlog enjoyer', 'co-op with friends'],
    medium: ['writing about systems and software', 'essays on engineering culture', 'notes from the terminal'],
    linkedin: ['Staff Engineer at CloudCorp', 'Platform team · distributed systems', 'Engineering leader · ex-startup founder'],
    pinterest: ['collecting ideas for the home office', 'minimal setups and plants', 'recipes and travel boards'],
    tiktok: ['short clips · tech & life', 'day in the life of a dev', 'quick tips, daily'],
    soundcloud: ['bedroom producer · synth sketches', 'mixes and field recordings', 'lo-fi beats to debug to'],
    strava: ['running · cycling · chasing PRs', 'weekend rider', 'marathon in training'],
    duolingo: ['learning Spanish · 180 day streak', 'German B1 in progress', 'daily lessons, mostly'],
    etsy: ['handmade ceramics & prints', 'vintage tech curiosities', 'custom desk accessories'],
    discord: ['moderator · r/dev community', 'server admin · bot tinkerer', 'active in 12 servers'],
    telegram: ['newsletter admin · infra chatter', 'channels: dev, security, ops', 'occasional poster']
  };

  var EXTRA_FIELDS = {
    github: [['Company', '@acme-labs'], ['Repositories', '64 public'], ['Pinned', 'fast-json, tiny-router, cli-kit'], ['Organizations', '3'], ['Contributions', '1,284 last year']],
    twitter: [['Tweet count', '1,204'], ['Listed', '38'], ['Created', 'Jun 2017'], ['Verified', 'Yes']],
    reddit: [['Karma', '12.4K'], ['Account age', '6 years'], ['Subreddits', 'r/rust, r/golang, r/selfhosted']],
    youtube: [['Videos', '156'], ['Total views', '2.1M'], ['Subscribers', '24.8K'], ['Country', 'US']],
    instagram: [['Posts', '412'], ['Reels', '38'], ['Category', 'Photographer']],
    spotify: [['Playlists', '14'], ['Saved tracks', '2,400+'], ['Top genre', 'Indie']],
    twitch: [['Channel views', '184K'], ['Schedule', 'Tue / Thu 8pm'], ['Games', 'Variety']],
    steam: [['Games owned', '214'], ['Account age', '9 years'], ['Country', 'US']],
    medium: [['Stories', '27'], ['Followers', '1.2K'], ['Topics', 'Engineering, Systems']],
    linkedin: [['Experience', '3 roles'], ['Education', 'BS Computer Science'], ['Connections', '500+']],
    pinterest: [['Boards', '18'], ['Pins', '640'], ['Monthly views', '12K']],
    tiktok: [['Videos', '96'], ['Likes', '48.2K'], ['Followers', '7.4K']],
    soundcloud: [['Tracks', '42'], ['Playlists', '6'], ['Followers', '1.8K']],
    strava: [['Activities', '128'], ['Total distance', '1,840 km'], ['Club', 'PDX Runners']],
    duolingo: [['Streak', '180 days'], ['XP', '48,200'], ['Course', 'Spanish']],
    etsy: [['Sales', '1,204'], ['Listings', '38'], ['Shop age', '5 years']],
    discord: [['Servers', '12'], ['Roles', 'Moderator'], ['Account age', '7 years']],
    telegram: [['Channels', '4'], ['Username', '@' ], ['Account age', '5 years']]
  };

  function buildProfiles(query, type) {
    var rng = mulberry32(hashStr(type + ':' + query.toLowerCase()));
    var total = 6 + Math.floor(rng() * 8); // 6..13 platforms hit
    var order = PLATFORMS.slice();
    // shuffle deterministically
    for (var i = order.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = order[i]; order[i] = order[j]; order[j] = tmp;
    }
    var out = [];
    var name = type === 'username' ? titleCase(query) : (type === 'email' ? titleCase(query.split('@')[0]) : 'Unknown');
    for (var k = 0; k < total; k++) {
      var p = order[k];
      var handle = type === 'email' ? query.split('@')[0] : (type === 'phone' ? query.replace(/\D/g, '').slice(-7) : handleFor(query, rng, k));
      var followers = Math.floor(Math.pow(rng(), 2.4) * 240000) + 40;
      var following = Math.floor(rng() * 900) + 10;
      var posts = Math.floor(rng() * 1400) + 3;
      var joined = pick(rng, MONTHS) + ' ' + (2012 + Math.floor(rng() * 12));
      var verified = rng() > 0.62;
      var bio = pick(rng, BIO_TEMPLATES[p.key] || ['no bio']);
      var extras = (EXTRA_FIELDS[p.key] || []).map(function (e) {
        var v = e[1];
        if (e[0] === 'Username' && p.key === 'telegram') v = '@' + handle;
        return { label: e[0], value: v };
      });
      out.push({
        id: p.key + ':' + handle,
        platform: p,
        name: name || 'Unknown',
        handle: '@' + handle,
        bio: bio,
        followers: followers,
        following: following,
        posts: posts,
        location: pick(rng, CITIES),
        joined: joined,
        verified: verified,
        extras: extras,
        hue: Math.floor(rng() * 360)
      });
    }
    return out;
  }

  /* ================= state ================= */
  var state = {
    type: 'username',
    query: '',
    profiles: [],
    shown: [],
    filter: '',
    platformFilter: null, // Set of keys or null
    view: 'grid',
    timers: [],
    running: false,
    startedAt: 0
  };

  var $ = function (id) { return document.getElementById(id); };
  var elEmpty = $('state-empty'), elSearching = $('state-searching'), elResults = $('state-results');
  var input = $('demo-query'), btn = $('demo-search-btn'), form = document.querySelector('[data-demo-search]');
  var seg = document.querySelector('[data-segmented]');
  var grid = $('results-grid'), tbody = $('results-tbody'), tableWrap = $('results-table');
  var resCount = $('res-count'), resTime = $('res-time'), resChips = $('res-chips'), resCountInline = $('res-count-inline');
  var filterInput = $('res-filter');

  var PLACEHOLDERS = { username: 'Enter a username...', email: 'Enter an email address...', phone: 'Enter a phone number...' };

  /* ================= history (localStorage) ================= */
  var HISTORY_KEY = 'fp_replica_history_v1';
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveHistory(type, query, count) {
    var h = loadHistory();
    h.unshift({ type: type, query: query, count: count, ts: Date.now() });
    h = h.slice(0, 50);
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(h)); } catch (e) {}
  }

  /* ================= rendering ================= */
  function platformBadge(p) {
    var fg = p.dark ? '#f0f0f0' : '#fff';
    return '<span class="dot" style="background:' + p.color + ';color:' + fg + ';box-shadow:inset 0 0 0 1px rgba(255,255,255,.16)">' + p.letter + '</span>';
  }
  function bannerStyle(p) {
    return 'background:linear-gradient(125deg,' + p.color + '55,#1b1b1b 55%,' + p.color + '2a)';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function cardHtml(p, idx) {
    return '<article class="rcard" tabindex="0" data-id="' + esc(p.id) + '" style="animation-delay:' + (idx % 6) * 40 + 'ms" aria-label="' + esc(p.platform.name + ' result for ' + p.handle) + '">' +
      '<div class="banner" style="' + bannerStyle(p.platform) + '"></div>' +
      '<div class="avatar"></div>' +
      '<div class="plat">' + platformBadge(p.platform) + esc(p.platform.name) + (p.verified ? ' <span class="verified">✓</span>' : '') + '</div>' +
      '<div class="pname">' + esc(p.name) + '</div>' +
      '<div class="phandle">' + esc(p.handle) + '</div>' +
      '<div class="bio">' + esc(p.bio) + '</div>' +
      '<div class="stat"><b>' + fmtCount(p.followers) + '</b> <span>Followers</span>' + (p.platform.key === 'youtube' ? ' <b>' + fmtCount(p.posts) + '</b> <span>Posts</span>' : '') + '</div>' +
      '<div class="stat"><span>Location: ' + esc(p.location) + '</span></div>' +
      '<div class="stat"><span>Joined: ' + esc(p.joined) + '</span></div>' +
      '<div class="more">▸ +' + (p.extras.length || 1) + ' more field' + ((p.extras.length || 1) > 1 ? 's' : '') + '</div>' +
      '</article>';
  }

  function rowHtml(p, idx) {
    return '<tr data-id="' + esc(p.id) + '" style="animation-delay:' + (idx % 8) * 30 + 'ms">' +
      '<td><span class="plat">' + platformBadge(p.platform) + '<span><b>' + esc(p.platform.name) + '</b><span>' + esc(p.handle) + '</span></span></span></td>' +
      '<td class="num">' + fmtCount(p.followers) + '</td>' +
      '<td>' + esc(p.location) + '</td>' +
      '<td>' + esc(p.joined) + '</td>' +
      '</tr>';
  }

  function matches(p) {
    if (state.platformFilter && !state.platformFilter.has(p.platform.key)) return false;
    var f = state.filter.trim().toLowerCase();
    if (!f) return true;
    return (p.name + ' ' + p.handle + ' ' + p.platform.name + ' ' + p.bio + ' ' + p.location).toLowerCase().indexOf(f) !== -1;
  }

  function refreshView() {
    var visible = state.shown.filter(matches);
    grid.innerHTML = visible.map(cardHtml).join('');
    tbody.innerHTML = visible.map(rowHtml).join('');
    resCountInline.textContent = visible.length + ' found';
    resCount.textContent = visible.length;
    if (state.view === 'table') { grid.style.display = 'none'; tableWrap.classList.add('active'); }
    else { grid.style.display = ''; tableWrap.classList.remove('active'); }
  }

  function updateChips() {
    var discovered = state.shown.slice(0, 2);
    var html = '<span>Discovered ' + state.shown.length + '</span>';
    discovered.forEach(function (p) {
      html += '<span class="chip">' + esc(p.handle) + ' · ' + esc(p.platform.name) + '</span>';
    });
    html += '<span class="hide">Hide ' + esc(state.type === 'email' ? state.query : '@' + state.query.replace(/^@/, '')) + '</span>';
    resChips.innerHTML = html;
  }

  /* ================= streaming search ================= */
  function clearTimers() { state.timers.forEach(clearTimeout); state.timers = []; }
  function later(fn, ms) { state.timers.push(setTimeout(fn, ms)); }

  function runSearch(query, type) {
    clearTimers();
    state.running = true;
    state.query = query;
    state.type = type;
    state.filter = '';
    state.platformFilter = null;
    state.shown = [];
    filterInput.value = '';
    if (platformPopover) { platformPopover.remove(); platformPopover = null; }

    elEmpty.hidden = true;
    elSearching.hidden = false;
    elResults.classList.remove('active');
    $('search-status').textContent = 'Verifying before the search starts';
    btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6 6 18"/></svg> Cancel';
    btn.classList.add('btn-cancel');

    state.profiles = buildProfiles(query, type);
    state.startedAt = performance.now();

    later(function () { $('search-status').textContent = 'Querying ' + (18 + state.profiles.length * 2) + ' sources in parallel'; }, 700);

    var t0 = 1200;
    state.profiles.forEach(function (p, i) {
      var delay = t0 + i * (260 + Math.random() * 240);
      later(function () {
        state.shown.push(p);
        if (state.shown.length === 1) {
          elSearching.hidden = true;
          elResults.classList.add('active');
          refreshView();
          updateChips();
        } else {
          refreshView();
          updateChips();
        }
        var elapsed = ((performance.now() - state.startedAt) / 1000).toFixed(1);
        resTime.textContent = elapsed + 's';
      }, delay);
    });

    later(function () {
      finishSearch();
    }, t0 + state.profiles.length * 500 + 600);
  }

  function finishSearch() {
    state.running = false;
    btn.innerHTML = '<svg class="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg> Search';
    btn.classList.remove('btn-cancel');
    btn.disabled = !input.value.trim();
    saveHistory(state.type, state.query, state.profiles.length);
  }

  function cancelSearch() {
    clearTimers();
    state.running = false;
    btn.innerHTML = '<svg class="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg> Search';
    btn.classList.remove('btn-cancel');
    btn.disabled = !input.value.trim();
    elSearching.hidden = true;
    if (!state.shown.length) { elEmpty.hidden = false; elResults.classList.remove('active'); }
  }

  /* ================= events ================= */
  if (seg) {
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-type]');
      if (!b) return;
      seg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      state.type = b.getAttribute('data-type');
      input.placeholder = PLACEHOLDERS[state.type];
      input.setAttribute('aria-label', state.type.charAt(0).toUpperCase() + state.type.slice(1));
    });
  }

  input.addEventListener('input', function () {
    btn.disabled = !input.value.trim() || state.running;
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (state.running) { cancelSearch(); return; }
    var q = input.value.trim();
    if (!q) return;
    runSearch(q, state.type);
  });

  filterInput.addEventListener('input', function () {
    state.filter = filterInput.value;
    refreshView();
  });

  document.querySelectorAll('.views button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.views button').forEach(function (x) { x.classList.toggle('on', x === b); });
      state.view = b.getAttribute('data-view');
      refreshView();
    });
  });

  /* platform filter popover */
  var platformPopover = null;
  var filtersBtn = $('filters-btn');
  filtersBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (platformPopover) { platformPopover.remove(); platformPopover = null; return; }
    var counts = {};
    state.profiles.forEach(function (p) { counts[p.platform.key] = (counts[p.platform.key] || 0) + 1; });
    var html = '<div style="padding:10px;font-size:11px;color:#8a8a8a;font-family:var(--font-mono);letter-spacing:.1em;text-transform:uppercase">Filter by platform</div>';
    PLATFORMS.forEach(function (p) {
      if (!counts[p.key]) return;
      html += '<label style="display:flex;align-items:center;gap:8px;padding:6px 10px;font-size:12.5px;color:#d0d0d0;cursor:pointer"><input type="checkbox" data-pk="' + p.key + '" checked style="accent-color:#3b82f6"> ' + esc(p.name) + ' <span style="margin-left:auto;color:#7a7a7a;font-size:11px">' + counts[p.key] + '</span></label>';
    });
    platformPopover = document.createElement('div');
    platformPopover.style.cssText = 'position:absolute;z-index:40;background:#1e1e1e;border:1px solid #333;border-radius:10px;padding:6px 0;min-width:210px;box-shadow:0 18px 40px rgba(0,0,0,.5);max-height:300px;overflow:auto';
    platformPopover.innerHTML = html;
    document.body.appendChild(platformPopover);
    var r = filtersBtn.getBoundingClientRect();
    platformPopover.style.left = (r.left + window.scrollX) + 'px';
    platformPopover.style.top = (r.bottom + window.scrollY + 6) + 'px';
    platformPopover.addEventListener('change', function () {
      var checked = Array.prototype.slice.call(platformPopover.querySelectorAll('input[data-pk]:checked')).map(function (i) { return i.getAttribute('data-pk'); });
      state.platformFilter = checked.length === Object.keys(counts).length ? null : new Set(checked);
      refreshView();
    });
    platformPopover.addEventListener('click', function (ev) { ev.stopPropagation(); });
  });
  document.addEventListener('click', function () {
    if (platformPopover) { platformPopover.remove(); platformPopover = null; }
  });

  /* export */
  $('export-btn').addEventListener('click', function () {
    var data = { query: state.query, type: state.type, exported_at: new Date().toISOString(), count: state.shown.length, results: state.shown.map(function (p) {
      return { platform: p.platform.name, handle: p.handle, name: p.name, bio: p.bio, followers: p.followers, location: p.location, joined: p.joined, fields: p.extras };
    }) };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'fingerprint-' + state.type + '-' + state.query.replace(/[^a-z0-9]/gi, '_') + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    toast('Exported ' + state.shown.length + ' results as JSON');
  });

  /* drawer */
  var drawer = $('drawer'), backdrop = $('drawer-backdrop'), drawerBody = $('drawer-body');
  function openProfile(id) {
    var p = state.profiles.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    $('drawer-title').textContent = p.platform.name + ' · ' + p.handle;
    var fields = '<div class="row"><span>Location:</span> <b>' + esc(p.location) + '</b></div>' +
      '<div class="row"><span>Joined:</span> <b>' + esc(p.joined) + '</b></div>' +
      '<div class="row"><span>Followers:</span> <b>' + fmtCount(p.followers) + '</b></div>' +
      '<div class="row"><span>Following:</span> <b>' + fmtCount(p.following) + '</b></div>' +
      '<div class="row"><span>Posts:</span> <b>' + fmtCount(p.posts) + '</b></div>';
    p.extras.forEach(function (f) {
      fields += '<div class="row"><span>' + esc(f.label) + ':</span> <b>' + esc(f.value) + '</b></div>';
    });
    drawerBody.innerHTML =
      '<div class="drawer-banner" style="' + bannerStyle(p.platform) + '"></div>' +
      '<div class="avatar-lg"></div>' +
      '<div class="plat" style="display:flex;align-items:center;gap:6px;font-family:var(--font-mono);font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#8ab4f8;margin-bottom:4px">' +
        '<span class="dot" style="width:13px;height:13px;border-radius:4px;display:grid;place-items:center;font-size:8px;font-weight:700;background:' + p.platform.color + ';color:' + (p.platform.dark ? '#111' : '#fff') + '">' + p.platform.letter + '</span>' + esc(p.platform.name) + '</div>' +
      '<h3>' + esc(p.name) + '</h3>' +
      '<div class="handle">' + esc(p.handle) + '</div>' +
      '<p class="bio">' + esc(p.bio) + '</p>' +
      '<div class="stats"><span><b>' + fmtCount(p.followers) + '</b> Followers</span><span><b>' + fmtCount(p.following) + '</b> Following</span><span><b>' + fmtCount(p.posts) + '</b> Posts</span></div>' +
      '<div class="fields">' + fields + '</div>' +
      '<div class="actions"><button class="btn btn-outline" type="button" data-toast="Saving profiles requires an account">Save profile</button><button class="btn btn-primary" type="button" data-toast="External profile links are disabled in this replica">Open on ' + esc(p.platform.name) + '</button></div>';
    drawer.classList.add('open');
    backdrop.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
  }
  function closeProfile() {
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }
  grid.addEventListener('click', function (e) {
    var card = e.target.closest('.rcard');
    if (card) openProfile(card.getAttribute('data-id'));
  });
  grid.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      var card = e.target.closest('.rcard');
      if (card) { e.preventDefault(); openProfile(card.getAttribute('data-id')); }
    }
  });
  tbody.addEventListener('click', function (e) {
    var row = e.target.closest('tr[data-id]');
    if (row) openProfile(row.getAttribute('data-id'));
  });
  $('drawer-close').addEventListener('click', closeProfile);
  backdrop.addEventListener('click', closeProfile);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeProfile(); });

  /* ================= deep-link from hero ================= */
  (function initFromUrl() {
    var params = new URLSearchParams(window.location.search);
    var t = params.get('type');
    var q = params.get('q');
    if (t && PLACEHOLDERS[t] && seg) {
      var b = seg.querySelector('button[data-type="' + t + '"]');
      if (b) b.click();
    }
    if (q) {
      input.value = q;
      btn.disabled = false;
      runSearch(q, state.type);
    }
  })();
})();
