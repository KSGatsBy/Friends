// ============================================================================
// POLAROID CARD, CLEAN SCREEN, ASPECT FRAMING, CINEMATIC TOURS & COMPOSITED RECORDER
// ============================================================================

// Smartly detect which exact room / area the camera is focused on!
function getActiveZoneSeal(longForm = false) {
  const tx = controls ? controls.target.x : 0;
  if (currentLocation === 'monica') {
    if (tx < -3.2) {
      return longForm ? "JOEY & CHANDLER · APT 19" : "JOEY & CHANDLER · APT 19";
    } else if (tx <= 3.2) {
      return longForm ? "4TH FLOOR HALLWAY · NYC" : "4TH FLOOR HALLWAY";
    }
    return longForm ? "MONICA'S APARTMENT · APT 20" : "MONICA'S APT 20";
  }
  if (tx < -5.8) {
    return longForm ? "CENTRAL PERK · ESPRESSO BAR" : "CENTRAL PERK · BAR";
  } else if (tx > 5.8) {
    return longForm ? "CENTRAL PERK · ACOUSTIC STAGE" : "CENTRAL PERK · STAGE";
  }
  return longForm ? "CENTRAL PERK · GREENWICH VILLAGE" : "CENTRAL PERK";
}

function triggerShutterFlash() {
  const flashEl = document.getElementById('shutter-flash');
  if (!flashEl) return;
  flashEl.classList.remove('hidden');
  flashEl.classList.add('flash-anim');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      flashEl.classList.remove('flash-anim');
      setTimeout(() => flashEl.classList.add('hidden'), 280);
    });
  });
}

