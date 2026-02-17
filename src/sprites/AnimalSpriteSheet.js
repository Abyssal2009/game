// AnimalSpriteSheet.js — Animal silhouette drawing routines
// Draws 64x64 frames on a 768x384 canvas atlas
// 12 columns (animation frames) x 6 rows (animal types)
// All drawn in neutral gray with dark outline — tinted by instanceColor in shader

const CELL = 64;
const COLS = 12;
const ROWS = 6;

const BODY_GRAY = 'rgb(180, 180, 180)';
const OUTLINE = '#2a2a2a';
const DARK_GRAY = 'rgb(140, 140, 140)';

// Animal type order matches ANIMAL_TYPES_ORDER in constants
// Row 0: DEER, Row 1: RABBIT, Row 2: FISH, Row 3: WOLF, Row 4: BEAR, Row 5: DRAGON

function drawDeer(ctx, ox, oy, anim, frame) {
  const cx = ox + CELL / 2;
  const baseY = oy + CELL - 8;
  const bob = anim === 'idle' ? Math.sin(frame * Math.PI * 0.5) * 1 : Math.abs(Math.sin(frame * Math.PI * 0.5)) * 2;
  const legPhase = anim !== 'idle' ? Math.sin(frame * Math.PI * 0.5) * 5 : 0;
  const alertLean = anim === 'alert' ? -3 : 0;

  ctx.save();
  ctx.fillStyle = BODY_GRAY;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;

  // Body (oval)
  ctx.beginPath();
  ctx.ellipse(cx + alertLean, baseY - 18 - bob, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Legs
  const legY = baseY - 10 - bob;
  for (let i = 0; i < 4; i++) {
    const lx = cx - 8 + i * 5 + alertLean;
    const phase = (i % 2 === 0 ? 1 : -1) * legPhase;
    ctx.beginPath();
    ctx.roundRect(lx - 1.5, legY, 3, 12 + phase * 0.3, 1);
    ctx.fill();
    ctx.stroke();
  }

  // Neck
  ctx.beginPath();
  ctx.roundRect(cx + 8 + alertLean, baseY - 30 - bob, 5, 14, 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.ellipse(cx + 12 + alertLean, baseY - 32 - bob, 6, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Antlers
  ctx.strokeStyle = DARK_GRAY;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx + 10 + alertLean, baseY - 36 - bob);
  ctx.lineTo(cx + 6, baseY - 46 - bob);
  ctx.lineTo(cx + 3, baseY - 42 - bob);
  ctx.moveTo(cx + 6, baseY - 46 - bob);
  ctx.lineTo(cx + 9, baseY - 50 - bob);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 14 + alertLean, baseY - 36 - bob);
  ctx.lineTo(cx + 18, baseY - 45 - bob);
  ctx.lineTo(cx + 21, baseY - 42 - bob);
  ctx.stroke();

  // Eye
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(cx + 14 + alertLean, baseY - 33 - bob, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawRabbit(ctx, ox, oy, anim, frame) {
  const cx = ox + CELL / 2;
  const baseY = oy + CELL - 8;
  const bob = anim === 'idle' ? Math.sin(frame * Math.PI * 0.5) * 1 : Math.abs(Math.sin(frame * Math.PI * 0.5)) * 3;
  const hop = anim === 'alert' ? 4 : 0;

  ctx.save();
  ctx.fillStyle = BODY_GRAY;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;

  // Body (round)
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 14 - bob - hop, 10, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Legs (small)
  ctx.beginPath();
  ctx.ellipse(cx - 5, baseY - 4 - bob, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx + 5, baseY - 4 - bob, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.arc(cx + 6, baseY - 22 - bob - hop, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ears (long)
  ctx.beginPath();
  ctx.ellipse(cx + 3, baseY - 38 - bob - hop, 3, 10, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx + 9, baseY - 37 - bob - hop, 3, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner ears
  ctx.fillStyle = '#ffcccc';
  ctx.beginPath();
  ctx.ellipse(cx + 3, baseY - 38 - bob - hop, 1.5, 6, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 9, baseY - 37 - bob - hop, 1.5, 5.5, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Tail
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(cx - 10, baseY - 14 - bob - hop, 3, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(cx + 9, baseY - 23 - bob - hop, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx + 10, baseY - 24 - bob - hop, 0.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFish(ctx, ox, oy, anim, frame) {
  const cx = ox + CELL / 2;
  const cy = oy + CELL / 2;
  const wiggle = Math.sin(frame * Math.PI * 0.5) * 2;

  ctx.save();
  ctx.fillStyle = BODY_GRAY;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;

  // Body
  ctx.beginPath();
  ctx.ellipse(cx, cy + wiggle * 0.5, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tail
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy + wiggle * 0.5);
  ctx.lineTo(cx - 24, cy - 8 + wiggle);
  ctx.lineTo(cx - 24, cy + 8 + wiggle);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dorsal fin
  ctx.fillStyle = DARK_GRAY;
  ctx.beginPath();
  ctx.moveTo(cx - 2, cy - 7 + wiggle * 0.5);
  ctx.lineTo(cx + 4, cy - 14 + wiggle * 0.3);
  ctx.lineTo(cx + 8, cy - 7 + wiggle * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eye
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx + 10, cy - 2 + wiggle * 0.5, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(cx + 11, cy - 2 + wiggle * 0.5, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawWolf(ctx, ox, oy, anim, frame) {
  const cx = ox + CELL / 2;
  const baseY = oy + CELL - 6;
  const bob = anim === 'idle' ? Math.sin(frame * Math.PI * 0.5) * 1 : Math.abs(Math.sin(frame * Math.PI * 0.5)) * 2;
  const legPhase = anim !== 'idle' ? Math.sin(frame * Math.PI * 0.5) * 5 : 0;
  const lunge = anim === 'alert' ? 4 : 0;

  ctx.save();
  ctx.fillStyle = BODY_GRAY;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;

  // Body
  ctx.beginPath();
  ctx.ellipse(cx - lunge * 0.5, baseY - 18 - bob, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Legs
  const legY = baseY - 10 - bob;
  for (let i = 0; i < 4; i++) {
    const lx = cx - 9 + i * 6 - lunge * 0.5;
    const phase = (i % 2 === 0 ? 1 : -1) * legPhase;
    ctx.beginPath();
    ctx.roundRect(lx - 2, legY, 4, 12 + phase * 0.3, 1);
    ctx.fill();
    ctx.stroke();
  }

  // Bushy tail
  ctx.fillStyle = DARK_GRAY;
  ctx.beginPath();
  ctx.ellipse(cx - 18, baseY - 22 - bob, 6, 4, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = BODY_GRAY;
  ctx.beginPath();
  ctx.ellipse(cx + 14 + lunge, baseY - 22 - bob, 8, 6, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snout
  ctx.beginPath();
  ctx.ellipse(cx + 22 + lunge, baseY - 20 - bob, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pointed ears
  ctx.fillStyle = BODY_GRAY;
  ctx.beginPath();
  ctx.moveTo(cx + 10 + lunge, baseY - 27 - bob);
  ctx.lineTo(cx + 8 + lunge, baseY - 36 - bob);
  ctx.lineTo(cx + 14 + lunge, baseY - 28 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 16 + lunge, baseY - 27 - bob);
  ctx.lineTo(cx + 16 + lunge, baseY - 35 - bob);
  ctx.lineTo(cx + 20 + lunge, baseY - 27 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eye
  ctx.fillStyle = '#cc3300';
  ctx.beginPath();
  ctx.arc(cx + 16 + lunge, baseY - 23 - bob, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(cx + 16.5 + lunge, baseY - 23 - bob, 1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBear(ctx, ox, oy, anim, frame) {
  const cx = ox + CELL / 2;
  const baseY = oy + CELL - 4;
  const bob = anim === 'idle' ? Math.sin(frame * Math.PI * 0.5) * 1 : Math.abs(Math.sin(frame * Math.PI * 0.5)) * 2;
  const legPhase = anim !== 'idle' ? Math.sin(frame * Math.PI * 0.5) * 4 : 0;
  const rear = anim === 'alert' ? -6 : 0;

  ctx.save();
  ctx.fillStyle = BODY_GRAY;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;

  // Body (stocky)
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 20 - bob + rear * 0.3, 18, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Legs (thick)
  const legY = baseY - 10 - bob;
  for (let i = 0; i < 4; i++) {
    const lx = cx - 10 + i * 7;
    const phase = (i % 2 === 0 ? 1 : -1) * legPhase;
    ctx.beginPath();
    ctx.roundRect(lx - 3, legY + rear * (i < 2 ? 0.5 : 0), 6, 12 + phase * 0.3 - rear * (i < 2 ? 0.3 : 0), 2);
    ctx.fill();
    ctx.stroke();
  }

  // Head
  ctx.beginPath();
  ctx.arc(cx + 12, baseY - 30 - bob + rear, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rounded ears
  ctx.beginPath();
  ctx.arc(cx + 6, baseY - 38 - bob + rear, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 18, baseY - 38 - bob + rear, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snout
  ctx.fillStyle = DARK_GRAY;
  ctx.beginPath();
  ctx.ellipse(cx + 18, baseY - 28 - bob + rear, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Nose
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(cx + 21, baseY - 28 - bob + rear, 2, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  ctx.beginPath();
  ctx.arc(cx + 14, baseY - 32 - bob + rear, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawDragon(ctx, ox, oy, anim, frame) {
  const cx = ox + CELL / 2;
  const baseY = oy + CELL - 4;
  const bob = anim === 'idle' ? Math.sin(frame * Math.PI * 0.5) * 1.5 : Math.abs(Math.sin(frame * Math.PI * 0.5)) * 2;
  const legPhase = anim !== 'idle' ? Math.sin(frame * Math.PI * 0.5) * 4 : 0;
  const wingFlap = Math.sin(frame * Math.PI * 0.5) * (anim === 'alert' ? 10 : 5);

  ctx.save();
  ctx.fillStyle = BODY_GRAY;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;

  // Wings
  ctx.fillStyle = DARK_GRAY;
  ctx.beginPath();
  ctx.moveTo(cx - 4, baseY - 28 - bob);
  ctx.lineTo(cx - 20, baseY - 40 - bob - wingFlap);
  ctx.lineTo(cx - 24, baseY - 30 - bob - wingFlap * 0.5);
  ctx.lineTo(cx - 16, baseY - 24 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 4, baseY - 28 - bob);
  ctx.lineTo(cx + 14, baseY - 42 - bob - wingFlap);
  ctx.lineTo(cx + 20, baseY - 32 - bob - wingFlap * 0.5);
  ctx.lineTo(cx + 10, baseY - 24 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body
  ctx.fillStyle = BODY_GRAY;
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 18 - bob, 14, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tail
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 12, baseY - 16 - bob);
  ctx.quadraticCurveTo(cx - 22, baseY - 10 - bob, cx - 26, baseY - 18 - bob);
  ctx.stroke();
  // Tail spikes
  ctx.lineWidth = 1.5;
  ctx.fillStyle = DARK_GRAY;
  ctx.beginPath();
  ctx.moveTo(cx - 24, baseY - 16 - bob);
  ctx.lineTo(cx - 28, baseY - 22 - bob);
  ctx.lineTo(cx - 22, baseY - 18 - bob);
  ctx.closePath();
  ctx.fill();

  // Legs
  ctx.fillStyle = BODY_GRAY;
  const legY = baseY - 10 - bob;
  for (let i = 0; i < 2; i++) {
    const lx = cx - 4 + i * 8;
    const phase = (i % 2 === 0 ? 1 : -1) * legPhase;
    ctx.beginPath();
    ctx.roundRect(lx - 3, legY, 6, 12 + phase * 0.3, 2);
    ctx.fill();
    ctx.stroke();
  }

  // Neck + head
  ctx.beginPath();
  ctx.roundRect(cx + 8, baseY - 34 - bob, 6, 12, 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx + 12, baseY - 36 - bob, 8, 6, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Horns
  ctx.strokeStyle = DARK_GRAY;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx + 8, baseY - 40 - bob);
  ctx.lineTo(cx + 4, baseY - 50 - bob);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 16, baseY - 40 - bob);
  ctx.lineTo(cx + 20, baseY - 49 - bob);
  ctx.stroke();

  // Back spikes
  ctx.fillStyle = DARK_GRAY;
  for (let i = 0; i < 4; i++) {
    const sx = cx - 8 + i * 5;
    ctx.beginPath();
    ctx.moveTo(sx - 2, baseY - 26 - bob);
    ctx.lineTo(sx, baseY - 32 - bob);
    ctx.lineTo(sx + 2, baseY - 26 - bob);
    ctx.closePath();
    ctx.fill();
  }

  // Eye
  ctx.fillStyle = '#ff3300';
  ctx.beginPath();
  ctx.arc(cx + 16, baseY - 37 - bob, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(cx + 16.5, baseY - 37 - bob, 1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

const DRAW_FUNCTIONS = [drawDeer, drawRabbit, drawFish, drawWolf, drawBear, drawDragon];

export function generateAnimalAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = COLS * CELL;   // 768
  canvas.height = ROWS * CELL;  // 384
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const animations = [
    { name: 'idle', startCol: 0, frames: 4 },
    { name: 'walk', startCol: 4, frames: 4 },
    { name: 'alert', startCol: 8, frames: 4 },
  ];

  for (let row = 0; row < ROWS; row++) {
    const drawFn = DRAW_FUNCTIONS[row];
    for (const anim of animations) {
      for (let f = 0; f < anim.frames; f++) {
        const col = anim.startCol + f;
        const ox = col * CELL;
        const oy = row * CELL;
        drawFn(ctx, ox, oy, anim.name, f);
      }
    }
  }

  return { canvas, cols: COLS, rows: ROWS, cellSize: CELL };
}

// Export the row order so other modules can map type -> row
export const ANIMAL_ROW_ORDER = ['deer', 'rabbit', 'fish', 'wolf', 'bear', 'dragon'];
