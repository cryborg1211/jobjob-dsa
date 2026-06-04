// ┌──────────────────────────────────────────────────────────────────┐
// │  app.js — UI / DOM Controller                                    │
// │                                                                  │
// │  Handles all DOM events, screen transitions, and card rendering. │
// │  Imports MatcherEngine for business logic — no DSA code here.    │
// │  Imports MockData for employer profiles and gradients.           │
// └──────────────────────────────────────────────────────────────────┘

import { MatcherEngine } from './Matcher.js';
import { EMPLOYERS, CARD_GRADIENTS } from './MockData.js';

// ═══════════════════════════════════════════════════════════════════
//  STATE
// ═══════════════════════════════════════════════════════════════════

const engine = new MatcherEngine();
let currentEmployerId = null;
let currentJob = { title: '', salary: '', location: '' };
let requiredSkills = ['Python', 'Machine Learning', 'SQL', 'TensorFlow'];
let isAnimating = false;

// ═══════════════════════════════════════════════════════════════════
//  DOM REFS
// ═══════════════════════════════════════════════════════════════════

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ═══════════════════════════════════════════════════════════════════
//  SCREEN NAVIGATION — toggle CSS `hidden` class
// ═══════════════════════════════════════════════════════════════════

function showScreen(id) {
  $$('.screen').forEach(s => s.classList.add('hidden'));
  const target = $(`#${id}`);
  target.classList.remove('hidden');
  // Force reflow for animation restart
  void target.offsetWidth;
  target.style.animation = 'none';
  void target.offsetHeight;
  target.style.animation = '';

  if (id === 'screen-match') spawnParticles();
}

// ═══════════════════════════════════════════════════════════════════
//  SCREEN 1: LOGIN
// ═══════════════════════════════════════════════════════════════════

function handleLogin() {
  currentEmployerId = 'emp_001';
  const emp = EMPLOYERS[currentEmployerId]; // O(1) HashMap
  console.log(`[Auth] ${emp.hrName} @ ${emp.companyName}`);
  showScreen('screen-job');
  renderRequiredSkills();
}

// ═══════════════════════════════════════════════════════════════════
//  SCREEN 2: JOB CREATION — Required skill tag management
// ═══════════════════════════════════════════════════════════════════

function renderRequiredSkills() {
  const container = $('#req-skills-container');
  container.innerHTML = '';

  requiredSkills.forEach((skill, i) => {
    const tag = document.createElement('span');
    tag.className = 'inline-flex items-center gap-1.5 px-3.5 py-2 bg-primary-50 text-primary-700 rounded-lg text-sm font-semibold border border-primary-100';
    tag.innerHTML = `${skill}<svg data-remove="${i}" class="w-3.5 h-3.5 cursor-pointer opacity-60 hover:opacity-100" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>`;
    container.appendChild(tag);
  });

  const addBtn = document.createElement('button');
  addBtn.className = 'inline-flex items-center gap-1 px-3.5 py-2 border-2 border-dashed border-gray-300 rounded-lg text-sm font-medium text-gray-400 hover:border-primary-400 hover:text-primary-500 transition-all';
  addBtn.id = 'btn-add-skill';
  addBtn.innerHTML = `<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>Thêm`;
  container.appendChild(addBtn);
}

function removeSkill(index) {
  requiredSkills.splice(index, 1);
  renderRequiredSkills();
}

function addSkill() {
  const skill = prompt('Nhập kỹ năng yêu cầu:');
  if (skill && skill.trim()) {
    requiredSkills.push(skill.trim());
    renderRequiredSkills();
  }
}

// ═══════════════════════════════════════════════════════════════════
//  Start reviewing — build heap and transition to swipe screen
// ═══════════════════════════════════════════════════════════════════

function handleStartReview() {
  currentJob = {
    title: $('#job-title').value.trim() || 'Data Scientist',
    salary: $('#job-salary').value.trim(),
    location: $('#job-location').value.trim()
  };

  $('#job-context-title').textContent = currentJob.title;

  // Initialize matcher engine — builds MaxHeap O(n log n)
  engine.initialize(requiredSkills);

  showScreen('screen-swipe');
  renderCard();
}

// ═══════════════════════════════════════════════════════════════════
//  SCREEN 3: CANDIDATE CARD — rendered from MaxHeap.peek()
// ═══════════════════════════════════════════════════════════════════