// Paint the active CSS atmosphere sky/studio backdrop onto any 2D export canvas (eliminates alpha ghosting & black voids)
function drawAtmosphereBackground(ctx, w, h) {
  ctx.save();
  const mode = (typeof timeOfDay === 'number') ? timeOfDay : 0;
  const maxR = Math.hypot(w, h) * 0.62;

  if (mode === 1) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#cce8fa');
    sky.addColorStop(0.28, '#e8f4fc');
    sky.addColorStop(0.66, '#fff6e0');
    sky.addColorStop(1, '#f5dfb8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const sun = ctx.createRadialGradient(w * 0.5, h * 0.38, 0, w * 0.5, h * 0.38, maxR);
    sun.addColorStop(0, 'rgba(255, 250, 232, 0.92)');
    sun.addColorStop(0.45, 'rgba(255, 236, 194, 0.45)');
    sun.addColorStop(1, 'rgba(255, 236, 194, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
  } else if (mode === 2) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#4b3d70');
    sky.addColorStop(0.26, '#8e567e');
    sky.addColorStop(0.56, '#d9786c');
    sky.addColorStop(0.82, '#f7b279');
    sky.addColorStop(1, '#fce0a2');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.52, h * 0.42, 0, w * 0.52, h * 0.42, maxR);
    glow.addColorStop(0, 'rgba(255, 196, 132, 0.78)');
    glow.addColorStop(0.48, 'rgba(248, 134, 118, 0.36)');
    glow.addColorStop(1, 'rgba(248, 134, 118, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  } else if (mode === 3) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#162040');
    sky.addColorStop(0.38, '#21315c');
    sky.addColorStop(0.72, '#304578');
    sky.addColorStop(1, '#44537d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.48, 0, w * 0.5, h * 0.48, maxR);
    glow.addColorStop(0, 'rgba(255, 185, 105, 0.22)');
    glow.addColorStop(0.5, 'rgba(56, 78, 136, 0.30)');
    glow.addColorStop(1, 'rgba(22, 32, 64, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const stars = [[0.18, 0.16, 1.6], [0.78, 0.12, 2.0], [0.36, 0.24, 1.5], [0.64, 0.22, 1.9], [0.86, 0.28, 1.5], [0.12, 0.32, 1.5]];
    ctx.fillStyle = 'rgba(255, 246, 210, 0.85)';
    stars.forEach(([sx, sy, sr]) => {
      ctx.beginPath();
      ctx.arc(w * sx, h * sy, sr * (Math.min(w, h) / 720), 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    const studio = ctx.createRadialGradient(w * 0.5, h * 0.46, 0, w * 0.5, h * 0.46, maxR * 1.1);
    studio.addColorStop(0, '#ffffff');
    studio.addColorStop(0.65, '#f4f1ea');
    studio.addColorStop(1, '#e7e1d5');
    ctx.fillStyle = studio;
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle edge vignette matching viewport feel
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.32, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.56);
  vig.addColorStop(0, 'rgba(20, 12, 8, 0)');
  vig.addColorStop(1, mode === 3 ? 'rgba(6, 8, 20, 0.52)' : (mode === 0 ? 'rgba(24, 16, 10, 0.18)' : 'rgba(28, 14, 8, 0.34)'));
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function captureCompositedSceneCanvas(cropToAspect = false) {
  renderer.render(scene, camera);
  const glCanvas = renderer.domElement;
  const crop = cropToAspect
    ? AspectFrameEngine.getCropRect(glCanvas.width, glCanvas.height)
    : { sx: 0, sy: 0, sw: glCanvas.width, sh: glCanvas.height, outW: glCanvas.width, outH: glCanvas.height };
  const out = document.createElement('canvas');
  out.width = crop.outW;
  out.height = crop.outH;
  const oCtx = out.getContext('2d');
  drawAtmosphereBackground(oCtx, out.width, out.height);
  oCtx.drawImage(glCanvas, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, out.width, out.height);
  return out;
}

function takePolaroidSnapshot() {
  SoundEngine.playSFX('shutter');
  triggerShutterFlash();

  // Composite active sky/studio backdrop + 3D WebGL scene
  const snapCanvas = captureCompositedSceneCanvas(false);
  const dataUrl = snapCanvas.toDataURL('image/png');
  currentPolaroidDataUrl = dataUrl;

  const quote = currentSceneQuote || (allLines && allLines.length > 0
    ? allLines[Math.floor(Math.random() * allLines.length)]
    : { character: 'Friends', text: "I'll be there for you...", translation: "因为你也是这样陪着我" });
  currentPolaroidQuote = quote;

  const imgEl = document.getElementById('polaroid-img');
  if (imgEl) imgEl.src = dataUrl;

  const sealEl = document.getElementById('polaroid-seal');
  if (sealEl) {
    sealEl.textContent = getActiveZoneSeal(false);
  }

  const quoteEl = document.getElementById('polaroid-quote');
  if (quoteEl) {
    quoteEl.textContent = `"${quote.text}"`;
  }

  const transEl = document.getElementById('polaroid-trans');
  if (transEl) {
    transEl.textContent = quote.translation || quote.character;
  }

  const stampEl = document.getElementById('polaroid-stamp');
  if (stampEl) {
    const d = new Date();
    const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
    stampEl.textContent = `NYC · ${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} · S01-S10`;
  }

  closeAllPanels();
  document.getElementById('polaroid-modal')?.classList.remove('hidden');
  document.getElementById('panel-overlay')?.classList.remove('hidden');
}

function downloadPolaroidCard() {
  if (!currentPolaroidDataUrl) {
    flash('⚠️ 暂无拍摄内容');
    return;
  }

  const cardW = 1000;
  const cardH = 1250;
  const c = document.createElement('canvas');
  c.width = cardW;
  c.height = cardH;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#faf7f2';
  ctx.fillRect(0, 0, cardW, cardH);

  ctx.strokeStyle = '#e6ddcf';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, cardW - 24, cardH - 24);

  const sealText = getActiveZoneSeal(true);

  const img = new Image();
  img.onload = () => {
    const photoX = 60;
    const photoY = 60;
    const photoW = 880;
    const photoH = 740;

    ctx.fillStyle = '#1e1610';
    ctx.fillRect(photoX - 4, photoY - 4, photoW + 8, photoH + 8);

    const imgAspect = img.width / img.height;
    const targetAspect = photoW / photoH;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (imgAspect > targetAspect) {
      sw = img.height * targetAspect;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / targetAspect;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, photoX, photoY, photoW, photoH);

    // Smart Zone Seal in Photo Top Right
    ctx.save();
    ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const textWidth = ctx.measureText(sealText).width;
    const sealW = textWidth + 32;
    const sealH = 38;
    const sealX = photoX + photoW - sealW - 20;
    const sealY = photoY + 20;
    ctx.fillStyle = 'rgba(28, 16, 10, 0.85)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(sealX, sealY, sealW, sealH, 8);
    else ctx.rect(sealX, sealY, sealW, sealH);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 209, 128, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffd180';
    ctx.fillText(sealText, sealX + 16, sealY + 26);
    ctx.restore();

    const quote = currentPolaroidQuote || { character: 'Friends', text: "I'll be there for you...", translation: "因为你也是这样陪着我" };

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#26170f';
    ctx.font = 'bold 28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

    const maxTextW = 840;
    const quoteStr = `"${quote.text}"`;
    if (ctx.measureText(quoteStr).width > maxTextW) {
      const words = quoteStr.split(' ');
      let line1 = '', line2 = '';
      for (const w of words) {
        if (ctx.measureText(line1 + w + ' ').width < maxTextW && !line2) {
          line1 += w + ' ';
        } else {
          line2 += w + ' ';
        }
      }
      ctx.fillText(line1.trim(), cardW / 2, 875);
      ctx.fillText(line2.trim(), cardW / 2, 915);
    } else {
      ctx.fillText(quoteStr, cardW / 2, 895);
    }

    if (quote.translation) {
      ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", sans-serif';
      ctx.fillStyle = '#7a513d';
      ctx.fillText(quote.translation, cardW / 2, 960);
    }

    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = '#d5c8b5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(70, 1030);
    ctx.lineTo(cardW - 70, 1030);
    ctx.stroke();
    ctx.setLineDash([]);

    const d = new Date();
    const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
    const dateStamp = `NYC · MANHATTAN · ${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;

    ctx.textAlign = 'left';
    ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#a67c52';
    ctx.fillText(dateStamp, 70, 1110);

    const letters = ['F', 'R', 'I', 'E', 'N', 'D', 'S'];
    const dotColors = ['#e85d5d', '#4a90e2', '#f5a623', '#e85d5d', '#4a90e2', '#f5a623'];
    ctx.font = '900 24px "Courier New", Courier, monospace';

    let totalLogoW = 0;
    letters.forEach((l, idx) => {
      totalLogoW += ctx.measureText(l).width + (idx < letters.length - 1 ? 16 : 0);
    });

    let drawX = (cardW - 70) - totalLogoW;
    ctx.textAlign = 'left';
    letters.forEach((l, idx) => {
      ctx.fillStyle = '#26170f';
      ctx.fillText(l, drawX, 1110);
      drawX += ctx.measureText(l).width;
      if (idx < dotColors.length) {
        ctx.fillStyle = dotColors[idx];
        ctx.beginPath();
        ctx.arc(drawX + 8, 1110 - 7, 4, 0, Math.PI * 2);
        ctx.fill();
        drawX += 16;
      }
    });

    ctx.restore();

    c.toBlob(blob => {
      const a = document.createElement('a');
      const url = URL.createObjectURL(blob);
      a.href = url;
      const slug = sealText.replace(/[^A-Z0-9]+/g, '_');
      a.download = `Friends_${slug}_Polaroid_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      flash('💾 拍立得纪念卡片已成功保存为高清 PNG！');
    }, 'image/png');
  };
  img.src = currentPolaroidDataUrl;
}

function flash(msg) {
  const el = document.querySelector('.flash-msg');
  if (!el) return;
  el.textContent = msg;
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2300);
}

// ==================== CLEAN SCREEN / HIDE HUD MODE (清屏模式) ====================
let isCleanScreen = false;
let cleanScreenToastTimer = null;

function toggleCleanScreen(force) {
  isCleanScreen = (force !== undefined) ? force : !isCleanScreen;
  document.body.classList.toggle('clean-screen-mode', isCleanScreen);

  const toast = document.getElementById('clean-screen-toast');
  if (cleanScreenToastTimer) {
    clearTimeout(cleanScreenToastTimer);
    cleanScreenToastTimer = null;
  }

  if (toast) {
    if (isCleanScreen) {
      toast.classList.remove('hidden');
      requestAnimationFrame(() => toast.classList.add('fade-in'));
      cleanScreenToastTimer = setTimeout(() => {
        toast.classList.remove('fade-in');
        cleanScreenToastTimer = setTimeout(() => {
          if (isCleanScreen) toast.classList.add('hidden');
        }, 500);
      }, 1500);
    } else {
      toast.classList.remove('fade-in');
      toast.classList.add('hidden');
    }
  }

  const btn = document.getElementById('clean-screen-btn');
  if (btn) {
    btn.classList.toggle('active', isCleanScreen);
  }

  SoundEngine.playSFX('pop');
  if (!isCleanScreen) {
    flash('👁️ 已恢复界面显示');
  }
}

// ==================== SOCIAL MEDIA ASPECT RATIO FRAMING ENGINE ====================
const AspectFrameEngine = (() => {
  const MODES = {
    'auto': { ratio: null, fov: 26, label: '全屏自适应', width: 0, height: 0 },
    '16:9': { ratio: 16 / 9, fov: 26, label: '16:9 横屏大片 (1920×1080)', width: 1920, height: 1080 },
    '9:16': { ratio: 9 / 16, fov: 35, label: '9:16 竖屏特写 (小红书/抖音 1080×1920)', width: 1080, height: 1920 },
    '3:4':  { ratio: 3 / 4,  fov: 31, label: '3:4 图文画幅 (小红书 1080×1440)', width: 1080, height: 1440 }
  };

  function setMode(modeKey) {
    if (!MODES[modeKey]) modeKey = 'auto';
    currentAspectMode = modeKey;
    const cfg = MODES[modeKey];

    // Update UI buttons
    document.querySelectorAll('.aspect-pill').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.aspect === modeKey);
    });

    // Adjust camera FOV so vertical portrait framing captures dioramas comfortably
    if (camera) {
      camera.fov = cfg.fov;
      camera.updateProjectionMatrix();
    }

    updateGuideOverlay();
    if (modeKey !== 'auto') {
      flash(`📐 已切换构图画幅：${cfg.label}`);
    }
  }

  function getCropRect(srcW, srcH) {
    const cfg = MODES[currentAspectMode] || MODES.auto;
    if (!cfg.ratio) {
      return { sx: 0, sy: 0, sw: srcW, sh: srcH, outW: srcW, outH: srcH };
    }
    const srcAspect = srcW / srcH;
    let sw = srcW, sh = srcH, sx = 0, sy = 0;
    if (srcAspect > cfg.ratio) {
      sw = Math.round(srcH * cfg.ratio);
      sx = Math.round((srcW - sw) / 2);
    } else {
      sh = Math.round(srcW / cfg.ratio);
      sy = Math.round((srcH - sh) / 2);
    }
    return { sx, sy, sw, sh, outW: cfg.width, outH: cfg.height };
  }

  function updateGuideOverlay() {
    const overlay = document.getElementById('aspect-frame-overlay');
    const box = document.getElementById('aspect-frame-box');
    const badge = document.getElementById('aspect-frame-badge');
    if (!overlay || !box) return;

    const cfg = MODES[currentAspectMode] || MODES.auto;
    if (!cfg.ratio) {
      overlay.classList.add('hidden');
      return;
    }

    overlay.classList.remove('hidden');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let fw = vw, fh = vh;
    if (vw / vh > cfg.ratio) {
      fw = Math.round(vh * cfg.ratio);
    } else {
      fh = Math.round(vw / cfg.ratio);
    }
    box.style.width = `${fw}px`;
    box.style.height = `${fh}px`;
    if (badge) badge.textContent = currentAspectMode;
  }

  return {
    setMode,
    getCropRect,
    updateGuideOverlay,
    getModeConfig: () => MODES[currentAspectMode] || MODES.auto
  };
})();

