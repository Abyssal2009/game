// AgentSpriteSheet.js — Chibi humanoid drawing routines
// Draws 64x64 frames on a 2048x512 canvas atlas
// 24 columns (animation frames) x 4 rows (body types)
// Color tinting: pure red (255,0,0) = faction clothing, pure green (0,255,0) = hair

const CELL = 64;
const COLS = 24;
const ROWS = 4;

// Body type presets: [torsoW, torsoH, headScale, legLen]
const BODY_TYPES = [
  { torsoW: 14, torsoH: 12, headR: 14, legLen: 8 },  // standard
  { torsoW: 10, torsoH: 14, headR: 13, legLen: 9 },  // slim
  { torsoW: 18, torsoH: 10, headR: 15, legLen: 7 },  // stout
  { torsoW: 12, torsoH: 14, headR: 13, legLen: 10 }, // tall
];

// Skin tone
const SKIN = '#ffe0bd';
const SKIN_DARK = '#e8c9a0';
const OUTLINE = '#3a2a1a';
const EYE_WHITE = '#ffffff';
const EYE_PUPIL = '#2a1a0a';
const MOUTH = '#cc7766';

// Pure tint markers
const CLOTHING_COLOR = 'rgb(255, 0, 0)';
const HAIR_COLOR = 'rgb(0, 255, 0)';

