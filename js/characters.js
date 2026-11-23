// ==================== BUILD ARTICULATED VOXEL CHARACTERS (ROUNDED PILLOW-BOX MII HEADS & HAIRSTYLES!) ====================
function createMiiHeadMesh(key, skinMat, faceMat) {
  const geo = new THREE.BoxGeometry(0.88, 0.86, 0.80, 14, 14, 10);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const ox = pos.getX(i);
    const oy = pos.getY(i);
    const oz = pos.getZ(i);

    const nx = ox / 0.44; // [-1, 1]
    const ny = oy / 0.43; // [-1, 1]
    const nz = oz / 0.40; // [-1, 1]

    // 1. Softly round the horizontal 90° edges (blend 50% box + 50% cylinder so cheeks are soft, not sharp!)
    const sXZ = Math.max(Math.abs(nx), Math.abs(nz));
    const lenXZ = Math.hypot(nx, nz) || 1;
    const cylX = (nx / lenXZ) * sXZ;
    const cylZ = (nz / lenXZ) * sXZ;
    let rx = nx * 0.50 + cylX * 0.50;
    let rz = nz * 0.50 + cylZ * 0.50;

    // 2. Gentle, balanced jawline chamfer (compromise between square box and oval: broad rounded chin, NEVER pointy!)
    let jawScale = 1.0;
    let yLift = 0;

    if (ny > 0.35) {
      // Softly rounded forehead / crown corners
      const t = (ny - 0.35) / 0.65; // 0 -> 1 at top
      jawScale = 1.0 - 0.12 * t * t;
      yLift = -0.035 * t * t * (rx * rx + rz * rz * 0.5);
    } else if (ny < -0.15) {
      // Gentle lower-cheek & chin rounding: keeps 76%~80% full width at the bottom, lifting only the outer corners!
      const t = (-0.15 - ny) / 0.85; // 0 -> 1 at bottom
      const taperAmt = (key === 'rachel') ? 0.22 : 0.18;
      jawScale = 1.0 - taperAmt * Math.pow(t, 1.5);
      // Lift the outer bottom jaw corners slightly so the 90° square corners become a soft rounded U-curve!
      const cornerDist = Math.abs(rx);
      if (cornerDist > 0.45) {
        const ct = (cornerDist - 0.45) / 0.55;
        yLift = 0.085 * Math.pow(t, 1.3) * Math.pow(ct, 1.6);
      }
    }

    const fx = rx * 0.44 * jawScale;
    const fy = oy + yLift;
    const fz = rz * 0.40 * (0.35 + 0.65 * jawScale);

    pos.setXYZ(i, fx, fy, fz);

    // Planar UV projection on front face so facial expressions stay 100% undistorted
    if (oz > 0.38) {
      uv.setXY(i, 0.5 + (fx / 0.82), 0.50 + (fy / 0.86));
    }
  }

  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// Softly beveled pillow-box hair piece helper (matches voxel aesthetic while avoiding harsh 90° spikes!)