// ==================== CINEMATIC CAMERA TOURS & CHOREOGRAPHY ====================
const TourEngine = (() => {
  let isPlaying = false;
  let isPaused = false;
  let currentTourKey = '';
  let elapsedMs = 0;
  let totalDurationMs = 16000;
  let speedMultiplier = 1.0;
  let posCurve = null;
  let lookCurve = null;
  let autoRecording = false;

  const TOURS = {
    orbit360: {
      title: "360° 微缩环绕漫游",
      duration: 16000,
      targetLocation: null,
      getWaypoints: () => {
        const isMonica = (currentLocation === 'monica');
        const radius = isMonica ? 88.0 : 44.0;
        const height = isMonica ? 54.0 : 28.0;
        const lookCenter = isMonica ? new THREE.Vector3(0, 2.0, -1.0) : new THREE.Vector3(-0.3, 1.8, 0.4);
        const pts = [];
        const looks = [];
        const count = 12;
        for (let i = 0; i <= count; i++) {
          const theta = (i / count) * Math.PI * 2;
          pts.push(new THREE.Vector3(
            lookCenter.x + Math.sin(theta) * radius,
            height,
            lookCenter.z + Math.cos(theta) * radius
          ));
          looks.push(lookCenter.clone());
        }
        return { positions: pts, looks };
      }
    },
    cafeClassic: {
      title: "Central Perk 经典剧情漫游",
      duration: 24000,
      targetLocation: 'cafe',
      getWaypoints: () => {
        const waypoints = [
          { pos: new THREE.Vector3(-27.5, 27.0, 35.0), look: new THREE.Vector3(-0.3, 1.8, 0.4) },
          { pos: new THREE.Vector3(-14.0, 11.5, 24.0), look: new THREE.Vector3(-2.0, 2.5, 12.0) },
          { pos: new THREE.Vector3(-0.8, 5.8, 12.8), look: new THREE.Vector3(-0.6, 2.0, 4.0) },
          { pos: new THREE.Vector3(-4.2, 6.8, 10.5), look: new THREE.Vector3(-9.2, 2.6, -0.5) },
          { pos: new THREE.Vector3(4.0, 7.2, 11.8), look: new THREE.Vector3(10.2, 2.5, 2.2) },
          { pos: new THREE.Vector3(-24.0, 24.0, 32.0), look: new THREE.Vector3(-0.3, 1.8, 0.4) }
        ];
        return {
          positions: waypoints.map(w => w.pos),
          looks: waypoints.map(w => w.look)
        };
      }
    },
    apt4thFloor: {
      title: "4楼双公寓穿梭巡礼",
      duration: 26000,
      targetLocation: 'monica',
      getWaypoints: () => {
        const waypoints = [
          { pos: new THREE.Vector3(0.0, 56.0, 88.0), look: new THREE.Vector3(0.0, 2.0, -1.0) },
          { pos: new THREE.Vector3(3.2, 6.2, 11.5), look: new THREE.Vector3(1.2, 3.8, 4.5) },
          { pos: new THREE.Vector3(18.5, 11.0, 16.5), look: new THREE.Vector3(16.8, 2.2, 1.5) },
          { pos: new THREE.Vector3(-2.0, 8.5, 12.0), look: new THREE.Vector3(-10.0, 3.0, 2.0) },
          { pos: new THREE.Vector3(-19.0, 11.0, 16.5), look: new THREE.Vector3(-16.5, 2.2, 1.5) },
          { pos: new THREE.Vector3(0.0, 52.0, 82.0), look: new THREE.Vector3(0.0, 2.0, -1.0) }
        ];
        return {
          positions: waypoints.map(w => w.pos),
          looks: waypoints.map(w => w.look)
        };
      }
    },
    streetView: {
      title: "纽约街景与窗台特写",
      duration: 18000,
      targetLocation: 'cafe',
      getWaypoints: () => {
        const waypoints = [
          { pos: new THREE.Vector3(-18.0, 8.0, 18.0), look: new THREE.Vector3(-14.0, 6.5, 6.0) },
          { pos: new THREE.Vector3(-12.0, 4.0, 26.0), look: new THREE.Vector3(0.0, 1.2, 22.0) },
          { pos: new THREE.Vector3(16.0, 8.0, 18.0), look: new THREE.Vector3(12.0, 5.0, 8.0) },
          { pos: new THREE.Vector3(-24.0, 22.0, 32.0), look: new THREE.Vector3(-0.3, 1.8, 0.4) }
        ];
        return {
          positions: waypoints.map(w => w.pos),
          looks: waypoints.map(w => w.look)
        };
      }
    }
  };

  function startTour(key, opts = {}) {
    const tourDef = TOURS[key];
    if (!tourDef) return;

    if (tourDef.targetLocation === 'monica' && typeof ensureMonicaDioramaBuilt === 'function') {
      ensureMonicaDioramaBuilt();
    }

    if (tourDef.targetLocation && tourDef.targetLocation !== currentLocation) {
      if (!spinTransition) {
        switchDioramaScene(tourDef.targetLocation);
      }
      setTimeout(() => startTour(key, opts), 1200);
      return;
    }

    currentTourKey = key;
    elapsedMs = 0;
    speedMultiplier = opts.speed || 1.0;
    totalDurationMs = tourDef.duration / speedMultiplier;
    isPaused = false;
    isPlaying = true;
    autoRecording = opts.autoRecord ?? (document.getElementById('tour-auto-record')?.checked ?? true);

    const { positions, looks } = tourDef.getWaypoints();
    posCurve = new THREE.CatmullRomCurve3(positions);
    lookCurve = new THREE.CatmullRomCurve3(looks);

    camTargetPos = null;
    camTargetLook = null;
    controls.enabled = false;

    closeTourModal();

    const hud = document.getElementById('tour-hud');
    if (hud) hud.classList.remove('hidden');
    const titleEl = document.getElementById('tour-hud-title');
    if (titleEl) titleEl.textContent = tourDef.title;
    updateHudTime();

    const autoClean = document.getElementById('tour-auto-clean')?.checked ?? true;
    if (autoClean && !isCleanScreen) {
      toggleCleanScreen(true);
    }

    if (autoRecording && !RecorderEngine.isRecordingActive()) {
      RecorderEngine.startRecording({ autoStopWithTour: true });
    }

    flash(`🎬 运镜启航：${tourDef.title}`);
  }

  function pauseTour() {
    if (!isPlaying) return;
    isPaused = !isPaused;
    const pauseBtn = document.getElementById('tour-pause-btn');
    if (pauseBtn) pauseBtn.textContent = isPaused ? '▶️' : '⏸️';
    flash(isPaused ? '⏸️ 运镜已暂停' : '▶️ 运镜继续');
  }

  function cycleSpeed() {
    if (speedMultiplier === 1.0) speedMultiplier = 1.5;
    else if (speedMultiplier === 1.5) speedMultiplier = 2.0;
    else speedMultiplier = 1.0;

    const speedBtn = document.getElementById('tour-speed-btn');
    if (speedBtn) speedBtn.textContent = `${speedMultiplier.toFixed(1)}x`;

    const tourDef = TOURS[currentTourKey];
    if (tourDef) {
      const remainingProgress = 1 - (elapsedMs / totalDurationMs);
      totalDurationMs = (tourDef.duration / speedMultiplier);
      elapsedMs = (1 - remainingProgress) * totalDurationMs;
    }
  }

  function stopTour(completed = false) {
    if (!isPlaying) return;
    isPlaying = false;
    isPaused = false;
    controls.enabled = true;

    const hud = document.getElementById('tour-hud');
    if (hud) hud.classList.add('hidden');

    if (completed) {
      SoundEngine.playSFX('door');
      flash('🎬 运镜完成！微缩景观巡礼结束');
      if (autoRecording && RecorderEngine.isRecordingActive()) {
        setTimeout(() => RecorderEngine.stopRecording(), 600);
      }
    } else {
      flash('⏹️ 已退出运镜，恢复视角自由控制');
    }
  }

  function update(deltaMs) {
    if (!isPlaying || isPaused || !posCurve || !lookCurve) return;
    elapsedMs += deltaMs * speedMultiplier;
    const u = THREE.MathUtils.clamp(elapsedMs / totalDurationMs, 0, 1);

    posCurve.getPoint(u, camera.position);
    lookCurve.getPoint(u, controls.target);

    const progressEl = document.getElementById('tour-hud-progress');
    if (progressEl) progressEl.style.width = `${(u * 100).toFixed(1)}%`;
    updateHudTime();

    if (u >= 1) {
      stopTour(true);
    }
  }

  function updateHudTime() {
    const timeEl = document.getElementById('tour-hud-time');
    if (!timeEl) return;
    const curSec = Math.floor(elapsedMs / 1000);
    const totSec = Math.floor(totalDurationMs / 1000);
    const formatTime = (s) => {
      const m = Math.floor(s / 60).toString().padStart(2, '0');
      const sec = (s % 60).toString().padStart(2, '0');
      return `${m}:${sec}`;
    };
    timeEl.textContent = `${formatTime(curSec)} / ${formatTime(totSec)}`;
  }

  return {
    startTour,
    pauseTour,
    cycleSpeed,
    stopTour,
    update,
    isPlaying: () => isPlaying,
    isPaused: () => isPaused
  };
})();

