// ============================================================================
// THREE.JS INITIALIZATION, ZERO-GC RENDER LOOP, ATMOSPHERE & UI BOOTSTRAP
// ============================================================================

// Reusable scratch vectors to eliminate per-frame GC allocations in animate()
const _headWorld = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _sparkleOrigin = new THREE.Vector3();

// ==================== CINEMATIC TYNDALL DUST MOTES ====================
function createCinematicDustMotes() {
  const count = 110;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const initialY = new Float32Array(count);
  const speeds = new Float32Array(count);
  const driftPhases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 22;
    positions[i * 3 + 1] = 0.6 + Math.random() * 7.4;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    initialY[i] = positions[i * 3 + 1];
    speeds[i] = 0.12 + Math.random() * 0.22;
    driftPhases[i] = Math.random() * Math.PI * 2;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255, 245, 215, 0.95)');
  g.addColorStop(0.35, 'rgba(255, 215, 155, 0.55)');
  g.addColorStop(1, 'rgba(255, 190, 110, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c);

  const pointsMat = new THREE.PointsMaterial({
    size: 0.42,
    map: tex,
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  dustParticles = new THREE.Points(geometry, pointsMat);
  dustParticles.userData = { initialY, speeds, driftPhases, count };
  (stageSpinGroup || scene).add(dustParticles);
}

// ==================== THREE.JS INITIALIZATION & RENDER LOOP ====================
function initThreeScene() {
  const canvas = document.getElementById('voxel-canvas');
  scene = new THREE.Scene();

  // Narrow-FOV Isometric-like Perspective (26 deg) gives that crisp Miniature Island look when zoomed out,
  // while still allowing smooth 3D close-up zooming right into the characters!
  camera = new THREE.PerspectiveCamera(26, window.innerWidth / window.innerHeight, 0.1, 380);
  camera.position.copy(CAM_PRESETS.island.pos);

  // preserveDrawingBuffer: false avoids full-frame buffer copy overhead on Safari Retina;
  // snapshots call synchronous renderer.render(scene, camera) right before toDataURL()!
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.copy(CAM_PRESETS.island.look);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.minDistance = 6.5;
  controls.maxDistance = 220;

  renderer.domElement.addEventListener('pointerdown', () => {
    camTargetPos = null;
    camTargetLook = null;
  });

  // Sync zoom slider when user uses mouse wheel
  renderer.domElement.addEventListener('wheel', () => {
    camTargetPos = null;
    camTargetLook = null;
    const maxDist = currentLocation === 'monica' ? 145.0 : 52.0;
    const dist = camera.position.distanceTo(controls.target);
    const val = Math.round(THREE.MathUtils.clamp(((maxDist - dist) / (maxDist - 9.2)) * 85 + 15, 15, 100));
    const slider = document.getElementById('zoom-slider');
    if (slider) {
      slider.value = val;
      updateZoomLabel(val);
    }
  }, { passive: true });

  const ambientLight = new THREE.AmbientLight(0xfff5e8, 0.76);
  ambientLight.name = 'ambientLight';
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xfff7e8, 0x6b4a35, 0.24);
  hemiLight.name = 'hemiLight';
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xfff0d6, 0.92);
  dirLight.name = 'dirLight';
  dirLight.position.set(18, 34, 24);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 120;
  dirLight.shadow.bias = -0.00015;
  dirLight.shadow.normalBias = 0.04;
  const d = 42;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  scene.add(dirLight);

  // Cinematic Soft Rim / Back Light
  const rimLight = new THREE.DirectionalLight(0xffeedd, 0.42);
  rimLight.name = 'rimLight';
  rimLight.position.set(-18, 16, -14);
  scene.add(rimLight);

  const centerGlow = new THREE.PointLight(0xff9f45, 0.72, 22);
  centerGlow.position.set(-1.0, 7.5, 2.0);
  scene.add(centerGlow);
  warmPointLights.push(centerGlow);

  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();

  // Master Spin Stage Group holds both Dioramas + Characters
  stageSpinGroup = new THREE.Group();
  scene.add(stageSpinGroup);

  cafeDioramaGroup = new THREE.Group();
  monicaDioramaGroup = new THREE.Group();
  monicaDioramaGroup.visible = false;
  stageSpinGroup.add(cafeDioramaGroup);
  stageSpinGroup.add(monicaDioramaGroup);

  // Build Central Perk immediately for instant first paint!
  try {
    buildCafeDiorama();
  } catch (err) {
    console.error('buildCafeDiorama error:', err);
  }

  try {
    buildAllCharacters();
  } catch (err) {
    console.error('buildAllCharacters error:', err);
  }

  try {
    createCinematicDustMotes();
  } catch (err) {
    console.error('createCinematicDustMotes error:', err);
  }

  try {
    applyLocationState('cafe');
  } catch (err) {
    console.error('applyLocationState error:', err);
  }

  try {
    setup3DInteractions();
  } catch (err) {
    console.error('setup3DInteractions error:', err);
  }

  window.addEventListener('resize', onWindowResize);
  requestAnimationFrame(animate);

  // Warm-build 4th-Floor Dual Apartments asynchronously right after first paint!
  const scheduleIdle = window.requestIdleCallback || ((cb) => setTimeout(cb, 180));
  scheduleIdle(() => {
    if (typeof ensureMonicaDioramaBuilt === 'function') {
      ensureMonicaDioramaBuilt();
    }
  });
}