function drawChibiFrame(ctx, ox, oy, body, anim, frame, facingRight) {
  const cx = ox + CELL / 2;
  const baseY = oy + CELL - 4;
  const { torsoW, torsoH, headR, legLen } = body;

  // Compute animation offsets
  let bobY = 0;
  let legPhase = 0;
  let armSwing = 0;
  let panicMark = false;

  if (anim === 'idle') {
    bobY = Math.sin(frame * Math.PI * 0.5) * 1;
  } else if (anim === 'walk') {
    bobY = Math.abs(Math.sin(frame * Math.PI * 0.5)) * 2;
    legPhase = Math.sin(frame * Math.PI * 0.5) * 4;
    armSwing = Math.sin(frame * Math.PI * 0.5) * 3;
  } else if (anim === 'panic') {
    bobY = Math.abs(Math.sin(frame * Math.PI * 0.5)) * 3;
    legPhase = Math.sin(frame * Math.PI * 0.75) * 5;
    armSwing = -6;
    panicMark = true;
  }

  const flip = facingRight ? 1 : -1;
  const feetY = baseY;
  const torsoBot = feetY - legLen - bobY;
  const torsoTop = torsoBot - torsoH;
  const headCY = torsoTop - headR + 4;

  ctx.save();

  // --- Legs (skin) ---
  ctx.fillStyle = SKIN;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  // Left leg
  const leg1X = cx - torsoW * 0.25 * flip;
  ctx.beginPath();
  ctx.roundRect(leg1X - 3, torsoBot - 2, 6, legLen + bobY + legPhase * 0.5, 2);
  ctx.fill();
  ctx.stroke();
  // Right leg
  const leg2X = cx + torsoW * 0.25 * flip;
  ctx.beginPath();
  ctx.roundRect(leg2X - 3, torsoBot - 2, 6, legLen + bobY - legPhase * 0.5, 2);
  ctx.fill();
  ctx.stroke();

  // --- Torso (clothing = tint red) ---
  ctx.fillStyle = CLOTHING_COLOR;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cx - torsoW / 2, torsoTop, torsoW, torsoH + 2, 3);
  ctx.fill();
  ctx.stroke();

  // --- Arms (clothing = tint red) ---
  ctx.fillStyle = CLOTHING_COLOR;
  const armW = 5;
  const armH = torsoH * 0.8;
  // Left arm
  ctx.beginPath();
  ctx.roundRect(cx - torsoW / 2 - armW - 1, torsoTop + 2 + (armSwing > 0 ? armSwing : 0), armW, armH + (panicMark ? -8 : 0), 2);
  ctx.fill();
  ctx.stroke();
  // Right arm
  ctx.beginPath();
  ctx.roundRect(cx + torsoW / 2 + 1, torsoTop + 2 + (armSwing < 0 ? -armSwing : 0), armW, armH + (panicMark ? -8 : 0), 2);
  ctx.fill();
  ctx.stroke();

  // --- Hands (skin circles) ---
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(cx - torsoW / 2 - armW / 2 - 1, torsoTop + 2 + armH + (armSwing > 0 ? armSwing : 0) + (panicMark ? -8 : 0), 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + torsoW / 2 + armW / 2 + 1, torsoTop + 2 + armH + (armSwing < 0 ? -armSwing : 0) + (panicMark ? -8 : 0), 3, 0, Math.PI * 2);
  ctx.fill();

  // --- Head (skin) ---
  ctx.fillStyle = SKIN;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, headCY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // --- Hair (tint green) ---
  ctx.fillStyle = HAIR_COLOR;
  ctx.beginPath();
  ctx.arc(cx, headCY - 2, headR + 1, Math.PI * 1.1, Math.PI * 1.9, false);
  ctx.lineTo(cx + (headR + 3) * flip, headCY + 2);
  ctx.closePath();
  ctx.fill();
  // Hair bangs
  ctx.beginPath();
  ctx.ellipse(cx + 2 * flip, headCY - headR + 2, headR * 0.7, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- Eyes ---
  const eyeX = cx + 4 * flip;
  const eyeY = headCY - 1;
  // White
  ctx.fillStyle = EYE_WHITE;
  ctx.beginPath();
  ctx.ellipse(eyeX, eyeY, 4, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pupil
  ctx.fillStyle = EYE_PUPIL;
  ctx.beginPath();
  ctx.arc(eyeX + 1 * flip, eyeY, 2, 0, Math.PI * 2);
  ctx.fill();
  // Highlight
  ctx.fillStyle = EYE_WHITE;
  ctx.beginPath();
  ctx.arc(eyeX + 2 * flip, eyeY - 1, 0.8, 0, Math.PI * 2);
  ctx.fill();

  // Second eye (partially visible)
  const eye2X = cx - 2 * flip;
  ctx.fillStyle = EYE_WHITE;
  ctx.beginPath();
  ctx.ellipse(eye2X, eyeY, 3, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = EYE_PUPIL;
  ctx.beginPath();
  ctx.arc(eye2X + 0.5 * flip, eyeY, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // --- Mouth ---
  ctx.strokeStyle = MOUTH;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx + 2 * flip, headCY + 5, 2, 0, Math.PI);
  ctx.stroke();

  // --- Panic indicator ---
  if (panicMark && frame % 2 === 0) {
    ctx.fillStyle = '#ffdd00';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.5;
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', cx, headCY - headR - 6);
    ctx.strokeText('!', cx, headCY - headR - 6);
  }

  ctx.restore();
}

export function generateAgentAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = COLS * CELL;   // 1536
  canvas.height = ROWS * CELL;  // 256
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const animations = [
    { name: 'idle', startCol: 0, frames: 4, facingRight: true },
    { name: 'idle', startCol: 4, frames: 4, facingRight: false },
    { name: 'walk', startCol: 8, frames: 4, facingRight: true },
    { name: 'walk', startCol: 12, frames: 4, facingRight: false },
    { name: 'panic', startCol: 16, frames: 4, facingRight: true },
    { name: 'panic', startCol: 20, frames: 4, facingRight: false },
  ];

  for (let row = 0; row < ROWS; row++) {
    const body = BODY_TYPES[row];
    for (const anim of animations) {
      for (let f = 0; f < anim.frames; f++) {
        const col = anim.startCol + f;
        const ox = col * CELL;
        const oy = row * CELL;
        drawChibiFrame(ctx, ox, oy, body, anim.name, f, anim.facingRight);
      }
    }
  }

  return { canvas, cols: COLS, rows: ROWS, cellSize: CELL };
}