// ==================== 60FPS COMPOSITED SOCIAL MEDIA VIDEO RECORDER ====================
const RecorderEngine = (() => {
  let mediaRecorder = null;
  let recordedChunks = [];
  let recordTimer = null;
  let startTime = 0;
  let isRecording = false;
  let currentBlobUrl = null;
  let compCanvas = null;
  let compCtx = null;
  let burnSubtitles = true;
  let burnWatermark = true;

  function isRecordingActive() {
    return isRecording;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.rect(x, y, w, h);
    }
  }

  // Real-time 60FPS Compositor: Combines WebGL 3D Canvas + Aspect Crop + Bilingual Subtitles + Emotes + Friends Stamp!
  function compositeFrame() {
    if (!isRecording || !compCanvas || !compCtx || !renderer) return;
    const glCanvas = renderer.domElement;
    if (!glCanvas.width || !glCanvas.height) return;

    const crop = AspectFrameEngine.getCropRect(glCanvas.width, glCanvas.height);
    const cw = compCanvas.width;
    const ch = compCanvas.height;

    // 1. Paint atmosphere sky/studio backdrop, then composite cropped 3D WebGL frame (zero alpha ghosting!)
    drawAtmosphereBackground(compCtx, cw, ch);
    compCtx.drawImage(glCanvas, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, cw, ch);

    const scale = Math.min(cw, ch) / 1080;

    // 2. Burn floating character crowd emotes into video
    if (burnSubtitles) {
      const dpr = glCanvas.width / Math.max(1, window.innerWidth);
      compCtx.save();
      compCtx.font = `${Math.round(30 * scale)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      compCtx.textAlign = 'center';
      Object.values(charObjects).forEach(co => {
        if (co.group.visible && co.emoteEl && co.emoteEl.classList.contains('active') && co._emotePos && co._emotePos.visible) {
          const px = (co._emotePos.x * dpr - crop.sx) * (cw / crop.sw);
          const py = (co._emotePos.y * dpr - crop.sy) * (ch / crop.sh);
          if (px > 40 && px < cw - 40 && py > 40 && py < ch - 120) {
            compCtx.fillText(co.emoteEl.textContent, px, py);
          }
        }
      });
      compCtx.restore();
    }

    // 3. Burn cinema-grade bilingual dialogue subtitle bar at bottom
    if (burnSubtitles && activeSubtitleState && activeSubtitleState.text) {
      compCtx.save();
      const padX = Math.round(28 * scale);
      const maxBarW = Math.round(cw * 0.88);
      const engFontPx = Math.max(18, Math.round(25 * scale));
      const chnFontPx = Math.max(15, Math.round(20 * scale));
      const tagFontPx = Math.max(13, Math.round(16 * scale));

      compCtx.font = `700 ${engFontPx}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
      const quoteStr = `"${activeSubtitleState.text}"`;

      // Wrap English line if needed for narrow 9:16 portrait videos
      const maxTextInnerW = maxBarW - padX * 2;
      const engLines = [];
      if (compCtx.measureText(quoteStr).width > maxTextInnerW) {
        const words = quoteStr.split(' ');
        let cur = '';
        for (const w of words) {
          if (compCtx.measureText(cur + w + ' ').width > maxTextInnerW && cur) {
            engLines.push(cur.trim());
            cur = w + ' ';
          } else {
            cur += w + ' ';
          }
        }
        if (cur.trim()) engLines.push(cur.trim());
      } else {
        engLines.push(quoteStr);
      }

      const hasTrans = !!activeSubtitleState.translation;
      compCtx.font = `600 ${chnFontPx}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif`;
      const transW = hasTrans ? compCtx.measureText(activeSubtitleState.translation).width : 0;
      compCtx.font = `700 ${engFontPx}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
      const widestEng = Math.max(...engLines.map(l => compCtx.measureText(l).width));

      const barW = Math.min(maxBarW, Math.max(widestEng, transW, 260 * scale) + padX * 2);
      const lineGap = Math.round(8 * scale);
      const barH = Math.round(
        22 * scale +
        tagFontPx +
        10 * scale +
        engLines.length * (engFontPx + lineGap) +
        (hasTrans ? chnFontPx + 10 * scale : 4 * scale)
      );
      const barX = Math.round((cw - barW) / 2);
      const barY = Math.round(ch - barH - 44 * scale);

      // Espresso translucent cinema card
      compCtx.fillStyle = 'rgba(24, 15, 10, 0.80)';
      drawRoundedRect(compCtx, barX, barY, barW, barH, Math.round(16 * scale));
      compCtx.fill();
      compCtx.strokeStyle = 'rgba(245, 194, 66, 0.45)';
      compCtx.lineWidth = Math.max(1.5, 2 * scale);
      compCtx.stroke();

      // Speaker Pill + Episode Badge
      const pillText = activeSubtitleState.speaker || 'Friends';
      compCtx.font = `800 ${tagFontPx}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      const pillW = compCtx.measureText(pillText).width + Math.round(20 * scale);
      const pillH = Math.round(tagFontPx + 8 * scale);
      const pillX = Math.round(cw / 2 - (pillW + (activeSubtitleState.epLabel ? 90 * scale : 0)) / 2);
      const pillY = Math.round(barY + 12 * scale);

      compCtx.fillStyle = activeSubtitleState.color || '#4A90D9';
      drawRoundedRect(compCtx, pillX, pillY, pillW, pillH, Math.round(pillH / 2));
      compCtx.fill();

      compCtx.fillStyle = '#ffffff';
      compCtx.textAlign = 'center';
      compCtx.fillText(pillText, pillX + pillW / 2, pillY + pillH - Math.round(6 * scale));

      if (activeSubtitleState.epLabel) {
        compCtx.textAlign = 'left';
        compCtx.fillStyle = 'rgba(255, 224, 178, 0.78)';
        compCtx.font = `600 ${Math.round(tagFontPx * 0.88)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        compCtx.fillText(activeSubtitleState.epLabel, pillX + pillW + Math.round(10 * scale), pillY + pillH - Math.round(6 * scale));
      }

      // English Dialogue Lines
      compCtx.textAlign = 'center';
      compCtx.fillStyle = '#fff9f0';
      compCtx.font = `700 ${engFontPx}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
      let textY = pillY + pillH + Math.round(8 * scale) + engFontPx;
      engLines.forEach(line => {
        compCtx.fillText(line, cw / 2, textY);
        textY += engFontPx + lineGap;
      });

      // Chinese Translation
      if (hasTrans) {
        compCtx.fillStyle = '#ffd584';
        compCtx.font = `600 ${chnFontPx}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif`;
        compCtx.fillText(activeSubtitleState.translation, cw / 2, textY + Math.round(2 * scale));
      }
      compCtx.restore();
    }

    // 4. Burn tasteful minimal F·R·I·E·N·D·S 6-dot watermark stamp in top-left corner
    if (burnWatermark) {
      compCtx.save();
      const wmX = Math.round(28 * scale);
      const wmY = Math.round(34 * scale);
      const fontPx = Math.max(14, Math.round(18 * scale));
      const letters = ['F', 'R', 'I', 'E', 'N', 'D', 'S'];
      const dotCols = ['#e85d5d', '#4a90e2', '#f5a623', '#e85d5d', '#4a90e2', '#f5a623'];

      compCtx.font = `900 ${fontPx}px "Courier New", Courier, monospace`;
      const bgW = Math.round(196 * scale);
      const bgH = Math.round(34 * scale);
      compCtx.fillStyle = 'rgba(22, 14, 10, 0.56)';
      drawRoundedRect(compCtx, wmX - Math.round(12 * scale), wmY - Math.round(23 * scale), bgW, bgH, Math.round(8 * scale));
      compCtx.fill();

      let dx = wmX;
      compCtx.textAlign = 'left';
      letters.forEach((chStr, idx) => {
        compCtx.fillStyle = '#fff8ec';
        compCtx.fillText(chStr, dx, wmY);
        dx += compCtx.measureText(chStr).width;
        if (idx < dotCols.length) {
          compCtx.fillStyle = dotCols[idx];
          compCtx.beginPath();
          compCtx.arc(dx + 5.5 * scale, wmY - 5.5 * scale, Math.max(2, 2.8 * scale), 0, Math.PI * 2);
          compCtx.fill();
          dx += 11 * scale;
        }
      });
      compCtx.restore();
    }
  }

  function startRecording(opts = {}) {
    if (isRecording) return;
    const canvas = document.getElementById('voxel-canvas');
    if (!canvas) {
      flash('❌ 未找到 3D 渲染画布');
      return;
    }

    if (typeof MediaRecorder === 'undefined') {
      flash('⚠️ 当前浏览器不支持 MediaRecorder，建议使用 Safari 或 Chrome 最新版');
      return;
    }

    burnSubtitles = document.getElementById('tour-burn-subs')?.checked ?? true;
    burnWatermark = document.getElementById('tour-burn-watermark')?.checked ?? true;

    try {
      // Prepare offscreen composition canvas sized to selected Social Media Aspect Ratio
      const crop = AspectFrameEngine.getCropRect(canvas.width, canvas.height);
      compCanvas = document.createElement('canvas');
      // Ensure even dimensions for H.264 MP4 hardware encoders
      compCanvas.width = Math.max(2, Math.floor(crop.outW / 2) * 2);
      compCanvas.height = Math.max(2, Math.floor(crop.outH / 2) * 2);
      compCtx = compCanvas.getContext('2d');

      isRecording = true;
      renderer.render(scene, camera);
      compositeFrame();

      const canvasStream = compCanvas.captureStream ? compCanvas.captureStream(60) : compCanvas.mozCaptureStream(60);
      const audioStream = SoundEngine.getAudioStream ? SoundEngine.getAudioStream() : null;

      let combinedStream;
      if (audioStream && audioStream.getAudioTracks().length > 0) {
        combinedStream = new MediaStream([
          ...canvasStream.getVideoTracks(),
          ...audioStream.getAudioTracks()
        ]);
      } else {
        combinedStream = canvasStream;
      }

      const mimeTypes = [
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm'
      ];
      const selectedMime = mimeTypes.find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';

      const recOptions = { videoBitsPerSecond: 9000000 };
      if (selectedMime) recOptions.mimeType = selectedMime;

      mediaRecorder = new MediaRecorder(combinedStream, recOptions);
      recordedChunks = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          recordedChunks.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        clearInterval(recordTimer);
        const recBar = document.getElementById('rec-bar');
        if (recBar) recBar.classList.add('hidden');
        document.getElementById('tour-btn')?.classList.remove('recording-active');
        isRecording = false;

        if (recordedChunks.length === 0) {
          flash('⚠️ 未录制到有效视频帧');
          return;
        }

        const mime = selectedMime || 'video/webm';
        const isMp4 = mime.includes('mp4');
        const ext = isMp4 ? 'mp4' : 'webm';
        const blob = new Blob(recordedChunks, { type: mime });

        if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
        currentBlobUrl = URL.createObjectURL(blob);

        const now = new Date();
        const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
        const locName = currentLocation === 'monica' ? '4thFloorApartments' : 'CentralPerk';
        const ratioTag = currentAspectMode === 'auto' ? 'Full' : currentAspectMode.replace(':', 'x');
        const filename = `Friends-3D-${locName}-${ratioTag}-${stamp}.${ext}`;

        const a = document.createElement('a');
        a.href = currentBlobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        showVideoModal(currentBlobUrl, filename);
        SoundEngine.playSFX('shutter');
        flash(`🎉 录屏已完成并开始下载：${filename}`);
      };

      mediaRecorder.start(250);
      startTime = Date.now();

      const recBar = document.getElementById('rec-bar');
      if (recBar) recBar.classList.remove('hidden');
      document.getElementById('tour-btn')?.classList.add('recording-active');
      const timerEl = document.getElementById('rec-timer');
      if (timerEl) timerEl.textContent = '00:00';
      const audioTagEl = document.getElementById('rec-audio-tag');
      if (audioTagEl) {
        const ratioLabel = currentAspectMode === 'auto' ? '自适应' : currentAspectMode;
        audioTagEl.textContent = `${ratioLabel}${burnSubtitles ? ' · 双语字幕' : ''} · 原声`;
      }

      recordTimer = setInterval(() => {
        const sec = Math.floor((Date.now() - startTime) / 1000);
        const m = Math.floor(sec / 60).toString().padStart(2, '0');
        const s = (sec % 60).toString().padStart(2, '0');
        if (timerEl) timerEl.textContent = `${m}:${s}`;
      }, 500);

      if (opts.autoClean && !isCleanScreen) {
        toggleCleanScreen(true);
      }

      closeTourModal();
      SoundEngine.playSFX('pop');
      flash(`⏺️ 60FPS 社媒录屏已开始 (${currentAspectMode === 'auto' ? '全画幅' : currentAspectMode})！`);
    } catch (err) {
      isRecording = false;
      console.error('Failed to start recording:', err);
      flash(`⚠️ 启动录屏失败: ${err.message}`);
    }
  }

  function stopRecording() {
    if (!isRecording || !mediaRecorder) return;
    try {
      mediaRecorder.stop();
    } catch (err) {
      console.error('Stop recording error:', err);
    }
  }

  function cancelRecording() {
    if (!isRecording || !mediaRecorder) return;
    try {
      mediaRecorder.ondataavailable = null;
      mediaRecorder.onstop = null;
      mediaRecorder.stop();
    } catch (e) {}
    clearInterval(recordTimer);
    const recBar = document.getElementById('rec-bar');
    if (recBar) recBar.classList.add('hidden');
    document.getElementById('tour-btn')?.classList.remove('recording-active');
    isRecording = false;
    recordedChunks = [];
    flash('✕ 已取消本次录制');
  }

  function takeCleanSnapshot() {
    SoundEngine.playSFX('shutter');
    triggerShutterFlash();

    const snapCanvas = captureCompositedSceneCanvas(currentAspectMode !== 'auto');
    const dataUrl = snapCanvas.toDataURL('image/png');

    const now = new Date();
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
    const ratioTag = currentAspectMode === 'auto' ? 'Full' : currentAspectMode.replace(':', 'x');
    const filename = `Friends-3D-${currentLocation === 'monica' ? 'Apartments' : 'CentralPerk'}-${ratioTag}-${stamp}.png`;

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    flash(`📸 已导出超清 PNG 截图 (${ratioTag})：${filename}`);
  }

  return {
    startRecording,
    stopRecording,
    cancelRecording,
    takeCleanSnapshot,
    compositeFrame,
    isRecordingActive
  };
})();