function isObjectVisibleInHierarchy(obj) {
  let cur = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

function getHoverTooltipForData(data) {
  if (!data) return '';
  if (data.type === 'character') {
    const meta = CHAR_META[data.char];
    return `👤 点击聚焦：${meta ? meta.name : data.char}`;
  }
  if (data.type === 'animated_door') {
    const clean = data.message ? data.message.replace(/^🚪\s*/, '').split('！')[0] : '公寓房门';
    return `🚪 点击开/关 · ${clean}`;
  }
  if (data.type === 'barcalounger') return '🛋️ 点击弹起/收回灵魂皮躺椅脚托';
  if (data.type === 'cheesecake') return '🍰 点击触发：过道偷吃芝士蛋糕';
  if (data.type === 'foosball') return '⚽ 点击触发：19号桌上足球大战';
  if (data.type === 'canoe') return '🛶 点击触发：客厅划独木舟';
  if (data.type === 'pat_dog' || data.type === 'pat_the_dog') return '🐶 点击互动：Pat the Dog 陶瓷大白狗';
  if (data.type === 'duck' || data.type === 'chick_duck') return '🐥 点击互动：Chandler 的小鸡与小鸭';
  if (data.type === 'hugsy') return '🐧 点击互动：Joey 的企鹅玩偶 Hugsy';
  if (data.type === 'tv') return '📺 点击查看：Joey 打造的超大电视柜';
  if (data.type === 'bathroom') return '🛁 点击互动：Monica 浴室泡澡小黄鸭';
  if (data.type === 'taxi') return '🚕 点击鸣笛加速：纽约黄色计程车';
  if (data.type === 'pigeon') return '🐦 点击惊飞：消防梯曼哈顿小鸽子';
  if (data.type === 'window') return '🔭 点击触发：飘窗围观街对面';
  if (data.type === 'coffee') {
    return data.scenario === 'trivia' ? '🏆 点击触发：公寓归属大竞猜' : '☕ 点击升腾热咖啡浓缩蒸汽';
  }
  if (data.type === 'cake') return '🍰 点击触发：Joey 吧台护食';
  if (data.type === 'guitar') return '🎸 点击触发：Phoebe 弹唱《Smelly Cat》';
  if (data.type === 'sign') return '🔔 点击互动：Central Perk 霓虹招牌';
  if (data.type === 'lamp') return '💡 点击互动：复古暖光落地灯';
  if (data.message) {
    const shortMsg = data.message.split(/[！!·]/)[0].trim();
    return shortMsg.length > 26 ? `${shortMsg.slice(0, 26)}…` : shortMsg;
  }
  return '';
}

function setup3DInteractions() {
  const canvas = document.getElementById('voxel-canvas');
  const hoverTip = document.getElementById('prop-hover-tip');
  let downX = 0, downY = 0;
  let isPointerDragging = false;
  let hoverPending = false;
  let lastMoveX = 0, lastMoveY = 0;

  const hideHoverTip = () => {
    if (hoverTip) hoverTip.classList.add('hidden');
  };

  // Throttle raycast hover cursor & tooltip checks to once per animation frame (saves CPU on 120Hz trackpads)
  canvas.addEventListener('pointermove', e => {
    lastMoveX = e.clientX;
    lastMoveY = e.clientY;
    if (isPointerDragging) {
      hideHoverTip();
      return;
    }
    if (hoverPending) return;
    hoverPending = true;
    requestAnimationFrame(() => {
      hoverPending = false;
      if (isPointerDragging || isCleanScreen) {
        hideHoverTip();
        return;
      }
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((lastMoveX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((lastMoveY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false).filter(h => isObjectVisibleInHierarchy(h.object));
      if (hits.length > 0) {
        canvas.style.cursor = 'pointer';
        const tipText = getHoverTooltipForData(hits[0].object.userData);
        if (hoverTip && tipText) {
          hoverTip.textContent = tipText;
          hoverTip.classList.remove('hidden');
          const tipW = hoverTip.offsetWidth || 180;
          const flipLeft = (lastMoveX + tipW + 28) > window.innerWidth;
          hoverTip.style.left = `${flipLeft ? (lastMoveX - tipW - 14) : lastMoveX}px`;
          hoverTip.style.top = `${Math.max(24, Math.min(window.innerHeight - 24, lastMoveY))}px`;
        } else {
          hideHoverTip();
        }
      } else {
        canvas.style.cursor = 'grab';
        hideHoverTip();
      }
    });
  });

  canvas.addEventListener('pointerleave', hideHoverTip);

  canvas.addEventListener('pointerdown', e => {
    downX = e.clientX;
    downY = e.clientY;
    isPointerDragging = true;
    hideHoverTip();
    canvas.style.cursor = 'grabbing';
  });

  canvas.addEventListener('pointerup', e => {
    isPointerDragging = false;
    canvas.style.cursor = 'grab';
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false).filter(h => isObjectVisibleInHierarchy(h.object));
    if (hits.length > 0) {
      const data = hits[0].object.userData;
      if (data.type === 'character') {
        SoundEngine.playSFX('pop');
        focusCharacter(data.char);
      } else if (data.type === 'animated_door' && data.door) {
        data.door.toggle();
      } else if (data.type === 'barcalounger') {
        if (data.recliner) {
          data.recliner.toggle();
        } else {
          SoundEngine.playSFX('recliner');
          triggerCrowdEmotes({ joey: '🛋️😍', chandler: '🛋️✨' });
          flash(data.message || '🛋️ Joey & Chandler 的灵魂皮躺椅 Barcaloungers！');
        }
      } else if (data.type === 'coffee') {
        if (data.scenario) triggerScenario(data.scenario);
        else boostCoffeeSteam();
      } else if (data.type === 'guitar') {
        triggerScenario('smellycat');
      } else if (data.type === 'foosball') {
        SoundEngine.playSFX('foosball');
        animatedFoosball.spinUntil = performance.now() + 5500;
        triggerScenario('foosball');
      } else if (data.type === 'cheesecake') {
        SoundEngine.playSFX('cheesecake');
        animatedCheesecake.nibbleUntil = performance.now() + 12500;
        spawnSparkles(new THREE.Vector3(0, 0.6, 4.0), [0xffd15c, 0xffeb99, 0xc42735, 0xffffff], 18);
        triggerScenario('cheesecake');
      } else if (data.type === 'canoe') {
        SoundEngine.playSFX('canoe');
        animatedCanoe.activeUntil = performance.now() + 6500;
        triggerScenario('canoe');
      } else if (data.type === 'pat_the_dog' || data.type === 'pat_dog') {
        SoundEngine.playSFX('bark');
        triggerCrowdEmotes({ joey: '🐶❤️', chandler: '🙄' });
        flash(data.message || '🐶 Pat the Dog 白狗雕像！Joey 巨星时期的心爱收藏！');
      } else if (data.type === 'duck' || data.type === 'chick_duck') {
        SoundEngine.playSFX('duck');
        animatedPets.quackUntil = performance.now() + 4500;
        triggerCrowdEmotes({ joey: '🐥❤️', chandler: '🦆✨' });
        flash(data.message || '🐥 Chandler 的小黄鸭与小鸡！"Who\'s a good boy? Quack quack!"');
      } else if (data.type === 'bathroom') {
        SoundEngine.playSFX('pop');
        triggerCrowdEmotes({ chandler: '🛁🐥', monica: '🧼' });
        flash(data.message || '🛁 Monica 的卫生间 · 发现钱德勒最爱泡澡的小黄鸭！🐥');
      } else if (data.type === 'taxi') {
        SoundEngine.playSFX('cab_horn');
        if (animatedYellowCab) {
          animatedYellowCab.boostUntil = performance.now() + 3200;
          spawnSparkles(new THREE.Vector3(animatedYellowCab.x, 0.6, -1.85), [0xf2b90c, 0xffffff, 0xffe680], 12);
        }
        flash(data.message || '🚕 哔哔——！纽约黄色计程车呼啸穿梭！"Taxi! Take me to Central Perk!" 📯');
      } else if (data.type === 'pigeon') {
        SoundEngine.playSFX('pigeon');
        if (animatedPigeon) {
          animatedPigeon.flutterUntil = performance.now() + 2600;
          spawnSparkles(new THREE.Vector3(2.2, 2.35, -0.75), [0xb0c4de, 0xffffff, 0x7a828e], 10);
        }
        flash(data.message || '🐦 曼哈顿常客小鸽子受到惊扰扑腾起翅膀！"Coo-coo!"');
      } else if (data.type === 'lamp') {
        SoundEngine.playSFX('pop');
        flash(data.message || '💡 复古暖光落地灯/吊灯 · 营造温暖温馨的纽约公寓夜景');
      } else if (data.type === 'door' || data.type === 'balcony_door') {
        SoundEngine.playSFX('door');
        if (data.door) data.door.toggle();
        else if (data.scenario) triggerScenario(data.scenario);
        else if (data.message) flash(data.message);
      } else if (data.scenario) {
        triggerScenario(data.scenario);
      } else if (data.message) {
        SoundEngine.playSFX('pop');
        flash(data.message);
      }
    }
  });
}

// Zero-allocation 3D -> 2D screen projection
function projectOffsetTo2D(baseVec3, offsetY) {
  _projVec.set(baseVec3.x, baseVec3.y + offsetY, baseVec3.z).project(camera);
  return {
    x: (_projVec.x * 0.5 + 0.5) * window.innerWidth,
    y: (-(_projVec.y * 0.5) + 0.5) * window.innerHeight,
    visible: _projVec.z < 1
  };
}

let lastAnimTimeMs = 0;

function animate(timeMs) {
  requestAnimationFrame(animate);

  // Battery & thermal saver: skip heavy simulation when browser tab is hidden and not recording
  if (document.hidden && !(typeof RecorderEngine !== 'undefined' && RecorderEngine.isRecordingActive())) {
    lastAnimTimeMs = timeMs;
    return;
  }

  const deltaMs = lastAnimTimeMs ? Math.min(100, timeMs - lastAnimTimeMs) : 16.6;
  lastAnimTimeMs = timeMs;
  const t = timeMs * 0.001;

  // 360° Diorama Spin Transition Animation (Central Perk <-> 4th Floor Dual Apartments)
  if (spinTransition && stageSpinGroup) {
    const elapsed = timeMs - spinTransition.startTime;
    const progress = Math.min(1, elapsed / spinTransition.duration);
    const eased = progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    stageSpinGroup.rotation.y = eased * Math.PI * 2;
    const scalePulse = 1 - 0.18 * Math.sin(progress * Math.PI);
    stageSpinGroup.scale.set(scalePulse, scalePulse, scalePulse);

    if (progress >= 0.5 && !spinTransition.swapped) {
      spinTransition.swapped = true;
      applyLocationState(spinTransition.targetLocation);
    }

    if (progress >= 1) {
      stageSpinGroup.rotation.y = 0;
      stageSpinGroup.scale.set(1, 1, 1);
      const arrivedLoc = spinTransition.targetLocation;
      spinTransition = null;
      if (arrivedLoc === 'monica') {
        flash("🏢 欢迎来到 4 楼！左侧 Joey & Chandler 家 (19号)，中间连廊，右侧 Monica 家 (20号)！");
      } else {
        flash("☕ 欢迎回到 Central Perk 咖啡馆！");
      }
    }
  }

  if (typeof TourEngine !== 'undefined' && TourEngine.isPlaying()) {
    TourEngine.update(deltaMs);
  } else if (camTargetPos && camTargetLook) {
    camera.position.lerp(camTargetPos, 0.075);
    controls.target.lerp(camTargetLook, 0.075);
    if (camera.position.distanceTo(camTargetPos) < 0.08) {
      camTargetPos = null;
      camTargetLook = null;
    }
  }
  controls.update();

  if (currentLocation === 'cafe') {
    if (serviceSignGroup) {
      serviceSignGroup.rotation.z = Math.sin(t * 1.4) * 0.025;
    }

    steamParticles.forEach(sp => {
      const cycle = (t * 0.65 + sp.offset) % 1.8;
      sp.mesh.position.y = sp.baseY + cycle * 1.15;
      sp.mesh.position.x = sp.baseX + Math.sin(t * 2.2 + sp.offset) * 0.12;
      sp.mesh.material.opacity = Math.max(0, (1 - cycle / 1.8) * 0.55);
    });
  }

  for (let i = noteParticles.length - 1; i >= 0; i--) {
    const np = noteParticles[i];
    np.mesh.position.y += np.vy;
    np.mesh.rotation.y += 0.08;
    np.life -= 0.016;
    if (np.life <= 0) {
      scene.remove(np.mesh);
      noteParticles.splice(i, 1);
    }
  }

  // Cinematic Floating Tyndall Dust Motes
  if (dustParticles) {
    const pos = dustParticles.geometry.attributes.position.array;
    const { speeds, driftPhases, count } = dustParticles.userData;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] = ((pos[i * 3 + 1] - 0.6 + speeds[i] * 0.012) % 7.4) + 0.6;
      pos[i * 3 + 0] += Math.sin(t * 0.7 + driftPhases[i]) * 0.003;
      pos[i * 3 + 2] += Math.cos(t * 0.6 + driftPhases[i]) * 0.003;
    }
    dustParticles.geometry.attributes.position.needsUpdate = true;
  }

  // ==================== 4TH FLOOR DYNAMIC PROPS (Only compute when visible!) ====================
  if (currentLocation === 'monica' && isMonicaDioramaBuilt) {
    // 1. Interactive Pivoting Doors (#19, #20, Balcony Door)
    animatedDoors.forEach(d => {
      if (!d.pivot) return;
      d.currentAngle = THREE.MathUtils.lerp(d.currentAngle, d.targetAngle, 0.12);
      d.pivot.rotation.y = d.currentAngle;
    });

    // 2. Interactive Barcaloungers Recline Animation
    animatedRecliners.forEach(rec => {
      rec.progress = THREE.MathUtils.lerp(rec.progress, rec.targetProgress, 0.09);
      if (rec.backPivot) rec.backPivot.rotation.x = -0.15 - 0.45 * rec.progress;
      if (rec.footPivot) rec.footPivot.rotation.x = 0.88 * rec.progress;
      if (rec.leverPivot) rec.leverPivot.rotation.x = -0.65 * rec.progress;

      if (!rec.isJoey && charObjects.chandler && !charObjects.chandler.walkState) {
        const ch = charObjects.chandler;
        if (ch.isSeated) {
          ch.torso.rotation.x = -0.32 * rec.progress;
          ch.leftLeg.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2.2, -0.05, rec.progress);
          ch.rightLeg.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2.2, -0.05, rec.progress);
          ch.group.position.y = ch.baseY - 0.16 * rec.progress;
        }
      }
      if (rec.isJoey && charObjects.joey && !charObjects.joey.walkState) {
        const j = charObjects.joey;
        if (j.isSeated) {
          j.torso.rotation.x = -0.32 * rec.progress;
          j.leftLeg.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2.2, -0.05, rec.progress);
          j.rightLeg.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2.2, -0.05, rec.progress);
          j.group.position.y = j.baseY - 0.16 * rec.progress;
        }
      }
    });

    // 3. Foosball Table Rod Spinning & Ball Bounce
    if (animatedFoosball && animatedFoosball.rods && animatedFoosball.rods.length) {
      const isSpinning = timeMs < animatedFoosball.spinUntil;
      animatedFoosball.rods.forEach(rod => {
        if (isSpinning) {
          rod.group.rotation.x += rod.baseSpeed * 0.14;
        } else {
          rod.group.rotation.x = Math.sin(t * 1.8 + rod.ri * 1.2) * 0.16;
        }
      });
      if (animatedFoosball.ball) {
        if (isSpinning) {
          animatedFoosball.ball.position.x = Math.sin(t * 9.0) * 1.1;
          animatedFoosball.ball.position.z = Math.cos(t * 6.5) * 1.8;
          animatedFoosball.ball.position.y = 2.22 + Math.abs(Math.sin(t * 18.0)) * 0.12;
        } else {
          animatedFoosball.ball.position.x = Math.sin(t * 0.8) * 0.25;
          animatedFoosball.ball.position.z = Math.cos(t * 0.6) * 0.35;
          animatedFoosball.ball.position.y = 2.22;
        }
      }
    }

    // 4. Living Room Canoe Rocking & Oar Rowing
    if (animatedCanoe && animatedCanoe.group) {
      const isRowing = timeMs < animatedCanoe.activeUntil;
      if (isRowing) {
        animatedCanoe.group.position.y = animatedCanoe.baseY + Math.sin(t * 4.5) * 0.10;
        animatedCanoe.group.rotation.z = Math.sin(t * 4.5) * 0.05;
        animatedCanoe.group.rotation.y = animatedCanoe.baseRotY + Math.sin(t * 2.2) * 0.04;
        if (animatedCanoe.oar1) {
          animatedCanoe.oar1.rotation.y = 0.35 + Math.sin(t * 4.5) * 0.42;
          animatedCanoe.oar1.rotation.x = Math.sin(t * 4.5) * 0.16;
        }
        if (animatedCanoe.oar2) {
          animatedCanoe.oar2.rotation.y = -0.35 - Math.sin(t * 4.5) * 0.42;
          animatedCanoe.oar2.rotation.x = -Math.sin(t * 4.5) * 0.16;
        }
      } else {
        animatedCanoe.group.position.y = animatedCanoe.baseY + Math.sin(t * 1.4) * 0.02;
        animatedCanoe.group.rotation.z = Math.sin(t * 1.4) * 0.015;
        if (animatedCanoe.oar1) animatedCanoe.oar1.rotation.y = 0.35;
        if (animatedCanoe.oar2) animatedCanoe.oar2.rotation.y = -0.35;
      }
    }

    // 5. The Chick & The Duck Waddling & Pecking
    if (animatedPets && animatedPets.duck && animatedPets.duckHead) {
      const isExcited = timeMs < animatedPets.quackUntil;
      const waddleSpeed = isExcited ? 14.0 : 5.0;
      const bobSpeed = isExcited ? 10.0 : 3.5;
      animatedPets.duck.rotation.y = Math.sin(t * waddleSpeed * 0.5) * 0.18;
      animatedPets.duck.rotation.z = Math.sin(t * waddleSpeed) * 0.12;
      animatedPets.duckHead.rotation.x = Math.sin(t * bobSpeed) * 0.28 + 0.1;
      if (isExcited && Math.random() < 0.08) {
        spawnSparkles(_sparkleOrigin.set(-17.6, 1.0, 6.8), 0xffd15c, 2);
      }
    }
    if (animatedPets && animatedPets.chick && animatedPets.chickHead) {
      const isExcited = timeMs < animatedPets.quackUntil;
      const hopSpeed = isExcited ? 18.0 : 8.0;
      animatedPets.chick.position.y = Math.max(0, Math.sin(t * hopSpeed)) * (isExcited ? 0.25 : 0.1);
      animatedPets.chickHead.rotation.x = Math.sin(t * (hopSpeed * 0.7)) * 0.35 + 0.12;
    }

    // 6. Dropped Floor Cheesecake Squish & Crumb Sparkles
    if (animatedCheesecake && animatedCheesecake.group) {
      const isEating = timeMs < animatedCheesecake.nibbleUntil;
      if (isEating) {
        const wobble = Math.sin(t * 14.0) * 0.04;
        animatedCheesecake.group.scale.set(1.0 + wobble, 1.0 - wobble, 1.0 + wobble);
        if (Math.random() < 0.20) {
          spawnSparkles(_sparkleOrigin.set(0, 0.45, 4.0), [0xffd15c, 0xffeb99, 0xc42735, 0xffffff], 2);
        }
      } else {
        animatedCheesecake.group.scale.set(1, 1, 1);
      }
    }

    // 7. Manhattan Street Cruising NYC Yellow Cab
    if (animatedYellowCab && animatedYellowCab.group) {
      const cab = animatedYellowCab;
      const isBoosted = timeMs < (cab.boostUntil || 0);
      const speed = isBoosted ? 0.095 : 0.042;
      if (cab.isWaiting) {
        if (timeMs > cab.resumeTime) {
          cab.isWaiting = false;
        }
      } else {
        cab.x += speed;
        cab.wheels.forEach(w => {
          w.rotation.z -= speed * 3.6;
        });
        cab.group.position.y = -0.06 + Math.sin(t * 18.0) * 0.012;
        cab.group.position.x = cab.x;

        if (cab.x > 13.5) {
          cab.x = -13.5;
          cab.group.position.x = cab.x;
          cab.isWaiting = true;
          cab.resumeTime = timeMs + 1800 + Math.random() * 2200;
        }
      }
    }

    // 8. Fire Escape Perched Voxel Pigeon
    if (animatedPigeon && animatedPigeon.group) {
      const pig = animatedPigeon;
      const isFluttering = timeMs < (pig.flutterUntil || 0);
      if (isFluttering) {
        pig.group.position.y = 2.27 + Math.abs(Math.sin(t * 22.0)) * 0.16;
        if (pig.leftWing) pig.leftWing.rotation.z = 0.25 + Math.sin(t * 30.0) * 0.85;
        if (pig.rightWing) pig.rightWing.rotation.z = -0.25 - Math.sin(t * 30.0) * 0.85;
        if (pig.head) pig.head.rotation.x = Math.sin(t * 14.0) * 0.35;
      } else {
        pig.group.position.y = 2.27;
        if (pig.leftWing) pig.leftWing.rotation.z = 0.08;
        if (pig.rightWing) pig.rightWing.rotation.z = -0.08;

        const peckCycle = (t * 0.55) % 3.0;
        if (peckCycle < 0.75) {
          pig.head.rotation.x = 0.52 + Math.sin(t * 16.0) * 0.32;
        } else {
          pig.head.rotation.x = Math.sin(t * 3.8) * 0.14;
        }
      }
    }

    // 9. Joey's CRT TV Dynamic Phosphor Flicker & Hallway Sconce Flame Flicker
    if (joeyTvLight) {
      const flick = 0.88 + Math.sin(t * 17.0) * 0.10 + (Math.random() - 0.5) * 0.14;
      const baseTvInt = (timeOfDay === 3 ? 1.7 : (timeOfDay === 2 ? 0.95 : (timeOfDay === 1 ? 0.25 : 0.45)));
      joeyTvLight.intensity = Math.max(0.08, baseTvInt * flick);
      if (joeyTvScreenMesh) {
        joeyTvScreenMesh.material.emissiveIntensity = 0.75 + Math.sin(t * 13.0) * 0.22;
      }
    }
    if (hallwaySconceLights && hallwaySconceLights.length) {
      hallwaySconceLights.forEach((sc, sIdx) => {
        const sFlick = 0.94 + Math.sin(t * 6.5 + sIdx * 2.1) * 0.06 + (Math.random() - 0.5) * 0.05;
        const baseSconceInt = (timeOfDay === 3 ? 1.35 : (timeOfDay === 2 ? 1.05 : 0.65));
        sc.intensity = baseSconceInt * sFlick;
      });
    }
  }

  // 10. Sparkle Particles Update
  for (let i = sparkleParticles.length - 1; i >= 0; i--) {
    const sp = sparkleParticles[i];
    sp.mesh.position.y += sp.vy;
    sp.mesh.position.x += sp.vx;
    sp.mesh.position.z += sp.vz;
    sp.mesh.rotation.y += sp.rotSpeed;
    sp.mesh.rotation.x += sp.rotSpeed * 0.7;
    sp.life -= 0.022;
    sp.mesh.scale.setScalar(Math.max(0.01, sp.life));
    if (sp.life <= 0) {
      scene.remove(sp.mesh);
      sparkleParticles.splice(i, 1);
    }
  }

  const speakerObj = activeSpeakerKey ? charObjects[activeSpeakerKey] : null;
  const camDist = camera.position.distanceTo(controls.target);

  Object.values(charObjects).forEach((co, idx) => {
    const phase = t * 2.2 + idx * 1.1;

    // 1. Handle Autonomous Walking State
    if (co.walkState) {
      const ws = co.walkState;
      const target = ws.phase === 'to_target' ? ws.targetPos : (ws.returnPos || co.homePos);
      const dx = target.x - co.group.position.x;
      const dz = target.z - co.group.position.z;
      const dist2D = Math.hypot(dx, dz);

      if (dist2D > 0.12) {
        const speed = 0.055;
        co.group.position.x += (dx / dist2D) * speed;
        co.group.position.z += (dz / dist2D) * speed;
        co.group.position.y = target.y + Math.abs(Math.sin(t * 14)) * 0.12;

        const targetYaw = Math.atan2(dx, dz);
        let yawDiff = targetYaw - co.group.rotation.y;
        while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
        while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
        co.group.rotation.y += yawDiff * 0.22;
        co.group.rotation.z = Math.sin(t * 14) * 0.04;

        co.leftLeg.rotation.x = Math.sin(t * 14) * 0.65;
        co.rightLeg.rotation.x = -Math.sin(t * 14) * 0.65;
        co.leftArm.rotation.x = -Math.sin(t * 14) * 0.45;
        co.rightArm.rotation.x = Math.sin(t * 14) * 0.45;
      } else {
        co.group.rotation.z = 0;
        co.group.position.copy(target);
        if (ws.phase === 'to_target') {
          co.group.rotation.y = ws.targetRotY;
          co.leftLeg.rotation.x = 0;
          co.rightLeg.rotation.x = 0;

          if (ws.actionType === 'cheesecake') {
            if (co.key === 'chandler' || co.key === 'rachel') {
              co.torso.rotation.x = 0.42;
              co.rightArm.rotation.x = -1.15 + Math.sin(t * 7.5) * 0.28;
              co.leftArm.rotation.x = -0.55;
              co.head.rotation.x = 0.35;
              if (Math.random() < 0.10) {
                spawnSparkles(_sparkleOrigin.set(0, 0.6, 4.0), [0xffd15c, 0xffeb99, 0xc42735], 2);
              }
            } else if (co.key === 'joey') {
              const hasFork = !!co.rightArm.getObjectByName('silverForkProp');
              if (hasFork) {
                co.torso.rotation.x = 0.38;
                co.rightArm.rotation.x = -1.18 + Math.sin(t * 7.2) * 0.28;
                co.rightArm.rotation.z = -0.15;
                co.leftArm.rotation.x = -0.52;
                co.head.rotation.x = 0.32;
                if (Math.random() < 0.12) {
                  spawnSparkles(_sparkleOrigin.set(0, 0.6, 4.0), [0xffd15c, 0xffeb99, 0xc42735], 2);
                }
              } else {
                co.torso.rotation.x = -0.06;
                co.rightArm.rotation.x = -0.55 + Math.sin(t * 3.0) * 0.12;
                co.rightArm.rotation.z = -0.25;
                co.leftArm.rotation.x = -0.15;
                co.head.rotation.y = 0.28;
                co.head.rotation.x = -0.08;
              }
            }
          } else if (ws.actionType === 'foosball') {
            co.torso.rotation.x = 0.28;
            const isSpinning = timeMs < animatedFoosball.spinUntil;
            if (isSpinning) {
              co.leftArm.rotation.x = -1.0 + Math.sin(t * 14.0) * 0.45;
              co.rightArm.rotation.x = -1.0 - Math.sin(t * 14.0) * 0.45;
            } else {
              if (co.key === 'joey') {
                co.group.position.y = co.baseY + 0.35 + Math.abs(Math.sin(t * 8.0)) * 0.15;
                co.leftArm.rotation.x = -2.7;
                co.rightArm.rotation.x = -2.7;
                co.head.rotation.x = -0.25;
              } else {
                co.head.rotation.x = 0.45;
                co.leftArm.rotation.x = -0.2;
                co.rightArm.rotation.x = -0.2;
              }
            }
          } else if (ws.actionType === 'canoe') {
            if (co.key === 'joey') {
              co.torso.rotation.x = Math.sin(t * 4.5) * 0.20;
              co.leftArm.rotation.x = -0.7 + Math.sin(t * 4.5) * 0.48;
              co.rightArm.rotation.x = -0.7 + Math.sin(t * 4.5) * 0.48;
            } else {
              co.torso.rotation.x = 0.14;
              co.head.rotation.z = 0.22;
              co.head.rotation.x = 0.15;
              co.leftArm.rotation.x = -0.25;
              co.rightArm.rotation.x = -0.25;
            }
          } else if (ws.actionType === 'turkey') {
            co.group.rotation.z = Math.sin(t * 8.5) * 0.18;
            co.leftArm.rotation.z = 0.55 + Math.sin(t * 8.5) * 0.38;
            co.leftArm.rotation.x = -0.45 + Math.cos(t * 8.5) * 0.30;
            co.rightArm.rotation.z = -0.55 - Math.sin(t * 8.5) * 0.38;
            co.rightArm.rotation.x = -0.45 + Math.cos(t * 8.5) * 0.30;
            co.head.rotation.x = Math.sin(t * 17.0) * 0.14;
            if (Math.random() < 0.14) {
              spawnSparkles(_sparkleOrigin.set(5.2, 2.6, 5.9), [0xff4d6d, 0xff758f, 0xffd166], 2);
            }
          } else if (ws.actionType === 'clean') {
            co.torso.rotation.x = 0.22;
            co.rightArm.rotation.x = -0.9 + Math.sin(t * 14.0) * 0.35;
            co.rightArm.rotation.z = Math.cos(t * 14.0) * 0.30;
            if (Math.random() < 0.16) {
              spawnSparkles(_sparkleOrigin.set(10.3, 2.2, -1.8), [0x70d6ff, 0xffd166, 0xffffff], 2);
            }
          } else if (ws.actionType === 'ugly_naked') {
            co.torso.rotation.x = 0.28;
            co.leftArm.rotation.x = -1.25;
            co.rightArm.rotation.x = -1.25;
            co.head.rotation.y = Math.sin(t * 2.0) * 0.22;
          } else if (ws.actionType === 'peephole') {
            co.torso.rotation.x = 0.20;
            co.head.rotation.x = 0.12;
            co.head.rotation.y = Math.sin(t * 3.2 + idx) * 0.12;
            co.leftArm.rotation.x = -0.45;
            co.rightArm.rotation.x = -0.45;
          } else if (ws.actionType === 'unagi') {
            // Ross's iconic two-finger right-hand point to temple ("Unagi!")
            co.rightArm.rotation.x = -2.25 + Math.sin(t * 5.0) * 0.08;
            co.rightArm.rotation.z = 0.38;
            co.leftArm.rotation.x = -0.35;
            co.head.rotation.y = Math.sin(t * 3.0) * 0.22;
          } else if (ws.actionType === 'food') {
            co.rightArm.rotation.x = -1.2 + Math.sin(t * 6.5) * 0.30;
            co.head.rotation.x = 0.2 + Math.sin(t * 8.0) * 0.15;
            if (Math.random() < 0.12) {
              spawnSparkles(_sparkleOrigin.set(16.0, 1.8, -7.5), [0xffb703, 0xfb8500], 2);
            }
          }

          if (!ws.holdUntil) {
            ws.holdUntil = timeMs + ws.holdMs;
            if (ws.onReach) ws.onReach();
          } else if (timeMs > ws.holdUntil) {
            ws.phase = 'returning';
            removeScenarioProp(co.head, 'turkeyHeadProp');
            removeScenarioProp(co.rightArm, 'silverForkProp');
            removeScenarioProp(co.rightArm, 'cleaningSpongeProp');
            co.torso.rotation.x = 0;
            co.head.rotation.set(0, 0, 0);
            co.rightArm.rotation.z = 0;
            co.leftArm.rotation.z = 0;
          }
        } else {
          removeScenarioProp(co.head, 'turkeyHeadProp');
          removeScenarioProp(co.rightArm, 'silverForkProp');
          removeScenarioProp(co.rightArm, 'cleaningSpongeProp');
          co.torso.rotation.x = 0;
          co.head.rotation.set(0, 0, 0);
          co.rightArm.rotation.z = 0;
          co.leftArm.rotation.z = 0;
          co.group.position.copy(co.homePos);
          co.group.rotation.y = co.homeRotY;
          co.isSeated = co.homeSeated;
          co.leftLeg.rotation.x = co.isSeated ? -Math.PI / 2.2 : 0;
          co.rightLeg.rotation.x = co.isSeated ? -Math.PI / 2.2 : 0;
          const stateSpan = co.labelEl.querySelector('.label-state');
          if (stateSpan) stateSpan.textContent = '';
          co.walkState = null;
        }
      }
    } else {
      // Seated or standing idle / talking animations
      co.leftLeg.rotation.x = co.isSeated ? -Math.PI / 2.2 : 0;
      co.rightLeg.rotation.x = co.isSeated ? -Math.PI / 2.2 : 0;

      if (co.isTalking) {
        co.group.position.y = co.baseY + Math.abs(Math.sin(t * 7.5)) * 0.1;

        if (co.key === 'joey') {
          co.head.rotation.y = THREE.MathUtils.lerp(co.head.rotation.y, 0.18, 0.14);
          co.head.rotation.z = THREE.MathUtils.lerp(co.head.rotation.z, -0.16, 0.14);
          co.head.rotation.x = THREE.MathUtils.lerp(co.head.rotation.x, Math.sin(t * 7.0) * 0.14 - 0.08, 0.14);
          co.rightArm.rotation.x = THREE.MathUtils.lerp(co.rightArm.rotation.x, -0.85 + Math.sin(t * 6.0) * 0.2, 0.14);
          co.rightArm.rotation.z = THREE.MathUtils.lerp(co.rightArm.rotation.z, -0.35, 0.14);
          co.leftArm.rotation.x = THREE.MathUtils.lerp(co.leftArm.rotation.x, -0.25, 0.14);
        } else if (co.key === 'chandler') {
          co.head.rotation.y = THREE.MathUtils.lerp(co.head.rotation.y, Math.sin(t * 4.5) * 0.25, 0.14);
          co.head.rotation.z = THREE.MathUtils.lerp(co.head.rotation.z, Math.sin(t * 3.5) * 0.18, 0.14);
          co.head.rotation.x = THREE.MathUtils.lerp(co.head.rotation.x, 0.05, 0.14);
          co.leftArm.rotation.z = THREE.MathUtils.lerp(co.leftArm.rotation.z, 0.45 + Math.sin(t * 6.0) * 0.15, 0.14);
          co.rightArm.rotation.z = THREE.MathUtils.lerp(co.rightArm.rotation.z, -0.45 - Math.sin(t * 6.0) * 0.15, 0.14);
          co.leftArm.rotation.x = THREE.MathUtils.lerp(co.leftArm.rotation.x, -0.45, 0.14);
          co.rightArm.rotation.x = THREE.MathUtils.lerp(co.rightArm.rotation.x, -0.45, 0.14);
        } else if (co.key === 'monica') {
          co.head.rotation.y = THREE.MathUtils.lerp(co.head.rotation.y, Math.sin(t * 8.0) * 0.15, 0.18);
          co.head.rotation.x = THREE.MathUtils.lerp(co.head.rotation.x, Math.sin(t * 9.0) * 0.12, 0.18);
          co.leftArm.rotation.x = THREE.MathUtils.lerp(co.leftArm.rotation.x, -0.65 + Math.sin(t * 11.0) * 0.35, 0.18);
          co.rightArm.rotation.x = THREE.MathUtils.lerp(co.rightArm.rotation.x, -0.65 - Math.sin(t * 11.0) * 0.35, 0.18);
        } else if (co.key === 'ross') {
          co.head.rotation.y = THREE.MathUtils.lerp(co.head.rotation.y, Math.sin(t * 4.0) * 0.2, 0.12);
          co.head.rotation.x = THREE.MathUtils.lerp(co.head.rotation.x, Math.sin(t * 6.0) * 0.1, 0.12);
          co.leftArm.rotation.x = THREE.MathUtils.lerp(co.leftArm.rotation.x, -1.05 + Math.sin(t * 7.5) * 0.3, 0.15);
          co.rightArm.rotation.x = THREE.MathUtils.lerp(co.rightArm.rotation.x, -1.05 + Math.sin(t * 7.5) * 0.3, 0.15);
        } else if (co.key === 'phoebe') {
          co.head.rotation.y = THREE.MathUtils.lerp(co.head.rotation.y, Math.sin(t * 3.5) * 0.25, 0.12);
          co.head.rotation.z = THREE.MathUtils.lerp(co.head.rotation.z, Math.sin(t * 3.0) * 0.2, 0.12);
          co.leftArm.rotation.x = THREE.MathUtils.lerp(co.leftArm.rotation.x, -0.75, 0.14);
          co.rightArm.rotation.x = THREE.MathUtils.lerp(co.rightArm.rotation.x, -0.85 + Math.sin(t * 13.0) * 0.35, 0.2);
        } else if (co.key === 'rachel') {
          co.head.rotation.y = THREE.MathUtils.lerp(co.head.rotation.y, Math.sin(t * 5.0) * 0.18, 0.14);
          co.head.rotation.z = THREE.MathUtils.lerp(co.head.rotation.z, 0.12, 0.14);
          co.leftArm.rotation.x = THREE.MathUtils.lerp(co.leftArm.rotation.x, -0.45 + Math.sin(t * 6.0) * 0.25, 0.14);
          if (!co.rightArm.userData.hasMug) {
            co.rightArm.rotation.x = THREE.MathUtils.lerp(co.rightArm.rotation.x, -0.35 + Math.cos(t * 5.5) * 0.25, 0.14);
          }
        } else {
          co.head.rotation.y = THREE.MathUtils.lerp(co.head.rotation.y, Math.sin(t * 4.5) * 0.22, 0.14);
          co.head.rotation.x = THREE.MathUtils.lerp(co.head.rotation.x, Math.sin(t * 5.8) * 0.06, 0.14);
          co.head.rotation.z = THREE.MathUtils.lerp(co.head.rotation.z, Math.sin(t * 3.2) * 0.07, 0.14);
          co.leftArm.rotation.x = -0.35 + Math.sin(t * 6.5) * 0.35;
          if (!co.rightArm.userData.hasMug) {
            co.rightArm.rotation.x = -0.25 + Math.cos(t * 6.0) * 0.28;
          }
        }
      } else {
        co.group.position.y = co.baseY + Math.sin(phase) * 0.025;
        co.leftArm.rotation.x = Math.sin(phase * 0.7) * 0.06;

        if (timeMs > co.nextSipAt) {
          co.sipUntil = timeMs + 2200;
          co.nextSipAt = timeMs + 9000 + Math.random() * 15000;
        }
        if (timeMs < co.sipUntil) {
          const sipProg = (2200 - (co.sipUntil - timeMs)) / 2200;
          const sipCurve = Math.sin(sipProg * Math.PI);
          const baseArmX = co.rightArm.userData.hasMug ? -0.65 : 0;
          co.rightArm.rotation.x = THREE.MathUtils.lerp(baseArmX, -1.25, sipCurve);
          co.rightArm.rotation.z = -0.15 * sipCurve;
          if (!speakerObj || speakerObj === co) {
            co.head.rotation.x = THREE.MathUtils.lerp(co.head.rotation.x, 0.12 * sipCurve, 0.1);
          }
        } else if (!co.rightArm.userData.hasMug) {
          co.rightArm.rotation.x = THREE.MathUtils.lerp(co.rightArm.rotation.x, 0, 0.08);
          co.rightArm.rotation.z = THREE.MathUtils.lerp(co.rightArm.rotation.z, 0, 0.08);
        }

        // Listener Head Look-At Tracking & Attentive Nodding
        if (speakerObj && speakerObj !== co) {
          const sdx = speakerObj.group.position.x - co.group.position.x;
          const sdz = speakerObj.group.position.z - co.group.position.z;
          const worldAngleToSpeaker = Math.atan2(sdx, sdz);
          let relYaw = worldAngleToSpeaker - co.group.rotation.y;
          while (relYaw > Math.PI) relYaw -= Math.PI * 2;
          while (relYaw < -Math.PI) relYaw += Math.PI * 2;
          const targetYaw = THREE.MathUtils.clamp(relYaw * 0.72, -0.78, 0.78) + Math.sin(t * 1.4 + idx) * 0.05;
          const targetPitch = Math.sin(t * 2.8 + idx * 1.7) * 0.045;
          const targetTilt = THREE.MathUtils.clamp(relYaw * 0.08, -0.06, 0.06);
          co.head.rotation.y = THREE.MathUtils.lerp(co.head.rotation.y, targetYaw, 0.08);
          co.head.rotation.x = THREE.MathUtils.lerp(co.head.rotation.x, targetPitch, 0.08);
          co.head.rotation.z = THREE.MathUtils.lerp(co.head.rotation.z, targetTilt, 0.08);
        } else {
          co.head.rotation.y = THREE.MathUtils.lerp(co.head.rotation.y, Math.sin(phase * 0.5) * 0.1, 0.08);
          co.head.rotation.x = THREE.MathUtils.lerp(co.head.rotation.x, 0, 0.08);
          co.head.rotation.z = THREE.MathUtils.lerp(co.head.rotation.z, 0, 0.08);
        }
      }
    }

    // Natural Chest Expansion Breathing
    if (co.torso) {
      const breath = Math.sin(t * 2.2 + idx * 1.3);
      co.torso.scale.set(1 + breath * 0.03, 1 + breath * 0.015, 1 + breath * 0.04);
    }

    // Dynamic Mii Eye Blinking & Lip-Sync Mouth Animation
    if (co.faceMat && co.faceTextures) {
      if (timeMs > co.nextBlinkAt) {
        co.blinkUntil = timeMs + 145;
        co.nextBlinkAt = timeMs + (Math.random() < 0.18 ? 320 : 2600 + Math.random() * 3800);
      }
      const isBlinking = timeMs < co.blinkUntil;
      const isMouthOpen = co.isTalking && (Math.sin(t * 17.5 + idx) > -0.15);
      const targetTex = isBlinking
        ? co.faceTextures.blink
        : (isMouthOpen ? co.faceTextures.talk : co.faceTextures.normal);
      if (co.faceMat.map !== targetTex) {
        co.faceMat.map = targetTex;
        co.faceMat.needsUpdate = true;
      }
    }

    // Zero-GC 3D Head -> 2D Screen Projection
    co.head.getWorldPosition(_headWorld);
    co._distToCam = _headWorld.distanceTo(camera.position);
    co._labelPos = projectOffsetTo2D(_headWorld, 0.75);

    const emotePos = projectOffsetTo2D(_headWorld, 1.12);
    co._emotePos = emotePos;
    if (emotePos.visible) {
      co.emoteEl.style.left = `${emotePos.x}px`;
      co.emoteEl.style.top = `${emotePos.y}px`;
    }

    const bubblePos = projectOffsetTo2D(_headWorld, 1.38);
    if (bubblePos.visible) {
      const clampedX = Math.max(165, Math.min(window.innerWidth - 165, bubblePos.x));
      const clampedY = Math.max(98, Math.min(window.innerHeight - 130, bubblePos.y));
      co.bubbleEl.style.left = `${clampedX}px`;
      co.bubbleEl.style.top = `${clampedY}px`;
    }
  });

  // Sort characters front-to-back from camera so overlapping 2D labels never pile up
  const sortedChars = Object.values(charObjects).sort((a, b) => a._distToCam - b._distToCam);
  const placedLabels = [];
  sortedChars.forEach(co => {
    if (!co.group.visible) {
      co.labelEl.style.display = 'none';
      co.emoteEl.classList.remove('active');
      co.bubbleEl.classList.remove('active');
      return;
    }
    const lp = co._labelPos;
    if (!lp || !lp.visible) {
      co.labelEl.style.display = 'none';
      return;
    }
    const isOverlapping = !co.isTalking && placedLabels.some(p => Math.abs(p.x - lp.x) < 68 && Math.abs(p.y - lp.y) < 24);
    if (isOverlapping) {
      co.labelEl.style.display = 'none';
    } else {
      placedLabels.push({ x: lp.x, y: lp.y });
      co.labelEl.style.left = `${lp.x}px`;
      co.labelEl.style.top = `${lp.y}px`;
      co.labelEl.style.opacity = camDist > 38 ? '0.68' : '1';
      co.labelEl.style.zIndex = String(Math.round(100 - co._distToCam));
      co.labelEl.style.display = 'block';
    }
  });

  renderer.render(scene, camera);

  // Real-time offscreen subtitle & aspect-ratio compositor (runs ONLY while recording!)
  if (typeof RecorderEngine !== 'undefined' && RecorderEngine.isRecordingActive()) {
    RecorderEngine.compositeFrame();
  }
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  const scale = isRetroPixel ? 0.42 : Math.min(window.devicePixelRatio, 2);
  renderer.setPixelRatio(scale);
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (typeof AspectFrameEngine !== 'undefined') {
    AspectFrameEngine.updateGuideOverlay();
  }
}

