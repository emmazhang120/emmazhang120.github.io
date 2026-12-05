// Keyboard fingerprints, frosted-glass edition.
const EN = {e:12.7,t:9.1,a:8.2,o:7.5,i:7.0,n:6.7,s:6.3,h:6.1,r:6.0,d:4.3,l:4.0,c:2.8,u:2.8,m:2.4,w:2.4,f:2.2,g:2.0,y:2.0,p:1.9,b:1.5,v:1.0,k:0.8,j:0.15,x:0.15,q:0.1,z:0.07};
const DE = {e:16.4,n:9.8,i:7.6,s:7.3,r:7.0,a:6.5,t:6.2,d:5.1,h:4.8,u:4.2,l:3.4,c:3.1,g:3.0,m:2.5,o:2.5,b:1.9,w:1.9,f:1.7,k:1.4,z:1.1,p:0.8,v:0.7,'ä':0.5,'ü':0.6,'ö':0.3,'ß':0.3,j:0.27,y:0.04,x:0.03,q:0.02};

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const EXTRA = [['ü', 0], ['ö', 1], ['ä', 1], ['ß', 2]];
const ALL = ROWS.join('') + 'äöüß';
const TABS = [['en','English'], ['de','Deutsch (ü ö ä ß)'], ['me','My typing']];
const PLACEHOLDER = 'Type on your own keyboard to see your own data!';

const INK = [26, 32, 48];
const BLUE = [50, 110, 255];
const RED = [255, 54, 70];
const MAGENTA = [214, 40, 150];
const RED_AT = 4;
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';

const KS = 54, GAP = 8, X0 = 44, Y0 = 150;

let mode = 'en';
let history = [];
let tabRects = [];
let prints = [];
let bg;
let sc = 1;

function setup() {
  createCanvas(windowWidth, windowHeight);
  for (let i = 0; i < 9; i++) prints.push(makePrint(i));
  makeBg();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  makeBg();
}

// plain light background (no grid)
function makeBg() {
  bg = createGraphics(width, height);
  bg.background(241, 245, 248);
}

function getMine() {
  const m = {};
  for (const ch of history) {
    const k = ch.toLowerCase();
    if (ALL.includes(k)) m[k] = (m[k] || 0) + 1;
  }
  return m;
}

// ---------- fingerprint patterns ----------
function makePrint(style) {
  const g = createGraphics(100, 130);
  g.translate(50, 65);
  g.noFill();
  g.stroke(255);
  g.strokeWeight(3.4);
  g.drawingContext.beginPath();
  g.drawingContext.ellipse(0, 0, 48, 63, 0, 0, TWO_PI);
  g.drawingContext.clip();
  g.drawingContext.setLineDash([22, 3.5]);
  const S = 9;

  if (style === 0) {
    for (let r = 3; r < 90; r += S) g.ellipse(0, 0, r * 1.4, r * 1.9);
  } else if (style === 1) {
    for (let r = 4; r < 140; r += S) g.arc(0, 62, r * 1.7, r * 1.5, PI, TWO_PI);
  } else if (style === 2) {
    for (let k = 0; k < 10; k++) {
      const w = 6 + k * 7, cy = 25 - k * 7;
      g.beginShape();
      g.vertex(-w, 80);
      for (let a = PI; a <= TWO_PI + 0.01; a += 0.2) g.vertex(cos(a) * w, cy + sin(a) * w * 1.2);
      g.vertex(w, 80);
      g.endShape();
    }
  } else if (style === 3) {
    for (let k = -90; k < 90; k += S) {
      g.beginShape();
      for (let x = -55; x <= 55; x += 4) g.vertex(x, k + 12 * sin(x * 0.07 + k * 0.04));
      g.endShape();
    }
  } else if (style === 4) {
    for (let r = 8; r < 180; r += S) g.ellipse(-45, 55, r * 2, r * 2);
  } else if (style === 5) {
    spiral(g);
  } else if (style === 6) {
    g.push(); g.translate(0, -16); spiral(g); g.pop();
    g.push(); g.translate(0, 16); g.rotate(PI); spiral(g); g.pop();
  } else if (style === 7) {
    for (let k = -110; k < 110; k += S) {
      g.beginShape();
      for (let y = -70; y <= 70; y += 4) g.vertex(k + y * 0.35 + 9 * sin(y * 0.05 + k * 0.03), y);
      g.endShape();
    }
  } else {
    for (let r = 3; r < 90; r += S) g.ellipse(r * 0.12, -r * 0.05, r * 1.4, r * 1.9);
  }
  return g;
}

