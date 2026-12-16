let cast = [];
let relationships = [];
let songPool = JSON.parse(localStorage.getItem('dr_songs') || 'null') || [...DEFAULT_LIP_SYNC_SONGS];

let seasonState = {
  active: false,
  format: 'regular',
  episode: 1,
  step: 0,
  episodesData: [],
  eliminated: [],
  seasonPlaylist: []
};

function pronounSet(p) {
  if (p === 'he/him') return { sub: 'he', obj: 'him', pos: 'his', be: 'is' };
  if (p === 'they/them') return { sub: 'they', obj: 'them', pos: 'their', be: 'are' };
  return { sub: 'she', obj: 'her', pos: 'her', be: 'is' };
}

function cap(str) { return str.charAt(0).toUpperCase() + str.slice(1); }
function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffleArray(arr) { return [...arr].sort(() => Math.random() - 0.5); }

function drawUniqueLines(pool, count) {
  const copy = [...pool];
  const out = [];
  for (let i = 0; i < count; i++) {
    if (copy.length === 0) copy.push(...pool);
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

function calculatePPEFromTrack(track) {
  const pointsMap = { WIN: 5, HIGH: 4, SAFE: 3, LOW: 2, BTM2: 1, ELIM: 0 };
  let total = 0;
  let count = 0;
  (track || []).forEach(st => {
    if (st && pointsMap[st] !== undefined) {
      total += pointsMap[st];
      count++;
    }
  });
  return count > 0 ? (total / count) : 0;
}

/* ---------- SETUP & STORAGE ---------- */
function renderSongTags() {
  const wrap = document.getElementById('song-tags');
  wrap.innerHTML = songPool.map((s, idx) => `
    <div class="song-tag">${s} <span onclick="removeSong(${idx})">×</span></div>
  `).join('');
}

function addCustomSong() {
  const inp = document.getElementById('custom-song-input');
  const val = inp.value.trim();
  if (!val) return;
  songPool.unshift(val); // Put newly added song at front so it's easy to see
  localStorage.setItem('dr_songs', JSON.stringify(songPool));
  inp.value = '';
  renderSongTags();
}

function removeSong(idx) {
  if (songPool.length <= 1) return alert("Keep at least 1 song in the playlist!");
  songPool.splice(idx, 1);
  localStorage.setItem('dr_songs', JSON.stringify(songPool));
  renderSongTags();
}

function resetSongs() {
  songPool = [...DEFAULT_LIP_SYNC_SONGS];
  localStorage.setItem('dr_songs', JSON.stringify(songPool));
  renderSongTags();
}

function renderCast() {
  document.getElementById('cast-count').textContent = cast.length;
  const grid = document.getElementById('cast-grid');
  grid.innerHTML = '';
  cast.forEach((q, idx) => {
    const div = document.createElement('div');
    div.className = 'queen-card';
    div.innerHTML = `
      <img src="${q.photo || DEFAULT_AVATAR}" class="avatar">
      <strong>${q.name}</strong>
      <span class="badge">${q.pronouns}</span>
      <div style="font-size:0.8rem; color:var(--muted); margin-bottom:8px;">${q.vibe || 'All-Around Threat'}</div>
      <button class="secondary small" onclick="removeContestant(${idx})">Remove</button>
    `;
    grid.appendChild(div);
  });
  updateRelDropdowns();
}

function updateRelDropdowns() {
  const a = document.getElementById('rel-a');
  const b = document.getElementById('rel-b');
  a.innerHTML = ''; b.innerHTML = '';
  cast.forEach(q => {
    a.innerHTML += `<option value="${q.name}">${q.name}</option>`;
    b.innerHTML += `<option value="${q.name}">${q.name}</option>`;
  });
  if (cast.length > 1) b.selectedIndex = 1;
}

function addContestant() {
  const name = document.getElementById('q-name').value.trim();
  if (!name) return alert("Enter a contestant name first!");
  const pronouns = document.getElementById('q-pronouns').value;
  const vibe = document.getElementById('q-vibe').value.trim();
  const url = document.getElementById('q-photo-url').value.trim();
  const fileInput = document.getElementById('q-photo');

  if (fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = e => {
      cast.push({ id: Date.now() + Math.random(), name, pronouns, vibe, photo: e.target.result, track: [], fanLove: 0.5 });
      clearAddForm();
      renderCast();
    };
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    cast.push({ id: Date.now() + Math.random(), name, pronouns, vibe, photo: url || DEFAULT_AVATAR, track: [], fanLove: 0.5 });
    clearAddForm();
    renderCast();
  }
}

function clearAddForm() {
  document.getElementById('q-name').value = '';
  document.getElementById('q-vibe').value = '';
  document.getElementById('q-photo').value = '';
  document.getElementById('q-photo-url').value = '';
}

function removeContestant(idx) {
  cast.splice(idx, 1);
  renderCast();
}

function addRelationship() {
  const a = document.getElementById('rel-a').value;
  const b = document.getElementById('rel-b').value;
  const type = document.getElementById('rel-type').value;
  if (!a || !b || a === b) return;
  relationships = relationships.filter(r => !((r.a === a && r.b === b) || (r.a === b && r.b === a)));
  relationships.push({ a, b, type });
  renderRelationships();
}

function renderRelationships() {
  const list = document.getElementById('rel-list');
  list.innerHTML = relationships.map((r, i) => `
    <div class="log-entry rel" style="display:flex; justify-content:space-between; align-items:center;">
      <span><strong>${r.a}</strong> & <strong>${r.b}</strong> — ${r.type}</span>
      <button class="secondary small" onclick="relationships.splice(${i},1); renderRelationships();">✕</button>
    </div>
  `).join('');
}

function loadSampleCast() {
  cast = [
    { id: 1, name: "Stiles Stilinski", pronouns: "he/him", vibe: "Sarcastic overthinker & chaos strategist", photo: DEFAULT_AVATAR, track: [], fanLove: 0.5 },
    { id: 2, name: "Chanel Oberlin", pronouns: "she/her", vibe: "Cutthroat sorority HBIC", photo: DEFAULT_AVATAR, track: [], fanLove: 0.5 },
    { id: 3, name: "Santana Lopez", pronouns: "she/her", vibe: "Razor-sharp vocalist & truth-teller", photo: DEFAULT_AVATAR, track: [], fanLove: 0.5 },
    { id: 4, name: "Alison DiLaurentis", pronouns: "she/her", vibe: "Master manipulator with secrets", photo: DEFAULT_AVATAR, track: [], fanLove: 0.5 },
    { id: 5, name: "Buffy Summers", pronouns: "she/her", vibe: "Slayer stunt queen & reluctant leader", photo: DEFAULT_AVATAR, track: [], fanLove: 0.5 },
    { id: 6, name: "Spencer Hastings", pronouns: "she/her", vibe: "Type-A perfectionist & trivia powerhouse", photo: DEFAULT_AVATAR, track: [], fanLove: 0.5 },
    { id: 7, name: "Amy Juergens", pronouns: "she/her", vibe: "Unpredictable wildcard & drama magnet", photo: DEFAULT_AVATAR, track: [], fanLove: 0.5 },
    { id: 8, name: "Blair Waldorf", pronouns: "she/her", vibe: "Old-money couture & scheming mastermind", photo: DEFAULT_AVATAR, track: [], fanLove: 0.5 }
  ];
  relationships = [
    { a: "Alison DiLaurentis", b: "Santana Lopez", type: "Rivals" },
    { a: "Chanel Oberlin", b: "Blair Waldorf", type: "Rivals" },
    { a: "Stiles Stilinski", b: "Spencer Hastings", type: "Allies" }
  ];
  renderCast();
  renderRelationships();
}

function refreshPresetsDropdown() {
  const presets = JSON.parse(localStorage.getItem('dr_presets') || '{}');
  const sel = document.getElementById('saved-casts-dropdown');
  sel.innerHTML = Object.keys(presets).length
    ? Object.keys(presets).map(k => `<option value="${k}">${k}</option>`).join('')
    : '<option value="">No saved casts yet</option>';
}

function saveCurrentCastPreset() {
  const name = document.getElementById('preset-name').value.trim();
  if (!name || cast.length < 4) return alert("Enter a preset name and add at least 4 contestants.");
  const presets = JSON.parse(localStorage.getItem('dr_presets') || '{}');
  presets[name] = { cast, relationships };
  localStorage.setItem('dr_presets', JSON.stringify(presets));
  refreshPresetsDropdown();
  alert(`Saved "${name}"!`);
}

function saveWinnerToHallOfFame(winnerQueen) {
  const presets = JSON.parse(localStorage.getItem('dr_presets') || '{}');
  const hof = presets['All Winners Hall of Fame'] || { cast: [], relationships: [] };
  if (!hof.cast.some(q => q.name === winnerQueen.name)) {
    const cleanQueen = JSON.parse(JSON.stringify(winnerQueen));
    cleanQueen.track = [];
    cleanQueen.fanLove = 0.6;
    hof.cast.push(cleanQueen);
  }
  presets['All Winners Hall of Fame'] = hof;
  localStorage.setItem('dr_presets', JSON.stringify(presets));
  refreshPresetsDropdown();
  alert(`${winnerQueen.name} added to "All Winners Hall of Fame" preset!`);
}

function loadSelectedPreset() {
  const name = document.getElementById('saved-casts-dropdown').value;
  const presets = JSON.parse(localStorage.getItem('dr_presets') || '{}');
  if (!presets[name]) return;
  cast = JSON.parse(JSON.stringify(presets[name].cast));
  relationships = JSON.parse(JSON.stringify(presets[name].relationships || []));
  renderCast();
  renderRelationships();
}

function deleteSelectedPreset() {
  const name = document.getElementById('saved-casts-dropdown').value;
  const presets = JSON.parse(localStorage.getItem('dr_presets') || '{}');
  delete presets[name];
  localStorage.setItem('dr_presets', JSON.stringify(presets));
  refreshPresetsDropdown();
}

/* ---------- NAVIGATION & HEADER BUTTONS ---------- */
function showScreen(id) {
  ['setup-screen', 'episode-screen', 'chart-screen'].forEach(s => document.getElementById(s).classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
  updateHeaderButtons();
}

function updateHeaderButtons() {
  const resumeBtn = document.getElementById('btn-resume-season');
  const onSetup = !document.getElementById('setup-screen').classList.contains('hidden');
  resumeBtn.style.display = (seasonState.active && onSetup) ? 'inline-block' : 'none';
}

function goToSetup() {
  showScreen('setup-screen');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resumeActiveSeason() {
  if (!seasonState.active) return;
  showScreen('episode-screen');
  renderCurrentStep();
}

function openChartScreen() {
  populateChartSeasonSelector();
  renderSelectedSeasonChart();
  showScreen('chart-screen');
}

function closeChartScreen() {
  showScreen(seasonState.active ? 'episode-screen' : 'setup-screen');
}

/* ---------- SEASON ARCHIVE (PAST CHARTS) ---------- */
function getSeasonHistory() {
  return JSON.parse(localStorage.getItem('dr_season_history') || '[]');
}

function archiveCompletedSeason(winnerName) {
  const history = getSeasonHistory();
  const formatLabels = { regular: "Regular Season", allstars: "All Stars", allwinners: "All Winners" };
  const orderedCast = getOrderedRoster(cast, seasonState.eliminated).map(q => ({
    name: q.name,
    track: [...q.track],
    ppe: calculatePPEFromTrack(q.track).toFixed(2)
  }));

  history.unshift({
    id: Date.now(),
    title: `Season ${history.length + 1} (${formatLabels[seasonState.format]}) — Winner: ${winnerName}`,
    date: new Date().toLocaleDateString(),
    episodesCount: seasonState.episode,
    roster: orderedCast
  });

  localStorage.setItem('dr_season_history', JSON.stringify(history));
}

function populateChartSeasonSelector() {
  const sel = document.getElementById('chart-season-selector');
  const history = getSeasonHistory();
  let options = '';

  if (seasonState.active) {
    options += `<option value="current">Current Active Season (Episode ${seasonState.episode})</option>`;
  }

  history.forEach((h, idx) => {
    options += `<option value="hist_${idx}">${h.title} (${h.date})</option>`;
  });

  if (!options) {
    options = `<option value="empty">No seasons played yet</option>`;
  }

  sel.innerHTML = options;
}

function renderSelectedSeasonChart() {
  const val = document.getElementById('chart-season-selector').value;
  const table = document.getElementById('chart-table');
  const meta = document.getElementById('chart-meta');
  const delBtn = document.getElementById('btn-delete-history');

  if (val === 'current') {
    delBtn.style.display = 'none';
    meta.textContent = `Live standings through Episode ${seasonState.episode}`;
    table.innerHTML = buildCurrentSeasonChartHTML();
  } else if (val.startsWith('hist_')) {
    delBtn.style.display = 'inline-block';
    const idx = parseInt(val.split('_')[1], 10);
    const history = getSeasonHistory();
    const record = history[idx];
    if (!record) return;
    meta.textContent = `Archived on ${record.date} • ${record.episodesCount} Episodes`;
    table.innerHTML = buildArchivedChartHTML(record);
  } else {
    delBtn.style.display = 'none';
    meta.textContent = "Start and finish a season to build your Season Archive!";
    table.innerHTML = '';
  }
}

function deleteSelectedHistory() {
  const val = document.getElementById('chart-season-selector').value;
  if (!val.startsWith('hist_')) return;
  const idx = parseInt(val.split('_')[1], 10);
  const history = getSeasonHistory();
  history.splice(idx, 1);
  localStorage.setItem('dr_season_history', JSON.stringify(history));
  populateChartSeasonSelector();
  renderSelectedSeasonChart();
}

/* ---------- SEASON & EPISODE GENERATION ---------- */
function startSeason() {
  if (cast.length < 4) return alert("Add at least 4 contestants to start a season!");
  cast.forEach(q => {
    q.track = [];
    q.fanLove = 0.5;
  });
  seasonState = {
    active: true,
    format: document.getElementById('season-format').value,
    episode: 1,
    step: 0,
    episodesData: [],
    eliminated: [],
    seasonPlaylist: shuffleArray(songPool)
  };
  generateEpisode(1);
  showScreen('episode-screen');
  renderCurrentStep();
}

function activeContestants() {
  return cast.filter(q => !seasonState.eliminated.includes(q.id));
}

function getActiveRelationships(active) {
  const names = new Set(active.map(q => q.name));
  return relationships.filter(r => names.has(r.a) && names.has(r.b));
}

function generateEpisode(epNum) {
  const active = activeContestants();
  const isFinale = active.length <= 3;
  const maxi = isFinale
    ? { title: "Grand Finale Extravaganza", type: "Finale" }
    : MAXI_CHALLENGES[(epNum - 1) % MAXI_CHALLENGES.length];
  const runway = isFinale
    ? "Crowning Eleganza"
    : RUNWAY_THEMES[(epNum - 1) % RUNWAY_THEMES.length];
  const song = seasonState.seasonPlaylist[(epNum - 1) % seasonState.seasonPlaylist.length];

  const lineTemplates = drawUniqueLines(
    epNum === 1 ? DIALOGUE_POOLS.entrances : DIALOGUE_POOLS.checkin,
    active.length
  );
  const entrances = active.map((q, i) => ({
    queen: q,
    text: lineTemplates[i](q, pronounSet(q.pronouns))
  }));

  const miniWinner = pickRandom(active);
  const miniReward = pickRandom(MINI_REWARDS);

  const activeRels = getActiveRelationships(active);
  const featuredRel = activeRels.length ? pickRandom(activeRels) : null;

  const highLookPool = drawUniqueLines(DIALOGUE_POOLS.runwayHigh, active.length);
  const midLookPool = drawUniqueLines(DIALOGUE_POOLS.runwayMid, active.length);
  const lowLookPool = drawUniqueLines(DIALOGUE_POOLS.runwayLow, active.length);

  const rawEntries = active.map((q, idx) => {
    const p = pronounSet(q.pronouns);
    let outfitScore = Math.random();
    let challengeScore = Math.random();
    let relLog = null;

    if (featuredRel && (q.name === featuredRel.a || q.name === featuredRel.b)) {
      if (featuredRel.type === 'Allies') {
        outfitScore = Math.min(1, outfitScore + 0.14);
        challengeScore = Math.min(1, challengeScore + 0.10);
        relLog = `<strong>Alliance Boost:</strong> ${featuredRel.a} and ${featuredRel.b} bounce ideas off each other at the workroom table, elevating both of their <em>${runway}</em> looks.`;
      } else if (featuredRel.type === 'Rivals') {
        challengeScore = Math.max(0, challengeScore - 0.12);
        relLog = `<strong>Rivalry Clash:</strong> ${featuredRel.a} and ${featuredRel.b} trade sharp remarks during rehearsal, creating palpable tension ahead of judging.`;
      } else if (featuredRel.type === 'Showmance') {
        outfitScore = Math.min(1, outfitScore + 0.08);
        challengeScore = Math.max(0, challengeScore - 0.07);
        relLog = `<strong>Showmance Distraction:</strong> ${featuredRel.a} and ${featuredRel.b} spend half of prep flirting at the mirrors instead of running lines.`;
      }
    }

    const outfitDesc = outfitScore > 0.7
      ? highLookPool[idx](p)
      : outfitScore > 0.35
        ? midLookPool[idx](p)
        : lowLookPool[idx](p);

    return { queen: q, outfitScore, challengeScore, outfitDesc, relLog, producerBonus: 0, lsBonus: 0 };
  });

  // Producer choices: Pick 3 varied contestants from the cast (not locked to #1 or dead last) and apply moderate, varied nudges
  let producerChoices = [];
  if (!isFinale) {
    const shuffledCast = shuffleArray(active);
    const q1 = shuffledCast[0];
    const q2 = shuffledCast[1 % shuffledCast.length];
    const q3 = shuffledCast[2 % shuffledCast.length];

    // Varied nudge values so an edit can help someone climb to SAFE/HIGH/WIN or still end in a dramatic lip sync
    const spotlightBoost = 0.08 + (Math.random() * 0.14);
    const underdogBoost = 0.06 + (Math.random() * 0.14);
    const dramaSwing = (Math.random() > 0.45 ? -1 : 1) * (0.08 + Math.random() * 0.12);

    producerChoices = [
      {
        id: 'spotlight',
        label: `Spotlight ${q1.name}'s workroom breakthrough (+Momentum & +Fan Love)`,
        apply: (ep) => {
          const entry = ep.rawEntries.find(e => e.queen.id === q1.id);
          if (entry) entry.producerBonus += spotlightBoost;
          q1.fanLove = Math.min(1, (q1.fanLove || 0.5) + 0.15);
        }
      },
      {
        id: 'underdog',
        label: `Give ${q2.name} a sympathetic underdog edit (+Fan Love & +Comeback grit)`,
        apply: (ep) => {
          const entry = ep.rawEntries.find(e => e.queen.id === q2.id);
          if (entry) {
            entry.producerBonus += underdogBoost;
            entry.lsBonus += 0.22;
          }
          q2.fanLove = Math.min(1, (q2.fanLove || 0.5) + 0.2);
        }
      },
      {
        id: 'drama',
        label: featuredRel
          ? `Stir the pot between ${featuredRel.a} & ${featuredRel.b} (Unpredictable rivalry ripple)`
          : `Give ${q3.name} a bold villain/wildcard edit (Shakes up judging & +Fan buzz)`,
        apply: (ep) => {
          if (featuredRel) {
            ep.rawEntries.forEach(e => {
              if (e.queen.name === featuredRel.a || e.queen.name === featuredRel.b) {
                e.producerBonus += dramaSwing;
                e.queen.fanLove = Math.min(1, (e.queen.fanLove || 0.5) + 0.12);
              }
            });
          } else {
            const entry = ep.rawEntries.find(e => e.queen.id === q3.id);
            if (entry) entry.producerBonus += dramaSwing;
            q3.fanLove = Math.min(1, (q3.fanLove || 0.5) + 0.12);
          }
        }
      }
    ];
  }

  const epObj = {
    epNum, isFinale, active, maxi, runway, song, entrances,
    miniWinner, miniReward, featuredRel, rawEntries,
    producerChoices, selectedChoiceId: null,
    untuckedLine: "",
    dynamicRelShift: null,
    scored: [], win: null, high: [], safe: [], low: [], btm2: [],
    lsWinner: null, eliminatedQueen: null, revealStage: 1, committed: false,
    allStarsManualPickId: null,
    finaleStage: 1, top2: [], thirdPlace: null, winner: null, runnerUp: null, finaleBreakdown: []
  };

  seasonState.episodesData[epNum - 1] = epObj;
  recalculateEpisodeOutcomes(epObj);
  refreshUntuckedText(epObj);

  if (!isFinale && epObj.btm2.length === 2 && Math.random() < 0.35) {
    const q1 = epObj.btm2[0].name;
    const q2 = epObj.safe.length ? epObj.safe[0].name : epObj.win.name;
    if (q1 !== q2 && !relationships.some(r => (r.a === q1 && r.b === q2) || (r.a === q2 && r.b === q1))) {
      epObj.dynamicRelShift = { a: q1, b: q2, type: Math.random() > 0.5 ? 'Rivals' : 'Allies' };
    }
  }
}

function refreshUntuckedText(ep) {
  if (ep.isFinale) return;
  const critiqued = [ep.win, ...ep.high, ...ep.low, ...ep.btm2];
  ep.untuckedLine = pickRandom(DIALOGUE_POOLS.untucked)(critiqued, ep.safe);
}

function recalculateEpisodeOutcomes(ep) {
  ep.rawEntries.forEach(e => {
    e.total = (e.challengeScore * 0.6) + (e.outfitScore * 0.4) + e.producerBonus;
  });

  ep.scored = [...ep.rawEntries].sort((a, b) => b.total - a.total);

  if (ep.isFinale) {
    ep.finaleBreakdown = ep.scored.map(s => {
      const ppe = calculatePPEFromTrack(s.queen.track);
      const ppeNorm = ppe / 5;
      const finalePerf = s.total;
      const fanLove = s.queen.fanLove || 0.5;
      const winsCount = s.queen.track.filter(t => t === 'WIN').length;

      const finaleComposite = (ppeNorm * 0.45) + (finalePerf * 0.35) + (fanLove * 0.20);
      return {
        queen: s.queen,
        ppe: ppe.toFixed(2),
        winsCount,
        outfitDesc: s.outfitDesc,
        fanTier: fanLove >= 0.72 ? "Fan Favorite" : fanLove >= 0.48 ? "Strong Support" : "Divisive",
        finaleComposite
      };
    }).sort((a, b) => b.finaleComposite - a.finaleComposite);

    if (ep.finaleBreakdown.length >= 3) {
      ep.top2 = [ep.finaleBreakdown[0].queen, ep.finaleBreakdown[1].queen];
      ep.thirdPlace = ep.finaleBreakdown[2].queen;
    } else {
      ep.top2 = ep.finaleBreakdown.map(f => f.queen);
      ep.thirdPlace = null;
    }

    const f0 = ep.finaleBreakdown[0];
    const f1 = ep.finaleBreakdown[1];
    const lipSync0 = f0.finaleComposite + (Math.random() * 0.28);
    const lipSync1 = f1.finaleComposite + (Math.random() * 0.28);

    if (lipSync0 >= lipSync1) {
      ep.winner = f0.queen;
      ep.runnerUp = f1.queen;
    } else {
      ep.winner = f1.queen;
      ep.runnerUp = f0.queen;
    }
    return;
  }

  ep.win = ep.scored[0].queen;
  ep.high = ep.scored.length > 4 ? [ep.scored[1].queen] : [];
  ep.btm2 = [ep.scored[ep.scored.length - 2].queen, ep.scored[ep.scored.length - 1].queen];
  ep.low = ep.scored.length > 5 ? [ep.scored[ep.scored.length - 3].queen] : [];
  ep.safe = ep.scored.filter(s => ![ep.win, ...ep.high, ...ep.low, ...ep.btm2].includes(s.queen)).map(s => s.queen);

  const b0Entry = ep.rawEntries.find(e => e.queen.id === ep.btm2[0].id);
  const b1Entry = ep.rawEntries.find(e => e.queen.id === ep.btm2[1].id);
  const lsScore0 = Math.random() + (b0Entry ? b0Entry.lsBonus : 0);
  const lsScore1 = Math.random() + (b1Entry ? b1Entry.lsBonus : 0);

  ep.lsWinner = lsScore0 >= lsScore1 ? ep.btm2[0] : ep.btm2[1];

  if (seasonState.format === 'allwinners') {
    ep.eliminatedQueen = null;
  } else if (seasonState.format === 'allstars' && ep.allStarsManualPickId) {
    ep.eliminatedQueen = ep.btm2.find(q => q.id === ep.allStarsManualPickId) || ep.btm2[1];
  } else {
    ep.eliminatedQueen = ep.lsWinner.id === ep.btm2[0].id ? ep.btm2[1] : ep.btm2[0];
  }
}

function selectProducerChoice(choiceId) {
  const ep = seasonState.episodesData[seasonState.episode - 1];
  if (ep.committed) return;
  ep.rawEntries.forEach(e => { e.producerBonus = 0; e.lsBonus = 0; });
  ep.selectedChoiceId = choiceId;
  const choice = ep.producerChoices.find(c => c.id === choiceId);
  if (choice) choice.apply(ep);
  recalculateEpisodeOutcomes(ep);
  refreshUntuckedText(ep);
  renderCurrentStep();
}

function pickAllStarsLipstick(queenId) {
  const ep = seasonState.episodesData[seasonState.episode - 1];
  if (ep.committed) return;
  ep.allStarsManualPickId = queenId;
  recalculateEpisodeOutcomes(ep);
  renderCurrentStep();
}

/* ---------- UI RENDERING ---------- */
function getStepsForEpisode(ep) {
  if (ep.isFinale) {
    return [
      { title: "Finale Workroom & Reflections", sub: "The finalists look back on their journey." },
      { title: "Final Runway & Solo Verse", sub: `Category: ${ep.runway}` },
      { title: "Top 2 Cut & Lip Sync for the Crown", sub: `Final Song: ${ep.song}` }
    ];
  }
  return [
    { title: ep.epNum === 1 ? "Workroom Entrances" : "Workroom Check-In", sub: "The cast gathers in the workroom." },
    { title: "Mini & Maxi Challenge Announcements", sub: `Maxi: ${ep.maxi.title}` },
    { title: "Workroom Prep & Producer Edit", sub: "Relationships play out—and you shape the episode storyline." },
    { title: `Runway: ${ep.runway}`, sub: "Outfits hit the main stage—and impact the judges' decision." },
    { title: "Judges' Critiques", sub: "Tops and bottoms face the panel." },
    { title: "Untucked Lounge", sub: "Behind the curtain while the judges deliberate." },
    { title: "Results & Lip Sync Reveal", sub: "Three-stage reveal: Placements → Lip Sync → Elimination." },
    { title: "Updated Placement Chart", sub: `Standings & PPE after Episode ${ep.epNum}` }
  ];
}

function renderCurrentStep() {
  const ep = seasonState.episodesData[seasonState.episode - 1];
  const steps = getStepsForEpisode(ep);
  const stepObj = steps[seasonState.step];

  document.getElementById('ep-title').textContent = `Episode ${ep.epNum}: ${stepObj.title}`;
  document.getElementById('ep-subtitle').textContent = stepObj.sub;
  document.getElementById('ep-step-badge').textContent = `Step ${seasonState.step + 1} of ${steps.length}`;
  document.getElementById('btn-back').disabled = (seasonState.episode === 1 && seasonState.step === 0);

  const box = document.getElementById('ep-content');
  const nextBtn = document.getElementById('btn-next');
  nextBtn.textContent = (seasonState.step === steps.length - 1) ? (ep.isFinale ? "Finish Season 👑" : "Next Episode →") : "Continue →";

  if (ep.isFinale) {
    renderFinaleStep(ep, seasonState.step, box);
    return;
  }

  switch (seasonState.step) {
    case 0:
      box.innerHTML = ep.entrances.map(e => `
        <div class="log-entry row" style="align-items:center;">
          <img src="${e.queen.photo}" class="avatar" style="width:52px;height:52px;flex:0 0 52px;margin:0;">
          <div>${e.text}</div>
        </div>
      `).join('');
      break;

    case 1:
      const p = pronounSet(ep.miniWinner.pronouns);
      box.innerHTML = `
        <div class="log-entry">
          <strong>Mini-Challenge Winner:</strong> ${ep.miniWinner.name} takes the quick challenge and wins ${ep.miniReward}!
        </div>
        <div class="log-entry">
          <strong>Maxi-Challenge:</strong> <em>${ep.maxi.title}</em> (${ep.maxi.type}). ${cap(p.sub)} uses ${p.pos} mini-challenge perk to set the tone in the workroom.
        </div>
      `;
      break;

    case 2:
      const relLogEntry = ep.rawEntries.find(e => e.relLog);
      const relHTML = relLogEntry
        ? `<div class="log-entry rel">${relLogEntry.relLog}</div>`
        : `<div class="log-entry">Everyone locks in at their stations, trading playful shade across the tables as the clock ticks down.</div>`;

      const choicesHTML = ep.producerChoices.map(c => `
        <button class="choice-btn ${ep.selectedChoiceId === c.id ? 'selected' : ''}" onclick="selectProducerChoice('${c.id}')">
          ${ep.selectedChoiceId === c.id ? '✅ ' : '🎬 '}${c.label}
        </button>
      `).join('');

      box.innerHTML = `
        ${relHTML}
        <div class="log-entry">Everyone puts the finishing touches on their looks for <strong>${ep.runway}</strong> before heading to the main stage.</div>
        <div class="producer-box">
          <strong style="color:var(--gold); display:block; margin-bottom:6px;">🎬 Producer's Cut — Shape Tonight's Storyline (Optional):</strong>
          ${choicesHTML}
        </div>
      `;
      break;

    case 3:
      box.innerHTML = ep.scored.map(s => `
        <div class="log-entry row" style="align-items:center;">
          <img src="${s.queen.photo}" class="avatar" style="width:52px;height:52px;flex:0 0 52px;margin:0;">
          <div><strong>${s.queen.name}</strong> walks the runway in <em>${s.outfitDesc}</em>.</div>
        </div>
      `).join('');
      break;

    case 4:
      const rivalryInBtm = ep.featuredRel && ep.featuredRel.type === 'Rivals' &&
        ep.btm2.some(q => q.name === ep.featuredRel.a) && ep.btm2.some(q => q.name === ep.featuredRel.b);
      const grudgeNote = rivalryInBtm
        ? `<div class="log-entry rel"><strong>🔥 Rivalry Fallout:</strong> ${ep.featuredRel.a} and ${ep.featuredRel.b} throw each other under the bus during critiques—putting BOTH of them in hot water!</div>`
        : '';

      box.innerHTML = `
        ${grudgeNote}
        <div class="log-entry"><strong>Safe:</strong> ${ep.safe.map(q => q.name).join(', ') || 'None — everyone is critiqued!'}</div>
        <div class="log-entry"><strong>Praise from the Judges:</strong> ${[ep.win, ...ep.high].map(q => q.name).join(' and ')} nailed both the ${ep.maxi.title} and the ${ep.runway} runway.</div>
        <div class="log-entry"><strong>Tough Critiques:</strong> ${[...ep.low, ...ep.btm2].map(q => q.name).join(' and ')} stumbled on pacing and runway execution.</div>
      `;
      break;

    case 5:
      const shiftHTML = ep.dynamicRelShift
        ? `<div class="log-entry rel"><strong>✨ New Dynamic Formed:</strong> After a heated Untucked conversation, <strong>${ep.dynamicRelShift.a}</strong> and <strong>${ep.dynamicRelShift.b}</strong> are now <strong>${ep.dynamicRelShift.type}</strong>!</div>`
        : '';
      box.innerHTML = `
        <div class="log-entry">${ep.untuckedLine}</div>
        ${shiftHTML}
      `;
      break;

    case 6:
      renderThreeCardReveal(ep, box);
      break;

    case 7:
      commitEpisodeResults(ep);
      box.innerHTML = `<div style="overflow-x:auto;"><table>${buildCurrentSeasonChartHTML()}</table></div>`;
      break;
  }
}

function renderThreeCardReveal(ep, box) {
  let elimText = '';
  let lipstickPicker = '';

  if (seasonState.format === 'allwinners') {
    elimText = `Non-Elimination Twist! <strong>${ep.lsWinner.name}</strong> wins the lip sync and blocks a rival next week.`;
  } else if (seasonState.format === 'allstars') {
    elimText = `<strong>${ep.win.name}</strong> pulls the lipstick and eliminates:<br><span style="color:var(--elim); font-weight:800;">${ep.eliminatedQueen.name}</span>!`;
    if (!ep.committed) {
      lipstickPicker = `
        <div style="margin-top:10px; border-top:1px solid var(--border); padding-top:8px;">
          <div style="font-size:0.8rem; color:var(--muted); margin-bottom:6px;">💄 Override Lipstick Choice:</div>
          <div class="row" style="gap:6px;">
            <button class="secondary small" onclick="pickAllStarsLipstick(${ep.btm2[0].id})">Cut ${ep.btm2[0].name}</button>
            <button class="secondary small" onclick="pickAllStarsLipstick(${ep.btm2[1].id})">Cut ${ep.btm2[1].name}</button>
          </div>
        </div>
      `;
    }
  } else {
    elimText = `<strong>${ep.lsWinner.name}</strong> wins the lip sync!<br><span style="color:var(--elim); font-weight:800;">${ep.eliminatedQueen.name}</span> sashays away.`;
  }

  box.innerHTML = `
    <div class="row" style="margin-bottom:10px;">
      <button class="secondary small" onclick="setRevealStage(1)">Card 1: Top & Bottom 2</button>
      <button class="secondary small" onclick="setRevealStage(2)">Card 2: Lip Sync</button>
      <button class="secondary small" onclick="setRevealStage(3)">Card 3: Result</button>
    </div>
    <div class="reveal-grid">
      <div class="reveal-card ${ep.revealStage >= 1 ? 'highlight' : ''}">
        <span class="badge">1. Challenge Results</span>
        <h3>🏆 ${ep.win.name} Wins!</h3>
        <p style="color:var(--btm); font-weight:700;">Up for Elimination:<br>${ep.btm2[0].name} & ${ep.btm2[1].name}</p>
      </div>
      <div class="reveal-card ${ep.revealStage >= 2 ? 'highlight' : 'hidden'}">
        <span class="badge">2. Lip Sync Showdown</span>
        <h3>🎵 ${ep.song}</h3>
        <p>${seasonState.format === 'allstars' ? `${ep.win.name} performs for legacy while ${ep.btm2[0].name} & ${ep.btm2[1].name} await their fate!` : `${ep.btm2[0].name} and ${ep.btm2[1].name} leave everything on the main stage!`}</p>
      </div>
      <div class="reveal-card ${ep.revealStage >= 3 ? 'highlight' : 'hidden'}">
        <span class="badge">3. Final Decision</span>
        <h3>✨ The Verdict</h3>
        <p>${elimText}</p>
        ${lipstickPicker}
      </div>
    </div>
  `;
}

function setRevealStage(stage) {
  const ep = seasonState.episodesData[seasonState.episode - 1];
  ep.revealStage = stage;
  renderCurrentStep();
}

function setFinaleStage(stage) {
  const ep = seasonState.episodesData[seasonState.episode - 1];
  ep.finaleStage = stage;
  renderCurrentStep();
}

function renderFinaleStep(ep, step, box) {
  if (step === 0) {
    box.innerHTML = ep.finaleBreakdown.map(f => `
      <div class="log-entry row" style="align-items:center;">
        <img src="${f.queen.photo}" class="avatar" style="width:52px;height:52px;flex:0 0 52px;margin:0;">
        <div>
          <strong>${f.queen.name}</strong> enters the finale with <strong>${f.winsCount} win(s)</strong> (PPE: <strong>${f.ppe}</strong>) and <em>${f.fanTier}</em> audience reception.
        </div>
      </div>
    `).join('');
  } else if (step === 1) {
    box.innerHTML = ep.finaleBreakdown.map(f => `
      <div class="log-entry"><strong>${f.queen.name}</strong> delivers ${f.outfitDesc} on the Grand Finale runway and crushes ${pronounSet(f.queen.pronouns).pos} solo verse!</div>
    `).join('');
  } else {
    commitEpisodeResults(ep);
    const cutCardHTML = ep.thirdPlace ? `
      <div class="reveal-card highlight">
        <span class="badge">1. Top Two Cut</span>
        <h3>"The Top Two queens of the season are..."</h3>
        <p style="font-size:1.05rem; font-weight:700; color:var(--gold);">${ep.top2[0].name} & ${ep.top2[1].name}</p>
        <p style="color:var(--muted); font-size:0.9rem;">RuPaul turns to <strong>${ep.thirdPlace.name}</strong>: <em>"I'm sorry, my dear, but it is not your time. Please step backstage."</em></p>
      </div>
    ` : '';

    // Only show the final Placement Chart once Card 3 (Crowning) is unlocked!
    const finaleChartHTML = ep.finaleStage >= 3
      ? `<div style="overflow-x:auto;"><table>${buildCurrentSeasonChartHTML()}</table></div>`
      : '';

    box.innerHTML = `
      <div class="row" style="margin-bottom:10px;">
        <button class="secondary small" onclick="setFinaleStage(1)">1. Top 2 Cut</button>
        <button class="secondary small" onclick="setFinaleStage(2)">2. Final Lip Sync</button>
        <button class="secondary small" onclick="setFinaleStage(3)">3. Crowning</button>
      </div>
      <div class="reveal-grid" style="margin-bottom:16px;">
        ${cutCardHTML}
        <div class="reveal-card ${ep.finaleStage >= 2 ? 'highlight' : 'hidden'}">
          <span class="badge">2. Lip Sync for the Crown</span>
          <h3>🎵 ${ep.song}</h3>
          <p><strong>${ep.top2[0].name}</strong> vs. <strong>${ep.top2[1].name}</strong> battle head-to-head for the crown!</p>
        </div>
        <div class="reveal-card ${ep.finaleStage >= 3 ? 'highlight' : 'hidden'}">
          <span class="badge">3. America's Next Drag Superstar</span>
          <h2>👑 ${ep.winner.name}!</h2>
          <p>Runner-Up: <strong>${ep.runnerUp.name}</strong></p>
          <button class="secondary small" onclick='saveWinnerToHallOfFame(${JSON.stringify(ep.winner).replace(/'/g, "&#39;")})'>+ Save Winner to All Winners Cast</button>
        </div>
      </div>
      ${finaleChartHTML}
    `;
  }
}

function commitEpisodeResults(ep) {
  if (ep.committed) return;
  ep.committed = true;

  if (ep.dynamicRelShift) {
    relationships.push(ep.dynamicRelShift);
  }

  if (ep.isFinale) {
    ep.winner.track[ep.epNum - 1] = 'WINNER';
    ep.runnerUp.track[ep.epNum - 1] = 'RUNNERUP';
    if (ep.thirdPlace) ep.thirdPlace.track[ep.epNum - 1] = 'THIRD';
    archiveCompletedSeason(ep.winner.name);
    return;
  }

  ep.win.track[ep.epNum - 1] = 'WIN';
  ep.win.fanLove = Math.min(1, (ep.win.fanLove || 0.5) + 0.12);
  ep.high.forEach(q => {
    q.track[ep.epNum - 1] = 'HIGH';
    q.fanLove = Math.min(1, (q.fanLove || 0.5) + 0.05);
  });
  ep.safe.forEach(q => q.track[ep.epNum - 1] = 'SAFE');
  ep.low.forEach(q => q.track[ep.epNum - 1] = 'LOW');

  if (ep.eliminatedQueen) {
    const survivor = ep.btm2.find(q => q.id !== ep.eliminatedQueen.id);
    survivor.track[ep.epNum - 1] = 'BTM2';
    ep.eliminatedQueen.track[ep.epNum - 1] = 'ELIM';
    seasonState.eliminated.push(ep.eliminatedQueen.id);
  } else {
    ep.btm2.forEach(q => q.track[ep.epNum - 1] = 'BTM2');
  }
}

function getOrderedRoster(rosterList, elimIds) {
  return [
    ...rosterList.filter(q => !elimIds.includes(q.id)).sort((a, b) => {
      const rank = q => q.track.includes('WINNER') ? 0 : q.track.includes('RUNNERUP') ? 1 : q.track.includes('THIRD') ? 2 : 3;
      return rank(a) - rank(b);
    }),
    ...[...elimIds].reverse().map(id => rosterList.find(q => q.id === id)).filter(Boolean)
  ];
}

function buildCurrentSeasonChartHTML() {
  const maxEp = seasonState.episode;
  let head = `<tr><th>Contestant</th>`;
  for (let i = 1; i <= maxEp; i++) head += `<th>Ep ${i}</th>`;
  head += `<th>PPE</th></tr>`;

  const ordered = getOrderedRoster(cast, seasonState.eliminated);
  const rows = ordered.map(q => {
    let row = `<tr><td style="text-align:left; font-weight:700;">${q.name}</td>`;
    for (let i = 0; i < maxEp; i++) {
      const st = q.track[i] || '';
      const label = st === 'THIRD' ? '3RD' : st;
      row += `<td class="${st ? 'st-' + st : ''}">${label}</td>`;
    }
    const ppe = calculatePPEFromTrack(q.track).toFixed(2);
    row += `<td style="font-weight:800; color:var(--gold);">${ppe}</td></tr>`;
    return row;
  }).join('');

  return head + rows;
}

function buildArchivedChartHTML(record) {
  const maxEp = record.episodesCount;
  let head = `<tr><th>Contestant</th>`;
  for (let i = 1; i <= maxEp; i++) head += `<th>Ep ${i}</th>`;
  head += `<th>PPE</th></tr>`;

  const rows = record.roster.map(q => {
    let row = `<tr><td style="text-align:left; font-weight:700;">${q.name}</td>`;
    for (let i = 0; i < maxEp; i++) {
      const st = q.track[i] || '';
      const label = st === 'THIRD' ? '3RD' : st;
      row += `<td class="${st ? 'st-' + st : ''}">${label}</td>`;
    }
    row += `<td style="font-weight:800; color:var(--gold);">${q.ppe}</td></tr>`;
    return row;
  }).join('');

  return head + rows;
}

function nextStep() {
  const ep = seasonState.episodesData[seasonState.episode - 1];
  const steps = getStepsForEpisode(ep);

  if (!ep.isFinale && seasonState.step === 6 && ep.revealStage < 3) {
    ep.revealStage++;
    renderCurrentStep();
    return;
  }

  if (ep.isFinale && seasonState.step === 2 && ep.finaleStage < 3) {
    ep.finaleStage++;
    renderCurrentStep();
    return;
  }

  if (seasonState.step < steps.length - 1) {
    seasonState.step++;
    renderCurrentStep();
  } else if (ep.isFinale) {
    seasonState.active = false;
    goToSetup();
  } else {
    seasonState.episode++;
    seasonState.step = 0;
    generateEpisode(seasonState.episode);
    renderCurrentStep();
  }
}

function prevStep() {
  if (seasonState.step > 0) {
    seasonState.step--;
    renderCurrentStep();
  } else if (seasonState.episode > 1) {
    seasonState.episode--;
    const prevEp = seasonState.episodesData[seasonState.episode - 1];
    seasonState.step = getStepsForEpisode(prevEp).length - 1;
    renderCurrentStep();
  }
}

renderSongTags();
refreshPresetsDropdown();
loadSampleCast();
