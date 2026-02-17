import { RESOURCES, EMOTIONS } from '../utils/constants.js';
import Chart from 'chart.js/auto';

export class Sidebars {
  constructor(world) {
    this.world = world;
    this.leftSidebar = document.getElementById('left-sidebar');
    this.leftContent = document.getElementById('left-sidebar-content');
    this.leftTitle = document.getElementById('left-sidebar-title');
    this.rightSidebar = document.getElementById('right-sidebar');
    this.rightContent = document.getElementById('right-sidebar-content');
    this.selectedEntity = null;
    this.economyChart = null;

    this.setupCloseButtons();
    this.setupOverlayToggles();
    this.initEconomyChart();
  }

  setupCloseButtons() {
    document.querySelectorAll('.sidebar-close').forEach(btn => {
      btn.addEventListener('click', () => {
        const side = btn.dataset.sidebar;
        if (side === 'left') this.leftSidebar.classList.add('hidden');
        else this.rightSidebar.classList.add('hidden');
      });
    });
  }

  setupOverlayToggles() {
    document.querySelectorAll('.overlay-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.classList.toggle('active');
        if (btn.dataset.overlay === 'trade') {
          // Toggle right sidebar for stats
          this.rightSidebar.classList.toggle('hidden');
        }
      });
    });
  }

  initEconomyChart() {
    const ctx = document.getElementById('economy-chart');
    if (!ctx) return;

    this.economyChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          { label: 'Food', data: [], borderColor: '#8bc34a', borderWidth: 1, pointRadius: 0 },
          { label: 'Wood', data: [], borderColor: '#6b4226', borderWidth: 1, pointRadius: 0 },
          { label: 'Stone', data: [], borderColor: '#888', borderWidth: 1, pointRadius: 0 },
          { label: 'Ore', data: [], borderColor: '#a0522d', borderWidth: 1, pointRadius: 0 },
          { label: 'Gold', data: [], borderColor: '#ffd700', borderWidth: 1, pointRadius: 0 },
          { label: 'Rare', data: [], borderColor: '#e040fb', borderWidth: 1, pointRadius: 0 },
        ],
      },
      options: {
        responsive: false,
        animation: false,
        plugins: { legend: { labels: { color: '#aaa', font: { size: 10 } } } },
        scales: {
          x: { display: false },
          y: { ticks: { color: '#888', font: { size: 9 } }, grid: { color: '#222' } },
        },
      },
    });
  }

  showAgentDetails(agent) {
    this.selectedEntity = { type: 'agent', data: agent };
    this.leftTitle.textContent = agent.name;
    this.leftSidebar.classList.remove('hidden');
    this.updateLeftSidebar();
  }

  showSettlementDetails(settlement) {
    this.selectedEntity = { type: 'settlement', data: settlement };
    this.leftTitle.textContent = settlement.name;
    this.leftSidebar.classList.remove('hidden');
    this.updateLeftSidebar();
  }

  updateLeftSidebar() {
    if (!this.selectedEntity) return;
    const { type, data } = this.selectedEntity;

    if (type === 'agent') {
      this.renderAgentPanel(data);
    } else if (type === 'settlement') {
      this.renderSettlementPanel(data);
    }
  }

  renderAgentPanel(a) {
    if (!a.alive) {
      this.leftContent.innerHTML = '<p style="color:#f44">Deceased</p>';
      return;
    }

    const emotionColors = {
      content: '#4a4', hungry: '#f80', threatened: '#f44',
      ambitious: '#48f', angry: '#f00', fearful: '#a4a', happy: '#ff0',
    };

    const needsColors = { survival: '#f44', comfort: '#f80', social: '#4a4', ambition: '#48f' };

    // Sort relationships by trust descending
    const sortedRels = Object.entries(a.relationships)
      .sort((a, b) => b[1].trust - a[1].trust)
      .slice(0, 15);

    // Lineage
    const parent = a.parentId != null ? this.world.agents.find(ag => ag.id === a.parentId) : null;
    const children = (a.childrenIds || []).map(cid => this.world.agents.find(ag => ag.id === cid)).filter(Boolean);

    this.leftContent.innerHTML = `
      <div class="detail-section">
        <h3>Status</h3>
        <div class="stat-bar">
          <label>HP</label>
          <div class="bar"><div class="bar-fill" style="width:${(a.hp/a.maxHp)*100}%;background:#4a4"></div></div>
          <span style="font-size:10px;width:40px">${Math.round(a.hp)}/${a.maxHp}</span>
        </div>
        <div class="stat-bar">
          <label>Hunger</label>
          <div class="bar"><div class="bar-fill" style="width:${a.hunger}%;background:#f80"></div></div>
          <span style="font-size:10px;width:40px">${Math.round(a.hunger)}</span>
        </div>
        <div style="margin-top:4px">
          <span style="font-size:11px;color:${emotionColors[a.emotion]||'#888'}">
            Feeling: ${a.emotion} (${Math.round(a.emotionIntensity*100)}%)
          </span>
        </div>
        <div style="font-size:11px;color:#888;margin-top:2px">
          State: ${a.state} | Role: ${a.role || 'none'} | Age: ${a.age}
        </div>
        ${a.currentThought ? `<div style="font-size:11px;color:#68f;margin-top:2px">Thinking: "${a.currentThought}"</div>` : ''}
        ${a.blessed ? '<div style="color:#ff0;font-size:11px">Blessed</div>' : ''}
      </div>

      <div class="detail-section">
        <h3>Personality</h3>
        <canvas id="personality-radar" width="200" height="160" style="display:block;margin:0 auto"></canvas>
      </div>

      <div class="detail-section">
        <h3>Needs</h3>
        ${Object.entries(a.needs).map(([need, val]) =>
          `<div class="needs-bar">
            <label>${need}</label>
            <div class="bar"><div class="bar-fill" style="width:${val}%;background:${needsColors[need]||'#888'}"></div></div>
            <span style="font-size:10px;width:30px">${Math.round(val)}</span>
          </div>`
        ).join('')}
      </div>

      <div class="detail-section">
        <h3>Combat</h3>
        <div style="font-size:11px;color:#aaa">
          ATK: ${a.attack} | DEF: ${a.defense} | Kills: ${a.kills} | XP: ${a.experience}
        </div>
      </div>

      <div class="detail-section">
        <h3>Inventory (${a.inventoryTotal}/${a.maxInventory})</h3>
        <div class="inventory-grid">
          ${Object.entries(a.inventory).map(([res, amt]) =>
            amt > 0 ? `<div class="inventory-slot">${res}<br><b>${Math.round(amt)}</b></div>` : ''
          ).join('')}
        </div>
      </div>

      <div class="detail-section">
        <h3>Memories (${a.memories.length})</h3>
        <div class="memory-log">
          ${a.memories.slice(-12).reverse().map(m =>
            `<div class="memory-entry ${m.strength > 0.5 ? 'strong' : ''}">
              ${this.formatMemory(m)}
            </div>`
          ).join('')}
        </div>
      </div>

      <div class="detail-section">
        <h3>Relationships</h3>
        <div style="font-size:11px;max-height:120px;overflow-y:auto">
          ${sortedRels.map(([id, rel]) => {
            const other = this.world.agents.find(ag => ag.id === parseInt(id));
            const name = other ? other.name : `Agent #${id}`;
            const label = this.getRelationshipLabel(rel.trust);
            return `<div style="color:${label.color}">${label.icon} ${name}: ${Math.round(rel.trust)} (${rel.interactions} int.) — ${label.text}</div>`;
          }).join('') || '<div style="color:#666">No relationships yet</div>'}
        </div>
      </div>

      <div class="detail-section">
        <h3>Lineage</h3>
        <div class="lineage-info">
          <div>Generation: ${a.generation || 0}</div>
          ${parent ? `<div>Parent: ${parent.name}${parent.alive ? '' : ' (deceased)'}</div>` : '<div>Parent: Unknown (original)</div>'}
          ${children.length > 0
            ? `<div>Children: ${children.map(c => `${c.name}${c.alive ? '' : ' (d)'}`).join(', ')}</div>`
            : '<div>Children: None</div>'}
        </div>
      </div>
    `;

    // Draw personality radar chart
    this.drawPersonalityRadar(a);
  }

  drawPersonalityRadar(a) {
    const canvas = document.getElementById('personality-radar');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const cx = w / 2, cy = h / 2 + 5;
    const radius = 55;

    ctx.clearRect(0, 0, w, h);

    const traits = [
      { key: 'aggression', label: 'AGG', color: '#f44' },
      { key: 'curiosity', label: 'CUR', color: '#48f' },
      { key: 'sociability', label: 'SOC', color: '#4a4' },
      { key: 'greed', label: 'GRD', color: '#fa0' },
      { key: 'caution', label: 'CAU', color: '#a8f' },
    ];
    const n = traits.length;
    const angleStep = (Math.PI * 2) / n;

    // Draw grid rings
    for (let ring = 1; ring <= 4; ring++) {
      const r = (ring / 4) * radius;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.stroke();
    }

    // Draw axes and labels
    for (let i = 0; i < n; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const px = cx + Math.cos(angle) * radius;
      const py = cy + Math.sin(angle) * radius;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.stroke();

      // Labels
      const lx = cx + Math.cos(angle) * (radius + 14);
      const ly = cy + Math.sin(angle) * (radius + 14);
      ctx.fillStyle = traits[i].color;
      ctx.font = '9px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(traits[i].label, lx, ly);
    }

    // Draw data polygon
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const idx = i % n;
      const angle = idx * angleStep - Math.PI / 2;
      const val = a.personality[traits[idx].key] || 0;
      const r = val * radius;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.fillStyle = 'rgba(100, 180, 255, 0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(100, 180, 255, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw data points
    for (let i = 0; i < n; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const val = a.personality[traits[i].key] || 0;
      const r = val * radius;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = traits[i].color;
      ctx.fill();
    }
  }

  formatMemory(m) {
    const str = `(str: ${m.strength.toFixed(2)})`;
    switch (m.type) {
      case 'resource':
        return `Found ${m.data.resource} at (${m.data.x}, ${m.data.z}) ${str}`;
      case 'trade':
        return `Traded ${m.data.gave} for ${m.data.got} with ${m.data.with} ${str}`;
      case 'kill':
        return `Killed ${m.data.target} ${m.data.x != null ? `at (${m.data.x}, ${m.data.z})` : ''} ${str}`;
      case 'attacked':
        return `Danger at (${m.data.x || '?'}, ${m.data.z || '?'}) - ${m.data.target || 'combat'} ${str}`;
      case 'birth':
        return `Had child: ${m.data.childName} ${str}`;
      case 'danger':
        return `Danger zone at (${m.data.x || '?'}, ${m.data.z || '?'}) ${str}`;
      default:
        return `${m.type}: ${JSON.stringify(m.data).slice(0, 50)} ${str}`;
    }
  }

  getRelationshipLabel(trust) {
    if (trust >= 60) return { text: 'Ally', color: '#4f4', icon: '++' };
    if (trust >= 25) return { text: 'Friend', color: '#8c8', icon: '+' };
    if (trust > -25) return { text: 'Neutral', color: '#888', icon: '~' };
    if (trust > -60) return { text: 'Rival', color: '#f84', icon: '-' };
    return { text: 'Enemy', color: '#f44', icon: '--' };
  }

  renderSettlementPanel(s) {
    this.leftContent.innerHTML = `
      <div class="detail-section">
        <h3>Overview</h3>
        <div style="font-size:11px;color:#aaa">
          Population: ${s.population}<br>
          Buildings: ${s.buildings.length}<br>
          Faction: ${s.factionId !== null ? s.factionId : 'Independent'}
        </div>
      </div>

      <div class="detail-section">
        <h3>Resources</h3>
        ${Object.entries(s.resources).map(([res, amt]) =>
          `<div style="font-size:11px;display:flex;justify-content:space-between">
            <span>${res}</span><span>${Math.round(amt)}</span>
          </div>`
        ).join('')}
      </div>

      <div class="detail-section">
        <h3>Prices</h3>
        ${Object.entries(s.prices).map(([res, price]) =>
          `<div style="font-size:11px;display:flex;justify-content:space-between">
            <span>${res}</span><span>${price.toFixed(1)}</span>
          </div>`
        ).join('')}
      </div>

      <div class="detail-section">
        <h3>Buildings</h3>
        <div style="font-size:11px;color:#aaa">
          ${s.buildings.map(b => b.type).join(', ') || 'None'}
        </div>
      </div>
    `;
  }

  renderStatBar(label, value, color) {
    return `<div class="stat-bar">
      <label>${label}</label>
      <div class="bar"><div class="bar-fill" style="width:${value*100}%;background:${color}"></div></div>
      <span style="font-size:10px;width:30px">${(value*100).toFixed(0)}%</span>
    </div>`;
  }

  updateTopBar() {
    const w = this.world;
    const timeIcon = w.isNight ? '🌙' : '☀';
    document.getElementById('clock-icon').textContent = timeIcon;
    document.getElementById('clock-time').textContent =
      `Day ${w.day} - ${w.getSeasonName()} ${w.paused ? '(PAUSED)' : `[${w.simSpeed}x]`}`;
    document.getElementById('population-count').textContent = `Pop: ${w.getPopulation()}`;
    document.getElementById('faction-count').textContent = `Factions: ${w.factions.length}`;

    // Event ticker
    if (w.events.length > 0) {
      document.getElementById('event-ticker').textContent = w.events[0].text;
    }
  }

  updateEconomyChart() {
    if (!this.economyChart) return;
    const w = this.world;
    const resources = Object.values(RESOURCES);
    const labels = w.priceHistory[resources[0]].map((_, i) => i);

    this.economyChart.data.labels = labels;
    resources.forEach((res, i) => {
      this.economyChart.data.datasets[i].data = w.priceHistory[res];
    });
    this.economyChart.update('none');
  }

  updateMarketTicker() {
    const ticker = document.getElementById('market-ticker');
    if (!ticker) return;
    const w = this.world;
    ticker.innerHTML = '<h3 style="font-size:11px;color:#68f;margin-bottom:4px">MARKET PRICES</h3>' +
      Object.entries(w.globalPrices).map(([res, price]) => {
        const history = w.priceHistory[res];
        const prev = history.length > 1 ? history[history.length - 2] : price;
        const change = price - prev;
        const cls = change > 0 ? 'price-up' : change < 0 ? 'price-down' : '';
        const arrow = change > 0 ? '▲' : change < 0 ? '▼' : '—';
        return `<div class="market-item"><span>${res}</span><span class="${cls}">${price.toFixed(1)} ${arrow}</span></div>`;
      }).join('');
  }

  updateRightSidebar() {
    const panel = document.getElementById('stats-panel');
    if (!panel) return;
    const w = this.world;

    const aliveAgents = w.agents.filter(a => a.alive);
    const totalResources = {};
    for (const a of aliveAgents) {
      for (const [res, amt] of Object.entries(a.inventory)) {
        totalResources[res] = (totalResources[res] || 0) + amt;
      }
    }

    panel.innerHTML = `
      <div style="font-size:11px;color:#aaa">
        <div>Alive Agents: ${aliveAgents.length}</div>
        <div>Dead: ${w.agents.length - aliveAgents.length}</div>
        <div>Animals: ${w.animals.filter(a => a.alive).length}</div>
        <div>Buildings: ${w.buildings.length}</div>
        <div>Settlements: ${w.settlements.length}</div>
        <div>Active Fires: ${w.fires.length}</div>
        <div style="margin-top:6px;color:#68f">Global Resources Held:</div>
        ${Object.entries(totalResources).map(([res, amt]) =>
          `<div style="display:flex;justify-content:space-between"><span>${res}</span><span>${Math.round(amt)}</span></div>`
        ).join('')}
      </div>
    `;
  }

  update() {
    this.updateTopBar();
    this.updateLeftSidebar();
    this.updateRightSidebar();
    this.updateMarketTicker();
  }
}