function renderCard() {
  const card = $('#candidate-card');
  const emptyState = $('#empty-state');
  const actions = $('#swipe-actions');
  card.classList.remove('swipe-left', 'swipe-right');

  // Peek at top of heap — O(1)
  const entry = engine.peekNext();

  if (!entry) {
    card.classList.add('hidden');
    actions.classList.add('hidden');
    emptyState.classList.remove('hidden');
    $('#heap-badge').textContent = '0 hồ sơ';
    return;
  }

  card.classList.remove('hidden');
  actions.classList.remove('hidden');
  emptyState.classList.add('hidden');

  const { candidate, score } = entry;
  const { matched, total, matchedSkills } = engine.calculateScore(candidate.skills);
  const matchedSet = new Set(matchedSkills.map(s => s.toLowerCase()));
  const gradient = CARD_GRADIENTS[(candidate.id - 1) % CARD_GRADIENTS.length];

  const scoreBg = score >= 50 ? 'bg-emerald-500' : score >= 25 ? 'bg-amber-500' : 'bg-gray-400';
  const scoreRing = score >= 50 ? 'ring-emerald-200' : score >= 25 ? 'ring-amber-200' : 'ring-gray-200';
  const scoreColor = score >= 50 ? 'text-emerald-600' : score >= 25 ? 'text-amber-600' : 'text-gray-400';

  $('#heap-badge').textContent = `${engine.remaining} hồ sơ`;

  card.innerHTML = `
    <div class="h-40 bg-gradient-to-br ${gradient} relative overflow-hidden">
      <div class="absolute inset-0 opacity-10">
        <svg class="absolute -right-6 -top-6 w-40 h-40 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
      </div>
      <div class="absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1.5 ${scoreBg} ring-2 ${scoreRing} rounded-xl shadow-lg">
        <svg class="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
        <span class="text-white text-xs font-extrabold">${score}%</span>
      </div>
      <div class="absolute bottom-4 left-5 right-5 flex items-end gap-3">
        <div class="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl border border-white/30 flex items-center justify-center shrink-0">
          <span class="text-white font-extrabold text-lg">${candidate.avatar}</span>
        </div>
        <div>
          ${candidate.alreadyLikedJob ? '<div class="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-400/30 backdrop-blur-sm rounded mb-1"><span class="w-1.5 h-1.5 bg-emerald-300 rounded-full"></span><span class="text-white text-[10px] font-bold">Đã quan tâm vị trí này</span></div>' : ''}
          <h3 class="text-white text-lg font-extrabold leading-tight">${candidate.name}</h3>
        </div>
      </div>
    </div>
    <div class="p-5">
      <div class="flex items-center justify-between mb-4">
        <div>
          <p class="font-bold text-gray-900 text-sm">${candidate.university}</p>
          <p class="text-xs text-gray-400">${candidate.experience} kinh nghiệm</p>
        </div>
        <div class="text-right">
          <p class="text-xs font-bold ${scoreColor}">${matched}/${total} kỹ năng</p>
          <p class="text-[10px] text-gray-400">phù hợp</p>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3 mb-5">
        <div class="flex items-center gap-2 px-3 py-2.5 bg-gray-50 rounded-xl">
          <svg class="w-4 h-4 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <span class="text-xs font-semibold text-gray-700">${candidate.expectedSalary}</span>
        </div>
        <div class="flex items-center gap-2 px-3 py-2.5 bg-gray-50 rounded-xl">
          <svg class="w-4 h-4 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
          <span class="text-xs font-semibold text-gray-700">${candidate.university.replace('ĐH ', '')}</span>
        </div>
      </div>
      <div>
        <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Kỹ năng ứng viên</p>
        <div class="flex flex-wrap gap-2">
          ${candidate.skills.map(s => {
            const isMatch = matchedSet.has(s.toLowerCase());
            return isMatch
              ? `<span class="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold ring-1 ring-emerald-200">✓ ${s}</span>`
              : `<span class="px-3 py-1.5 bg-gray-100 text-gray-500 rounded-lg text-xs font-bold">${s}</span>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

// ═══════════════════════════════════════════════════════════════════
//  SWIPE LOGIC — delegates to MatcherEngine
// ═══════════════════════════════════════════════════════════════════

function handleSwipe(direction) {
  if (isAnimating) return;
  isAnimating = true;

  const card = $('#candidate-card');

  // Extract best candidate from heap — O(log n)
  const entry = engine.extractNext();
  if (!entry) { isAnimating = false; return; }

  const { candidate, score } = entry;

  // Animate
  card.classList.add(direction === 'left' ? 'swipe-left' : 'swipe-right');

  console.log(
    `[Swipe ${direction.toUpperCase()}] "${candidate.name}" (${score}%)` +
    ` | liked: ${candidate.alreadyLikedJob} | remaining: ${engine.remaining}`
  );

  setTimeout(() => {
    if (direction === 'right') {
      engine.recordShortlist(entry);

      // Match check: HR likes + candidate already liked this job
      if (candidate.alreadyLikedJob) {
        engine.recordMatch(entry);
        console.log(`[MATCH!] "${candidate.name}" — total: ${engine.stats.matched}`);
        showMatchScreen(candidate, score);
        isAnimating = false;
        return;
      }
    } else if (direction === 'left') {
      engine.recordReject(entry);
    }

    if (direction === 'save') {
      engine.recordShortlist(entry);
    }

    renderCard();
    isAnimating = false;

    const s = engine.stats;
    console.log(`[Stats] Heap: ${s.remaining} | Short: ${s.shortlisted} | Rej: ${s.rejected} | Match: ${s.matched}`);
  }, 450);
}

// ═══════════════════════════════════════════════════════════════════
//  SCREEN 4: MATCH SUCCESS
// ═══════════════════════════════════════════════════════════════════

function showMatchScreen(candidate) {
  const emp = EMPLOYERS[currentEmployerId]; // O(1)
  const initials = candidate.name.split(' ').map(w => w[0]).slice(-2).join('').toUpperCase();

  $('#match-company-initials').textContent = emp.initials;
  $('#match-candidate-initials').textContent = initials;
  $('#match-description').innerHTML =
    `Bạn đã kết nối thành công với ứng viên <span class="text-white font-bold">${candidate.name}</span> cho vị trí <span class="text-emerald-300 font-bold">${currentJob.title}</span>.`;

  showScreen('screen-match');
}

function continueReview() {
  showScreen('screen-swipe');
  renderCard();
}

// ═══════════════════════════════════════════════════════════════════
//  PARTICLES (Match celebration)
// ═══════════════════════════════════════════════════════════════════

function spawnParticles() {
  const container = $('#particles');
  container.innerHTML = '';
  const colors = ['#22c55e', '#4ade80', '#86efac', '#16a34a', '#3b82f6', '#60a5fa'];
  for (let i = 0; i < 24; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.top = 30 + Math.random() * 40 + '%';
    p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    const size = (6 + Math.random() * 8) + 'px';
    p.style.width = size;
    p.style.height = size;
    p.style.animationDelay = Math.random() * 0.8 + 's';
    p.style.animationDuration = (1.2 + Math.random() * 1) + 's';
    container.appendChild(p);
  }
}

// ═══════════════════════════════════════════════════════════════════
//  EVENT DELEGATION — single listener on app container
// ═══════════════════════════════════════════════════════════════════

document.querySelector('.app-container').addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) {
    // Check for skill remove button
    const removeBtn = e.target.closest('[data-remove]');
    if (removeBtn) {
      removeSkill(parseInt(removeBtn.dataset.remove));
      return;
    }
    // Check for add-skill button
    if (e.target.closest('#btn-add-skill')) {
      addSkill();
      return;
    }
    return;
  }

  const action = target.dataset.action;

  switch (action) {
    case 'login':          handleLogin(); break;
    case 'start-review':   handleStartReview(); break;
    case 'swipe-left':     handleSwipe('left'); break;
    case 'swipe-right':    handleSwipe('right'); break;
    case 'swipe-save':     handleSwipe('save'); break;
    case 'continue':       continueReview(); break;
    case 'back-login':     showScreen('screen-login'); break;
    case 'back-job':       showScreen('screen-job'); break;
  }
});

// ═══════════════════════════════════════════════════════════════════
//  EXPOSE TO WINDOW — allows onclick="" in HTML as fallback
//  ES6 modules scope everything; window.X makes it globally callable.
// ═══════════════════════════════════════════════════════════════════

window.handleEmployerLogin = handleLogin;
window.handleStartReview   = handleStartReview;
window.handleSwipe         = handleSwipe;
window.continueReview      = continueReview;
window.showScreen          = showScreen;
window.removeSkill         = removeSkill;
window.addSkill            = addSkill;

// ═══════════════════════════════════════════════════════════════════
//  BOOT
// ═══════════════════════════════════════════════════════════════════

console.log('╔════════════════════════════════════════════════════╗');
console.log('║  JobJob Employer — ES6 Modules + MaxHeap Edition   ║');
console.log('╠════════════════════════════════════════════════════╣');
console.log('║  MockData.js  → candidates, employers, gradients   ║');
console.log('║  MaxHeap.js   → insert O(log n), extract O(log n)  ║');
console.log('║  Matcher.js   → scoring, heap mgmt, history        ║');
console.log('║  app.js       → DOM events, rendering, navigation  ║');
console.log('╚════════════════════════════════════════════════════╝');
