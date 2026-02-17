import { POWER_TABS } from '../powers/PowerDefinitions.js';
import { createIconCanvas } from './PixelIcons.js';

export class PowerBar {
  constructor() {
    this.selectedPower = null;
    this.selectedTab = 'terrain';
    this.brushSize = 1;
    this.isDragging = false;
    this.onTimeControl = null; // callback for immediate time control execution

    this.toolsContainer = document.getElementById('power-tools');
    this.selectedLabel = document.getElementById('selected-power-label');
    this.tooltipEl = document.getElementById('tooltip');
    this.brushPreview = document.getElementById('brush-preview');
    this.brushPreviewCtx = this.brushPreview.getContext('2d');

    this.setupTabs();
    this.renderTools();
    this.setupBrushSize();
    this.setupKeybinds();
    this.drawBrushPreview();
  }

  setupTabs() {
    const tabs = document.querySelectorAll('.power-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.selectedTab = tab.dataset.tab;
        this.renderTools();
      });
    });
  }

  renderTools() {
    const tabData = POWER_TABS[this.selectedTab];
    if (!tabData) return;

    this.toolsContainer.innerHTML = '';
    for (const power of tabData.powers) {
      const btn = document.createElement('button');
      btn.className = 'power-tool-btn';
      if (this.selectedPower === power.id) btn.classList.add('active');
      const iconCanvas = createIconCanvas(power.id);
      if (iconCanvas) {
        btn.appendChild(iconCanvas);
      } else {
        btn.textContent = power.icon;
      }
      btn.dataset.powerId = power.id;

      btn.addEventListener('click', () => {
        this.selectPower(power.id);
      });

      btn.addEventListener('mouseenter', (e) => {
        this.showTooltip(power.name, power.desc, e);
      });
      btn.addEventListener('mouseleave', () => {
        this.hideTooltip();
      });

      this.toolsContainer.appendChild(btn);
    }
  }

  selectPower(powerId) {
    // Time controls execute immediately and don't stay selected
    if (this.isTimeControl(powerId)) {
      if (this.onTimeControl) {
        this.onTimeControl(powerId);
      }
      // Briefly flash the button active then deactivate
      const btns = this.toolsContainer.querySelectorAll('.power-tool-btn');
      btns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.powerId === powerId);
      });
      setTimeout(() => {
        btns.forEach(btn => btn.classList.remove('active'));
      }, 150);
      return;
    }

    this.selectedPower = this.selectedPower === powerId ? null : powerId;

    // Update button states
    const btns = this.toolsContainer.querySelectorAll('.power-tool-btn');
    btns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.powerId === this.selectedPower);
    });

    // Update label
    if (this.selectedPower) {
      const tab = POWER_TABS[this.selectedTab];
      const power = tab.powers.find(p => p.id === this.selectedPower);
      this.selectedLabel.textContent = power ? power.name : 'No tool selected';
    } else {
      this.selectedLabel.textContent = 'No tool selected';
    }

    // Change cursor
    document.body.style.cursor = this.selectedPower ? 'crosshair' : 'default';
  }

  setupBrushSize() {
    const dots = document.querySelectorAll('.brush-dot');
    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        dots.forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        this.brushSize = parseInt(dot.dataset.size);
        this.drawBrushPreview();
      });
    });
  }

  drawBrushPreview() {
    const ctx = this.brushPreviewCtx;
    const s = 36;
    ctx.clearRect(0, 0, s, s);

    // Draw grid background
    ctx.fillStyle = '#1a1510';
    ctx.fillRect(0, 0, s, s);

    const cx = s / 2;
    const cy = s / 2;
    const r = (this.brushSize / 5) * 14 + 2;

    // Outer glow
    const glow = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r + 4);
    glow.addColorStop(0, 'rgba(180,148,60,0.3)');
    glow.addColorStop(1, 'rgba(180,148,60,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, s, s);

    // Brush circle
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#b4943c';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Fill
    ctx.fillStyle = 'rgba(180,148,60,0.2)';
    ctx.fill();

    // Center dot
    ctx.beginPath();
    ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = '#e8d0a0';
    ctx.fill();
  }

  setupKeybinds() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.selectPower(null);
      }
    });

    document.addEventListener('contextmenu', (e) => {
      if (this.selectedPower) {
        e.preventDefault();
        this.selectPower(null);
      }
    });
  }

  showTooltip(title, desc, event) {
    this.tooltipEl.innerHTML = `<div class="tt-title">${title}</div><div class="tt-desc">${desc}</div>`;
    this.tooltipEl.classList.remove('hidden');
    const rect = event.target.closest('.power-tool-btn').getBoundingClientRect();
    this.tooltipEl.style.left = rect.left + rect.width / 2 - 40 + 'px';
    this.tooltipEl.style.top = rect.top - 50 + 'px';
  }

  hideTooltip() {
    this.tooltipEl.classList.add('hidden');
  }

  isTimeControl(powerId) {
    return powerId && (
      powerId.startsWith('speed_') ||
      powerId === 'pause' ||
      powerId === 'advance_tick' ||
      powerId === 'toggle_daynight' ||
      powerId === 'regen_world' ||
      powerId === 'save_world' ||
      powerId === 'load_world'
    );
  }

  isContinuous(powerId) {
    // Powers that should apply while mouse is held down
    return powerId && (
      powerId.startsWith('paint_') ||
      powerId.startsWith('raise') ||
      powerId.startsWith('lower') ||
      powerId === 'plant_forest' ||
      powerId === 'erode' ||
      powerId === 'place_river' ||
      powerId === 'spawn_berries' ||
      powerId === 'place_ore' ||
      powerId === 'place_crystal' ||
      powerId === 'fertile_soil' ||
      powerId === 'bless_tile' ||
      powerId === 'curse_tile' ||
      powerId.startsWith('drop_')
    );
  }
}
