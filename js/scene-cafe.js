// ==================== BUILD STEPPED VOXEL SOFA (Authentic Tufted & Fringed!) ====================
function buildSteppedVoxelSofa(x, y, z, width, colorMain, colorCushion, numCushions = 3, withFringe = true) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const mMain = mat(colorMain, { variance: 15, rx: 4, ry: 2 });
  const mCush = mat(colorCushion, { variance: 14, rx: 2, ry: 2 });
  const mFringe = mat(0xb87c38, { variance: 16 });
  const mWood = mat(0x3a2316);

  // Golden-Brown Fringe Skirt along bottom front & sides (Authentic Central Perk Couch detail!)
  if (withFringe) {
    voxBox(width - 0.1, 0.34, 2.28, mFringe, 0, 0.24, 0.02, g);
  }

  // Multi-tiered Voxel Base & Tufted Backrest
  voxBox(width, 0.42, 2.3, mMain, 0, 0.56, 0, g);
  voxBox(width - 0.2, 0.24, 2.35, mMain, 0, 0.80, 0.02, g);

  // High Curved/Stepped Tufted Backrest with vertical pleats (matching the real studio couch!)
  voxBox(width - 0.1, 1.75, 0.65, mMain, 0, 1.65, -0.82, g);
  voxBox(width - 0.4, 0.42, 0.54, mMain, 0, 2.62, -0.82, g);
  voxBox(width - 1.1, 0.22, 0.42, mMain, 0, 2.90, -0.82, g);

  // Vertical Tufted Pleats & Buttons across the backrest
  const pleatCount = 6;
  const pleatSpan = (width - 1.4) / pleatCount;
  for (let p = 0; p <= pleatCount; p++) {
    const px = -((width - 1.4) / 2) + p * pleatSpan;
    voxBox(0.08, 1.65, 0.12, colorMain, px, 1.85, -0.48, g);
    voxBox(0.14, 0.14, 0.14, 0x9e3814, px, 1.95, -0.45, g); // Tuft button
  }

  // Individual Plush Voxel Cushions with front bevel step
  const cSpan = (width - 1.5) / numCushions;
  for (let i = 0; i < numCushions; i++) {
    const cx = -((numCushions - 1) * cSpan) / 2 + i * cSpan;
    voxBox(cSpan - 0.06, 0.38, 1.68, mCush, cx, 1.02, 0.16, g);
    voxBox(cSpan - 0.14, 0.12, 1.58, mCush, cx, 1.24, 0.14, g);
  }

  // Stepped Rolled Outward Voxel Armrests (Left & Right)
  [-width / 2 + 0.35, width / 2 - 0.35].forEach((ax, idx) => {
    const outDir = idx === 0 ? -1 : 1;
    voxBox(0.75, 1.18, 2.35, mMain, ax, 1.1, 0.02, g);
    voxBox(0.95, 0.42, 2.42, mMain, ax + outDir * 0.12, 1.72, 0.02, g);
    voxBox(0.72, 0.20, 2.32, mMain, ax + outDir * 0.18, 1.98, 0.02, g);
  });

  // Voxel Carved Wooden Feet
  [[-width/2 + 0.4, -0.9], [width/2 - 0.4, -0.9], [-width/2 + 0.4, 0.9], [width/2 - 0.4, 0.9]].forEach(([lx, lz]) => {
    voxBox(0.32, 0.28, 0.32, mWood, lx, 0.14, lz, g);
  });

  scene.add(g);
  return g;
}