// ==================== ATMOSPHERE & LIGHTING MODES ====================
function syncAtmosphereToCurrentTime(showToast = true) {
  const cafeScene = document.getElementById('cafe-scene');
  const timeIcon = document.getElementById('time-icon');
  const amb = scene ? scene.getObjectByName('ambientLight') : null;
  const hemi = scene ? scene.getObjectByName('hemiLight') : null;
  const dir = scene ? scene.getObjectByName('dirLight') : null;
  const rim = scene ? scene.getObjectByName('rimLight') : null;

  if (timeOfDay === 0) {
    if (cafeScene) cafeScene.className = 'cafe-scene studio';
    if (timeIcon) timeIcon.textContent = '🎨';
    if (amb) { amb.intensity = 0.76; amb.color.setHex(0xfff5e8); }
    if (hemi) { hemi.intensity = 0.24; hemi.color.setHex(0xfff7e8); hemi.groundColor.setHex(0x6b4a35); }
    if (dir) { dir.intensity = 0.92; dir.color.setHex(0xfff0d6); }
    if (rim) { rim.intensity = 0.40; rim.color.setHex(0xffeedd); }
    if (dustParticles) dustParticles.material.opacity = 0.52;
    warmPointLights.forEach(l => l.intensity = 0.65);
    lampBulbs.forEach(m => { if (m) m.emissiveIntensity = 0.35; });
    if (animatedYellowCab && animatedYellowCab.frontSpot) animatedYellowCab.frontSpot.intensity = 0.35;
    if (showToast) flash('🎨 微缩画布模式 · 纯净等轴测体素模型视野');
  } else if (timeOfDay === 1) {
    if (cafeScene) cafeScene.className = 'cafe-scene day';
    if (timeIcon) timeIcon.textContent = '☀️';
    if (amb) { amb.intensity = 0.78; amb.color.setHex(0xfff1d6); }
    if (hemi) { hemi.intensity = 0.28; hemi.color.setHex(0xd6eeff); hemi.groundColor.setHex(0x8a5b38); }
    if (dir) { dir.intensity = 0.98; dir.color.setHex(0xffe4b5); }
    if (rim) { rim.intensity = 0.58; rim.color.setHex(0xfff3c4); }
    if (dustParticles) dustParticles.material.opacity = 0.70;
    warmPointLights.forEach(l => l.intensity = 0.78);
    lampBulbs.forEach(m => { if (m) m.emissiveIntensity = 0.20; });
    if (animatedYellowCab && animatedYellowCab.frontSpot) animatedYellowCab.frontSpot.intensity = 0.25;
    if (showToast) flash('☀️ 暖阳午后 · 晴朗天光与暖金阳光洒满场景');
  } else if (timeOfDay === 2) {
    if (cafeScene) cafeScene.className = 'cafe-scene evening';
    if (timeIcon) timeIcon.textContent = '🌅';
    if (amb) { amb.intensity = 0.58; amb.color.setHex(0xffb894); }
    if (hemi) { hemi.intensity = 0.26; hemi.color.setHex(0xffa478); hemi.groundColor.setHex(0x452438); }
    if (dir) { dir.intensity = 0.72; dir.color.setHex(0xff9254); }
    if (rim) { rim.intensity = 0.75; rim.color.setHex(0xffaa66); }
    if (dustParticles) dustParticles.material.opacity = 0.85;
    warmPointLights.forEach(l => l.intensity = 1.25);
    lampBulbs.forEach(m => { if (m) m.emissiveIntensity = 1.45; });
    if (animatedYellowCab && animatedYellowCab.frontSpot) animatedYellowCab.frontSpot.intensity = 1.15;
    if (showToast) flash('🌅 曼哈顿粉橘晚霞 · 落日余晖与室内暖灯交织');
  } else {
    if (cafeScene) cafeScene.className = 'cafe-scene night';
    if (timeIcon) timeIcon.textContent = '🌙';
    if (amb) { amb.intensity = 0.38; amb.color.setHex(0x9bb4eb); }
    if (hemi) { hemi.intensity = 0.20; hemi.color.setHex(0x4b6cb7); hemi.groundColor.setHex(0x281912); }
    if (dir) { dir.intensity = 0.38; dir.color.setHex(0x7ca2e8); }
    if (rim) { rim.intensity = 0.48; rim.color.setHex(0x8cb4ff); }
    if (dustParticles) dustParticles.material.opacity = 0.48;
    warmPointLights.forEach(l => l.intensity = 1.60);
    lampBulbs.forEach(m => { if (m) m.emissiveIntensity = 2.40; });
    if (animatedYellowCab && animatedYellowCab.frontSpot) animatedYellowCab.frontSpot.intensity = 1.85;
    if (showToast) flash('🌙 格林威治村星夜 · 静谧靛蓝夜空与室内琥珀暖光');
  }

  if (nycBackdropMesh && PixelTextures.nycSkyline) {
    const themeName = (timeOfDay === 0) ? 'studio' : (timeOfDay === 1 ? 'day' : (timeOfDay === 2 ? 'evening' : 'night'));
    nycBackdropMesh.material.map = PixelTextures.nycSkyline(themeName);
    nycBackdropMesh.material.needsUpdate = true;
  }
}