function miiHairLock(w, h, d, m, x, y, z, parent, rx = 0, ry = 0, rz = 0, taperBottom = 0) {
  const geo = new THREE.BoxGeometry(w, h, d, 6, 6, 6);
  const pos = geo.attributes.position;
  const hw = w / 2, hh = h / 2, hd = d / 2;

  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i) / hw;
    const ny = pos.getY(i) / hh;
    const nz = pos.getZ(i) / hd;

    // Softly beveled box cross-section (65% box + 35% cylinder)
    const s = Math.max(Math.abs(nx), Math.abs(nz));
    const len = Math.hypot(nx, nz) || 1;
    const ux = nx * 0.65 + ((nx / len) * s) * 0.35;
    const uz = nz * 0.65 + ((nz / len) * s) * 0.35;

    let scaleXZ = 1.0 - 0.14 * ny * ny;
    if (taperBottom > 0 && ny < 0) {
      const bt = -ny;
      scaleXZ *= (1 - Math.min(0.45, taperBottom * 0.5) * Math.pow(bt, 1.3));
    }

    pos.setXYZ(i, ux * hw * scaleXZ, ny * hh, uz * hd * scaleXZ);
  }

  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createVoxelCharacter(key, cfg) {
  const root = new THREE.Group();
  root.position.set(cfg.x, cfg.y, cfg.z);
  root.rotation.y = cfg.rotY || 0;
  (stageSpinGroup || scene).add(root);

  const skinHexVal = cfg.skinHex || (['ross', 'chandler', 'joey'].includes(key) ? '#f7c5a3' : '#fde5c8');
  const skinMat = mat(cfg.skin || (['ross', 'chandler', 'joey'].includes(key) ? 0xf7c5a3 : 0xfde5c8), { grain: false });
  const makeFaceTex = (expr) => {
    const tex = PixelTextures.charFace(skinHexVal, cfg.eyeHex || '#2c1e16', '#8c3b2b', key, expr);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };
  const faceTextures = {
    normal: makeFaceTex('normal'),
    blink: makeFaceTex('blink'),
    talk: makeFaceTex('talk')
  };
  const faceMat = mat(0xffffff, { map: faceTextures.normal, grain: false });

  // Articulated Head Group with Softly Rounded Pillow-Box Mii Head!
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.90, 0);
  root.add(headGroup);

  const headMesh = createMiiHeadMesh(key, skinMat, faceMat);
  headGroup.add(headMesh);

  // Softly Rounded Neck
  voxCyl(0.18, 0.20, 0.22, 10, skinMat, 0, 1.40, 0, root);

  // Layered Soft-Voxel Mii Hair matching each character's Mii reference photo!
  const hairMat = mat(cfg.hairColor, { variance: 8 });
  const hairInnerMat = mat(cfg.hairInnerColor || cfg.hairColor, { variance: 8 });

  if (cfg.hairStyle === 'mii_monica') {
    // MONICA: Jet-black center-parted wavy shoulder-length bob!
    miiHairLock(0.94, 0.30, 0.88, hairMat, 0, 0.38, -0.02, headGroup); // Top crown
    miiHairLock(0.92, 0.88, 0.26, hairMat, 0, -0.02, -0.32, headGroup, 0, 0, 0, 0.25); // Back hair
    // Center-parted M-arch forehead waves (with center parting gap)
    miiHairLock(0.36, 0.14, 0.20, hairMat, -0.24, 0.34, 0.34, headGroup, 0, 0, 0.14);
    miiHairLock(0.36, 0.14, 0.20, hairMat, 0.24, 0.34, 0.34, headGroup, 0, 0, -0.14);
    // Wavy side locks framing cheeks softly
    [-1, 1].forEach(dir => {
      miiHairLock(0.20, 0.56, 0.72, hairMat, dir * 0.42, 0.10, -0.02, headGroup);
      miiHairLock(0.22, 0.44, 0.64, hairMat, dir * 0.44, -0.16, 0.01, headGroup, 0, 0, dir * 0.08);
      miiHairLock(0.18, 0.36, 0.52, hairMat, dir * 0.39, -0.38, 0.02, headGroup, 0, 0, dir * -0.08, 0.5);
      miiHairLock(0.16, 0.32, 0.44, hairInnerMat, dir * 0.29, -0.42, -0.02, headGroup, 0, 0, 0, 0.5);
    });
  } else if (cfg.hairStyle === 'mii_phoebe') {
    // PHOEBE: Pale golden-blonde center-parted wavy long hair with warm golden-tan inner layer!
    miiHairLock(0.96, 0.30, 0.88, hairMat, 0, 0.38, -0.02, headGroup);
    miiHairLock(0.94, 0.98, 0.26, hairInnerMat, 0, -0.08, -0.32, headGroup, 0, 0, 0, 0.3);
    // Center-parted M-arch blonde hairline with golden-tan inner root contour
    miiHairLock(0.34, 0.12, 0.20, hairInnerMat, -0.22, 0.32, 0.34, headGroup, 0, 0, 0.14);
    miiHairLock(0.34, 0.12, 0.20, hairInnerMat, 0.22, 0.32, 0.34, headGroup, 0, 0, -0.14);
    miiHairLock(0.38, 0.14, 0.20, hairMat, -0.24, 0.36, 0.33, headGroup, 0, 0, 0.16);
    miiHairLock(0.38, 0.14, 0.20, hairMat, 0.24, 0.36, 0.33, headGroup, 0, 0, -0.16);
    // Wavy outer blonde locks + golden-tan inner shoulder locks
    [-1, 1].forEach(dir => {
      miiHairLock(0.20, 0.58, 0.72, hairMat, dir * 0.43, 0.08, -0.02, headGroup);
      miiHairLock(0.22, 0.46, 0.64, hairMat, dir * 0.45, -0.18, 0.01, headGroup, 0, 0, dir * 0.10);
      miiHairLock(0.18, 0.42, 0.52, hairMat, dir * 0.41, -0.44, 0.02, headGroup, 0, 0, dir * -0.06, 0.5);
      miiHairLock(0.18, 0.44, 0.46, hairInnerMat, dir * 0.30, -0.48, -0.03, headGroup, 0, 0, dir * 0.06, 0.5);
    });
  } else if (cfg.hairStyle === 'mii_rachel') {
    // RACHEL: Iconic honey-caramel "The Rachel" cut with side-swept bangs & inward-curving layered tips!
    miiHairLock(0.96, 0.32, 0.88, hairMat, 0, 0.38, -0.02, headGroup);
    miiHairLock(0.92, 0.92, 0.26, hairInnerMat, 0, -0.04, -0.32, headGroup, 0, 0, 0, 0.3);
    // Side-swept bangs cleanly framing upper forehead (never poking out like horns!)
    miiHairLock(0.52, 0.15, 0.18, hairMat, -0.15, 0.33, 0.35, headGroup, 0, 0, -0.18);
    miiHairLock(0.28, 0.14, 0.18, hairMat, 0.26, 0.34, 0.34, headGroup, 0, 0, -0.22);
    // Layered caramel & chestnut side locks curving gently inward around jawline
    [-1, 1].forEach(dir => {
      miiHairLock(0.21, 0.60, 0.72, hairMat, dir * 0.43, 0.06, -0.01, headGroup);
      miiHairLock(0.20, 0.42, 0.60, hairMat, dir * 0.39, -0.32, 0.02, headGroup, 0, 0, dir * 0.14, 0.5);
      miiHairLock(0.17, 0.40, 0.50, hairInnerMat, dir * 0.29, -0.40, -0.02, headGroup, 0, 0, dir * 0.12, 0.5);
    });
  } else if (cfg.hairStyle === 'mii_ross') {
    // ROSS (5/7): Jet-black short textured crop with angular polygonal crown & neat tapered sideburns!
    miiHairLock(0.92, 0.28, 0.88, hairMat, 0, 0.40, -0.02, headGroup);
    miiHairLock(0.64, 0.16, 0.68, hairMat, 0, 0.49, 0.02, headGroup); // Textured polygonal center peak
    miiHairLock(0.90, 0.56, 0.24, hairMat, 0, 0.12, -0.33, headGroup, 0, 0, 0, 0.2);
    // Clean forehead hairline arch
    miiHairLock(0.84, 0.12, 0.18, hairMat, 0, 0.36, 0.34, headGroup);
    // Tapered sideburns hugging upper temples
    [-1, 1].forEach(dir => {
      miiHairLock(0.15, 0.44, 0.50, hairMat, dir * 0.42, 0.14, -0.02, headGroup, 0, 0, dir * -0.05, 0.4);
    });
  } else if (cfg.hairStyle === 'mii_chandler') {
    // CHANDLER (6/7): Chestnut-brown spiky flat-top Mii hair with jagged sawtooth spikes on top & slim sideburns!
    miiHairLock(0.94, 0.26, 0.88, hairMat, 0, 0.40, -0.02, headGroup);
    miiHairLock(0.90, 0.56, 0.24, hairMat, 0, 0.12, -0.33, headGroup, 0, 0, 0, 0.2);
    // Jagged spiky crown tufts angled across the top (matching 6/7 reference!)
    miiHairLock(0.28, 0.16, 0.46, hairMat, -0.28, 0.49, 0.06, headGroup, 0, 0, 0.22);
    miiHairLock(0.34, 0.18, 0.48, hairMat, 0.02, 0.51, 0.06, headGroup, 0, 0, 0.18);
    miiHairLock(0.28, 0.16, 0.46, hairMat, 0.28, 0.49, 0.06, headGroup, 0, 0, 0.22);
    // Slim vertical sideburns
    [-1, 1].forEach(dir => {
      miiHairLock(0.14, 0.44, 0.48, hairMat, dir * 0.42, 0.15, -0.01, headGroup, 0, 0, 0, 0.35);
    });
  } else if (cfg.hairStyle === 'mii_joey') {
    // JOEY (7/7): Jet-black 90s asymmetrical Curtain Hair (off-center part on left with long sweeping right curtain bang!)
    miiHairLock(0.94, 0.30, 0.88, hairMat, 0, 0.40, -0.02, headGroup);
    miiHairLock(0.90, 0.58, 0.24, hairMat, 0, 0.10, -0.33, headGroup, 0, 0, 0, 0.25);
    // Left curtain bang sweeping down to left temple
    miiHairLock(0.36, 0.18, 0.20, hairMat, -0.28, 0.30, 0.34, headGroup, 0, 0, 0.42);
    // Long diagonal right curtain bang sweeping from off-center part (-0.08, 0.38) across to right temple (+0.38, 0.16)!
    miiHairLock(0.56, 0.20, 0.20, hairMat, 0.16, 0.29, 0.35, headGroup, 0, 0, -0.38);
    // Rounded fuller side hair + short sideburns at ears
    [-1, 1].forEach(dir => {
      miiHairLock(0.18, 0.46, 0.54, hairMat, dir * 0.43, 0.16, -0.01, headGroup, 0, 0, dir * -0.08, 0.35);
    });
  } else {
    // Gunther's Bleached-Blonde Spiky Hair
    miiHairLock(0.92, 0.28, 0.88, hairMat, 0, 0.39, -0.01, headGroup);
    miiHairLock(0.90, 0.65, 0.24, hairMat, 0, 0.08, -0.33, headGroup, 0, 0, 0, 0.2);
    [-1, 1].forEach(dir => {
      miiHairLock(0.16, 0.38, 0.52, hairMat, dir * 0.41, 0.16, -0.02, headGroup);
    });
    if (cfg.hairStyle === 'spiky') {
      miiHairLock(0.78, 0.20, 0.68, hairMat, 0, 0.50, 0.04, headGroup);
    }
  }

  // Balanced Soft-Edged Torso (Clean shoulders that work seamlessly with both sweaters and open jackets!)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.91, 0);
  root.add(torsoGroup);

  const torsoMat = mat(cfg.shirtColor, { variance: 10 });
  miiHairLock(0.74, 0.98, 0.46, torsoMat, 0, 0, 0, torsoGroup);
  if (cfg.tieColor) {
    voxBox(0.16, 0.60, 0.48, cfg.tieColor, 0, 0.01, 0.02, torsoGroup);
  }
  if (cfg.jacketColor) {
    miiHairLock(0.24, 0.98, 0.50, cfg.jacketColor, -0.26, 0, 0.01, torsoGroup);
    miiHairLock(0.24, 0.98, 0.50, cfg.jacketColor, 0.26, 0, 0.01, torsoGroup);
  }

  // Articulated Arms (Softly rounded rectangular arms attached flush to the shoulders!)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.50, 1.32, 0);
  miiHairLock(0.24, 0.74, 0.26, cfg.jacketColor || cfg.shirtColor, 0, -0.30, 0, leftArm);
  miiHairLock(0.20, 0.20, 0.22, skinMat, 0, -0.72, 0, leftArm);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.50, 1.32, 0);
  miiHairLock(0.24, 0.74, 0.26, cfg.jacketColor || cfg.shirtColor, 0, -0.30, 0, rightArm);
  miiHairLock(0.20, 0.20, 0.22, skinMat, 0, -0.72, 0, rightArm);
  if (cfg.hasMug) {
    voxCyl(0.15, 0.13, 0.25, 8, 0xf5b935, 0, -0.75, 0.22, rightArm);
    rightArm.rotation.x = -0.65;
    rightArm.userData.hasMug = true;
  }
  root.add(rightArm);

  // Articulated Left & Right Legs (Supports both Seated Pose & Walking Swing!)
  const pantsMat = mat(cfg.pantsColor, { variance: 12 });
  const shoeMat = mat(0x241914);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.22, 0.42, 0);
  voxBox(0.34, 0.72, 0.34, pantsMat, 0, -0.32, 0, leftLeg);
  voxBox(0.34, 0.2, 0.44, shoeMat, 0, -0.72, 0.05, leftLeg);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.22, 0.42, 0);
  voxBox(0.34, 0.72, 0.34, pantsMat, 0, -0.32, 0, rightLeg);
  voxBox(0.34, 0.2, 0.44, shoeMat, 0, -0.72, 0.05, rightLeg);
  root.add(rightLeg);

  if (cfg.seated) {
    leftLeg.rotation.x = -Math.PI / 2.2;
    rightLeg.rotation.x = -Math.PI / 2.2;
  }

  tagInteractive(root, { type: 'character', char: key });

  // DOM 3D Label, Speech Bubble & Crowd Reaction Emote
  const labelsLayer = document.getElementById('labels-layer');
  const bubblesLayer = document.getElementById('bubbles-layer');

  const labelEl = document.createElement('div');
  labelEl.className = 'char-3d-label';
  labelEl.innerHTML = `<span class="label-dot" style="background:${CHAR_META[key].color}"></span>${CHAR_META[key].name}<span class="label-state"></span>`;
  labelEl.addEventListener('click', (e) => {
    e.stopPropagation();
    focusCharacter(key);
  });
  labelsLayer.appendChild(labelEl);

  const emoteEl = document.createElement('div');
  emoteEl.className = 'crowd-emote';
  bubblesLayer.appendChild(emoteEl);

  const bubbleEl = document.createElement('div');
  bubbleEl.className = 'voxel-bubble';
  bubbleEl.innerHTML = `
    <div class="vb-header">
      <span class="vb-speaker" style="background:${CHAR_META[key].color}">${CHAR_META[key].name}</span>
      <span class="vb-step"></span>
    </div>
    <div class="vb-text"></div>
    <div class="vb-trans"></div>
  `;
  bubbleEl.addEventListener('click', (e) => {
    e.stopPropagation();
    openDialogueCard(currentSceneQuote || linesFor(key)[0]);
  });
  bubblesLayer.appendChild(bubbleEl);

  charObjects[key] = {
    key,
    group: root,
    head: headGroup,
    torso: torsoGroup,
    faceMat,
    faceTextures,
    nextBlinkAt: performance.now() + 1200 + Math.random() * 3500,
    blinkUntil: 0,
    nextSipAt: performance.now() + 3500 + Math.random() * 8000,
    sipUntil: 0,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    cafePose: {
      pos: new THREE.Vector3(cfg.x, cfg.y, cfg.z),
      rotY: cfg.rotY || 0,
      seated: !!cfg.seated,
      visible: true
    },
    monicaPose: cfg.monicaPose ? {
      pos: new THREE.Vector3(cfg.monicaPose.x, cfg.monicaPose.y, cfg.monicaPose.z),
      rotY: cfg.monicaPose.rotY || 0,
      seated: !!cfg.monicaPose.seated,
      visible: cfg.monicaPose.visible !== false
    } : {
      pos: new THREE.Vector3(cfg.x, cfg.y, cfg.z),
      rotY: cfg.rotY || 0,
      seated: !!cfg.seated,
      visible: false
    },
    homePos: new THREE.Vector3(cfg.x, cfg.y, cfg.z),
    homeRotY: cfg.rotY || 0,
    homeSeated: !!cfg.seated,
    baseY: cfg.y,
    isSeated: !!cfg.seated,
    isTalking: false,
    walkState: null, // { targetPos, targetRotY, onArrive, returnDelay, stateLabel }
    labelEl,
    emoteEl,
    bubbleEl
  };
}

