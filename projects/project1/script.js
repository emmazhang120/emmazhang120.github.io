const SPACING = 15;          // 固定点间距（原 600/40），保证字体大小不变
let cols, rows;
let words = ["IAD", "ZHDK", "GOAT🔥"];
let letterMaps = [];
let state = 0;            // 0 = 水波, 1 = IAD, 2 = ZHDK, 3 = GOAT🔥
let transition = 1;
let clickRippleTime = -999;
let clickOriginX = 300;
let clickOriginY = 300;
let isPaused = false;
let simTime = 0;

let radioAudio;
let hasStartedAudio = false;
let isMuted = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
  rectMode(CENTER);
  noStroke();
  colorMode(HSB, 360, 100, 100);

  radioAudio = new Audio("./radio_sound.wav");
  radioAudio.loop = true;
  radioAudio.volume = 0.7;
  radioAudio.addEventListener("canplaythrough", () => {
    console.log("radio_sound.wav 已就绪，时长：", radioAudio.duration);
  });
  radioAudio.addEventListener("error", (e) => {
    console.error("radio_sound.wav 加载失败，请检查 FILES 里的文件名与路径：", e);
  });

  buildLetterMaps();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  buildLetterMaps();
}

// 网格整体居中的偏移
function gridOffsetX() { return (width - cols * SPACING) / 2; }
function gridOffsetY() { return (height - rows * SPACING) / 2; }

function buildLetterMaps() {
  cols = ceil(width / SPACING);
  rows = ceil(height / SPACING);
  letterMaps = [];

  let ox = gridOffsetX();
  let oy = gridOffsetY();
  // 随画幅适度放大，同时保证基准字号比原来更大
  let scaleFactor = max(1, min(width, height) / 720);

  for (let w = 0; w < words.length; w++) {
    let pg = createGraphics(width, height);
    pg.pixelDensity(1);
    pg.background(0);
    pg.fill(255);
    pg.textAlign(CENTER, CENTER);
    pg.textStyle(BOLD);

    let baseSize = 235;
    if (words[w].includes("🔥")) {
      baseSize = 170;
    } else if (words[w].length <= 4) {
      baseSize = 265;
    }

    let fontSize = baseSize * scaleFactor;
    pg.textSize(fontSize);
    pg.text(words[w], width / 2, height / 2);

    let map2D = [];
    for (let i = 0; i < cols; i++) {
      map2D[i] = [];
      for (let j = 0; j < rows; j++) {
        let x = ox + i * SPACING + SPACING / 2;
        let y = oy + j * SPACING + SPACING / 2;
        let c = pg.get(x, y);
        map2D[i][j] = max(c[0], c[1], c[2]) > 100;
      }
    }
    letterMaps.push(map2D);
    pg.remove();
  }
}

function draw() {
  background(0);

  if (!isPaused) {
    simTime += 1;
  }

  transition = lerp(transition, 1, 0.085);

  let spacing = SPACING;
  let ox = gridOffsetX();
  let oy = gridOffsetY();

  let rippleDuration = 65;
  // 点击波纹速度随屏幕变大，保证能扩散到全屏
  let rippleSpeed = 15 * max(1, max(width, height) / 700);
  let elapsedClick = frameCount - clickRippleTime;
  let hasClickWave = elapsedClick >= 0 && elapsedClick < rippleDuration;

  let prevState = (state + 3) % 4;
  let currState = state;

  let burstEnvelope = sin(min(1, transition / 0.7) * PI) * (1 - transition * 0.4);

  // 增强后的磁铁参数
  let pullRadius = 240;
  let pullStrength = 38;
  let pushRadius = 125;
  let pushStrength = 14;

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      let baseX = ox + i * spacing + spacing / 2;
      let baseY = oy + j * spacing + spacing / 2;

      // 水波：从屏幕中心向四周扩散
      let centerDist = dist(baseX, baseY, width / 2, height / 2);
      let wave = sin(simTime * 0.1 - centerDist * 0.05);

      let clickBoost = 0;
      let clickBright = 0;
      if (hasClickWave) {
        let dClick = dist(baseX, baseY, clickOriginX, clickOriginY);
        let waveRadius = elapsedClick * rippleSpeed;
        let fade = pow(1 - elapsedClick / rippleDuration, 1.2);

        let mainRing = exp(-pow((dClick - waveRadius) * 0.022, 2));
        let subRing = exp(-pow((dClick - (waveRadius - 42)) * 0.03, 2)) * 0.55;
        let ringStrength = (mainRing + subRing) * fade;

        clickBoost = ringStrength * 14;
        clickBright = ringStrength * 55;
      }

      let pStyle = getPointStyle(prevState, i, j, spacing, wave, clickBoost);
      let cStyle = getPointStyle(currState, i, j, spacing, wave, clickBoost);

      let s = lerp(pStyle.size, cStyle.size, transition);
      let h = lerpHue(pStyle.hue, cStyle.hue, transition);
      let b = min(100, lerp(pStyle.bri, cStyle.bri, transition) + clickBright);

      let x = baseX;
      let y = baseY;
      if (cStyle.isActive && burstEnvelope > 0.01) {
        let angle = atan2(baseY - height / 2, baseX - width / 2) + sin(i * 1.7 + j * 2.3) * 0.6;
        let scatterDist = burstEnvelope * 18;
        x += cos(angle) * scatterDist;
        y += sin(angle) * scatterDist;
      }

      let dMouse = dist(x, y, mouseX, mouseY);
      if (mouseIsPressed && mouseButton === LEFT && dMouse < pullRadius && dMouse > 1) {
        let falloff = pow(1 - dMouse / pullRadius, 1.35);
        let pull = falloff * pullStrength;
        x += ((mouseX - x) / dMouse) * pull;
        y += ((mouseY - y) / dMouse) * pull;
        s *= 1 + falloff * 0.32;
      } else if (dMouse < pushRadius && dMouse > 0.1) {
        let falloff = pow(1 - dMouse / pushRadius, 1.35);
        let push = falloff * pushStrength;
        x += ((x - mouseX) / dMouse) * push;
        y += ((y - mouseY) / dMouse) * push;
      }

      fill(h, 72, b);
      let finalSize = max(0.5, s);

      drawShapeByState(currState, x, y, finalSize, transition);
    }
  }

  drawHUD();
}

