// js/ui.js
export function renderGroups(groups, onEdit, onDelete) {
  const list = document.getElementById('groupsList');
  list.innerHTML = groups.map((g,i) => `
    <div>
      <strong>${g.name}</strong> (<span style="color:${g.color}">■</span>)
      – ${g.players.join(', ')}
      <button data-i="${i}" class="edit">Edit</button>
      <button data-i="${i}" class="del">Delete</button>
    </div>
  `).join('');
  list.querySelectorAll('.edit').forEach(b => b.onclick = () => onEdit(+b.dataset.i));
  list.querySelectorAll('.del').forEach(b => b.onclick = () => onDelete(+b.dataset.i));
}

export function renderCastles(groups) {
  const container = document.getElementById('castleStatus');
  container.innerHTML = groups.map(g => `
    <div class="castle">
      <div class="castle-emoji" style="color:${g.color}">🏰</div>
      <div class="hp-bar">
        <div class="hp-fill" style="width:${g.hp}%"></div>
      </div>
      <p>${g.name} – ${g.hp}/100</p>
    </div>
  `).join('');
}

export function renderActiveOptions(groups) {
  const sel = document.getElementById('activeSelect');
  sel.innerHTML = '<option value="">―</option>' +
    groups.map((g,i) => `<option value="${i}">${g.name}</option>`).join('');
}