function buildAllCharacters() {
  createVoxelCharacter('rachel', {
    x: -2.35, y: 1.38, z: 2.45, rotY: 0.18,
    seated: true, hasMug: true,
    monicaPose: { x: 22.4, y: 1.28, z: -0.5, rotY: -1.57, seated: true, visible: true },
    hairColor: 0xac762c, hairInnerColor: 0x7c5018, hairStyle: 'mii_rachel',
    shirtColor: 0x26282a, pantsColor: 0x2b3648
  });

  createVoxelCharacter('monica', {
    x: -0.5, y: 1.38, z: 2.45, rotY: 0.0,
    seated: true,
    monicaPose: { x: 18.35, y: 1.32, z: 0.45, rotY: 1.57, seated: true, visible: true },
    hairColor: 0x18181c, hairInnerColor: 0x101014, hairStyle: 'mii_monica',
    shirtColor: 0x242628, pantsColor: 0x2e4a70
  });

  createVoxelCharacter('chandler', {
    x: 1.35, y: 1.38, z: 2.45, rotY: -0.2,
    seated: true,
    monicaPose: { x: -26.0, y: 1.32, z: -0.5, rotY: 0.32, seated: true, visible: true },
    hairColor: 0x422614, hairStyle: 'mii_chandler',
    shirtColor: 0x523b1e, pantsColor: 0x4a4238
  });

  createVoxelCharacter('ross', {
    x: 4.85, y: 1.32, z: 5.65, rotY: -0.82,
    seated: true,
    monicaPose: { x: 26.3, y: 1.72, z: -7.2, rotY: -0.52, seated: true, visible: true },
    hairColor: 0x161618, hairStyle: 'mii_ross',
    shirtColor: 0x523b1e, pantsColor: 0x2f2924
  });

  createVoxelCharacter('joey', {
    x: -6.35, y: 1.28, z: 4.75, rotY: 1.18,
    seated: true,
    monicaPose: { x: -22.3, y: 1.32, z: 1.8, rotY: 0.32, seated: true, visible: true },
    hairColor: 0x18181a, hairStyle: 'mii_joey',
    shirtColor: 0xd63629, pantsColor: 0x354f78
  });

  createVoxelCharacter('phoebe', {
    x: 11.8, y: 1.72, z: 1.55, rotY: -1.68,
    seated: true,
    monicaPose: { x: 18.35, y: 1.32, z: 3.0, rotY: 1.57, seated: true, visible: true },
    hairColor: 0xebd282, hairInnerColor: 0xc4a654, hairStyle: 'mii_phoebe',
    shirtColor: 0x7e38b8, pantsColor: 0x4a286e
  });

  createVoxelCharacter('gunther', {
    x: -11.4, y: 1.05, z: -2.8, rotY: 1.35,
    seated: false,
    monicaPose: { x: -11.4, y: 1.05, z: -2.8, rotY: 1.35, seated: false, visible: false },
    hairColor: 0xfff394, hairStyle: 'spiky',
    shirtColor: 0x386648, tieColor: 0xd9453b, pantsColor: 0x26221e
  });
}