function cycleTimeOfDay() {
  timeOfDay = (timeOfDay + 1) % 4;
  syncAtmosphereToCurrentTime(true);
}

function toggleRetroPixelMode() {
  isRetroPixel = !isRetroPixel;
  const overlay = document.getElementById('pixel-overlay');
  const canvas = document.getElementById('voxel-canvas');
  const pixelBtn = document.getElementById('pixel-toggle');
  overlay?.classList.toggle('retro-on', isRetroPixel);
  canvas?.classList.toggle('retro-pixel', isRetroPixel);
  pixelBtn?.classList.toggle('active', isRetroPixel);
  onWindowResize();
  flash(isRetroPixel ? '👾 已开启：8-Bit 复古像素颗粒滤镜' : '🧊 已开启：高清抗锯齿体素微缩视野');
}

// ==================== UI BINDINGS & BOOTSTRAP ====================
function bindUIEvents() {
  const panelOverlay = document.getElementById('panel-overlay');

  document.getElementById('scene-switch-btn')?.addEventListener('click', () => switchDioramaScene());
  document.getElementById('sound-toggle')?.addEventListener('click', () => SoundEngine.toggleMute());
  document.getElementById('time-toggle')?.addEventListener('click', () => {
    SoundEngine.playSFX('pop');
    cycleTimeOfDay();
  });
  document.getElementById('pixel-toggle')?.addEventListener('click', () => {
    SoundEngine.playSFX('pop');
    toggleRetroPixelMode();
  });

  // Unlock Web Audio & SpeechSynthesis on first user pointer interaction anywhere
  window.addEventListener('pointerdown', () => SoundEngine.unlock(), { once: true });

  // Zoom Slider & Step Buttons
  const zoomSlider = document.getElementById('zoom-slider');
  zoomSlider?.addEventListener('input', e => {
    applyZoomSliderValue(parseInt(e.target.value, 10));
  });
  document.getElementById('zoom-in-btn')?.addEventListener('click', () => {
    const next = Math.min(100, parseInt(zoomSlider.value, 10) + 18);
    zoomSlider.value = next;
    applyZoomSliderValue(next);
  });
  document.getElementById('zoom-out-btn')?.addEventListener('click', () => {
    const next = Math.max(15, parseInt(zoomSlider.value, 10) - 18);
    zoomSlider.value = next;
    applyZoomSliderValue(next);
  });

  // Scenario Chips & Custom Topic Form
  document.querySelectorAll('.topic-chip').forEach(chip => {
    chip.addEventListener('click', () => triggerScenario(chip.dataset.scenario));
  });
  document.getElementById('custom-topic-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('custom-topic-input');
    if (input && input.value.trim()) {
      handleCustomUserTopic(input.value);
      input.value = '';
    }
  });

  document.getElementById('search-btn')?.addEventListener('click', () => {
    closeAllPanels();
    document.getElementById('search-overlay')?.classList.remove('hidden');
    panelOverlay?.classList.remove('hidden');
    document.getElementById('search-input')?.focus();
  });
  document.getElementById('search-close')?.addEventListener('click', closeAllPanels);

  document.getElementById('vocab-btn')?.addEventListener('click', () => {
    closeAllPanels();
    renderVocab();
    document.getElementById('vocab-overlay')?.classList.remove('hidden');
    panelOverlay?.classList.remove('hidden');
  });
  document.getElementById('vocab-close')?.addEventListener('click', closeAllPanels);
  document.getElementById('vocab-clear')?.addEventListener('click', () => {
    vocabWords.clear();
    saveVocab();
    renderVocab();
  });

  document.getElementById('ref-btn')?.addEventListener('click', () => {
    closeAllPanels();
    document.getElementById('ref-overlay')?.classList.remove('hidden');
    panelOverlay?.classList.remove('hidden');
  });
  document.getElementById('ref-close')?.addEventListener('click', closeAllPanels);

  // Polaroid Snapshot & Download Controls
  document.getElementById('polaroid-btn')?.addEventListener('click', takePolaroidSnapshot);
  document.getElementById('polaroid-close')?.addEventListener('click', closeAllPanels);
  document.getElementById('polaroid-download')?.addEventListener('click', downloadPolaroidCard);
  document.getElementById('polaroid-retake')?.addEventListener('click', () => {
    closeAllPanels();
    setTimeout(takePolaroidSnapshot, 260);
  });

  // Cinematic Tours, Aspect Framing, Screen Recording & Clean Screen Controls
  document.getElementById('tour-btn')?.addEventListener('click', () => {
    if (typeof RecorderEngine !== 'undefined' && RecorderEngine.isRecordingActive()) {
      RecorderEngine.stopRecording();
    } else {
      openTourModal();
    }
  });
  document.getElementById('dock-tour-btn')?.addEventListener('click', openTourModal);
  document.getElementById('clean-screen-btn')?.addEventListener('click', () => toggleCleanScreen());
  document.getElementById('clean-screen-toast')?.addEventListener('click', () => toggleCleanScreen(false));

  // Aspect Ratio Selector Pills & Guide Exit Button
  document.querySelectorAll('.aspect-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      SoundEngine.playSFX('pop');
      AspectFrameEngine.setMode(btn.dataset.aspect);
    });
  });
  document.getElementById('aspect-frame-reset')?.addEventListener('click', () => {
    SoundEngine.playSFX('pop');
    AspectFrameEngine.setMode('auto');
  });

  // Sitcom Laugh Track Toggle Checkbox inside Tour/Export Modal
  document.getElementById('tour-laugh-track')?.addEventListener('change', e => {
    SoundEngine.setLaughEnabled(e.target.checked);
  });

  // Clean screen top-edge hover reveal
  window.addEventListener('mousemove', e => {
    if (!isCleanScreen) return;
    const toast = document.getElementById('clean-screen-toast');
    if (!toast) return;
    if (e.clientY <= 42) {
      if (cleanScreenToastTimer) clearTimeout(cleanScreenToastTimer);
      toast.classList.remove('hidden');
      requestAnimationFrame(() => toast.classList.add('fade-in'));
    } else if (toast.classList.contains('fade-in') && !toast.matches(':hover')) {
      if (cleanScreenToastTimer) clearTimeout(cleanScreenToastTimer);
      cleanScreenToastTimer = setTimeout(() => {
        toast.classList.remove('fade-in');
        cleanScreenToastTimer = setTimeout(() => {
          if (isCleanScreen) toast.classList.add('hidden');
        }, 500);
      }, 700);
    }
  });

  // Tour Modal Actions
  document.getElementById('tour-modal-close')?.addEventListener('click', closeTourModal);
  document.querySelectorAll('.tour-card').forEach(card => {
    card.addEventListener('click', () => {
      const tourKey = card.dataset.tour;
      if (tourKey) TourEngine.startTour(tourKey);
    });
  });
  document.getElementById('modal-start-record-btn')?.addEventListener('click', () => {
    const autoClean = document.getElementById('tour-auto-clean')?.checked ?? true;
    RecorderEngine.startRecording({ autoClean });
  });
  document.getElementById('modal-clean-snap-btn')?.addEventListener('click', () => {
    RecorderEngine.takeCleanSnapshot();
  });
  document.getElementById('modal-clean-screen-btn')?.addEventListener('click', () => {
    closeTourModal();
    toggleCleanScreen(true);
  });

  // Floating REC Bar Controls
  document.getElementById('rec-stop-btn')?.addEventListener('click', () => RecorderEngine.stopRecording());
  document.getElementById('rec-cancel-btn')?.addEventListener('click', () => RecorderEngine.cancelRecording());

  // Floating Tour HUD Controls
  document.getElementById('tour-pause-btn')?.addEventListener('click', () => TourEngine.pauseTour());
  document.getElementById('tour-speed-btn')?.addEventListener('click', () => TourEngine.cycleSpeed());
  document.getElementById('tour-stop-btn')?.addEventListener('click', () => TourEngine.stopTour(false));

  // Video Export Celebration Modal
  document.getElementById('video-modal-close')?.addEventListener('click', closeVideoModal);
  document.getElementById('video-close-btn')?.addEventListener('click', closeVideoModal);
  document.getElementById('video-redownload-btn')?.addEventListener('click', () => {
    if (lastExportedVideoUrl && lastExportedVideoName) {
      const a = document.createElement('a');
      a.href = lastExportedVideoUrl;
      a.download = lastExportedVideoName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      flash('⬇️ 已重新开始下载视频');
    }
  });

  panelOverlay?.addEventListener('click', closeAllPanels);
  document.getElementById('big-quote-close')?.addEventListener('click', closeDialogueCard);
  document.getElementById('big-quote')?.addEventListener('click', e => {
    if (e.target.id === 'big-quote') closeDialogueCard();
  });
  document.getElementById('bq-speak')?.addEventListener('click', () => {
    if (currentSceneQuote) {
      SoundEngine.speakLine(currentSceneQuote.character, currentSceneQuote.text, true);
    }
  });
  document.getElementById('bq-replay')?.addEventListener('click', () => {
    const q = currentSceneQuote;
    closeDialogueCard();
    playConversationScene(q);
  });

  document.getElementById('chat-ticker')?.addEventListener('click', () => {
    if (currentSceneQuote) openDialogueCard(currentSceneQuote);
  });

  document.querySelectorAll('.cam-btn[data-cam]').forEach(btn => {
    btn.addEventListener('click', () => {
      SoundEngine.playSFX('pop');
      setCameraPreset(btn.dataset.cam);
    });
  });

  document.querySelectorAll('.char-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      SoundEngine.playSFX('pop');
      focusCharacter(pill.dataset.char);
    });
  });

  // Collapsible Bottom Capsule Dock Controller
  const dockTabs = document.querySelectorAll('.dock-tab-btn[data-dock-tab]');
  const dockPanels = document.querySelectorAll('.dock-panel[data-panel]');
  const dockToggleAllBtn = document.getElementById('dock-toggle-all');
  const dockToggleIcon = document.getElementById('dock-toggle-icon');
  const dockToggleText = document.getElementById('dock-toggle-text');
  let dockAllExpanded = false;

  function syncDockToggleAllLabel() {
    const anyOpen = Array.from(dockPanels).some(p => !p.classList.contains('hidden'));
    const allOpen = Array.from(dockPanels).every(p => !p.classList.contains('hidden'));
    dockAllExpanded = allOpen;
    if (dockToggleAllBtn) dockToggleAllBtn.classList.toggle('active', anyOpen);
    if (dockToggleIcon) dockToggleIcon.textContent = anyOpen ? '▾' : '▴';
    if (dockToggleText) dockToggleText.textContent = anyOpen ? '收起面板' : '全部展开';
  }

  dockTabs.forEach(tab => {
    tab.addEventListener('click', e => {
      e.stopPropagation();
      SoundEngine.playSFX('pop');
      const targetKey = tab.dataset.dockTab;
      const targetPanel = document.querySelector(`.dock-panel[data-panel="${targetKey}"]`);
      if (!targetPanel) return;

      const isCurrentlyOpen = !targetPanel.classList.contains('hidden') && !dockAllExpanded;
      dockPanels.forEach(p => p.classList.add('hidden'));
      dockTabs.forEach(t => t.classList.remove('active'));

      if (!isCurrentlyOpen) {
        targetPanel.classList.remove('hidden');
        tab.classList.add('active');
        if (targetKey === 'topic') {
          setTimeout(() => document.getElementById('custom-topic-input')?.focus(), 80);
        }
      }
      syncDockToggleAllLabel();
    });
  });

  dockToggleAllBtn?.addEventListener('click', e => {
    e.stopPropagation();
    const anyOpen = Array.from(dockPanels).some(p => !p.classList.contains('hidden'));
    if (anyOpen) {
      dockPanels.forEach(p => p.classList.add('hidden'));
      dockTabs.forEach(t => t.classList.remove('active'));
    } else {
      dockPanels.forEach(p => p.classList.remove('hidden'));
      dockTabs.forEach(t => t.classList.add('active'));
    }
    syncDockToggleAllLabel();
  });

  document.getElementById('voxel-canvas')?.addEventListener('pointerdown', () => {
    if (!dockAllExpanded) {
      dockPanels.forEach(p => p.classList.add('hidden'));
      dockTabs.forEach(t => t.classList.remove('active'));
      syncDockToggleAllLabel();
    }
  });

  document.getElementById('search-input')?.addEventListener('input', handleSearch);
  const seasonFilter = document.getElementById('season-filter');
  const episodeFilter = document.getElementById('episode-filter');
  [...new Set(allLines.map(l => l.season))].sort((a, b) => a - b).forEach(s => {
    const o = document.createElement('option');
    o.value = s;
    o.textContent = `第 ${s} 季 (S${s})`;
    seasonFilter?.appendChild(o);
  });
  [...new Set(allLines.map(l => l.episode))].sort((a, b) => a - b).forEach(ep => {
    const o = document.createElement('option');
    o.value = ep;
    o.textContent = `第 ${ep} 集 (E${ep})`;
    episodeFilter?.appendChild(o);
  });
  seasonFilter?.addEventListener('change', handleSearch);
  episodeFilter?.addEventListener('change', handleSearch);

  const hotContainer = document.getElementById('hot-searches');
  if (hotContainer) {
    const qs = ['we were on a break', 'how you doin', 'pivot', 'smelly cat', 'lobster', 'unagi', 'seven', "doesn't share food"];
    hotContainer.innerHTML = qs.map(q => `<button class="hot-tag" data-query="${q}">${q}</button>`).join('');
    hotContainer.querySelectorAll('.hot-tag').forEach(b => {
      b.addEventListener('click', () => {
        const inp = document.getElementById('search-input');
        if (inp) inp.value = b.dataset.query;
        handleSearch();
      });
    });
  }

  document.addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
    if (e.key === 'Escape') {
      if (typeof TourEngine !== 'undefined' && TourEngine.isPlaying()) {
        TourEngine.stopTour(false);
      } else if (isCleanScreen) {
        toggleCleanScreen(false);
      } else {
        closeAllPanels();
      }
    } else if (e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      toggleCleanScreen();
    } else if (e.key === 's' || e.key === 'S' || e.key === 'Tab') {
      e.preventDefault();
      switchDioramaScene();
    } else if (e.key === '1') {
      e.preventDefault();
      switchDioramaScene('cafe');
    } else if (e.key === '2') {
      e.preventDefault();
      switchDioramaScene('monica');
    } else if (e.code === 'Space') {
      if (typeof TourEngine !== 'undefined' && TourEngine.isPlaying()) {
        e.preventDefault();
        TourEngine.pauseTour();
      }
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      if (typeof RecorderEngine !== 'undefined' && RecorderEngine.isRecordingActive()) {
        RecorderEngine.stopRecording();
      } else {
        openTourModal();
      }
    }
  });
}

async function init() {
  await loadData();
  buildSearchIndex();
  loadVocab();
  try {
    initThreeScene();
  } catch (err) {
    console.error('Failed to initialize 3D scene:', err);
  }
  try {
    bindUIEvents();
  } catch (err) {
    console.error('Failed to bind UI events:', err);
  }
  if (allLines.length > 0) {
    try {
      playConversationScene(allLines[0]);
    } catch (err) {
      console.error('Failed to play initial scene:', err);
    }
  }
}

init();