function spiral(g) {
  g.beginShape();
  for (let t = 0; t < 60; t += 0.15) g.vertex(cos(t) * t * 1.2, sin(t) * t * 1.5);
  g.endShape();
}

function hash(a, b) {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function drawPrint(cx, cy, ch, i, col) {
  const cc = ch.charCodeAt(0);
  const style = (Math.floor(hash(cc, 0) * 9) + i * 4) % 9;
  const dx = (hash(cc, i + 10) - 0.5) * 16;
  const dy = (hash(cc, i + 20) - 0.5) * 14;
  const rot = (hash(cc, i + 30) - 0.5) * 1.4;
  const w = 32 + hash(cc, i + 40) * 10;
  push();
  translate(cx + dx, cy + dy);
  rotate(rot);
  imageMode(CENTER);
  tint(col[0], col[1], col[2], 215);
  image(prints[style], 0, 0, w, w * 1.3);
  noTint();
  pop();
}

// ---------- glass helpers ----------
function pathRound(x, y, w, h, r) {
  const c = drawingContext;
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
}

function glow(cx, cy, rad, col, a) {
  const c = drawingContext;
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, rad);
  g.addColorStop(0, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + a + ')');
  g.addColorStop(1, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0)');
  c.save();
  c.fillStyle = g;
  c.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  c.restore();
}

// frosted glass tile: soft shadow, translucent body, top highlight, white rim
function glass(x, y, w, h, r, alpha, tintCol, tintA, rimCol, rimW) {
  const c = drawingContext;
  c.save();
  c.shadowColor = 'rgba(40,60,100,0.20)';
  c.shadowBlur = 16;
  c.shadowOffsetY = 6;
  noStroke();
  fill(255, 255, 255, alpha);
  rect(x, y, w, h, r);
  c.restore();

  if (tintCol) {
    noStroke();
    fill(tintCol[0], tintCol[1], tintCol[2], tintA);
    rect(x, y, w, h, r);
  }

  c.save();
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0.75)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.08)');
  g.addColorStop(1, 'rgba(255,255,255,0.30)');
  c.fillStyle = g;
  pathRound(x, y, w, h, r);
  c.fill();
  c.restore();

  noFill();
  if (rimCol) stroke(rimCol[0], rimCol[1], rimCol[2], 255);
  else stroke(255, 255, 255, 230);
  strokeWeight(rimW || 1.5);
  rect(x, y, w, h, r);
}