// ==================== 3D SPINNING DIORAMA SCENE SWITCHER (Central Perk <-> 4th Floor Dual Apartments) ====================
function switchDioramaScene(targetLoc = null) {
  if (spinTransition) return; // Prevent double-trigger while spinning
  const nextLoc = targetLoc ? targetLoc : (currentLocation === 'cafe' ? 'monica' : 'cafe');
  if (targetLoc && nextLoc === currentLocation) {
    const hereTitle = currentLocation === 'monica' ? "🏢 当前已在 4楼双公寓 (Monica & Joey)" : "☕ 当前已在 Central Perk 咖啡馆";
    flash(hereTitle);
    return;
  }

  // Ensure 4th-floor diorama is built if switching before background idle task ran
  if (nextLoc === 'monica' && typeof ensureMonicaDioramaBuilt === 'function') {
    ensureMonicaDioramaBuilt();
  }

  SoundEngine.playSFX('door');
  spinTransition = {
    startTime: performance.now(),
    duration: 1150,
    targetLocation: nextLoc,
    swapped: false
  };
  const destTitle = nextLoc === 'monica' ? "🚪 正在旋转微缩孤岛 · 前往 4楼双公寓 (快捷键: S / Tab)..." : "☕ 正在旋转微缩孤岛 · 返回 Central Perk 咖啡馆 (快捷键: S / Tab)...";
  flash(destTitle);

  // Button pulse animation
  const btn = document.getElementById('scene-switch-btn');
  if (btn) {
    btn.classList.add('btn-press-pulse');
    setTimeout(() => btn.classList.remove('btn-press-pulse'), 320);
  }
}

