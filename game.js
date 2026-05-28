// js/game.js
import { parseOperand, gcd, lcm, simplifyFrac } from './utils.js';
import { renderGroups, renderCastles, renderActiveOptions } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
  // DOM references for settings toggle
  const toggleBtn = document.getElementById('toggleConfig');
  const configPanel = document.getElementById('configPanel');
  // Toggle visibility of settings panel
  toggleBtn.addEventListener('click', e => {
    e.stopPropagation();
    configPanel.classList.toggle('hidden');
  });
  // Hide panel when clicking outside
  document.body.addEventListener('click', () => configPanel.classList.add('hidden'));
  configPanel.addEventListener('click', e => e.stopPropagation());

  // State
  let groups = [], editing = null;
  let correctAns = null, pointsEarned = 0;

  // DOM references for game logic
  const castleName     = document.getElementById('castleName');
  const playersInput   = document.getElementById('playersInput');
  const castleColor    = document.getElementById('castleColor');
  const addGroupBtn    = document.getElementById('addGroup');
  const timeSelect     = document.getElementById('timeSelect');
  const pointsSelect   = document.getElementById('pointsSelect');
  const activeSelect   = document.getElementById('activeSelect');
  const opType         = document.getElementById('opType');
  const operand1       = document.getElementById('operand1');
  const operand2       = document.getElementById('operand2');
  const startBtn       = document.getElementById('startBtn');
  const questionText   = document.getElementById('questionText');
  const answerInput    = document.getElementById('answerInput');
  const submitBtn      = document.getElementById('submitBtn');
  const feedback       = document.getElementById('feedback');
  const pointsEarnedEl = document.getElementById('pointsEarned');
  const allocSlider    = document.getElementById('allocSlider');
  const atkVal         = document.getElementById('atkVal');
  const defVal         = document.getElementById('defVal');
  const confirmAlloc   = document.getElementById('confirmAllocation');
  const summaryList    = document.getElementById('summaryList');

  // Helpers
  function updateAll() {
    renderGroups(groups, onEdit, onDelete);
    renderCastles(groups);
    renderActiveOptions(groups);
  }
  function onEdit(i) {
    editing = i;
    castleName.value   = groups[i].name;
    playersInput.value = groups[i].players.join(', ');
    castleColor.value  = groups[i].color;
    addGroupBtn.textContent = 'Update Castle';
  }
  function onDelete(i) {
    groups.splice(i,1);
    if (editing === i) editing = null;
    addGroupBtn.textContent = 'Add Castle';
    updateAll();
  }

  // Castle setup
  addGroupBtn.addEventListener('click', () => {
    const n  = castleName.value.trim();
    const ps = playersInput.value.split(',').map(s => s.trim()).filter(Boolean);
    const c  = castleColor.value;
    if (!n || !ps.length) return;
    if (editing === null) {
      groups.push({ name: n, players: ps, color: c, hp: 100 });
    } else {
      groups[editing] = { ...groups[editing], name: n, players: ps, color: c };
      editing = null;
    }
    castleName.value = '';
    playersInput.value = '';
    castleColor.value = '#4caf50';
    addGroupBtn.textContent = 'Add Castle';
    updateAll();
  });

  // Question flow
  opType.addEventListener('change', () => {
    operand2.disabled = opType.value === 'Simplify';
  });
  startBtn.addEventListener('click', () => {
    const type = opType.value;
    const a = operand1.value.trim();
    const b = operand2.value.trim();
    if (!a || (type !== 'Simplify' && !b)) return;
    questionText.textContent = type === 'Simplify' ? `Simplify ${a}` : `${a} ${type} ${b}`;
    try {
      if (['Sum','Subtract','Multiply','Divide'].includes(type)) {
        const x = parseOperand(a), y = parseOperand(b);
        correctAns = type === 'Sum' ? x + y : type === 'Subtract' ? x - y : type === 'Multiply' ? x * y : x / y;
      } else if (['LCM','GCF'].includes(type)) {
        const x = parseOperand(a), y = parseOperand(b);
        correctAns = type === 'LCM' ? lcm(x, y) : gcd(x, y);
      } else {
        correctAns = simplifyFrac(a);
      }
    } catch {
      correctAns = null;
    }
    feedback.textContent = '';
    answerInput.value = '';
    pointsEarned = 0;
    pointsEarnedEl.textContent = '0';
    allocSlider.max = 0;
    allocSlider.value = 0;
    atkVal.textContent = '0';
    defVal.textContent = '0';
  });
  submitBtn.addEventListener('click', () => {
    const u = answerInput.value.trim();
    let ok = false;
    if (typeof correctAns === 'number') {
      ok = Math.abs(parseOperand(u) - correctAns) < 1e-6;
    } else {
      ok = u.replace(/,/g,'') === correctAns;
    }
    if (ok) {
      pointsEarned = Number(pointsSelect.value);
      feedback.textContent = 'Correct!';
      feedback.className = 'correct';
    } else {
      pointsEarned = 0;
      feedback.textContent = `Wrong! Ans: ${correctAns}`;
      feedback.className = 'wrong';
    }
    pointsEarnedEl.textContent = pointsEarned;
    allocSlider.max = pointsEarned;
    allocSlider.value = Math.floor(pointsEarned / 2);
    allocSlider.dispatchEvent(new Event('input'));
  });

  // Allocation slider
  allocSlider.addEventListener('input', e => {
    const atk = +e.target.value;
    atkVal.textContent = atk;
    defVal.textContent = pointsEarned - atk;
  });

  // Confirm allocation
  confirmAlloc.addEventListener('click', () => {
    const idx = activeSelect.value;
    if (idx === '') return;
    const atk = +atkVal.textContent;
    const def = +defVal.textContent;
    groups[idx].hp = Math.min(100, groups[idx].hp + def);
    groups.forEach((g, i) => {
      if (i != idx) g.hp = Math.max(0, g.hp - atk);
    });
    updateAll();
  });

  // Initial render
  updateAll();
});