// ==================== BUILD THE CENTRAL PERK DIORAMA (1:1 Real Set Floorplan!) ====================
function buildCafeDiorama() {
  const _prevScene = scene;
  if (cafeDioramaGroup) scene = cafeDioramaGroup;
  const brickMat = mat(0xffffff, { map: PixelTextures.brick(4, 3), roughness: 0.88 });
  const brickPillarMat = mat(0xffffff, { map: PixelTextures.brick(2, 3), roughness: 0.88 });
  const darkWoodMat = mat(0x3a2519, { variance: 14 });
  const medWoodMat = mat(0x6e462b, { variance: 14 });
  const warmWallMat = mat(0xf2ba85, { variance: 10, rx: 4, ry: 3 });
  const greenTrimMat = mat(0x1d4232, { variance: 10 });
  const orangeCushion = mat(0xe6652c, { variance: 14 });

  // 0. SOFT DROP SHADOW PLANE UNDER DIORAMA ISLAND
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(52, 40),
    new THREE.MeshBasicMaterial({ map: PixelTextures.softShadowFloor(), transparent: true, depthWrite: false })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(-0.6, -0.82, 0.3);
  scene.add(shadowPlane);

  // 1. MULTI-LAYERED VOXEL DIORAMA SLAB & AUTHENTIC SLATE-GREY STUDIO FLOOR
  // Main axis-aligned slab ends cleanly at x=9.6 so it never pokes out behind the angled right walls
  voxBox(29.4, 0.55, 26.2, 0x26170f, -4.4, -0.52, 0); // Bottom architectural plinth
  voxBox(28.8, 0.45, 25.6, 0x3b2418, -4.4, -0.15, 0); // Mid rim
  voxBox(28.0, 0.32, 24.8, mat(0xffffff, { map: PixelTextures.slateFloor(11, 10), roughness: 0.85 }), -4.4, 0.08, 0);

  // Angled Right Elevated Terrace Platform (White octagonal tiles with black dots + Dark Hunter-Green step curbing!)
  const tileMat = mat(0xffffff, { map: PixelTextures.stageTiles(6, 10), roughness: 0.75 });
  const terraceGroup = new THREE.Group();
  terraceGroup.position.set(10.4, 0, 0.2);
  terraceGroup.rotation.y = -0.15;
  // Matching angled architectural plinth & mid-rim under the terrace so no corner overhangs
  voxBox(10.4, 0.54, 22.8, 0x26170f, 0.2, -0.525, 0.2, terraceGroup);
  voxBox(9.8, 0.44, 22.2, 0x3b2418, 0.1, -0.155, 0.1, terraceGroup);
  voxBox(9.6, 0.42, 21.6, greenTrimMat, 0.2, 0.34, 0.1, terraceGroup);
  voxBox(9.1, 0.46, 21.1, tileMat, 0.35, 0.38, 0.1, terraceGroup);
  scene.add(terraceGroup);

  // Rear Hunter-Green Cast-Iron Structural Column + Foreground Iconic Twin-Lantern Black Vintage Streetlamp (from IMG_2976!)
  const ironColMat = mat(0x1e4d3b, { roughness: 0.45, metalness: 0.3, variance: 10 });
  const rearCol = new THREE.Group();
  rearCol.position.set(4.1, 0.25, -6.0);
  voxBox(0.95, 0.45, 0.95, ironColMat, 0, 0.22, 0, rearCol);
  voxBox(0.76, 0.35, 0.76, ironColMat, 0, 0.62, 0, rearCol);
  voxCyl(0.28, 0.32, 7.6, 8, ironColMat, 0, 4.5, 0, rearCol);
  voxBox(0.88, 0.42, 0.88, ironColMat, 0, 8.4, 0, rearCol);
  scene.add(rearCol);

  // Iconic Twin-Headed Black Wrought-Iron Streetlamp standing behind Ross's Armchair!
  const lampPostMat = mat(0x1b1e1d, { roughness: 0.4, metalness: 0.55 });
  const streetLamp = new THREE.Group();
  streetLamp.position.set(5.55, 0.25, 3.15);
  voxCyl(0.48, 0.56, 0.24, 10, lampPostMat, 0, 0.12, 0, streetLamp);
  voxCyl(0.32, 0.40, 0.42, 10, lampPostMat, 0, 0.42, 0, streetLamp);
  voxCyl(0.11, 0.15, 4.55, 10, lampPostMat, 0, 2.85, 0, streetLamp);
  voxSphere(0.18, 8, lampPostMat, 0, 5.18, 0, streetLamp);
  // Crossbar arms & Twin Hexagonal Warm Lanterns
  voxBox(1.55, 0.10, 0.10, lampPostMat, 0, 4.92, 0, streetLamp);
  [-0.76, 0.76].forEach(lx => {
    voxCyl(0.10, 0.16, 0.14, 6, lampPostMat, lx, 5.04, 0, streetLamp);
    const lanternGlass = voxCyl(0.30, 0.20, 0.56, 6, mat(0xfff4cc, {
      emissive: 0xffb340,
      emissiveIntensity: 1.75,
      grain: false
    }), lx, 5.38, 0, streetLamp);
    lampBulbs.push(lanternGlass.material);
    voxCyl(0.04, 0.38, 0.26, 6, lampPostMat, lx, 5.78, 0, streetLamp); // Pyramidal lantern cap
    voxSphere(0.06, 6, lampPostMat, lx, 5.93, 0, streetLamp);
  });
  const streetLampLight = new THREE.PointLight(0xffab42, 0.85, 13.5);
  streetLampLight.position.set(5.55, 5.7, 3.15);
  scene.add(streetLampLight);
  warmPointLights.push(streetLampLight);
  tagInteractive(streetLamp, { type: 'lamp', message: '🏮 Central Perk 标志性双头复古铁艺街灯 · 洒下温暖琥珀光晕' });
  scene.add(streetLamp);

  // 2. WALLS (Cutaway Box: Left Brick Wall at x=-17.8 + Back Wall at z=-11.9 + Angled Right Bay Window Wall)
  voxBox(0.75, 9.2, 24.2, brickMat, -17.8, 4.6, 0);
  voxBox(0.95, 0.55, 24.4, 0xf4eee4, -17.8, 9.4, 0);

  // Teal Chalkboard Menu on front-left brick wall (cleanly offset from brick wall x=-17.425)
  const menuGroup = new THREE.Group();
  menuGroup.position.set(-17.28, 5.2, 7.2);
  voxBox(0.16, 3.6, 2.8, 0x3b8c7a, 0, 0, 0, menuGroup);
  voxBox(0.14, 3.0, 2.2, mat(0xffffff, { map: PixelTextures.chalkboard() }), 0.08, 0, 0, menuGroup);
  scene.add(menuGroup);

  // Back-Left Wall with Green Door & Striped Curtain (clean non-overlapping Z layers at z=-11.9)
  voxBox(11.4, 9.2, 0.72, 0xf3d5b5, -12.1, 4.6, -11.9);
  voxBox(11.6, 0.55, 0.94, 0xf4eee4, -12.1, 9.48, -11.9);
  voxBox(3.4, 7.5, 0.88, greenTrimMat, -11.8, 3.9, -11.85);
  voxBox(2.7, 6.9, 1.02, 0x261b14, -11.8, 3.7, -11.82); // Distinct depth so back/front never Z-fight
  const curtainMat = mat(0xffffff, { map: PixelTextures.stripedCurtain() });
  voxBox(1.5, 6.8, 0.22, curtainMat, -11.1, 3.8, -11.18);
  voxBox(0.8, 6.8, 0.24, curtainMat, -10.45, 3.8, -11.06);
  voxBox(0.95, 0.35, 0.32, 0x1d4232, -10.45, 3.2, -11.02);

  // Back-Center Wall (abuts Back-Left Wall cleanly at x=-6.4 without overlapping!)
  voxBox(11.6, 9.2, 0.72, warmWallMat, -0.6, 4.6, -11.9);
  voxBox(11.4, 3.1, 0.18, 0x5c3822, -0.6, 1.6, -11.44); // Inner wainscot panel only on inside face
  voxBox(11.8, 0.55, 0.94, 0xf4eee4, -0.6, 9.48, -11.9);

  // Motorcycle Framed Painting (cleanly stepped in front of wall z=-11.42)
  const paintingGroup = new THREE.Group();
  paintingGroup.position.set(-0.6, 6.0, -11.42);
  voxBox(4.6, 3.2, 0.18, 0x3b2214, 0, 0, 0, paintingGroup);
  voxBox(4.1, 2.7, 0.14, mat(0xffffff, { map: PixelTextures.motorcyclePoster() }), 0, 0, 0.08, paintingGroup);
  scene.add(paintingGroup);

  // Hanging Ultra-Crisp "CENTRAL PERK" Signboard (512x160 high-res texture!)
  serviceSignGroup = new THREE.Group();
  serviceSignGroup.position.set(-0.6, 7.65, -10.1);
  voxBox(0.08, 1.4, 0.08, 0xd0d0d0, -1.6, 0.95, 0, serviceSignGroup);
  voxBox(0.08, 1.4, 0.08, 0xd0d0d0, 1.6, 0.95, 0, serviceSignGroup);
  voxBox(4.8, 1.38, 0.24, mat(0xffffff, {
    map: PixelTextures.serviceSign(),
    emissive: 0x3a0502,
    emissiveIntensity: 0.22
  }), 0, 0, 0, serviceSignGroup);
  scene.add(serviceSignGroup);
  tagInteractive(serviceSignGroup, { type: 'sign', message: '🔔 CENTRAL PERK 招牌 · 老友记永远的聚会圣地！' });

  // Decorative Colorful Orbs + Pink Blossom Arrangement
  [-4.6, 3.6].forEach(xPos => {
    [7.5, 6.1, 4.7].forEach((yPos, idx) => {
      const cols = [0xe65c2e, 0xf2b738, 0xd92b2b];
      voxBox(0.65, 0.65, 0.65, cols[idx % 3], xPos, yPos, -11.18);
    });
  });
  // Pink blossom voxel tree on back-right stand
  voxBox(1.1, 2.2, 1.1, darkWoodMat, 3.8, 1.3, -10.6);
  [[3.6, 3.0, -10.5], [4.0, 3.4, -10.4], [3.5, 3.7, -10.7], [3.9, 4.0, -10.6]].forEach(([fx, fy, fz]) => {
    voxBox(0.45, 0.45, 0.45, 0xff7da0, fx, fy, fz);
  });

  // Right Brick Wall Section & Angled Bay Window Wall
  voxBox(4.4, 9.2, 0.84, brickPillarMat, 7.4, 4.6, -11.3);
  voxBox(1.2, 9.2, 1.54, brickPillarMat, 9.0, 4.6, -10.95); // Corner return column bridging to rightBackWall
  voxBox(4.6, 0.55, 1.04, 0xf4eee4, 7.4, 9.48, -11.3);
  voxBox(1.4, 0.56, 1.74, 0xf4eee4, 9.0, 9.485, -10.95);

  const rightBackWall = new THREE.Group();
  rightBackWall.position.set(12.64, 4.6, -10.18);
  rightBackWall.rotation.y = -0.15;
  voxBox(7.6, 9.2, 0.64, greenTrimMat, 0, 0, 0, rightBackWall);
  voxBox(7.2, 0.54, 0.88, 0xf4eee4, 0.05, 4.87, 0, rightBackWall);
  voxBox(3.8, 6.0, 0.78, 0x6e4327, -0.3, -0.8, 0, rightBackWall);
  voxBox(1.5, 2.3, 0.92, 0xf5ebd8, -1.25, 0.6, 0, rightBackWall);
  voxBox(1.5, 2.3, 0.92, 0xf5ebd8, 0.65, 0.6, 0, rightBackWall);
  scene.add(rightBackWall);

  // Right Side Bay Window Wall — TRUE HOLLOW SEE-THROUGH WINDOWS (Balanced Z=24.8 with Zero Z-Fighting!)
  const rightSideWall = new THREE.Group();
  rightSideWall.position.set(15.2, 4.6, 0.3);
  rightSideWall.rotation.y = -0.15;
  const creamWallMat = mat(0xefe3ce, { variance: 10 });
  const clearGlassMat = new THREE.MeshStandardMaterial({
    color: 0x88b4cc,
    transparent: true,
    opacity: 0.26,
    roughness: 0.15,
    metalness: 0.1,
    depthWrite: false
  });
  const logoMat = new THREE.MeshBasicMaterial({
    map: PixelTextures.centralPerkWindowLogo(),
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    side: THREE.DoubleSide
  });

  // 1) Solid Lower Wainscot Wall & Upper Header Wall (flush at local z=-10.3 to meet rightBackWall at a seamless 90° corner)
  voxBox(0.68, 2.5, 18.2, creamWallMat, 0, -3.35, -1.2, rightSideWall);
  voxBox(0.68, 1.5, 18.2, creamWallMat, 0, 3.85, -1.2, rightSideWall);
  voxBox(0.92, 0.55, 20.2, 0xf4eee4, 0, 4.88, -0.2, rightSideWall);

  // 2) Vertical Wall Mullion Pillars between the 4 Hollow Window Openings (back pillar flush to z=-10.3)
  voxBox(0.68, 5.2, 1.60, creamWallMat, 0, 0.5, -9.5, rightSideWall);
  [-4.9, -0.7, 3.5, 7.1].forEach(pz => {
    voxBox(0.68, 5.2, 0.80, creamWallMat, 0, 0.5, pz, rightSideWall);
  });

  // 3) 4 Spacious True Hollow Bay Windows (you can see inside from the right side with zero glitching!)
  [-7.0, -2.8, 1.4, 5.3].forEach((wz, idx) => {
    const winW = idx === 3 ? 2.8 : 3.35;
    // Hollow Green Window Frame (top bar, bottom sill, left & right vertical stiles, upper transom bar)
    voxBox(0.78, 0.28, winW + 0.12, greenTrimMat, 0, 3.0, wz, rightSideWall);
    voxBox(0.82, 0.32, winW + 0.16, greenTrimMat, 0, -2.0, wz, rightSideWall);
    voxBox(0.76, 5.0, 0.24, greenTrimMat, 0, 0.5, wz - winW / 2 + 0.08, rightSideWall);
    voxBox(0.76, 5.0, 0.24, greenTrimMat, 0, 0.5, wz + winW / 2 - 0.08, rightSideWall);
    // Upper cream transom blind bar (cleanly thicker so it never shares a plane with glass or frame)
    voxBox(0.84, 0.75, winW - 0.26, 0xf7eedc, 0, 2.15, wz, rightSideWall);

    // Thin center glass pane inside the hollow frame (x=0, thickness=0.06)
    voxBox(0.06, 4.6, winW - 0.30, clearGlassMat, 0, 0.45, wz, rightSideWall, false);

    // Iconic Crisp CENTRAL PERK decal on the center window (visible from both inside & outside!)
    if (idx === 2) {
      const logoPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 1.38), logoMat);
      logoPlane.position.set(0.06, 0.35, wz);
      logoPlane.rotation.y = Math.PI / 2;
      rightSideWall.add(logoPlane);
    }
  });

  // 4) Front Brick Corner Pillar (cleanly at z=8.55, thicker than cream wall)
  voxBox(1.06, 9.2, 2.2, brickPillarMat, 0, 0, 8.55, rightSideWall);
  scene.add(rightSideWall);

  // 3. WALL SCONCES & CURVED OVERHEAD TRACK LIGHTING
  function addWallSconce(x, y, z, rotY = 0, twin = true) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    voxBox(0.5, 0.4, 0.25, 0x2a1d17, 0, 0, 0, g);
    (twin ? [-0.35, 0.35] : [0]).forEach(ox => {
      const bulbMat = mat(0xfff0c2, { emissive: 0xffaa33, emissiveIntensity: 1.6, grain: false });
      const shade = voxCyl(0.22, 0.34, 0.45, 6, bulbMat, ox, 0.35, 0.25, g);
      lampBulbs.push(shade.material);
    });
    const pl = new THREE.PointLight(0xff9d42, 0.55, 10.5);
    pl.position.set(x, y + 0.2, z + 0.5);
    scene.add(pl);
    warmPointLights.push(pl);
    scene.add(g);
  }
  addWallSconce(-17.3, 4.2, 8.5, Math.PI / 2, true);
  addWallSconce(-15.5, 7.8, -11.3, 0, false);
  addWallSconce(7.0, 7.2, -10.7, 0, true);
  addWallSconce(14.7, 5.2, 8.5, -Math.PI / 2, true);

  // Overhead Black Curved Track Lighting Rail with Angled Silver Bell Spotlights (matches IMG_2976!)
  const trackGroup = new THREE.Group();
  scene.add(trackGroup);
  voxBox(5.6, 0.14, 0.14, 0x1a1614, -14.8, 8.65, 2.2, trackGroup);
  voxBox(6.8, 0.14, 0.14, 0x1a1614, -13.6, 8.65, -2.4, trackGroup);
  const curvedRailSeg1 = voxBox(3.8, 0.14, 0.14, 0x1a1614, -9.7, 8.65, -1.2, trackGroup);
  curvedRailSeg1.rotation.y = 0.72;
  voxBox(0.14, 0.14, 9.2, 0x1a1614, -8.4, 8.65, -6.6, trackGroup);
  [[-8.5, -1.8, 0.35], [-8.4, -4.8, -0.32], [-8.4, -7.8, 0.28]].forEach(([tx, tz, tiltZ]) => {
    const spotPivot = new THREE.Group();
    spotPivot.position.set(tx, 8.55, tz);
    voxCyl(0.05, 0.05, 0.42, 6, 0x1e1e1e, 0, -0.20, 0, spotPivot);
    const bell = new THREE.Group();
    bell.position.set(0, -0.42, 0);
    bell.rotation.z = tiltZ;
    voxCyl(0.13, 0.36, 0.48, 10, mat(0xd4d8dc, { metalness: 0.78, roughness: 0.22, grain: false }), 0, -0.22, 0, bell);
    voxCyl(0.37, 0.37, 0.06, 10, 0x8e9499, 0, -0.38, 0, bell);
    const bMat = mat(0xfffae0, { emissive: 0xffb84d, emissiveIntensity: 1.9, grain: false });
    const bulb = voxSphere(0.14, 8, bMat, 0, -0.48, 0, bell);
    lampBulbs.push(bulb.material);
    spotPivot.add(bell);
    trackGroup.add(spotPivot);
  });

  // 4. FOREGROUND CENTER: LARGE PERSIAN RUG + TUFTED ORANGE COUCH + COFFEE TABLE + ROSS'S TAUPE ARMCHAIR + LEFT BISTRO TABLE
  const persianRugMat = mat(0xffffff, { map: PixelTextures.persianRug() });
  const runnerRugMat = mat(0xffffff, { map: PixelTextures.runnerRug() });
  const leopardMat = mat(0xffffff, { map: PixelTextures.leopardPrint() });
  const floralCushMat = mat(0xffffff, { map: PixelTextures.floralCushion() });
  const blackIron = mat(0x181a18, { roughness: 0.5, metalness: 0.4 });

  // 4A) Foreground Main Persian Rug & Iconic Tufted Orange Velvet Couch with Golden Fringe
  // Shifted slightly left (X=-0.5) so there is a spacious gap on the right to Ross's armchair, and closer to Joey's small round table on the left!
  voxBox(12.2, 0.08, 7.8, persianRugMat, 0.1, 0.25, 5.1);
  buildSteppedVoxelSofa(-0.5, 0.25, 2.3, 6.6, 0xd85224, 0xe8682e, 3, true);

  // 4B) Distressed Sage-Wood & Oak Coffee Table (with Magazines, Floral Bowl & Twin White Ceramic Pitchers!)
  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(-0.5, 0.25, 5.65);
  voxBox(4.6, 0.22, 2.35, 0xc89d66, 0, 1.26, 0, coffeeTable); // Warm oak tabletop
  voxBox(4.4, 0.24, 2.15, 0x626b54, 0, 1.05, 0, coffeeTable); // Weathered sage-green apron frame
  [[-1.95, -0.92], [1.95, -0.92], [-1.95, 0.92], [1.95, 0.92]].forEach(([lx, lz]) => {
    voxBox(0.22, 1.05, 0.22, 0x4b5240, lx, 0.52, lz, coffeeTable);
  });

  // Left Stack of Magazines ("CIO" blue & red magazines from the photo!)
  const mag1 = voxBox(0.85, 0.08, 1.05, 0xf2efe9, -1.55, 1.41, 0.25, coffeeTable);
  mag1.rotation.y = 0.25;
  const mag2 = voxBox(0.78, 0.08, 0.96, 0x2b62a8, -1.62, 1.48, 0.22, coffeeTable);
  mag2.rotation.y = 0.38;
  voxBox(0.65, 0.06, 0.25, 0xd93829, -1.62, 1.53, 0.05, coffeeTable);

  // Center Floral Arrangement Bowl + Twin White Ceramic Creamer/Coffee Pitchers
  voxCyl(0.38, 0.28, 0.22, 8, 0x38593b, -0.35, 1.46, 0.1, coffeeTable);
  [[-0.45, 0.05, 0xff7b24], [-0.25, 0.18, 0xffbe2e], [-0.35, -0.05, 0xe84a27]].forEach(([fx, fz, fc]) => {
    voxBox(0.22, 0.22, 0.22, fc, fx, 1.64, fz, coffeeTable);
  });
  // Two White Ceramic Pitchers (Signature detail in the photo!)
  voxCyl(0.18, 0.22, 0.42, 8, 0xfaf8f5, -0.05, 1.56, 0.52, coffeeTable);
  voxCyl(0.16, 0.20, 0.36, 8, 0xfaf8f5, 0.28, 1.53, 0.22, coffeeTable);
  // Green Tray & Saucer Plates + Dark Booklet on Right
  voxCyl(0.32, 0.28, 0.06, 8, 0xd8e2bd, -0.15, 1.40, -0.55, coffeeTable);
  voxBox(0.55, 0.08, 0.55, 0x4b5e48, 0.72, 1.41, 0.15, coffeeTable);
  const rightBook = voxBox(0.55, 0.07, 0.68, 0x2c302e, 1.15, 1.41, 0.55, coffeeTable);
  rightBook.rotation.y = -0.35;

  function addCoffeeCup(parent, x, y, z, cupColor, worldX, worldZ) {
    const cg = new THREE.Group();
    cg.position.set(x, y, z);
    voxCyl(0.34, 0.28, 0.06, 8, 0xdfe6c8, 0, 0.03, 0, cg);
    voxCyl(0.22, 0.18, 0.32, 8, cupColor, 0, 0.20, 0, cg);
    voxCyl(0.18, 0.18, 0.04, 8, 0x3b2212, 0, 0.35, 0, cg);
    parent.add(cg);
    tagInteractive(cg, { type: 'coffee', message: '☕ 咖啡香气四溢！蒸汽+100%' });

    for (let i = 0; i < 3; i++) {
      const sMat = mat(0xffffff, { transparent: true, opacity: 0.55, grain: false });
      const sp = voxBox(0.13, 0.13, 0.13, sMat, worldX, y + 0.75 + i * 0.32, worldZ, scene, false);
      steamParticles.push({
        mesh: sp,
        baseX: worldX,
        baseY: y + 0.7,
        baseZ: worldZ,
        offset: i * 1.4 + worldX
      });
    }
  }
  addCoffeeCup(coffeeTable, -0.85, 1.38, -0.35, 0x286b3e, -1.35, 5.30); // Iconic forest-green cup from IMG_2976!
  addCoffeeCup(coffeeTable, 0.75, 1.38, -0.32, 0xa84a2d, 0.25, 5.33);   // Terracotta cup on right of coffee table!
  scene.add(coffeeTable);

  // 4C) Foreground Right: Ross's Olive-Taupe Tufted Armchair with Rolled Arms & Fringe Skirt!
  // Spaced comfortably away from the Orange Couch (X=-0.5..+2.8) & Coffee Table (X=-0.5..+1.8)!
  const greyChair = new THREE.Group();
  greyChair.position.set(4.85, 0.25, 5.65);
  greyChair.rotation.y = -0.82;
  const taupeFabric = mat(0x7c7058, { variance: 14 });
  const taupeFringe = mat(0x9e8c6a, { variance: 16 });
  voxBox(2.3, 0.32, 2.15, taupeFringe, 0, 0.22, 0, greyChair); // Bottom fringe skirt
  voxBox(2.25, 0.52, 2.1, taupeFabric, 0, 0.62, 0, greyChair);
  voxBox(1.5, 0.28, 1.6, mat(0x8a7d63, { variance: 12 }), 0, 0.98, 0.12, greyChair);
  voxBox(2.15, 1.95, 0.58, taupeFabric, 0, 1.75, -0.78, greyChair); // High tufted back
  voxBox(1.75, 0.32, 0.48, taupeFabric, 0, 2.82, -0.78, greyChair);
  [-0.5, 0, 0.5].forEach(px => voxBox(0.12, 0.12, 0.12, 0x4d4433, px, 1.95, -0.46, greyChair));
  voxBox(0.52, 1.25, 2.05, taupeFabric, -0.96, 1.18, 0.04, greyChair);
  voxBox(0.52, 1.25, 2.05, taupeFabric, 0.96, 1.18, 0.04, greyChair);
  scene.add(greyChair);

  // 4D) Foreground Left: Small Round Wood Bistro Table + TWO Leopard/Botanical Print Wooden Chairs (Joey sits here!)
  const frontLeftTable = new THREE.Group();
  frontLeftTable.position.set(-5.0, 0.25, 6.0);
  voxCyl(1.18, 1.18, 0.18, 12, medWoodMat, 0, 1.52, 0, frontLeftTable);
  voxCyl(0.20, 0.54, 1.48, 8, blackIron, 0, 0.75, 0, frontLeftTable);
  voxCyl(0.18, 0.15, 0.32, 8, 0xd93829, -0.22, 1.72, -0.1, frontLeftTable);
  voxBox(0.32, 0.24, 0.22, 0xb83227, 0.15, 1.70, 0.15, frontLeftTable);
  scene.add(frontLeftTable);

  function addLeopardWoodChair(x, y, z, rotY) {
    const ch = new THREE.Group();
    ch.position.set(x, y, z);
    ch.rotation.y = rotY;
    voxBox(1.22, 0.22, 1.22, leopardMat, 0, 0.98, 0, ch); // Leopard seat
    voxBox(1.18, 0.95, 0.20, leopardMat, 0, 1.78, -0.52, ch); // Leopard backrest
    [[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]].forEach(([lx, lz]) => {
      voxBox(0.16, 0.98, 0.16, darkWoodMat, lx, 0.49, lz, ch);
    });
    voxBox(0.16, 0.85, 0.85, darkWoodMat, -0.52, 1.35, -0.1, ch);
    voxBox(0.16, 0.85, 0.85, darkWoodMat, 0.52, 1.35, -0.1, ch);
    scene.add(ch);
  }
  addLeopardWoodChair(-6.35, 0.25, 4.75, 1.18); // Joey's chair facing the Orange Couch & Coffee Table!
  addLeopardWoodChair(-6.45, 0.25, 7.15, 1.95);

  // 5. CENTER-MID (DIRECTLY BEHIND ORANGE COUCH): LONG RUNNER RUG + 2 HIGH ROUND BISTRO TABLES + 6 SQUARE FLORAL STOOLS!
  voxBox(6.8, 0.08, 7.2, runnerRugMat, -0.3, 0.25, -3.2);

  [[-0.25, -1.6], [-0.45, -4.9]].forEach(([tx, tz]) => {
    const bistro = new THREE.Group();
    bistro.position.set(tx, 0.25, tz);
    voxCyl(1.18, 1.18, 0.16, 12, medWoodMat, 0, 1.85, 0, bistro);
    voxCyl(0.16, 0.16, 1.82, 8, blackIron, 0, 0.91, 0, bistro);
    voxCyl(0.58, 0.62, 0.08, 10, blackIron, 0, 0.04, 0, bistro);
    // Tiny floral centerpiece & coffee cups on each bistro table
    voxBox(0.28, 0.26, 0.28, 0xff8524, 0, 2.02, 0, bistro);
    voxCyl(0.16, 0.14, 0.24, 8, 0x263859, -0.42, 2.0, 0.25, bistro);
    voxCyl(0.16, 0.14, 0.24, 8, 0xf5efe6, 0.38, 2.0, -0.28, bistro);
    scene.add(bistro);
  });

  // 6 Square Floral-Upholstered High Wooden Barstools around the 2 Mid Bistro Tables!
  [
    [-1.35, -0.55, 0.2], [0.05, -0.45, -0.15], [1.15, -1.55, 0.35],
    [-1.75, -4.25, 0.1], [-0.25, -3.75, -0.1], [0.95, -4.65, 0.25]
  ].forEach(([sx, sz, srot]) => {
    const sqStool = new THREE.Group();
    sqStool.position.set(sx, 0.25, sz);
    sqStool.rotation.y = srot;
    voxBox(0.96, 0.36, 0.96, floralCushMat, 0, 1.38, 0, sqStool);
    [[-0.36, -0.36], [0.36, -0.36], [-0.36, 0.36], [0.36, 0.36]].forEach(([lx, lz]) => {
      voxBox(0.12, 1.25, 0.12, darkWoodMat, lx, 0.62, lz, sqStool);
    });
    voxBox(0.78, 0.08, 0.78, darkWoodMat, 0, 0.45, 0, sqStool); // Footrest rung
    scene.add(sqStool);
  });

  // 6. FAR-BACK CENTER ALCOVE: CRIMSON-RED VELVET SOFA + TWO RED ARMCHAIRS + OCTAGONAL TABLE + BOOKCASE!
  voxBox(6.0, 0.08, 3.6, persianRugMat, -0.2, 0.25, -9.6);
  buildSteppedVoxelSofa(-0.2, 0.25, -10.55, 4.5, 0x8c1d18, 0xa62620, 2, false);

  // Two Red Armchairs Flanking the Back Alcove
  [[-3.05, -9.15, 1.15], [2.65, -9.15, -1.15]].forEach(([rx, rz, rrot]) => {
    const redCh = new THREE.Group();
    redCh.position.set(rx, 0.25, rz);
    redCh.rotation.y = rrot;
    const redVelvet = mat(0xb02820, { variance: 14 });
    voxBox(1.75, 0.55, 1.65, redVelvet, 0, 0.55, 0, redCh);
    voxBox(1.65, 1.45, 0.42, redVelvet, 0, 1.35, -0.62, redCh);
    voxBox(0.36, 1.05, 1.6, redVelvet, -0.72, 0.95, 0, redCh);
    voxBox(0.36, 1.05, 1.6, redVelvet, 0.72, 0.95, 0, redCh);
    scene.add(redCh);
  });

  // Octagonal Dark Wood & Glass Coffee Table in Back Alcove
  const octTable = new THREE.Group();
  octTable.position.set(-0.2, 0.25, -8.85);
  voxCyl(1.15, 1.15, 0.16, 8, darkWoodMat, 0, 0.95, 0, octTable);
  voxCyl(0.85, 0.85, 0.88, 8, 0x261810, 0, 0.45, 0, octTable);
  voxBox(0.45, 0.12, 0.35, 0xd9453b, -0.2, 1.08, 0.1, octTable);
  scene.add(octTable);

  // Wooden Bookcase filled with colorful books on right of back sofa
  const bookcase = new THREE.Group();
  bookcase.position.set(2.85, 0.25, -10.85);
  voxBox(1.6, 2.4, 0.85, darkWoodMat, 0, 1.2, 0, bookcase);
  [-0.5, 0, 0.5].forEach((bx, bi) => {
    voxBox(0.35, 0.65, 0.65, [0xd93829, 0xebad38, 0x3875b8][bi], bx, 1.45, 0.1, bookcase);
  });
  scene.add(bookcase);

  // 7. LEFT SIDE: ANGLED GREEN-MARBLE BAR COUNTER + FRONT SNACK DISPLAY + 4 SWIVEL BARSTOOLS + ESPRESSO HUTCH!
  // Positioned at X=-9.4, Z=-2.4 so there is a WIDE, spacious walkway between the Bar and the Orange Couch!
  const marbleMat = mat(0xffffff, { map: PixelTextures.greenMarble(4, 3), roughness: 0.35 });
  const oakPanelMat = mat(0x7a4b2a, { variance: 14 });

  // 7A) Angled Main Bar Counter (with Front Snack & Bottled Drink Rack + Back White Cake Dome & Cash Register!)
  const barCounter = new THREE.Group();
  barCounter.position.set(-9.4, 0.25, -2.4);
  barCounter.rotation.y = 0.24;

  // Main angled counter body & green-veined marble countertop
  voxBox(2.1, 2.25, 7.2, oakPanelMat, 0, 1.12, -0.6, barCounter);
  voxBox(2.35, 0.22, 7.5, marbleMat, 0, 2.34, -0.6, barCounter);

  // Front Cutaway Glass Pastry & Snack Display Case (Matches IMG_2976!)
  const snackCase = new THREE.Group();
  snackCase.position.set(-0.65, 0, 3.05);
  voxBox(2.4, 2.25, 1.9, oakPanelMat, 0, 1.12, 0, snackCase);
  voxBox(2.6, 0.16, 2.1, marbleMat, 0, 2.32, 0, snackCase);
  // Slanted Clear Glass Pastry Showcase Top
  const caseGlassMat = new THREE.MeshStandardMaterial({
    color: 0xd8eef7, transparent: true, opacity: 0.28, roughness: 0.12, metalness: 0.1, depthWrite: false
  });
  voxBox(2.42, 0.68, 1.85, caseGlassMat, 0, 2.74, 0, snackCase, false);
  // 3 Shelves of Red Snack Boxes, Yellow Chip Bags & Colorful Drink Bottles!
  [-0.75, -0.25, 0.25, 0.75].forEach((sx, si) => {
    voxBox(0.42, 0.48, 0.45, 0xd92626, sx, 1.85, 0.76, snackCase);
    voxBox(0.38, 0.42, 0.42, si % 2 === 0 ? 0xf2c12e : 0xd9822b, sx, 1.25, 0.78, snackCase);
    voxCyl(0.14, 0.14, 0.42, 6, [0x6e38a8, 0x4aa838, 0xe8c527, 0x3878c8][si], sx, 0.62, 0.80, snackCase);
  });
  barCounter.add(snackCase);

  // Authentic Countertop Cakes from IMG_2976:
  // 1) Pink Strawberry Mousse Pastries on White Porcelain Stand (Front-Mid of Bar)
  voxCyl(0.54, 0.34, 0.22, 12, 0xfaf8f5, 0.12, 2.55, 0.65, barCounter);
  [[-0.14, 0.55], [0.22, 0.52], [0.06, 0.82]].forEach(([px, pz]) => {
    voxCyl(0.16, 0.18, 0.24, 8, 0xff8da6, px, 2.78, pz, barCounter);
    voxSphere(0.06, 6, 0xd91e36, px, 2.93, pz, barCounter);
  });
  // 2) Dark Matcha/Chocolate Layer Cake with Cream Piping & Pink Berry Topper (Mid-Back of Bar!)
  voxCyl(0.56, 0.36, 0.24, 12, 0xfaf8f5, 0.12, 2.56, -1.15, barCounter);
  voxCyl(0.46, 0.46, 0.42, 12, 0x2a3b26, 0.12, 2.88, -1.15, barCounter);
  voxCyl(0.40, 0.40, 0.06, 12, 0xf5ecd8, 0.12, 3.10, -1.15, barCounter);
  voxSphere(0.11, 8, 0xff5c8a, 0.12, 3.20, -1.15, barCounter);
  // Vintage Black Cash Register on Back of Counter
  voxBox(0.85, 0.75, 0.85, 0x1e2022, -0.15, 2.82, -3.55, barCounter);
  tagInteractive(barCounter, { type: 'cake', scenario: 'food' });
  scene.add(barCounter);

  // 7B) 4 Round Patterned-Cushion Swivel Barstools with Silver Chrome Legs & Footrings!
  const chromeMat = mat(0xd0d6dc, { metalness: 0.75, roughness: 0.2, grain: false });
  [[-7.35, 0.45], [-7.0, -0.95], [-6.65, -2.35], [-6.3, -3.75]].forEach(([bx, bz]) => {
    const stool = new THREE.Group();
    stool.position.set(bx, 0.25, bz);
    voxCyl(0.62, 0.60, 0.34, 10, floralCushMat, 0, 1.52, 0, stool);
    voxCyl(0.08, 0.08, 1.45, 8, chromeMat, 0, 0.72, 0, stool);
    voxCyl(0.48, 0.48, 0.06, 10, chromeMat, 0, 0.55, 0, stool); // Chrome circular footring
    voxCyl(0.42, 0.46, 0.08, 10, chromeMat, 0, 0.04, 0, stool);
    scene.add(stool);
  });

  // 7C) Backbar Wooden Hutch & Ornate Copper/Brass Twin-Dome Espresso Machine along Left Wall!
  const backbar = new THREE.Group();
  backbar.position.set(-13.8, 0.25, -2.6);
  backbar.rotation.y = 0.24;
  voxBox(2.1, 2.2, 10.2, oakPanelMat, 0, 1.1, 0, backbar);
  voxBox(2.3, 0.2, 10.4, marbleMat, 0, 2.28, 0, backbar);
  voxBox(1.3, 3.8, 9.8, darkWoodMat, -0.35, 4.2, 0, backbar);
  // Rows of white mugs, syrup bottles, red & orange tea tins in the hutch
  for (let z = -4.2; z <= 4.2; z += 1.2) {
    voxCyl(0.18, 0.16, 0.34, 6, 0xfaf8f5, 0.35, 1.4, z, backbar);
    voxBox(0.35, 0.48, 0.35, z > 0 ? 0xe84829 : 0xf29b2e, 0.35, 0.65, z, backbar);
    voxCyl(0.22, 0.22, 0.52, 8, 0xd4a238, 0.2, 3.6, z, backbar);
  }
  // Ornate Vintage Copper & Brass Espresso Machine with Twin Golden Domes!
  const copperMat = mat(0xb86236, { metalness: 0.6, roughness: 0.3 });
  const brassMat = mat(0xe6b842, { metalness: 0.7, roughness: 0.25 });
  voxBox(1.15, 1.35, 2.3, copperMat, 0.25, 3.05, -0.5, backbar);
  voxCyl(0.32, 0.36, 0.55, 8, brassMat, 0.25, 3.95, -0.95, backbar);
  voxCyl(0.32, 0.36, 0.55, 8, brassMat, 0.25, 3.95, -0.05, backbar);
  scene.add(backbar);

  // 8. RIGHT ELEVATED TILED TERRACE: FERN PLANT STAND + WOODEN ENTRANCE DOOR + GREEN FLORAL PEDESTAL + RED/GOLD BROCADE SOFA + 2 ROUND TABLES & 3 LEOPARD CHAIRS!
  // 8A) Diagonal Persian Rug on the White-Tiled Raised Terrace
  const rightRug = voxBox(4.8, 0.08, 10.2, persianRugMat, 10.4, 0.64, 1.55);
  rightRug.rotation.y = -0.15;

  // 8B) Carved Wooden Umbrella Stand with Colorful Umbrellas against Rear Brick Pillar (from IMG_2976!)
  const umbrellaStand = new THREE.Group();
  umbrellaStand.position.set(7.25, 0.64, -9.85);
  const standWoodMat = mat(0x7c5a38, { variance: 12 });
  voxBox(2.05, 1.65, 0.85, standWoodMat, 0, 0.82, 0, umbrellaStand);
  voxBox(1.75, 1.35, 0.58, 0x2b1c12, 0, 0.88, 0.05, umbrellaStand); // Hollow dark interior
  voxBox(2.15, 0.16, 0.92, 0x9c764c, 0, 1.66, 0, umbrellaStand);     // Carved top rail
  [[-0.58, 0xd93829], [0.0, 0xebad28], [0.58, 0x2d6a4f]].forEach(([ux, uCol], ui) => {
    voxCyl(0.11, 0.06, 1.75, 8, uCol, ux, 1.25, 0.05, umbrellaStand);
    voxCyl(0.03, 0.03, 0.45, 6, 0x3b2214, ux, 2.25, 0.05, umbrellaStand);
    voxBox(0.16, 0.06, 0.06, 0x3b2214, ux + (ui === 1 ? -0.06 : 0.06), 2.46, 0.05, umbrellaStand); // Curved J-handle
  });
  scene.add(umbrellaStand);

  // 8C) Tall Dark Ceramic Vase with Pink, Coral & Yellow Tulip Bouquet next to Terrace Window (from IMG_2976!)
  const tulipVase = new THREE.Group();
  tulipVase.position.set(11.35, 0.64, -2.55);
  tulipVase.rotation.y = -0.15;
  voxCyl(0.55, 0.38, 1.35, 10, mat(0x2a2420, { roughness: 0.4 }), 0, 0.68, 0, tulipVase);
  [
    [-0.22, 1.85, 0.15, 0xff6b8b, 0.18],
    [0.24, 1.95, -0.12, 0xffca3a, -0.16],
    [0.0, 2.08, 0.05, 0xff4d6d, 0.05],
    [-0.18, 1.78, -0.20, 0xff924c, -0.12],
    [0.20, 1.82, 0.22, 0xff758f, 0.15]
  ].forEach(([fx, fy, fz, fCol, tilt]) => {
    const stem = voxCyl(0.035, 0.035, 0.85, 6, 0x2d7a3e, fx * 0.6, fy - 0.42, fz * 0.6, tulipVase);
    stem.rotation.z = -tilt;
    voxCyl(0.14, 0.09, 0.26, 8, fCol, fx, fy, fz, tulipVase);
  });
  scene.add(tulipVase);

  // 8D) Ornate Red-and-Gold Brocade Sofa against Right Bay Window Wall + Sculpted Figure-8 Acoustic Guitar!
  const redSofa = new THREE.Group();
  redSofa.position.set(12.5, 0.64, 1.55);
  redSofa.rotation.y = -Math.PI / 2 - 0.15;
  const redFloralMat = mat(0xffffff, { map: PixelTextures.floralRed(), roughness: 0.8 });
  voxBox(5.0, 0.62, 1.85, redFloralMat, 0, 0.52, 0, redSofa);
  voxBox(4.8, 1.85, 0.46, redFloralMat, 0, 1.52, -0.68, redSofa);
  voxBox(0.44, 1.25, 1.85, 0x6e3b1e, -2.3, 0.98, 0, redSofa);
  voxBox(0.44, 1.25, 1.85, 0x6e3b1e, 2.3, 0.98, 0, redSofa);
  voxBox(0.75, 0.72, 0.35, leopardMat, -1.4, 1.22, -0.32, redSofa);
  voxBox(0.75, 0.72, 0.35, leopardMat, 1.4, 1.22, -0.32, redSofa);

  // Sculpted Rounded Figure-8 Dreadnought Acoustic Guitar with Soundhole Rosette, Bridge & Strings!
  const guitar = new THREE.Group();
  guitar.position.set(1.15, 1.38, 0.08);
  guitar.rotation.set(-0.32, 0.18, -0.24);
  const spruceTopMat = mat(0xd4883e, { roughness: 0.45 });
  const mahoganySideMat = mat(0x7a3e18, { roughness: 0.55 });
  // Lower bout & Upper bout (true rounded figure-8 cylinder silhouette!)
  const lowerBout = voxCyl(0.56, 0.56, 0.24, 14, spruceTopMat, 0, 0.0, 0, guitar);
  lowerBout.rotation.x = Math.PI / 2;
  const upperBout = voxCyl(0.43, 0.43, 0.24, 14, spruceTopMat, 0, 0.68, 0, guitar);
  upperBout.rotation.x = Math.PI / 2;
  voxBox(0.62, 0.46, 0.23, spruceTopMat, 0, 0.36, 0, guitar); // Smooth waist bridge
  // Soundhole & rosette ring
  const rosette = voxCyl(0.20, 0.20, 0.25, 12, 0x3b1f0e, 0, 0.46, 0.01, guitar);
  rosette.rotation.x = Math.PI / 2;
  const soundHole = voxCyl(0.16, 0.16, 0.26, 12, 0x140b06, 0, 0.46, 0.015, guitar);
  soundHole.rotation.x = Math.PI / 2;
  // Rosewood bridge & white bone saddle
  voxBox(0.42, 0.10, 0.06, 0x2b160c, 0, -0.14, 0.13, guitar);
  voxBox(0.30, 0.03, 0.08, 0xfaf6ee, 0, -0.14, 0.14, guitar);
  // Rosewood neck, fretboard & headstock with silver tuning pegs
  voxBox(0.18, 1.48, 0.13, mahoganySideMat, 0, 1.56, -0.01, guitar);
  voxBox(0.19, 1.44, 0.04, 0x24140c, 0, 1.56, 0.07, guitar);
  voxBox(0.26, 0.40, 0.12, mahoganySideMat, 0, 2.42, -0.02, guitar);
  [-0.05, 0.0, 0.05].forEach(sx => {
    voxBox(0.015, 2.25, 0.015, 0xe2e6ea, sx, 1.02, 0.14, guitar); // Silver strings!
  });
  redSofa.add(guitar);
  tagInteractive(guitar, { type: 'guitar', char: 'phoebe' });
  scene.add(redSofa);

  // 8E) Terrace Round Café Table (with Open Glowing Laptop & Yellow Mug from IMG_2976!) + Leopard Chairs!
  const laptopTable = new THREE.Group();
  laptopTable.position.set(9.15, 0.64, -1.25);
  voxCyl(1.22, 1.22, 0.16, 14, medWoodMat, 0, 1.52, 0, laptopTable);
  voxCyl(0.18, 0.48, 1.48, 8, blackIron, 0, 0.75, 0, laptopTable);
  // Open Vintage Silver/Black Laptop (facing into cafe!)
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.08, 1.62, -0.08);
  laptopGroup.rotation.y = -0.65;
  voxBox(0.92, 0.06, 0.68, mat(0xb8bec4, { metalness: 0.6, roughness: 0.3 }), 0, 0.03, 0, laptopGroup); // Base
  voxBox(0.76, 0.02, 0.36, 0x1e2024, 0, 0.07, 0.04, laptopGroup); // Keyboard
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.06, -0.32);
  lidGroup.rotation.x = -0.32;
  voxBox(0.92, 0.64, 0.05, 0x26282c, 0, 0.32, 0, lidGroup);
  voxBox(0.82, 0.54, 0.04, mat(0xd96b52, { emissive: 0x8c2f24, emissiveIntensity: 0.55 }), 0, 0.32, 0.02, lidGroup); // Lit wallpaper screen!
  laptopGroup.add(lidGroup);
  laptopTable.add(laptopGroup);
  // Yellow Ceramic Coffee Cup & Saucer next to Laptop (exact IMG_2976 detail!)
  voxCyl(0.24, 0.20, 0.04, 10, 0xf2b92e, 0.55, 1.62, 0.38, laptopTable);
  voxCyl(0.15, 0.13, 0.22, 10, 0xf5c838, 0.55, 1.74, 0.38, laptopTable);
  scene.add(laptopTable);

  addLeopardWoodChair(9.65, 0.64, -3.35, -0.15);
  addLeopardWoodChair(10.55, 0.64, 0.15, -1.85);
  addLeopardWoodChair(10.15, 0.64, 4.95, -2.85);

  // Dual Angled Black Boom Microphone Stands on the Terrace Rug (exact IMG_2976 detail!)
  [[7.65, 0.85, 2.85], [8.05, 2.35, 2.55]].forEach(([mx, mz, mh]) => {
    const mic = new THREE.Group();
    mic.position.set(mx, 0.64, mz);
    voxCyl(0.42, 0.45, 0.12, 12, blackIron, 0, 0.06, 0, mic);
    voxCyl(0.05, 0.05, mh, 8, blackIron, 0, mh * 0.5, 0, mic);
    const boom = voxCyl(0.035, 0.035, 1.05, 6, blackIron, 0.22, mh + 0.05, 0, mic);
    boom.rotation.z = -1.15;
    boom.rotation.y = 0.25;
    voxSphere(0.11, 8, mat(0xcfd5db, { metalness: 0.8, roughness: 0.25 }), 0.66, mh + 0.26, -0.12, mic); // Silver mesh mic head
    scene.add(mic);
    tagInteractive(mic, { type: 'guitar', char: 'phoebe' });
  });
  scene = _prevScene;
  optimizeStaticDioramaMeshes(cafeDioramaGroup, 'CentralPerk');
}