function applyLocationState(loc) {
  if (loc === 'monica' && typeof ensureMonicaDioramaBuilt === 'function') {
    ensureMonicaDioramaBuilt();
  }
  currentLocation = loc;
  const isMonica = (loc === 'monica');

  if (cafeDioramaGroup) cafeDioramaGroup.visible = !isMonica;
  if (monicaDioramaGroup) monicaDioramaGroup.visible = isMonica;

  // Toggle cafe-only steam particles
  steamParticles.forEach(sp => {
    sp.mesh.visible = !isMonica;
  });

  // Reposition all characters to their scene-specific seats & poses
  Object.values(charObjects).forEach(co => {
    const pose = isMonica ? co.monicaPose : co.cafePose;
    co.walkState = null;
    removeScenarioProp(co.head, 'turkeyHeadProp');
    removeScenarioProp(co.rightArm, 'silverForkProp');
    removeScenarioProp(co.rightArm, 'cleaningSpongeProp');
    co.torso.rotation.x = 0;
    co.head.rotation.set(0, 0, 0);
    co.homePos.copy(pose.pos);
    co.homeRotY = pose.rotY;
    co.homeSeated = pose.seated;
    co.baseY = pose.pos.y;
    co.isSeated = pose.seated;
    co.group.position.copy(pose.pos);
    co.group.rotation.set(0, pose.rotY, 0);
    co.group.visible = pose.visible;
    co.leftLeg.rotation.x = co.isSeated ? -Math.PI / 2.2 : 0;
    co.rightLeg.rotation.x = co.isSeated ? -Math.PI / 2.2 : 0;
    const stateSpan = co.labelEl.querySelector('.label-state');
    if (stateSpan) stateSpan.textContent = '';
    if (!pose.visible) {
      co.labelEl.style.display = 'none';
      co.emoteEl.classList.remove('active');
      co.bubbleEl.classList.remove('active');
    }
  });

  // Update Top-Left Brand Badge & Switch Button
  const brandTitle = document.getElementById('brand-title');
  const brandSub = document.getElementById('brand-sub');
  const brandDot = document.getElementById('brand-dot');
  const switchBtn = document.getElementById('scene-switch-btn');
  const switchIcon = document.getElementById('scene-switch-icon');
  const switchText = document.getElementById('scene-switch-text');

  if (brandTitle) brandTitle.textContent = isMonica ? "4TH FLOOR APTS" : "CENTRAL PERK";
  if (brandSub) brandSub.textContent = isMonica ? "APT 19 & 20 · NYC" : "ISOMETRIC VOXEL";
  if (brandDot) brandDot.style.background = isMonica ? "#9b72cf" : "#2d6a4f";
  if (switchBtn) switchBtn.classList.toggle('to-cafe', isMonica);
  if (switchIcon) switchIcon.textContent = isMonica ? "☕" : "🏢";
  if (switchText) switchText.textContent = isMonica ? "回 Central Perk" : "去 4楼双公寓";

  // Update Topic Bar Label
  const topicLabel = document.getElementById('topic-bar-label') || document.querySelector('.topic-bar-label');
  if (topicLabel) topicLabel.textContent = isMonica ? "🎬 4楼双公寓小剧场:" : "🎬 咖啡馆小剧场:";

  // Update Camera Preset Button Labels
  const camBtnIsland = document.querySelector('.cam-btn[data-cam="island"]');
  const camBtnOverview = document.querySelector('.cam-btn[data-cam="overview"]');
  const camBtnCouch = document.querySelector('.cam-btn[data-cam="couch"]');
  const camBtnBar = document.querySelector('.cam-btn[data-cam="bar"]');
  const camBtnStage = document.querySelector('.cam-btn[data-cam="stage"]');
  if (camBtnIsland) camBtnIsland.textContent = isMonica ? "🏢 4楼全景" : "🏝️ 远观微缩岛";
  if (camBtnOverview) camBtnOverview.textContent = isMonica ? "🚪 双公寓俯瞰" : "☕ 咖啡馆中景";
  if (camBtnCouch) camBtnCouch.textContent = isMonica ? "🐥 Joey家 (躺椅/独木舟/桌上足球)" : "🛋️ 橘色沙发六人组";
  if (camBtnBar) camBtnBar.textContent = isMonica ? "🚪 Monica家 (紫门/厨房/大飘窗)" : "☕ 吧台特写";
  if (camBtnStage) camBtnStage.textContent = isMonica ? "🍰 4楼过道 (芝士蛋糕/对门)" : "🎸 演出角特写";

  // Hide or show Gunther in the character bar (Gunther works at Central Perk, not the 4th floor!)
  const guntherPill = document.querySelector('.char-pill[data-char="gunther"]');
  if (guntherPill) guntherPill.style.display = isMonica ? 'none' : '';

  // Update Scenario Director Chips for the active location (including new iconic episodes!)
  const chipsContainer = document.querySelector('.director-chips');
  if (chipsContainer) {
    const chips = isMonica
      ? [
          { scenario: 'cheesecake', label: '🍰 过道抢吃芝士蛋糕' },
          { scenario: 'foosball', label: '⚽ 19号桌上足球大战' },
          { scenario: 'recliners', label: '🛋️ 皮躺椅双人瘫看电视' },
          { scenario: 'turkey', label: '🦃 Monica 火鸡套头舞' },
          { scenario: 'peephole', label: '🚪 紫门猫眼全员八卦' },
          { scenario: 'canoe', label: '🛶 客厅划独木舟' },
          { scenario: 'trivia', label: '🏆 公寓归属大竞猜' },
          { scenario: 'ugly_naked', label: '🔭 飘窗围观街对面' },
          { scenario: 'clean', label: '🧹 Monica 洁癖大扫除' }
        ]
      : [
          { scenario: 'break', label: '💔 争论“冷静期”' },
          { scenario: 'smellycat', label: '🎸 Phoebe 唱臭臭猫' },
          { scenario: 'food', label: '🍰 Joey 吧台护食' },
          { scenario: 'coffee_run', label: '☕ Rachel 端咖啡' },
          { scenario: 'pivot', label: '🛋️ PIVOT 搬沙发' },
          { scenario: 'lobster', label: '🦞 龙虾灵魂伴侣' },
          { scenario: 'unagi', label: '🍣 Ross 鳗鱼警觉' },
          { scenario: 'seven', label: '🖐️ Monica 七区秘籍' }
        ];
    chipsContainer.innerHTML = chips.map(c =>
      `<button class="topic-chip" data-scenario="${c.scenario}">${c.label}</button>`
    ).join('');
    chipsContainer.querySelectorAll('.topic-chip').forEach(chip => {
      chip.addEventListener('click', () => triggerScenario(chip.dataset.scenario));
    });
  }

  // Smoothly set camera to island view of the newly active diorama
  setCameraPreset('island');
}

