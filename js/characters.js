// ==================== BUILD ARTICULATED VOXEL CHARACTERS (SLENDER SCULPTED OVAL HEADS, 3D NOSE/EARS & 90s OUTFITS!) ====================
function createMiiHeadMesh(key, skinMat, faceMat) {
  const isFemale = ['rachel', 'monica', 'phoebe'].includes(key);
  const headW = isFemale ? 0.67 : 0.71;
  const headH = isFemale ? 0.82 : 0.84;
  const headD = isFemale ? 0.68 : 0.71;
  const hw = headW * 0.5;
  const hh = headH * 0.5;
  const hd = headD * 0.5;

  const geo = new THREE.BoxGeometry(headW, headH, headD, 16, 16, 12);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const ox = pos.getX(i);
    const oy = pos.getY(i);
    const oz = pos.getZ(i);

    const nx = ox / hw; // [-1, 1]
    const ny = oy / hh; // [-1, 1]
    const nz = oz / hd; // [-1, 1]

    // 1. Smooth 82% ellipsoidal cheek wrap + 18% gentle front plane (zero puffy box corners!)
    const sXZ = Math.max(Math.abs(nx), Math.abs(nz));
    const lenXZ = Math.hypot(nx, nz) || 1;
    const cylX = (nx / lenXZ) * sXZ;
    const cylZ = (nz / lenXZ) * sXZ;
    const rx = nx * 0.18 + cylX * 0.82;
    const rz = nz * 0.22 + cylZ * 0.78;

    // 2. Natural slender V-oval cheek & jawline taper (eliminates bloated square jowls!)
    let widthScale = 1.0;
    let depthScale = 1.0;
    let yLift = 0;

    if (ny > 0.28) {
      // Smoothly domed cranium crown
      const t = (ny - 0.28) / 0.72;
      widthScale = 1.0 - 0.15 * t * t;
      depthScale = 1.0 - 0.14 * t * t;
      yLift = -0.04 * t * t * (rx * rx + rz * rz * 0.6);
    } else if (ny < 0.05) {
      // Graceful cheek-to-chin taper starting from mid-cheek down to chin tip
      const t = (0.05 - ny) / 1.05; // 0 -> 1 at bottom
      const jawTaper = isFemale ? 0.37 : 0.30;
      widthScale = 1.0 - jawTaper * Math.pow(t, 1.38);
      depthScale = 1.0 - 0.22 * Math.pow(t, 1.45);
      // Softly lift outer jaw corners into a natural oval chin curve
      const lateral = Math.abs(rx);
      if (lateral > 0.28) {
        const ct = (lateral - 0.28) / 0.72;
        yLift = (isFemale ? 0.115 : 0.095) * Math.pow(t, 1.25) * Math.pow(ct, 1.55);
      }
    }

    const fx = rx * hw * widthScale;
    const fy = oy + yLift;
    const fz = rz * hd * depthScale;

    pos.setXYZ(i, fx, fy, fz);

    // Clean planar UV projection across front face for crisp 256x256 eyes & expression
    if (oz > hd * 0.92) {
      uv.setXY(i, 0.5 + (fx / (headW * 0.96)), 0.50 + (fy / (headH * 0.98)));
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

  const isFemale = ['rachel', 'monica', 'phoebe'].includes(key);
  const skinHexVal = cfg.skinHex || (isFemale ? '#fde6cf' : (key === 'gunther' ? '#fbe4cc' : '#f7cdb2'));
  const skinMat = mat(cfg.skin || (isFemale ? 0xfde6cf : (key === 'gunther' ? 0xfbe4cc : 0xf7cdb2)), { grain: false, roughness: 0.72 });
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
  const faceMat = mat(0xffffff, { map: faceTextures.normal, grain: false, roughness: 0.72 });

  // Articulated Head Group with Slender Sculpted V-Oval Head + 3D Nose & Ears!
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.88, 0);
  root.add(headGroup);

  const headMesh = createMiiHeadMesh(key, skinMat, faceMat);
  headGroup.add(headMesh);

  // Subtle 3D Sculpted Nose & Side Ears (gives true 3D profile from every camera angle!)
  const frontZ = isFemale ? 0.335 : 0.35;
  const earX = isFemale ? 0.33 : 0.35;
  miiHairLock(isFemale ? 0.075 : 0.088, isFemale ? 0.115 : 0.13, 0.085, skinMat, 0, -0.025, frontZ, headGroup, -0.14, 0, 0, 0.3);
  [-1, 1].forEach(dir => {
    miiHairLock(0.08, 0.16, 0.11, skinMat, dir * earX, -0.01, -0.02, headGroup, 0, 0, dir * -0.08, 0.3);
  });

  // Slender Proportionate Neck & Collarbone Base
  voxCyl(isFemale ? 0.135 : 0.155, isFemale ? 0.155 : 0.175, 0.24, 10, skinMat, 0, 1.40, 0, root);

  // Tailored Hair Hugging the Slimmer Cranium & Framing the Cheekbones!
  const hairMat = mat(cfg.hairColor, { variance: 8 });
  const hairInnerMat = mat(cfg.hairInnerColor || cfg.hairColor, { variance: 8 });

  if (cfg.hairStyle === 'mii_monica') {
    // MONICA: Glossy jet-black sleek shoulder-length bob with clean center part!
    miiHairLock(0.76, 0.26, 0.76, hairMat, 0, 0.37, -0.02, headGroup);
    miiHairLock(0.74, 0.86, 0.24, hairMat, 0, -0.04, -0.28, headGroup, 0, 0, 0, 0.25);
    miiHairLock(0.30, 0.12, 0.16, hairMat, -0.18, 0.33, 0.28, headGroup, 0, 0, 0.16);
    miiHairLock(0.30, 0.12, 0.16, hairMat, 0.18, 0.33, 0.28, headGroup, 0, 0, -0.16);
    [-1, 1].forEach(dir => {
      miiHairLock(0.15, 0.56, 0.62, hairMat, dir * 0.34, 0.06, -0.02, headGroup);
      miiHairLock(0.14, 0.42, 0.50, hairMat, dir * 0.31, -0.28, 0.02, headGroup, 0, 0, dir * 0.12, 0.5);
      miiHairLock(0.13, 0.34, 0.42, hairInnerMat, dir * 0.25, -0.38, -0.02, headGroup, 0, 0, dir * 0.08, 0.5);
    });
  } else if (cfg.hairStyle === 'mii_phoebe') {
    // PHOEBE: Long flowing golden-blonde boho waves cascading past shoulders!
    miiHairLock(0.77, 0.26, 0.76, hairMat, 0, 0.37, -0.02, headGroup);
    miiHairLock(0.76, 1.02, 0.24, hairInnerMat, 0, -0.10, -0.28, headGroup, 0, 0, 0, 0.3);
    miiHairLock(0.30, 0.12, 0.16, hairMat, -0.18, 0.34, 0.28, headGroup, 0, 0, 0.16);
    miiHairLock(0.30, 0.12, 0.16, hairMat, 0.18, 0.34, 0.28, headGroup, 0, 0, -0.16);
    [-1, 1].forEach(dir => {
      miiHairLock(0.15, 0.58, 0.62, hairMat, dir * 0.34, 0.05, -0.02, headGroup);
      miiHairLock(0.15, 0.48, 0.52, hairMat, dir * 0.33, -0.32, 0.02, headGroup, 0, 0, dir * 0.06, 0.5);
      miiHairLock(0.14, 0.46, 0.44, hairInnerMat, dir * 0.26, -0.44, -0.03, headGroup, 0, 0, dir * 0.08, 0.5);
    });
  } else if (cfg.hairStyle === 'mii_rachel') {
    // RACHEL: Iconic layered honey-caramel "The Rachel" cut curving inward along her V-line jaw!
    miiHairLock(0.77, 0.28, 0.76, hairMat, 0, 0.37, -0.02, headGroup);
    miiHairLock(0.74, 0.90, 0.24, hairInnerMat, 0, -0.05, -0.28, headGroup, 0, 0, 0, 0.3);
    miiHairLock(0.42, 0.13, 0.16, hairMat, -0.11, 0.33, 0.29, headGroup, 0, 0, -0.16);
    miiHairLock(0.24, 0.12, 0.16, hairMat, 0.20, 0.34, 0.28, headGroup, 0, 0, -0.20);
    [-1, 1].forEach(dir => {
      miiHairLock(0.16, 0.56, 0.62, hairMat, dir * 0.34, 0.05, -0.01, headGroup);
      miiHairLock(0.15, 0.42, 0.50, hairMat, dir * 0.30, -0.30, 0.03, headGroup, 0, 0, dir * 0.18, 0.55);
      miiHairLock(0.13, 0.38, 0.44, hairInnerMat, dir * 0.24, -0.38, -0.02, headGroup, 0, 0, dir * 0.14, 0.55);
    });
  } else if (cfg.hairStyle === 'mii_ross') {
    // ROSS: Clean 90s dark textured hair with slightly taller center wave & neat sideburns!
    miiHairLock(0.76, 0.25, 0.76, hairMat, 0, 0.38, -0.02, headGroup);
    miiHairLock(0.52, 0.15, 0.58, hairMat, 0, 0.47, 0.02, headGroup);
    miiHairLock(0.74, 0.54, 0.22, hairMat, 0, 0.12, -0.29, headGroup, 0, 0, 0, 0.25);
    miiHairLock(0.68, 0.11, 0.16, hairMat, 0, 0.35, 0.29, headGroup);
    [-1, 1].forEach(dir => {
      miiHairLock(0.12, 0.38, 0.44, hairMat, dir * 0.35, 0.16, -0.02, headGroup, 0, 0, dir * -0.04, 0.45);
    });
  } else if (cfg.hairStyle === 'mii_chandler') {
    // CHANDLER: Neat chestnut-brown 90s textured front quiff & tapered temples!
    miiHairLock(0.76, 0.24, 0.76, hairMat, 0, 0.38, -0.02, headGroup);
    miiHairLock(0.74, 0.52, 0.22, hairMat, 0, 0.12, -0.29, headGroup, 0, 0, 0, 0.25);
    miiHairLock(0.24, 0.14, 0.42, hairMat, -0.20, 0.46, 0.06, headGroup, -0.08, 0, 0.18);
    miiHairLock(0.28, 0.16, 0.44, hairMat, 0.02, 0.48, 0.07, headGroup, -0.10, 0, 0.12);
    miiHairLock(0.24, 0.14, 0.42, hairMat, 0.21, 0.46, 0.06, headGroup, -0.08, 0, -0.14);
    [-1, 1].forEach(dir => {
      miiHairLock(0.11, 0.38, 0.42, hairMat, dir * 0.35, 0.16, -0.01, headGroup, 0, 0, 0, 0.4);
    });
  } else if (cfg.hairStyle === 'mii_joey') {
    // JOEY: Handsome 90s dark parted curtain bangs & neat tapered sides!
    miiHairLock(0.77, 0.26, 0.76, hairMat, 0, 0.38, -0.02, headGroup);
    miiHairLock(0.74, 0.54, 0.22, hairMat, 0, 0.11, -0.29, headGroup, 0, 0, 0, 0.25);
    miiHairLock(0.28, 0.15, 0.16, hairMat, -0.21, 0.30, 0.29, headGroup, 0, 0, 0.36);
    miiHairLock(0.42, 0.16, 0.16, hairMat, 0.13, 0.30, 0.30, headGroup, 0, 0, -0.34);
    [-1, 1].forEach(dir => {
      miiHairLock(0.13, 0.40, 0.46, hairMat, dir * 0.35, 0.16, -0.01, headGroup, 0, 0, dir * -0.06, 0.4);
    });
  } else {
    // Gunther's Bleached-Blonde Flat-Top
    miiHairLock(0.75, 0.25, 0.75, hairMat, 0, 0.38, -0.01, headGroup);
    miiHairLock(0.72, 0.56, 0.22, hairMat, 0, 0.10, -0.28, headGroup, 0, 0, 0, 0.25);
    [-1, 1].forEach(dir => {
      miiHairLock(0.12, 0.36, 0.44, hairMat, dir * 0.34, 0.16, -0.02, headGroup);
    });
    if (cfg.hairStyle === 'spiky') {
      miiHairLock(0.64, 0.17, 0.56, hairMat, 0, 0.47, 0.03, headGroup);
    }
  }

  // Tailored 90s Layered Torso (Shirts, Collars, Jackets, Sweater Vests, Apron & Necklaces!)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.91, 0);
  root.add(torsoGroup);

  const torsoW = isFemale ? 0.68 : 0.74;
  const torsoD = isFemale ? 0.42 : 0.46;
  const torsoMat = mat(cfg.shirtColor, { variance: 10 });
  miiHairLock(torsoW, 0.98, torsoD, torsoMat, 0, 0, 0, torsoGroup);

  if (cfg.collarColor) {
    voxBox(0.30, 0.12, torsoD + 0.03, cfg.collarColor, 0, 0.44, 0.01, torsoGroup);
  }
  if (cfg.vestAccent) {
    // Argyle / V-neck sweater vest chest stripe (Chandler!)
    voxBox(torsoW - 0.10, 0.14, torsoD + 0.03, cfg.vestAccent, 0, 0.10, 0.01, torsoGroup);
  }
  if (cfg.necklaceColor) {
    voxBox(0.24, 0.08, 0.06, cfg.necklaceColor, 0, 0.32, torsoD * 0.5 + 0.02, torsoGroup);
  }
  if (cfg.apronColor) {
    voxBox(torsoW - 0.16, 0.56, 0.06, cfg.apronColor, 0, -0.16, torsoD * 0.5 + 0.02, torsoGroup);
  }
  if (cfg.tieColor) {
    voxBox(0.13, 0.58, 0.06, cfg.tieColor, 0, 0.04, torsoD * 0.5 + 0.025, torsoGroup);
  }
  if (cfg.jacketColor) {
    const jMat = mat(cfg.jacketColor, { variance: 10 });
    const jX = torsoW * 0.34;
    miiHairLock(0.23, 0.99, torsoD + 0.05, jMat, -jX, 0, 0.01, torsoGroup);
    miiHairLock(0.23, 0.99, torsoD + 0.05, jMat, jX, 0, 0.01, torsoGroup);
  }

  // Articulated Arms with Cuffs & Detailed Coffee Mug
  const armX = isFemale ? 0.45 : 0.49;
  const sleeveMat = mat(cfg.jacketColor || cfg.sleeveColor || cfg.shirtColor, { variance: 10 });

  const leftArm = new THREE.Group();
  leftArm.position.set(-armX, 1.32, 0);
  miiHairLock(0.22, 0.72, 0.24, sleeveMat, 0, -0.30, 0, leftArm);
  miiHairLock(0.18, 0.20, 0.20, skinMat, 0, -0.71, 0, leftArm);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(armX, 1.32, 0);
  miiHairLock(0.22, 0.72, 0.24, sleeveMat, 0, -0.30, 0, rightArm);
  miiHairLock(0.18, 0.20, 0.20, skinMat, 0, -0.71, 0, rightArm);
  if (cfg.hasMug) {
    const mugGroup = new THREE.Group();
    mugGroup.position.set(0, -0.74, 0.22);
    voxCyl(0.15, 0.13, 0.25, 10, 0xf5b935, 0, 0, 0, mugGroup);
    voxCyl(0.13, 0.13, 0.03, 10, 0x3b2112, 0, 0.12, 0, mugGroup); // Dark espresso inside!
    voxBox(0.05, 0.14, 0.09, 0xf5b935, 0.15, 0, 0, mugGroup);      // 3D Mug Handle!
    rightArm.add(mugGroup);
    rightArm.rotation.x = -0.65;
    rightArm.userData.hasMug = true;
  }
  root.add(rightArm);

  // Articulated Left & Right Legs + Two-Tone Sneakers/Loafers!
  const pantsMat = mat(cfg.pantsColor, { variance: 12 });
  const shoeMat = mat(cfg.shoeColor || 0x261b16, { roughness: 0.7 });
  const soleMat = mat(0xf2ede4, { roughness: 0.85 });
  const legW = isFemale ? 0.30 : 0.33;
  const legX = isFemale ? 0.19 : 0.21;

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-legX, 0.42, 0);
  voxBox(legW, 0.70, legW, pantsMat, 0, -0.32, 0, leftLeg);
  voxBox(legW, 0.15, 0.43, shoeMat, 0, -0.70, 0.05, leftLeg);
  voxBox(legW + 0.02, 0.05, 0.45, soleMat, 0, -0.79, 0.05, leftLeg);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(legX, 0.42, 0);
  voxBox(legW, 0.70, legW, pantsMat, 0, -0.32, 0, rightLeg);
  voxBox(legW, 0.15, 0.43, shoeMat, 0, -0.70, 0.05, rightLeg);
  voxBox(legW + 0.02, 0.05, 0.45, soleMat, 0, -0.79, 0.05, rightLeg);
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
  bubbleEl.title = '点击展开完整上下文并点词发音收藏';
  bubbleEl.innerHTML = `
    <div class="vb-header">
      <span class="vb-speaker" style="background:${CHAR_META[key].color}">${CHAR_META[key].name}</span>
      <div class="flex items-center gap-1.5">
        <span class="vb-step"></span>
        <span class="vb-lookup-hint">查词 ▸</span>
      </div>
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
    hairColor: 0xb67f34, hairInnerColor: 0x87581d, hairStyle: 'mii_rachel',
    shirtColor: 0xf4eee6, jacketColor: 0x3b5272, sleeveColor: 0xf4eee6, pantsColor: 0x2c384a, shoeColor: 0x3b2418
  });

  createVoxelCharacter('monica', {
    x: -0.5, y: 1.38, z: 2.45, rotY: 0.0,
    seated: true,
    monicaPose: { x: 18.35, y: 1.32, z: 0.45, rotY: 1.57, seated: true, visible: true },
    hairColor: 0x1a181c, hairInnerColor: 0x111014, hairStyle: 'mii_monica',
    shirtColor: 0xb82d34, collarColor: 0xf7f3ec, pantsColor: 0x315482, shoeColor: 0x221b18
  });

  createVoxelCharacter('chandler', {
    x: 1.35, y: 1.38, z: 2.45, rotY: -0.2,
    seated: true,
    monicaPose: { x: -26.0, y: 1.32, z: -0.5, rotY: 0.32, seated: true, visible: true },
    hairColor: 0x4d2e19, hairStyle: 'mii_chandler',
    shirtColor: 0x384b68, collarColor: 0xfaf8f5, vestAccent: 0x8f2f3a, sleeveColor: 0xf2f4f7, pantsColor: 0xb59b78, shoeColor: 0x3a2618
  });

  createVoxelCharacter('ross', {
    x: 4.85, y: 1.32, z: 5.65, rotY: -0.82,
    seated: true,
    monicaPose: { x: 26.3, y: 1.72, z: -7.2, rotY: -0.52, seated: true, visible: true },
    hairColor: 0x181618, hairStyle: 'mii_ross',
    shirtColor: 0xdbe7f2, collarColor: 0xf7fafc, jacketColor: 0x4e3929, tieColor: 0x8f2424, pantsColor: 0x2c2723, shoeColor: 0x1f1713
  });

  createVoxelCharacter('joey', {
    x: -6.35, y: 1.28, z: 4.75, rotY: 1.18,
    seated: true,
    monicaPose: { x: -22.3, y: 1.32, z: 1.8, rotY: 0.32, seated: true, visible: true },
    hairColor: 0x1c191b, hairStyle: 'mii_joey',
    shirtColor: 0xc9382e, jacketColor: 0x2c2421, pantsColor: 0x35547e, shoeColor: 0x261c17
  });

  createVoxelCharacter('phoebe', {
    x: 11.8, y: 1.72, z: 1.55, rotY: -1.68,
    seated: true,
    monicaPose: { x: 18.35, y: 1.32, z: 3.0, rotY: 1.57, seated: true, visible: true },
    hairColor: 0xebd384, hairInnerColor: 0xc4a654, hairStyle: 'mii_phoebe',
    shirtColor: 0x763ca8, jacketColor: 0x2e6f5c, necklaceColor: 0xf2c14e, pantsColor: 0x462866, shoeColor: 0x4a2c1d
  });

  createVoxelCharacter('gunther', {
    x: -11.4, y: 1.05, z: -2.8, rotY: 1.35,
    seated: false,
    monicaPose: { x: -11.4, y: 1.05, z: -2.8, rotY: 1.35, seated: false, visible: false },
    hairColor: 0xfff292, hairStyle: 'spiky',
    shirtColor: 0xebf2ea, jacketColor: 0x2b5c42, sleeveColor: 0xebf2ea, tieColor: 0xd9453b, pantsColor: 0x26221e, shoeColor: 0x1e1815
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