function drawShapeByState(st, x, y, sz, amt) {
  if (st === 1 && amt > 0.5) {
    rect(x, y, sz * 0.92, sz * 0.92);
  } else if (st === 2 && amt > 0.5) {
    push();
    translate(x, y);
    rotate(PI / 4 + sin(simTime * 0.04) * 0.15);
    rect(0, 0, sz * 0.88, sz * 0.88);
    pop();
  } else {
    ellipse(x, y, sz, sz);
  }
}

function getPointStyle(st, i, j, spacing, wave, clickBoost) {
  if (st === 0) {
    return {
      size: spacing * 0.6 + wave * 4 + clickBoost,
      hue: map(wave, -1, 1, 180, 300),
      bri: 100,
      isActive: false
    };
  }

  let wordIdx = st - 1;
  let onLetter = letterMaps[wordIdx][i][j];

  let themes = [
    { hue: 185, bgHue: 210, sizeMul: 0.88, waveAmp: 1.8 }, // IAD
    { hue: 38,  bgHue: 25,  sizeMul: 0.94, waveAmp: 2.2 }, // ZHDK
    { hue: 332, bgHue: 265, sizeMul: 0.98, waveAmp: 2.6 }  // GOAT🔥
  ];
  let t = themes[wordIdx];

  if (onLetter) {
    return {
      size: spacing * t.sizeMul + wave * t.waveAmp + clickBoost,
      hue: t.hue,
      bri: 100,
      isActive: true
    };
  } else {
    return {
      size: 2 + clickBoost * 0.55,
      hue: t.bgHue,
      bri: 22,
      isActive: false
    };
  }
}

function lerpHue(h1, h2, amt) {
  let diff = ((h2 - h1 + 540) % 360) - 180;
  return (h1 + diff * amt + 360) % 360;
}

function drawHUD() {
  let labels = [
    "0/3 WAVE",
    "1/3 IAD",
    "2/3 ZHDK",
    "3/3 GOAT 🔥"
  ];
  fill(0, 0, 85);
  textAlign(LEFT, TOP);
  textStyle(NORMAL);
  textSize(12);
  let soundTag = isMuted ? "MUTED" : (hasStartedAudio ? "PLAYING" : "CLICK TO START");
  let statusText = `${labels[state]}  |  Click: next  |  M: ${soundTag}  |  Space: pause`;
  if (isPaused) statusText += "  [PAUSED]";
  text(statusText, 14, 14);
}

function startRadioOnce() {
  if (!radioAudio || isMuted || hasStartedAudio) return;
  radioAudio.play().then(() => {
    hasStartedAudio = true;
  }).catch((err) => {
    console.warn("音频启动失败：", err);
  });
}

function mousePressed() {
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    state = (state + 1) % 4;
    transition = 0;
    clickRippleTime = frameCount;
    clickOriginX = mouseX;
    clickOriginY = mouseY;
    startRadioOnce();
  }
}

function keyPressed() {
  if (key === "1") { state = 0; transition = 0; startRadioOnce(); }
  else if (key === "2") { state = 1; transition = 0; startRadioOnce(); }
  else if (key === "3") { state = 2; transition = 0; startRadioOnce(); }
  else if (key === "4") { state = 3; transition = 0; startRadioOnce(); }
  else if (key === " ") { isPaused = !isPaused; }
  else if (key === "m" || key === "M") {
    isMuted = !isMuted;
    if (radioAudio) {
      radioAudio.muted = isMuted;
      if (!isMuted && !hasStartedAudio) {
        startRadioOnce();
      }
    }
  }
}