// ==================== CHARACTER WALKING & AUTONOMOUS ROUTINES (Feature #2) ====================
function sendCharacterWalk(charKey, destX, destY, destZ, destRotY, stateText, holdMs = 5500, onReach = null, actionType = '', returnPos = null) {
  const co = charObjects[charKey];
  if (!co) return;
  co.isSeated = false;
  const stateSpan = co.labelEl.querySelector('.label-state');
  if (stateSpan) stateSpan.textContent = `· ${stateText}`;

  co.walkState = {
    phase: 'to_target',
    targetPos: new THREE.Vector3(destX, destY, destZ),
    targetRotY: destRotY,
    onReach,
    holdUntil: 0,
    holdMs,
    actionType,
    returnPos: returnPos ? new THREE.Vector3(returnPos.x, returnPos.y, returnPos.z) : null
  };
}

function triggerCrowdEmotes(emoteMap = {}) {
  Object.values(charObjects).forEach(co => {
    co.emoteEl.classList.remove('active');
    clearTimeout(co._emoteTimer);
    const sym = emoteMap[co.key];
    if (sym && !co.isTalking && co.group.visible) {
      co.emoteEl.textContent = sym;
      co._emoteTimer = setTimeout(() => {
        co.emoteEl.classList.add('active');
        setTimeout(() => co.emoteEl.classList.remove('active'), 2800);
      }, 350);
    }
  });
}
