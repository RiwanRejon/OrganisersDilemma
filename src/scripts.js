 /* ═══════════════════════════════════════════════════════════════
     Stat definitions
  ═══════════════════════════════════════════════════════════════ */
  const STATS = [
    {
      id:    'privacy',
      label: 'Privacy',
      emoji: '🔒',
      min:   -6,
      max:    6,
      start:  0,
      color: 'var(--c-privacy)',
    },
    {
      id:    'accessibility',
      label: 'Accessibility',
      emoji: '🦽',
      min:   -6,
      max:    6,
      start:  0,
      color: 'var(--c-access)',
    },
    {
      id:    'uptake',
      label: 'Uptake',
      emoji: '🍵',
      min:   -6,
      max:    6,
      start:  0,
      color: 'var(--c-uptake)',
    },
    {
      id:    'cash',
      label: 'Cash',
      emoji: '💰',
      min:    0,
      max:   12,
      start:  6,
      color: 'var(--c-cash)',
    },
    {
      id:    'morale',
      label: 'Morale',
      emoji: '😊',
      min:    0,
      max:   12,
      start:  6,
      color: 'var(--c-morale)',
    },
  ];

  const ORGANISATIONS = [
    {
      id:'grassroot',
      label: 'Grassroots Collective',
      s_privacy: -1,
      s_accessibility: 0,
      s_uptake: 1,
      s_cash: 4,
      s_morale: 6,
      win_condition: 'Uptake 6+ and Acc. 3+',
      lose_condition: 'Morale reached 0',
      description: 'A small group of people who have come together to try and organise people around anti-racist, anti-capitalist, and anti-facist ideologies.'
    },
    {
      id:'radical',
      label: 'Radical Informal project',
      s_privacy: 1,
      s_accessibility: -1,
      s_uptake: -1,
      s_cash: 4,
      s_morale: 7,
      win_condition: 'Privacy 5+ and Morale 5+',
      lose_condition: 'Morale reached 0',
      description: 'You’re an informal group of people who have come together to organise and spread revolutionary ideas through zines and other agitprops.'
    },
    {
      id:'charity',
      label: 'Charity',
      s_privacy: -1,
      s_accessibility: 1,
      s_uptake: 1,
      s_cash: 6,
      s_morale: 5,
      win_condition: 'Acc. 4+ and Cash 5+',
      lose_condition: 'Morale reached 0',
      description: 'A formal, legally recognised organisation that has a board of trustees who are legally responsible for the management and administration of the charity.'
    },
  ];

  /* ═══════════════════════════════════════════════════════════════
     State
  ═══════════════════════════════════════════════════════════════ */
  const state = {};
  STATS.forEach(s => { state[s.id] = s.start; });

  /* ═══════════════════════════════════════════════════════════════
     Build UI — stat rows
  ═══════════════════════════════════════════════════════════════ */
  const statsContainer    = document.getElementById('stats-container');

  STATS.forEach(s => {
    const range   = s.max - s.min;                 // total span
    const zeroPos = (0 - s.min) / range;           // 0…1 position of origin
    const midPct  = (zeroPos * 100).toFixed(2);    // % for mid-line

    /* ── Stat row ── */
    const row = document.createElement('div');
    row.className = 'stat-row';
    row.innerHTML = `
      <div class="stat-label">
        
        <span class="stat-name"><span class="stat-emoji">${s.emoji}</span>${s.label}</span>
        <div class="ctrl-btns">
          <button class="minus" data-id="${s.id}" data-delta="-1" title="Decrease ${s.label}">−</button>
          <button class="plus"  data-id="${s.id}" data-delta="+1" title="Increase ${s.label}">+</button>
        </div>
      </div>
      <div class="bar-track" id="track-${s.id}">
        <div class="midline" style="left:${midPct}%"></div>
        <div class="bar-fill"  id="fill-${s.id}"  style="background:${s.color}"></div>
        <div class="bar-thumb" id="thumb-${s.id}" style="color:${s.color}"></div>
      </div>
      <div class="stat-value" id="val-${s.id}" style="color:${s.color}">
        ${s.start >= 0 && s.min < 0 ? '+' + s.start : s.start}
      </div>
    `;
    statsContainer.appendChild(row);

  });

  /* ═══════════════════════════════════════════════════════════════
     Render a single stat bar
  ═══════════════════════════════════════════════════════════════ */
  function renderStat(id) {
    const s     = STATS.find(x => x.id === id);
    const v     = state[id];
    const range = s.max - s.min;

    const fillEl  = document.getElementById(`fill-${id}`);
    const thumbEl = document.getElementById(`thumb-${id}`);
    const valEl   = document.getElementById(`val-${id}`);

    /* thumb position (0–100 %) */
    const thumbPct = ((v - s.min) / range) * 100;

    /* fill: from "zero anchor" to thumb */
    const zeroPct  = ((0 - s.min) / range) * 100;   // anchor
    const left     = Math.min(zeroPct, thumbPct);
    const width    = Math.abs(thumbPct - zeroPct);

    fillEl.style.left  = `${left}%`;
    fillEl.style.width = `${width}%`;

    /* dim fill when at zero / neutral */
    fillEl.style.opacity = (v === 0) ? '0' : '1';

    /* colour shift — negative values desaturate toward red */
    if (s.min < 0 && v < 0) {
      fillEl.style.background = '#c62828';
    } else {
      fillEl.style.background = s.color;
    }

    thumbEl.style.left  = `${thumbPct}%`;
    thumbEl.style.color = (s.min < 0 && v < 0) ? '#ef9a9a' : s.color;

    /* value label */
    const prefix = (s.min < 0 && v > 0) ? '+' : '';
    valEl.textContent = prefix + v;
    valEl.style.color  = (s.min < 0 && v < 0) ? '#ef9a9a'
                       : (s.min >= 0 && v <= 2) ? '#ff8a65'
                       : s.color;
  }

  function renderAll() {
    STATS.forEach(s => renderStat(s.id));
  }

  /* ═══════════════════════════════════════════════════════════════
     Modify a stat
  ═══════════════════════════════════════════════════════════════ */
  function modifyStat(id, delta) {
    const s = STATS.find(x => x.id === id);
    state[id] = Math.max(s.min, Math.min(s.max, state[id] + delta));
    renderStat(id);
    checkGameOver();
  }

  /* ═══════════════════════════════════════════════════════════════
     Game-over check
  ═══════════════════════════════════════════════════════════════ */
  const overlay = document.getElementById('overlay');

  function checkGameOver() {
    if (state.morale <= 0) {
      overlay.classList.add('show');
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     Reset
  ═══════════════════════════════════════════════════════════════ */
  function resetAll() {
    STATS.forEach(s => { state[s.id] = s.start; });
    overlay.classList.remove('show');
    renderAll();
  }

  /* ═══════════════════════════════════════════════════════════════
     Event listeners
  ═══════════════════════════════════════════════════════════════ */
  document.addEventListener('click', e => {
    const btn = e.target.closest('button[data-id]');
    if (!btn) return;
    modifyStat(btn.dataset.id, parseInt(btn.dataset.delta, 10));
  });

  document.getElementById('btn-restart').addEventListener('click', resetAll);

  /* ═══════════════════════════════════════════════════════════════
     Initial render
  ═══════════════════════════════════════════════════════════════ */
  renderAll();