function mixCol(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function rampColor(t) {
  return lerpColor(color(BLUE[0], BLUE[1], BLUE[2]), color(MAGENTA[0], MAGENTA[1], MAGENTA[2]), t);
}

// ---------- data ----------
function getData(mine) {
  return mode === 'en' ? EN : mode === 'de' ? DE : mine;
}

function getCounts(mine) {
  if (mode === 'me') return mine;
  const d = getData(mine);
  const mx = Math.max(...Object.values(d));
  const c = {};
  for (const k in d) c[k] = Math.round(Math.pow(d[k] / mx, 0.6) * 6);
  return c;
}

function rowKeys(ri, mine) {
  const s = ROWS[ri].split('');
  for (const [ch, r] of EXTRA) {
    if (r === ri && (mode === 'de' || (mode === 'me' && (mine[ch] || 0) > 0))) s.push(ch);
  }
  return s;
}

// ---------- draw ----------
function draw() {
  image(bg, 0, 0);
  sc = min(width / 1000, height / 560);
  scale(sc);
  const mx_ = mouseX / sc, my_ = mouseY / sc;
  const mine = getMine();

  // title
  noStroke();
  fill(INK[0], INK[1], INK[2]);
  textFont(SANS);
  textStyle(BOLD);
  textAlign(LEFT, BASELINE);
  textSize(32);
  text('Which keys get pressed the most?', X0, 60);
  textStyle(NORMAL);

  // tabs: glass pills
  tabRects = [];
  let tx = X0;
  textSize(15);
  for (const [m, t] of TABS) {
    const w = textWidth(t) + 32;
    const r = { m, x: tx, y: 78, w, h: 34 };
    tabRects.push(r);
    const over = mx_ > r.x && mx_ < r.x + r.w && my_ > r.y && my_ < r.y + r.h;
    const active = mode === m;
    glass(r.x, r.y, w, r.h, 17, active ? 235 : over ? 150 : 90, active ? BLUE : null, 28, active ? BLUE : null, active ? 1.5 : 1.2);
    noStroke();
    fill(INK[0], INK[1], INK[2], active ? 255 : 150);
    textAlign(CENTER, CENTER);
    text(t, tx + w / 2, r.y + r.h / 2);
    tx += w + 10;
  }

  const d = getData(mine);
  const cnt = getCounts(mine);
  const list = Object.entries(d).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const vals = Object.values(d).filter(v => v > 0);
  const vmax = vals.length ? Math.max(...vals) : 1;
  const vmin = vals.length ? Math.min(...vals) : 0;
  const tot = vals.reduce((a, b) => a + b, 0) || 1;

  // hover on ranking bar
  let hoverL = null, hoverCol = null;
  list.forEach((e, i) => {
    const y = Y0 + 8 + i * 30;
    if (mx_ > 790 && mx_ < 990 && my_ > y - 14 && my_ < y + 14) {
      hoverL = e[0];
      hoverCol = rampColor(vmax === vmin ? 0.5 : (e[1] - vmin) / (vmax - vmin));
    }
  });

  // key layout
  const ks = [];
  for (let ri = 0; ri < ROWS.length; ri++) {
    const keys = rowKeys(ri, mine);
    for (let ci = 0; ci < keys.length; ci++) {
      const l = keys[ci];
      ks.push({ l, n: cnt[l] || 0, x: X0 + ri * 20 + ci * (KS + GAP), y: Y0 + ri * (KS + GAP) });
    }
  }

  // pass 1: glow behind the glass (bleeds onto neighbours)
  for (const k of ks) {
    if (k.n <= 0) continue;
    const col = mixCol(BLUE, RED, min(k.n, RED_AT) / RED_AT);
    const a = 0.22 + 0.5 * min(k.n, 6) / 6 + (hoverL === k.l ? 0.2 : 0);
    glow(k.x + KS / 2, k.y + KS / 2, KS * 1.35, col, a);
  }

  // pass 2: glass tiles, fingerprints, letters
  for (const k of ks) {
    const isHover = hoverL === k.l;
    const col = mixCol(BLUE, RED, min(k.n, RED_AT) / RED_AT);
    glass(k.x, k.y, KS, KS, 12, k.n === 0 ? 120 : 165, k.n > 0 ? col : null, 22, isHover ? INK : null, isHover ? 2.5 : 1.5);

    if (k.n > 0) {
      drawingContext.save();
      pathRound(k.x, k.y, KS, KS, 12);
      drawingContext.clip();
      blendMode(MULTIPLY);
      const fc = k.n >= RED_AT ? RED : BLUE;
      for (let i = 0; i < min(k.n, 10); i++) drawPrint(k.x + KS / 2, k.y + KS / 2, k.l, i, fc);
      blendMode(BLEND);
      drawingContext.restore();
    }

    noStroke();
    textFont(SANS);
    if (k.n === 0) {
      fill(INK[0], INK[1], INK[2], 120);
      textSize(20);
      textAlign(CENTER, CENTER);
      text(k.l.toUpperCase(), k.x + KS / 2, k.y + KS / 2);
    } else {
      fill(INK[0], INK[1], INK[2]);
      textStyle(BOLD);
      textSize(12);
      textAlign(LEFT, TOP);
      text(k.l.toUpperCase(), k.x + 7, k.y + 5);
      textStyle(NORMAL);
    }
  }

  // typing panel: ONLY in "My typing"
  if (mode === 'me') {
    const by = Y0 + ROWS.length * (KS + GAP) + 22;
    glass(X0, by, 700, 58, 18, 140, null, 0, null, 1.5);
    textSize(24);
    textFont(SANS);
    textAlign(LEFT, CENTER);

    const charWidth = (ch) => (ch === ' ' ? max(textWidth(' '), 12) : textWidth(ch));
    const spanWidth = (arr) => arr.reduce((sum, c) => sum + charWidth(c), 0);

    if (history.length === 0) {
      noStroke();
      fill(INK[0], INK[1], INK[2], 100);
      text(PLACEHOLDER, X0 + 22, by + 29);
    } else {
      let start = 0;
      while (start < history.length - 1 && spanWidth(history.slice(start)) > 650) start++;
      const vis = history.slice(start);

      let curX = X0 + 22;
      for (let i = 0; i < vis.length; i++) {
        const ch = vis[i];
        const w = charWidth(ch);

        if (ch !== ' ') {
          const match = hoverL && ch.toLowerCase() === hoverL;
          noStroke();
          if (match) {
            fill(hoverCol);
            rect(curX - 2, by + 10, w + 4, 38, 8);
            fill(255);
          } else {
            fill(INK[0], INK[1], INK[2], hoverL ? 70 : 255);
          }
          text(ch, curX, by + 29);
        }

        curX += w;
      }

      if (floor(frameCount / 30) % 2 === 0) {
        noStroke();
        fill(BLUE[0], BLUE[1], BLUE[2]);
        rect(curX + 3, by + 14, 2.5, 30, 1);
      }

      // backspace hint, only after typing started
      noStroke();
      fill(INK[0], INK[1], INK[2], 120);
      textSize(14);
      text('Press Backspace to undo', X0 + 6, by + 80);
    }
  }

  // ranking: blue (least) -> magenta (most), glowing bars
  list.forEach((e, i) => {
    const y = Y0 + 8 + i * 30;
    const isHover = hoverL === e[0];
    const t = vmax === vmin ? 0.5 : (e[1] - vmin) / (vmax - vmin);
    const c = rampColor(t);
    const w = max(12, 130 * e[1] / vmax);
    const h = isHover ? 18 : 10;
    const dim = hoverL && !isHover;

    noStroke();
    fill(INK[0], INK[1], INK[2], dim ? 70 : 255);
    textFont(SANS);
    textStyle(BOLD);
    textSize(isHover ? 21 : 16);
    textAlign(LEFT, CENTER);
    text(e[0].toUpperCase(), 790, y);
    textStyle(NORMAL);

    // glass track
    noStroke();
    fill(255, 255, 255, 140);
    rect(822, y - h / 2, 140, h, h / 2);

    // glowing bar
    const ctx = drawingContext;
    ctx.save();
    ctx.shadowColor = 'rgba(' + red(c) + ',' + green(c) + ',' + blue(c) + ',' + (dim ? 0.15 : isHover ? 0.9 : 0.5) + ')';
    ctx.shadowBlur = isHover ? 18 : 10;
    c.setAlpha(dim ? 80 : 255);
    noStroke();
    fill(c);
    rect(822, y - h / 2, w, h, h / 2);
    ctx.restore();

    noStroke();
    fill(INK[0], INK[1], INK[2], dim ? 70 : isHover ? 255 : 150);
    textSize(12);
    text(mode === 'me' ? '×' + e[1] : (e[1] / tot * 100).toFixed(1) + '%', 830 + w, y);
  });
}

// ---------- input ----------
function mousePressed() {
  const mx = mouseX / sc, my = mouseY / sc;
  for (const r of tabRects) {
    if (mx > r.x && mx < r.x + r.w && my > r.y && my < r.y + r.h) mode = r.m;
  }
}

function keyPressed() {
  if (keyCode === 8 || keyCode === 46 || key === 'Backspace' || key === 'Delete') {
    if (history.length > 0) history.pop();
    mode = 'me';
    return false;
  }
  if (key === ' ' || keyCode === 32) {
    history.push(' ');
    mode = 'me';
    return false;
  }
  if (key && key.length === 1) {
    history.push(key);
    mode = 'me';
    return false;
  }
}