// ==================== TOUR & VIDEO MODAL CONTROLLERS ====================
function openTourModal() {
  closeAllPanels();
  const modal = document.getElementById('tour-modal');
  if (modal) modal.classList.remove('hidden');
  const overlay = document.getElementById('panel-overlay');
  if (overlay) overlay.classList.remove('hidden');
  SoundEngine.playSFX('pop');
}

function closeTourModal() {
  const modal = document.getElementById('tour-modal');
  if (modal) modal.classList.add('hidden');
  const overlay = document.getElementById('panel-overlay');
  if (overlay) overlay.classList.add('hidden');
}

let lastExportedVideoUrl = '';
let lastExportedVideoName = '';

function showVideoModal(url, filename) {
  lastExportedVideoUrl = url;
  lastExportedVideoName = filename;
  const modal = document.getElementById('video-modal');
  if (modal) modal.classList.remove('hidden');
  const overlay = document.getElementById('panel-overlay');
  if (overlay) overlay.classList.remove('hidden');

  const video = document.getElementById('video-preview');
  if (video) {
    video.src = url;
    video.play().catch(() => {});
  }
}

function closeVideoModal() {
  const modal = document.getElementById('video-modal');
  if (modal) modal.classList.add('hidden');
  const overlay = document.getElementById('panel-overlay');
  if (overlay) overlay.classList.add('hidden');
  const video = document.getElementById('video-preview');
  if (video) {
    video.pause();
    video.src = '';
  }
}
