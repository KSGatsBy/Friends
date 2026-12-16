// ==================== BUILD 4TH FLOOR HALLWAY DIORAMA (Connecting Apt 19 & 20) ====================
function buildHallwayDiorama(hallwayGroup) {
  const woodPlankMat = mat(0xffffff, { map: PixelTextures.woodPlanks(3, 8), roughness: 0.78 });
  const runnerMat = mat(0xffffff, { map: PixelTextures.hallwayRunner(3, 8), roughness: 0.82 });
  const creamWallMat = mat(0xded7c8, { variance: 6 });
  const darkTrimMat = mat(0x382214, { variance: 8 });
  const whiteTrimMat = mat(0xf7f4ed, { variance: 6 });
  const brassMat = mat(0xf2bf38, { metalness: 0.65, roughness: 0.25 });

  // 1. Narrowed Cozy NYC Hallway Floor (Strictly between x = -2.8 and +2.8, z = -10.8 to +8.8 -> width 5.6, depth 19.6, zero overlap!)
  voxBox(5.6, 0.32, 19.6, woodPlankMat, 0.0, 0.08, -1.0, hallwayGroup);
  voxBox(3.4, 0.05, 18.6, runnerMat, 0.0, 0.265, -1.0, hallwayGroup);

  // 2. Back North Wall (Unified at z = -10.8, y = 0.24 so crown molding aligns with both apartments at y = 9.59!)
  const backWall = new THREE.Group();
  backWall.position.set(0, 0.24, -10.8);
  voxBox(5.6, 9.2, 0.75, creamWallMat, 0, 4.6, 0, backWall);
  voxBox(5.6, 0.7, 0.14, darkTrimMat, 0, 0.35, 0.44, backWall); // Baseboard (stepped forward on interior face)
  voxBox(5.6, 0.22, 0.14, darkTrimMat, 0, 3.6, 0.44, backWall); // Chair rail
  voxBox(5.8, 0.48, 0.95, whiteTrimMat, 0, 9.35, 0, backWall);  // Crown molding

  // Vintage Framed Hallway Artwork & Brass "4F" Plaque above Stairwell
  voxBox(2.0, 1.5, 0.12, darkTrimMat, 0, 6.3, 0.43, backWall);  // Walnut frame
  voxBox(1.7, 1.2, 0.12, 0xf5efe2, 0, 6.3, 0.49, backWall);   // Matboard
  voxBox(1.2, 0.8, 0.12, 0x5c7a6e, 0, 6.3, 0.55, backWall);   // Vintage botanical/NYC art canvas
  voxBox(0.8, 0.3, 0.12, brassMat, 0, 4.9, 0.44, backWall);   // Brass "4F" floor plate

  // Two Warm Glowing Sconces in Hallway Back Wall
  [-1.8, 1.8].forEach(sx => {
    voxBox(0.25, 0.5, 0.3, brassMat, sx, 6.2, 0.44, backWall);
    const sconceShade = voxCyl(0.25, 0.15, 0.45, 8, mat(0xffebb3, { emissive: 0xffa433, emissiveIntensity: 1.5, grain: false }), sx, 6.45, 0.60, backWall);
    lampBulbs.push(sconceShade.material);
    const pl = new THREE.PointLight(0xffa43b, 0.65, 10.5);
    pl.position.set(sx, 6.7, -10.0);
    hallwayGroup.add(pl);
    warmPointLights.push(pl);
    hallwaySconceLights.push(pl);
  });
  hallwayGroup.add(backWall);

  // 2B. Non-Overlapping Hallway Side Wainscoting
  voxBox(0.12, 0.70, 14.3, darkTrimMat, -2.74, 0.59, -3.25, hallwayGroup);
  voxBox(0.12, 0.22, 14.3, darkTrimMat, -2.74, 3.84, -3.25, hallwayGroup);
  voxBox(0.12, 0.70, 14.3, darkTrimMat, 2.74, 0.59, -3.25, hallwayGroup);
  voxBox(0.12, 0.22, 14.3, darkTrimMat, 2.74, 3.84, -3.25, hallwayGroup);

  // 3. Stairwell Landing & Wooden Steps (Proportionally scaled to fit narrowed hallway at z = -7.8)
  const stairsGroup = new THREE.Group();
  stairsGroup.position.set(0, 0.24, -7.8);
  // Dark wood stair landing carpet base
  voxBox(2.8, 0.16, 3.6, 0x2a1b12, 0, 0.08, -0.8, stairsGroup);
  // 5 Wooden stair steps ascending neatly toward the North wall (from z = +0.6 to -2.0)
  for (let s = 0; s < 5; s++) {
    const stepH = 0.36 * (s + 1);
    voxBox(2.5, stepH, 0.52, 0x6b4226, 0, stepH / 2, 0.6 - s * 0.52, stairsGroup);
    voxBox(2.58, 0.08, 0.56, 0x8b5a2b, 0, stepH + 0.02, 0.6 - s * 0.52, stairsGroup); // Step tread nosing
  }
  // Top landing platform against North wall
  voxBox(2.6, 1.95, 0.85, 0x6b4226, 0, 0.975, -2.1, stairsGroup);
  // Staircase banister handrails & solid side stringers
  [-1.25, 1.25].forEach(bx => {
    const rail = voxBox(0.16, 0.16, 2.8, 0x3d2010, bx, 2.35, -0.6, stairsGroup);
    rail.rotation.x = 0.48;
    // Front & back newel posts
    voxBox(0.24, 1.9, 0.24, 0x4a2a16, bx, 0.95, 0.85, stairsGroup);
    voxBox(0.24, 3.2, 0.24, 0x4a2a16, bx, 1.60, -1.85, stairsGroup);
    // Vertical balusters
    [-1.2, -0.7, -0.2, 0.3].forEach((bz, bi) => {
      const bH = 1.4 + (3 - bi) * 0.28;
      voxCyl(0.04, 0.04, bH, 6, 0x3d2010, bx, bH / 2 + 0.3, bz, stairsGroup);
    });
  });
  hallwayGroup.add(stairsGroup);

  // 4. Outer Faces of Apartment Doors facing each other across hallway:
  // LEFT: Joey's Door #19 outer face (at x = -2.75, y = 0.24, z = 5.9, facing +X into hallway)
  const door19Outer = new THREE.Group();
  door19Outer.position.set(-2.75, 0.24, 5.9);
  voxBox(0.14, 7.8, 3.8, whiteTrimMat, 0, 3.9, 0, door19Outer);

  // Pivoting Door Leaf for Door #19 (hinge at z = -1.68)
  const door19Pivot = new THREE.Group();
  door19Pivot.position.set(0.08, 0, -1.68);
  voxBox(0.14, 7.4, 3.36, mat(0xd4be96, { variance: 6 }), 0, 3.7, 1.68, door19Pivot);
  voxBox(0.12, 1.1, 2.6, 0xd8d0e8, 0.07, 6.55, 1.68, door19Pivot);
  // Brass Door Number "19" in 3D voxels!
  const num19Group = new THREE.Group();
  num19Group.position.set(0.12, 4.8, 1.68);
  voxBox(0.08, 0.65, 0.12, brassMat, 0, 0, -0.25, num19Group); // "1"
  voxBox(0.08, 0.65, 0.12, brassMat, 0, 0, 0.32, num19Group);  // "9"
  voxBox(0.08, 0.35, 0.32, brassMat, 0, 0.15, 0.22, num19Group);
  voxBox(0.08, 0.12, 0.32, brassMat, 0, 0, 0.22, num19Group);
  door19Pivot.add(num19Group);
  voxCyl(0.06, 0.06, 0.18, 8, brassMat, 0.12, 4.3, 1.68, door19Pivot).rotation.z = Math.PI / 2;
  voxBox(0.15, 0.22, 0.22, brassMat, 0.12, 3.4, 2.98, door19Pivot);
  door19Outer.add(door19Pivot);

  const door19Data = {
    pivot: door19Pivot,
    isOpen: false,
    openAngle: -1.45,
    closeAngle: 0,
    currentAngle: 0,
    targetAngle: 0,
    toggle() {
      this.isOpen = !this.isOpen;
      this.targetAngle = this.isOpen ? this.openAngle : this.closeAngle;
      SoundEngine.playSFX('door');
      flash(this.isOpen ? '🚪 Joey & Chandler 的 19 号门已推开！' : '🚪 19 号门已关上。');
    }
  };
  animatedDoors.push(door19Data);
  tagInteractive(door19Pivot, {
    type: 'animated_door',
    door: door19Data,
    message: '🚪 19 号公寓门 (Joey & Chandler)'
  });
  hallwayGroup.add(door19Outer);

  // RIGHT: Monica's Door #20 outer face (at x = +2.75, y = 0.24, z = 5.9, facing -X into hallway)
  const door20Outer = new THREE.Group();
  door20Outer.position.set(2.75, 0.24, 5.9);
  voxBox(0.14, 7.8, 3.8, whiteTrimMat, 0, 3.9, 0, door20Outer);

  // Pivoting Door Leaf for Door #20 (hinge at z = -1.68)
  const door20Pivot = new THREE.Group();
  door20Pivot.position.set(-0.08, 0, -1.68);
  voxBox(0.14, 7.4, 3.36, mat(0x9170bf, { variance: 10 }), 0, 3.7, 1.68, door20Pivot);
  voxBox(0.12, 1.1, 2.6, 0xd8d0e8, -0.07, 6.55, 1.68, door20Pivot);
  // Brass Door Number "20" in 3D voxels!
  const num20Group = new THREE.Group();
  num20Group.position.set(-0.12, 4.8, 1.68);
  voxBox(0.08, 0.65, 0.32, brassMat, 0, 0, -0.25, num20Group); // "2"
  voxBox(0.08, 0.65, 0.32, brassMat, 0, 0, 0.25, num20Group);  // "0"
  door20Pivot.add(num20Group);
  voxCyl(0.06, 0.06, 0.18, 8, brassMat, -0.12, 4.3, 1.68, door20Pivot).rotation.z = Math.PI / 2;
  voxBox(0.15, 0.22, 0.22, brassMat, -0.12, 3.4, 2.98, door20Pivot);
  door20Outer.add(door20Pivot);

  const door20Data = {
    pivot: door20Pivot,
    isOpen: false,
    openAngle: 1.45,
    closeAngle: 0,
    currentAngle: 0,
    targetAngle: 0,
    toggle() {
      this.isOpen = !this.isOpen;
      this.targetAngle = this.isOpen ? this.openAngle : this.closeAngle;
      SoundEngine.playSFX('door');
      flash(this.isOpen ? '🚪 Monica & Rachel 的 20 号紫门已推开！' : '🚪 20 号紫门已关上。');
    }
  };
  animatedDoors.push(door20Data);
  tagInteractive(door20Pivot, {
    type: 'animated_door',
    door: door20Data,
    message: '🚪 20 号公寓门 (Monica & Rachel)'
  });
  hallwayGroup.add(door20Outer);

  // 5. THE ICONIC DROPPED CHEESECAKE EASTER EGG (走廊偷吃芝士蛋糕名场面)
  const cheesecakeGroup = new THREE.Group();
  cheesecakeGroup.position.set(0.0, 0.28, 4.0);

  // Cardboard delivery box base & folded corner flap
  voxBox(2.0, 0.05, 2.0, mat(0xf2ede2, { roughness: 0.9 }), 0, 0.025, 0, cheesecakeGroup);
  voxBox(0.42, 0.24, 0.05, mat(0xe5dcce, { roughness: 0.9 }), -0.92, 0.12, 0.92, cheesecakeGroup);

  // Tilted delivery box lid lying on the rug with red Chicago bakery logo stripe
  const boxLid = new THREE.Group();
  boxLid.position.set(1.42, 0.04, -0.25);
  boxLid.rotation.y = 0.38;
  boxLid.rotation.z = -0.12;
  voxBox(1.9, 0.05, 1.9, mat(0xf9f6ef, { roughness: 0.85 }), 0, 0.025, 0, boxLid);
  voxBox(1.9, 0.26, 0.05, mat(0xeee6d7, { roughness: 0.85 }), 0, 0.13, -0.92, boxLid);
  voxBox(0.28, 0.06, 1.9, mat(0xd90429, { roughness: 0.6 }), 0, 0.03, 0, boxLid); // Red ribbon seal
  cheesecakeGroup.add(boxLid);

  // Delicious Chicago Mama's Little Bakery Cheesecake
  // Golden graham cracker crust rim
  voxBox(1.48, 0.14, 1.38, mat(0xb87c3e, { roughness: 0.85 }), -0.15, 0.09, 0.05, cheesecakeGroup);
  // Rich creamy ivory-white filling
  voxBox(1.36, 0.38, 1.26, mat(0xfff6dc, { roughness: 0.6 }), -0.15, 0.31, 0.05, cheesecakeGroup);
  // Luscious ruby strawberry glaze
  voxBox(1.24, 0.08, 1.14, mat(0xc9182b, { roughness: 0.35, metalness: 0.1 }), -0.15, 0.52, 0.05, cheesecakeGroup);
  // Glossy strawberry garnish pieces
  voxBox(0.32, 0.12, 0.28, mat(0xa00f1e, { roughness: 0.3 }), -0.35, 0.60, -0.15, cheesecakeGroup);
  voxBox(0.28, 0.10, 0.32, mat(0xa00f1e, { roughness: 0.3 }), 0.10, 0.59, 0.20, cheesecakeGroup);

  // Broken-off creamy slice sliding onto cardboard
  voxBox(0.46, 0.10, 0.46, mat(0xb87c3e, { roughness: 0.85 }), 0.55, 0.06, 0.45, cheesecakeGroup);
  voxBox(0.42, 0.28, 0.42, mat(0xfff6dc, { roughness: 0.6 }), 0.55, 0.20, 0.45, cheesecakeGroup);
  voxBox(0.40, 0.06, 0.40, mat(0xc9182b, { roughness: 0.35 }), 0.55, 0.36, 0.45, cheesecakeGroup);

  // Scattered crumbs and strawberry drops on carpet
  voxBox(0.12, 0.04, 0.12, mat(0xb87c3e), 0.78, 0.02, -0.45, cheesecakeGroup);
  voxBox(0.09, 0.04, 0.09, mat(0xc9182b), 0.28, 0.02, 0.88, cheesecakeGroup);
  voxBox(0.10, 0.04, 0.10, mat(0xb87c3e), -0.88, 0.02, 0.68, cheesecakeGroup);
  voxBox(0.14, 0.04, 0.12, mat(0xb87c3e), -0.68, 0.02, -0.78, cheesecakeGroup);

  animatedCheesecake.group = cheesecakeGroup;

  tagInteractive(cheesecakeGroup, {
    type: 'cheesecake',
    message: '🍰 Rachel & Chandler 偷吃掉在走廊地上的芝士蛋糕！Joey 从兜里掏出叉子："Alright, what are we having?"'
  });
  hallwayGroup.add(cheesecakeGroup);
}

function buildJoeyApartmentDiorama(joeyGroup) {
  const parquetMat = mat(0xffffff, { map: PixelTextures.joeyParquet(12, 8), roughness: 0.80 });
  const stripedRugMat = mat(0xffffff, { map: PixelTextures.joeyStripedRug(), roughness: 0.85 });
  const leatherMat = mat(0xffffff, { map: PixelTextures.barcaloungerLeather(), roughness: 0.75 });
  const foosballMat = mat(0xffffff, { map: PixelTextures.foosballTurf(), roughness: 0.85 });
  const magnaMat = mat(0xffffff, { map: PixelTextures.magnaDoodle(), roughness: 0.82 });
  const wallMat = mat(0xe2dac9, { variance: 6 });
  const woodOakMat = mat(0xa86e3c, { variance: 10 });
  const darkWoodMat = mat(0x382214, { variance: 10 });
  const yellowSofaMat = mat(0xedb434, { variance: 8 });
  const whiteTrimMat = mat(0xf7f4ed, { variance: 6 });
  const brassMat = mat(0xf2bf38, { metalness: 0.65, roughness: 0.25 });
  const boatWoodMat = mat(0xb8793e, { variance: 8 });
  const marbleMat = mat(0xffffff, { map: PixelTextures.kitchenTile(3, 4), roughness: 0.5 });
  const floralCurtainMat = mat(0xffffff, { map: PixelTextures.floralCurtain(2, 2), roughness: 0.82 });

  // 1. FLOOR (Strictly inside Joey's walls: x = -15.4 to +15.4 -> width 30.8, z = -10.8 to +8.8 -> depth 19.6)
  voxBox(30.8, 0.32, 19.6, parquetMat, 0.0, 0.08, -1.0, joeyGroup);
  // Striped Area Rug under recliners and small table
  voxBox(12.8, 0.06, 10.5, stripedRugMat, -4.5, 0.25, 1.8, joeyGroup);

  // Helper for Warm Glowing Lamps in Joey's Apartment
  function addJoeyWarmLight(x, y, z, intensity = 0.65, dist = 11.5) {
    const pl = new THREE.PointLight(0xffa43b, intensity, dist);
    pl.position.set(x, y, z);
    joeyGroup.add(pl);
    warmPointLights.push(pl);
    return pl;
  }

  // 2. LEFT BOUNDARY WALL (West Wall, x = -15.4, z: -10.8 to +8.8 -> length 19.6)
  const westWall = new THREE.Group();
  westWall.position.set(-15.4, 0.24, -1.0);
  voxBox(0.75, 9.2, 19.6, wallMat, 0, 4.6, 0, westWall);
  voxBox(0.95, 0.48, 19.8, whiteTrimMat, 0, 9.35, 0, westWall);
  voxBox(0.90, 0.60, 19.6, darkWoodMat, 0, 0.45, 0, westWall);

  // 2A) JOEY'S GIANT BUILT-IN ENTERTAINMENT CENTER (Oversized Honey-Oak Cabinet)
  const tvUnit = new THREE.Group();
  tvUnit.position.set(1.15, 3.8, 0.5);
  // Main cabinet frame
  voxBox(1.5, 7.4, 8.8, woodOakMat, 0, 0, 0, tvUnit);
  // Recessed center shelf cavity for TV
  voxBox(1.55, 3.4, 4.2, 0x181512, 0.05, 0.1, 0, tvUnit);
  // Retro CRT TV
  const tvMesh = voxBox(1.2, 2.6, 3.4, 0x242426, 0.1, 0.1, 0, tvUnit);
  // Curved dark screen with phosphor glow
  const tvScreenMat = mat(0x182428, { emissive: 0x284868, emissiveIntensity: 0.35, roughness: 0.2 });
  joeyTvScreenMesh = voxBox(0.12, 2.1, 2.8, tvScreenMat, 0.72, 0.1, 0, tvUnit);
  voxBox(0.08, 0.08, 0.08, 0x38e562, 0.76, -0.9, 1.3, tvUnit); // Glowing green power LED
  // Dedicated TV light casting late-night cool glow across the living room
  joeyTvLight = new THREE.PointLight(0x5cb8ff, 0.0, 9.5);
  joeyTvLight.position.set(1.4, 0.1, 0);
  tvUnit.add(joeyTvLight);
  // Shelves above TV with stereo amp and cassettes/books
  voxBox(1.4, 0.16, 8.6, woodOakMat, 0.05, 2.1, 0, tvUnit);
  voxBox(0.85, 0.65, 1.8, 0x1a1a1d, 0.15, 2.5, -1.8, tvUnit); // Stereo receiver
  // Colorful VHS tape cases & books
  [-0.6, -0.2, 0.2, 0.6, 1.0].forEach((vx, vi) => {
    voxBox(0.65, 0.85, 0.22, [0xc42828, 0x2862c4, 0xf2b92e, 0x38a855, 0x8a38a8][vi], 0.2, 2.6, vx, tvUnit);
  });
  // Side cabinet doors with brass knobs
  voxBox(0.15, 6.8, 1.9, woodOakMat, 0.75, 0, -3.2, tvUnit);
  voxBox(0.15, 6.8, 1.9, woodOakMat, 0.75, 0, 3.2, tvUnit);
  voxCyl(0.08, 0.08, 0.2, 6, brassMat, 0.85, 0, -2.4, tvUnit).rotation.z = Math.PI / 2;
  voxCyl(0.08, 0.08, 0.2, 6, brassMat, 0.85, 0, 2.4, tvUnit).rotation.z = Math.PI / 2;
  // Framed photograph on top of cabinet
  voxBox(0.12, 1.1, 1.4, 0x382214, 0.2, 4.2, -1.5, tvUnit);
  voxBox(0.08, 0.85, 1.15, 0xf4eee4, 0.26, 4.2, -1.5, tvUnit);

  tagInteractive(tvUnit, {
    type: 'tv',
    message: '📺 Joey 亲自锯木头打造的超大电视柜！（虽然巨大到把两间卧室门都挡住了）'
  });
  westWall.add(tvUnit);

  // 2B) CHICK & DUCK (🐥 小黄鸭与小鸡在客厅巡逻！)
  const petGroup = new THREE.Group();
  petGroup.position.set(2.2, 0.0, 6.8);
  // The White Duck
  const duckGroup = new THREE.Group();
  duckGroup.position.set(0, 0, 0);
  voxBox(0.68, 0.55, 0.85, 0xffffff, 0, 0.32, 0, duckGroup); // Body
  const duckHead = new THREE.Group();
  duckHead.position.set(0, 0.6, 0.28);
  voxBox(0.42, 0.45, 0.45, 0xffffff, 0, 0.12, 0, duckHead); // Head
  voxBox(0.38, 0.12, 0.42, 0xf58a18, 0, 0.05, 0.3, duckHead); // Orange Bill
  voxBox(0.08, 0.08, 0.08, 0x1e1e1e, -0.18, 0.18, 0.07, duckHead); // Eyes
  voxBox(0.08, 0.08, 0.08, 0x1e1e1e, 0.18, 0.18, 0.07, duckHead);
  duckGroup.add(duckHead);
  voxBox(0.24, 0.08, 0.35, 0xf58a18, -0.15, 0.04, 0.05, duckGroup); // Webbed feet
  voxBox(0.24, 0.08, 0.35, 0xf58a18, 0.15, 0.04, 0.05, duckGroup);
  petGroup.add(duckGroup);

  // The Chicken / Rooster
  const chickGroup = new THREE.Group();
  chickGroup.position.set(0.95, 0, 0.65);
  chickGroup.rotation.y = -0.5;
  voxBox(0.55, 0.48, 0.65, 0xfafafa, 0, 0.28, 0, chickGroup);
  const chickHead = new THREE.Group();
  chickHead.position.set(0, 0.5, 0.22);
  voxBox(0.35, 0.38, 0.35, 0xfafafa, 0, 0.12, 0, chickHead);
  voxBox(0.12, 0.28, 0.35, 0xd42424, 0, 0.38, 0, chickHead); // Red comb
  voxBox(0.12, 0.18, 0.15, 0xd42424, 0, -0.02, 0.16, chickHead); // Red wattle
  voxBox(0.22, 0.12, 0.25, 0xf2b92e, 0, 0.08, 0.23, chickHead); // Yellow beak
  chickGroup.add(chickHead);
  voxBox(0.18, 0.06, 0.26, 0xf58a18, -0.12, 0.03, 0, chickGroup);
  voxBox(0.18, 0.06, 0.26, 0xf58a18, 0.12, 0.03, 0, chickGroup);
  petGroup.add(chickGroup);

  animatedPets.duck = duckGroup;
  animatedPets.duckHead = duckHead;
  animatedPets.chick = chickGroup;
  animatedPets.chickHead = chickHead;
  animatedPets.baseDuckPos = duckGroup.position.clone();
  animatedPets.baseChickPos = chickGroup.position.clone();

  tagInteractive(petGroup, {
    type: 'duck',
    message: '🐥 Chandler 的小黄鸭与小鸡！"Who\'s a good boy? Quack quack!"'
  });
  westWall.add(petGroup);
  joeyGroup.add(westWall);

  // 3. BACK BOUNDARY WALL (North Wall, z = -10.8, x: -15.4 to +15.4 -> full width 30.8!)
  const northWall = new THREE.Group();
  northWall.position.set(0.0, 0.24, -10.8);
  voxBox(30.8, 9.2, 0.75, wallMat, 0, 4.6, 0, northWall);
  voxBox(31.0, 0.48, 0.95, whiteTrimMat, 0, 9.35, 0, northWall);
  voxBox(30.8, 0.60, 0.90, darkWoodMat, 0, 0.45, 0, northWall);

  // 3A) LARGE MULTI-PANE WINDOW WITH FLORAL CURTAINS (Left side of back wall, x = -8.2)
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-8.2, 4.8, 0.44);
  // White window frame (front face at z = +0.08)
  voxBox(7.2, 5.8, 0.16, whiteTrimMat, 0, 0, 0, windowGroup);
  // Sky glass (stepped forward so front face is at z = +0.16 — zero Z-fighting with white frame!)
  voxBox(6.4, 5.0, 0.14, 0x82b4dc, 0, 0, 0.09, windowGroup);
  // Window grid mullions (stepped forward so front face is at z = +0.23 — zero Z-fighting with glass!)
  [-1.8, 0, 1.8].forEach(wx => {
    voxBox(0.14, 5.0, 0.14, whiteTrimMat, wx, 0, 0.16, windowGroup);
  });
  [-1.4, 0, 1.4].forEach(wy => {
    voxBox(6.4, 0.14, 0.14, whiteTrimMat, 0, wy, 0.16, windowGroup);
  });
  // Tied-back floral curtains (matching user photo!)
  const curtL = voxBox(1.2, 5.8, 0.42, floralCurtainMat, -3.4, -0.1, 0.28, windowGroup);
  voxBox(1.3, 0.25, 0.48, brassMat, -3.4, -0.6, 0.30, windowGroup); // Tieback
  const curtR = voxBox(1.2, 5.8, 0.42, floralCurtainMat, 3.4, -0.1, 0.28, windowGroup);
  voxBox(1.3, 0.25, 0.48, brassMat, 3.4, -0.6, 0.30, windowGroup); // Tieback
  northWall.add(windowGroup);

  // Sconces flanking window (positioned cleanly outside the curtains)
  [-13.0, -3.4].forEach(sx => {
    voxBox(0.25, 0.5, 0.25, brassMat, sx, 6.2, 0.48, northWall);
    voxCyl(0.24, 0.14, 0.45, 8, 0xfce4b6, sx, 6.45, 0.62, northWall);
    addJoeyWarmLight(sx, 6.5, -10.0, 0.55, 9.5);
  });

  // 3B) MUSTARD YELLOW 2-SEATER SOFA & HUGSY THE PENGUIN! (x = -8.2, z = -7.0)
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-8.2, 0.24, -7.0);
  // Sofa base, cushions, backrest & rolled arms
  voxBox(6.4, 0.65, 2.8, yellowSofaMat, 0, 0.5, 0, sofaGroup);
  voxBox(2.8, 0.45, 2.4, yellowSofaMat, -1.5, 0.95, 0.1, sofaGroup);
  voxBox(2.8, 0.45, 2.4, yellowSofaMat, 1.5, 0.95, 0.1, sofaGroup);
  voxBox(6.4, 2.2, 0.65, yellowSofaMat, 0, 2.0, -1.15, sofaGroup);
  voxBox(0.75, 1.4, 2.8, yellowSofaMat, -3.2, 1.4, 0, sofaGroup);
  voxBox(0.75, 1.4, 2.8, yellowSofaMat, 3.2, 1.4, 0, sofaGroup);
  // Throw pillows
  voxBox(0.85, 0.85, 0.35, mat(0xffffff, { map: PixelTextures.stripedCurtain() }), 0.2, 1.5, -0.85, sofaGroup);
  voxBox(0.75, 0.75, 0.32, 0xf2ede4, 2.0, 1.5, -0.85, sofaGroup);

  // HUGSY THE BEDTIME PENGUIN PAL! (Sitting on the left of yellow sofa wearing red Santa hat!)
  const hugsy = new THREE.Group();
  hugsy.position.set(-1.8, 1.15, 0.15);
  voxBox(0.65, 0.85, 0.65, 0x1e1e22, 0, 0.42, 0, hugsy); // Black body
  voxBox(0.45, 0.65, 0.15, 0xf8f8f8, 0, 0.38, 0.28, hugsy); // White belly
  voxBox(0.24, 0.16, 0.35, 0xf58a18, 0, 0.58, 0.42, hugsy); // Orange beak
  voxBox(0.08, 0.08, 0.08, 0x1a1a1a, -0.15, 0.68, 0.32, hugsy); // Eyes
  voxBox(0.08, 0.08, 0.08, 0x1a1a1a, 0.15, 0.68, 0.32, hugsy);
  // Red festive hat with white brim and pom-pom!
  voxBox(0.68, 0.15, 0.68, 0xf8f8f8, 0, 0.88, 0, hugsy);
  voxCyl(0.28, 0.08, 0.55, 8, 0xd42424, 0.06, 1.2, -0.05, hugsy);
  voxBox(0.18, 0.18, 0.18, 0xffffff, 0.12, 1.5, -0.1, hugsy);
  tagInteractive(hugsy, {
    type: 'hugsy',
    message: '🐧 Joey 最爱的睡前企鹅玩偶 Hugsy！"He is my bedtime penguin pal!"'
  });
  sofaGroup.add(hugsy);
  joeyGroup.add(sofaGroup);

  // 3B2) Lavender 4-Tier Slanted Magazine Rack & Chrome Dome Floor Lamp in Back-Left Corner (exact joey_apt_top.jpg detail!)
  const magRack = new THREE.Group();
  magRack.position.set(-13.85, 0.24, -8.35);
  magRack.rotation.y = 0.35;
  const rackPurpleMat = mat(0x8874b5, { variance: 8 });
  voxBox(1.15, 2.85, 0.72, rackPurpleMat, 0, 1.42, 0, magRack);
  [0.55, 1.25, 1.95, 2.55].forEach((ry, ri) => {
    voxBox(1.05, 0.10, 0.76, rackPurpleMat, 0, ry, 0.04, magRack);
    const magCover = voxBox(0.78, 0.52, 0.08, [0x2b62a8, 0xd93829, 0xe8b427, 0x3b8c6e][ri], 0, ry + 0.28, 0.22, magRack);
    magCover.rotation.x = -0.24;
  });
  joeyGroup.add(magRack);

  const chromeFloorLamp = new THREE.Group();
  chromeFloorLamp.position.set(-12.55, 0.24, -9.35);
  const chromeLampMat = mat(0xd8dde2, { metalness: 0.85, roughness: 0.18, grain: false });
  voxCyl(0.45, 0.50, 0.12, 12, chromeLampMat, 0, 0.06, 0, chromeFloorLamp);
  voxCyl(0.05, 0.05, 4.15, 8, chromeLampMat, 0, 2.12, 0, chromeFloorLamp);
  const domeShade = voxSphere(0.42, 12, chromeLampMat, 0.25, 4.15, 0.22, chromeFloorLamp);
  domeShade.scale.set(1, 0.78, 1);
  joeyGroup.add(chromeFloorLamp);

  // Low Glass Coffee Table in front of Yellow Sofa (with Board Game Box, Overflowing Chips Bowl & Juice from joey_apt_front.jpg!)
  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(-8.2, 0.24, -4.2);
  voxBox(4.4, 0.18, 2.0, 0xd2b48c, 0, 0.8, 0, coffeeTable);
  voxBox(4.0, 0.06, 1.7, 0x82b4dc, 0, 0.9, 0, coffeeTable);
  [-1.9, 1.9].forEach(tx => {
    [-0.8, 0.8].forEach(tz => {
      voxCyl(0.08, 0.08, 0.8, 6, 0x8b5a2b, tx, 0.4, tz, coffeeTable);
    });
  });
  // Overflowing Bowl of Golden Chips
  voxCyl(0.42, 0.28, 0.24, 10, 0xfaf6ee, -1.05, 0.96, 0.05, coffeeTable);
  voxSphere(0.34, 8, 0xf5bd2e, -1.05, 1.10, 0.05, coffeeTable).scale.set(1.1, 0.55, 1.1);
  // Square Board Game Box (Monopoly/Trivia board in center of table!)
  voxBox(1.15, 0.14, 1.05, 0xf4efe4, 0.22, 0.96, 0.0, coffeeTable);
  voxBox(0.92, 0.04, 0.82, 0x3b6e8c, 0.22, 1.04, 0.0, coffeeTable);
  voxBox(0.68, 0.05, 0.58, 0xe8d5b5, 0.22, 1.05, 0.0, coffeeTable);
  // Tall Glass of Orange Juice on right
  voxCyl(0.13, 0.11, 0.34, 8, 0xf59b23, 1.35, 1.08, 0.18, coffeeTable);
  joeyGroup.add(coffeeTable);

  // Triangular Corner Side Table + Desk Lamp
  const cornerTable = new THREE.Group();
  cornerTable.position.set(-3.4, 0.24, -7.8);
  voxBox(2.2, 0.18, 2.2, 0xf0ece1, 0, 1.2, 0, cornerTable);
  voxBox(1.8, 0.15, 1.8, 0xd2b48c, 0, 0.6, 0, cornerTable);
  // Black desk lamp
  voxCyl(0.25, 0.28, 0.08, 8, 0x1a1a1a, 0, 1.3, 0, cornerTable);
  voxCyl(0.05, 0.05, 0.9, 6, 0x1a1a1a, 0, 1.75, 0, cornerTable);
  const lampHead = voxCyl(0.32, 0.16, 0.45, 8, 0x1a1a1a, 0.15, 2.15, 0, cornerTable);
  lampHead.rotation.z = -0.55;
  const deskBulb = voxCyl(0.14, 0.14, 0.20, 8, mat(0xfff5d2, { emissive: 0xffb84d, emissiveIntensity: 1.6, grain: false }), 0.18, 2.15, 0, cornerTable);
  deskBulb.rotation.z = -0.55;
  lampBulbs.push(deskBulb.material);
  addJoeyWarmLight(-3.4, 2.6, -7.6, 0.65, 8.5);
  cornerTable.add(deskBulb);
  joeyGroup.add(cornerTable);

  // 3C) BEDROOM DOOR (Mounted flush on interior face of North Wall, each layer stepped forward in Z so zero Z-fighting!)
  const bedDoor = new THREE.Group();
  bedDoor.position.set(1.2, 0.0, 0.44);
  voxBox(3.4, 7.8, 0.16, whiteTrimMat, 0, 3.9, 0, bedDoor); // White frame (front at +0.08)
  voxBox(2.9, 7.4, 0.16, mat(0xd4be96, { variance: 6 }), 0, 3.7, 0.09, bedDoor); // Tan door (front at +0.17)
  voxBox(2.3, 1.1, 0.14, 0xd8d0e8, 0, 6.6, 0.16, bedDoor); // Transom window (front at +0.23)
  voxCyl(0.08, 0.08, 0.22, 6, brassMat, 1.15, 3.5, 0.24, bedDoor).rotation.x = Math.PI / 2;
  northWall.add(bedDoor);
  joeyGroup.add(northWall);

  // 4. LIVING ROOM C-POSITION: THE TWO BARCALOUNGERS & PEDESTAL TABLE
  const barcaGroup = new THREE.Group();
  barcaGroup.position.set(0, 0.24, 0);

  function createBarcalounger(isJoey = true) {
    const chair = new THREE.Group();
    // Recliner base & deep leather seat cushion
    voxBox(3.2, 0.95, 3.4, leatherMat, 0, 0.65, 0, chair);
    voxBox(2.6, 0.55, 2.8, leatherMat, 0, 1.3, 0.1, chair); // Seat pillow

    // Reclined backrest on hinge pivot
    const backPivot = new THREE.Group();
    backPivot.position.set(0, 1.4, -0.8);
    voxBox(2.8, 3.0, 0.85, leatherMat, 0, 1.4, -0.4, backPivot);
    voxBox(2.4, 0.95, 0.75, leatherMat, 0, 2.7, -0.65, backPivot); // Headrest pillow
    backPivot.rotation.x = -0.15;
    chair.add(backPivot);

    // Chunky rolled armrests
    voxBox(0.75, 1.45, 3.6, leatherMat, -1.7, 1.4, 0, chair);
    voxBox(0.75, 1.45, 3.6, leatherMat, 1.7, 1.4, 0, chair);

    // Extended footrest on hinge pivot at front bottom
    const footPivot = new THREE.Group();
    footPivot.position.set(0, 0.75, 1.3);
    voxBox(2.6, 0.45, 1.5, leatherMat, 0, 0.15, 0.75, footPivot);
    footPivot.rotation.x = 0;
    chair.add(footPivot);

    // Side recline lever
    const leverPivot = new THREE.Group();
    leverPivot.position.set(2.15, 1.1, 0.4);
    voxBox(0.12, 0.65, 0.12, brassMat, 0, 0.32, 0, leverPivot);
    voxCyl(0.12, 0.12, 0.22, 6, 0x1e1e1e, 0.05, 0.62, 0, leverPivot);
    leverPivot.rotation.x = 0;
    chair.add(leverPivot);

    const reclinerData = {
      chairGroup: chair,
      backPivot,
      footPivot,
      leverPivot,
      isJoey,
      isReclined: false,
      progress: 0,
      targetProgress: 0,
      toggle() {
        this.isReclined = !this.isReclined;
        this.targetProgress = this.isReclined ? 1.0 : 0.0;
        SoundEngine.playSFX('pop');
        if (this.isReclined) {
          triggerCrowdEmotes(this.isJoey ? { joey: '🛋️😍', chandler: '🛋️' } : { chandler: '🛋️😎', joey: '🛋️' });
          flash(this.isJoey ? '🛋️ Joey 猛力后仰躺平！"Ahhh, that is the stuff!"' : '🛋️ Chandler 踢出躺椅脚托！"Could this BE more comfortable?!"');
        } else {
          flash('🛋️ 躺椅复位收起。');
        }
      }
    };
    animatedRecliners.push(reclinerData);

    tagInteractive(chair, {
      type: 'barcalounger',
      recliner: reclinerData,
      message: isJoey
        ? '🛋️ Joey 的灵魂皮躺椅 Barcalounger！点击即可向后仰躺踢出脚托！'
        : '🛋️ Chandler 的灵魂皮躺椅 Barcalounger！点击即可向后仰躺踢出脚托！'
    });

    return chair;
  }

  // Chandler's Barcalounger (Left chair)
  const chandlerChair = createBarcalounger(false);
  chandlerChair.position.set(-6.2, 0, -0.5);
  chandlerChair.rotation.y = -0.32;
  barcaGroup.add(chandlerChair);

  // Joey's Barcalounger (Right chair)
  const joeyChair = createBarcalounger(true);
  joeyChair.position.set(-2.5, 0, 1.8);
  joeyChair.rotation.y = -0.32;
  barcaGroup.add(joeyChair);

  joeyGroup.add(barcaGroup);

  // Round White Pedestal Coffee Table (in front of Chandler's chair)
  const pedTable = new THREE.Group();
  pedTable.position.set(-8.5, 0.24, 2.8);
  voxCyl(0.95, 1.1, 0.12, 14, 0xf4f0e8, 0, 0.06, 0, pedTable); // Base
  voxCyl(0.14, 0.14, 1.4, 8, 0xd0cbc0, 0, 0.75, 0, pedTable); // Pedestal pole
  voxCyl(1.5, 1.5, 0.12, 16, 0xfaf7f2, 0, 1.45, 0, pedTable); // Tabletop
  // Pizza box on table
  voxBox(1.1, 0.18, 1.1, 0xd44035, -0.2, 1.55, -0.15, pedTable);
  voxBox(0.95, 0.08, 0.95, 0xf5d061, -0.2, 1.62, -0.15, pedTable); // Pizza inside
  // Beer Mug with Frothy Foam!
  const beer = voxCyl(0.22, 0.22, 0.55, 8, 0xd98b29, 0.5, 1.75, 0.25, pedTable);
  voxCyl(0.25, 0.25, 0.14, 8, 0xffffff, 0.5, 2.05, 0.25, pedTable); // Foam
  joeyGroup.add(pedTable);

  // 5. FOREGROUND: THE ICONIC CANOE / ROWBOAT (z = 6.9, strictly inside z = +8.8 floor edge)
  const canoeGroup = new THREE.Group();
  canoeGroup.position.set(2.2, 0.24, 6.9);
  canoeGroup.rotation.y = -0.06;
  // Wooden boat hull: bottom plinth & tapered pointed bow & stern
  voxBox(9.6, 0.35, 2.6, boatWoodMat, 0, 0.2, 0, canoeGroup);
  // Outer gunwales / sides
  voxBox(9.8, 1.1, 0.25, boatWoodMat, 0, 0.75, -1.2, canoeGroup);
  voxBox(9.8, 1.1, 0.25, boatWoodMat, 0, 0.75, 1.2, canoeGroup);
  // Pointed Bow (left) & Stern (right)
  const bow = voxBox(1.5, 1.1, 1.8, boatWoodMat, -5.2, 0.75, 0, canoeGroup);
  bow.rotation.y = 0.5;
  const stern = voxBox(1.5, 1.1, 1.8, boatWoodMat, 5.2, 0.75, 0, canoeGroup);
  stern.rotation.y = -0.5;
  // Interior bench thwart seats
  voxBox(0.45, 0.18, 2.3, 0x8b5a2b, -1.8, 0.85, 0, canoeGroup);
  voxBox(0.45, 0.18, 2.3, 0x8b5a2b, 1.8, 0.85, 0, canoeGroup);

  // Two Wooden Oars on independent animated rotation pivots!
  const oar1Pivot = new THREE.Group();
  oar1Pivot.position.set(-0.6, 1.35, -0.3);
  voxBox(5.2, 0.08, 0.14, 0xdeb887, 0, 0, 0, oar1Pivot);
  voxBox(1.2, 0.05, 0.35, 0xcd853f, -2.2, 0, -0.65, oar1Pivot); // Blade
  canoeGroup.add(oar1Pivot);

  const oar2Pivot = new THREE.Group();
  oar2Pivot.position.set(0.6, 1.35, 0.3);
  voxBox(5.2, 0.08, 0.14, 0xdeb887, 0, 0, 0, oar2Pivot);
  voxBox(1.2, 0.05, 0.35, 0xcd853f, 2.2, 0, -0.65, oar2Pivot); // Blade
  canoeGroup.add(oar2Pivot);

  animatedCanoe.group = canoeGroup;
  animatedCanoe.oar1 = oar1Pivot;
  animatedCanoe.oar2 = oar2Pivot;
  animatedCanoe.baseY = 0.24;
  animatedCanoe.baseRotY = -0.06;

  tagInteractive(canoeGroup, {
    type: 'canoe',
    message: '🛶 客厅皮划艇！Joey & Chandler 在空荡荡的客厅划桨！"We have a canoe!"'
  });
  joeyGroup.add(canoeGroup);

  // 6. KITCHEN AREA & BREAKFAST BAR (East side of Joey's apartment)
  const kitchenGroup = new THREE.Group();
  kitchenGroup.position.set(0, 0.24, 0);

  // 6A) L-SHAPED BREAKFAST BAR COUNTER
  const counterGroup = new THREE.Group();
  counterGroup.position.set(4.5, 0, -2.4);
  // Main counter base
  voxBox(1.6, 2.4, 6.2, mat(0xe5dcce, { variance: 6 }), 0, 1.2, 0, counterGroup);
  voxBox(1.9, 0.25, 6.5, marbleMat, 0, 2.45, 0, counterGroup); // Marble countertop
  // Open end bookshelf on counter with cookbooks
  voxBox(1.5, 2.2, 0.2, darkWoodMat, 0, 1.2, 3.1, counterGroup);
  [-0.6, 0.0, 0.6].forEach(by => {
    voxBox(1.3, 0.45, 0.3, [0xc42828, 0x2862c4, 0x38a855][(by + 1) % 3], 0, 1.2 + by, 3.0, counterGroup);
  });
  // Counter Accessories: Pizza box, bowl of chips, microwave, blender
  voxBox(1.2, 0.22, 1.2, 0xd43828, 0, 2.65, 1.8, counterGroup); // Pizza box
  voxBox(0.9, 0.08, 0.9, 0xf5d061, 0, 2.75, 1.8, counterGroup);
  voxCyl(0.42, 0.28, 0.32, 8, 0xf2c12e, 0, 2.7, 0.5, counterGroup); // Chip bowl
  // Black Microwave
  const micro = voxBox(1.4, 0.95, 1.6, 0x1e1e1e, 0.1, 3.0, -1.2, counterGroup);
  voxBox(0.08, 0.65, 0.9, 0x334433, -0.65, 3.0, -1.4, counterGroup); // Screen
  voxBox(0.06, 0.06, 0.06, 0x55ff55, -0.66, 3.2, -0.6, counterGroup); // Digital clock
  // Blender
  voxCyl(0.25, 0.28, 0.35, 8, 0x1a1a1a, 0.1, 2.75, -2.4, counterGroup);
  voxCyl(0.24, 0.18, 0.65, 8, 0x82b4dc, 0.1, 3.2, -2.4, counterGroup);
  kitchenGroup.add(counterGroup);

  // Two Swivel Bar Stools (Round dark green/black leather + brass ring)
  [-3.2, -0.6].forEach(sz => {
    const stool = new THREE.Group();
    stool.position.set(2.8, 0, sz);
    voxCyl(0.65, 0.65, 0.08, 10, brassMat, 0, 0.04, 0, stool); // Base
    voxCyl(0.08, 0.08, 1.5, 6, brassMat, 0, 0.8, 0, stool); // Stem
    voxCyl(0.55, 0.55, 0.08, 8, brassMat, 0, 0.65, 0, stool); // Footrest ring
    voxCyl(0.72, 0.72, 0.28, 12, 0x1f2b24, 0, 1.65, 0, stool); // Dark green leather seat
    voxCyl(0.75, 0.75, 0.08, 12, brassMat, 0, 1.55, 0, stool); // Brass trim ring
    kitchenGroup.add(stool);
  });

  // 6B) KITCHEN BACK WALL (Non-overlapping Sink Counter [x: 5.4..9.4], Stove [x: 9.5..12.1], Fridge [x: 12.2..14.8])
  const kitchenBack = new THREE.Group();
  kitchenBack.position.set(0, 0, -9.5);
  // Base counter with sink (x = 5.4 to 9.4 -> width 4.0, center x = 7.4)
  voxBox(4.0, 2.4, 1.8, mat(0xe5dcce, { variance: 6 }), 7.4, 1.2, 0, kitchenBack);
  voxBox(4.1, 0.25, 2.0, marbleMat, 7.4, 2.45, 0, kitchenBack);
  // Chrome sink & faucet (centered at x = 7.4, stepped above countertop y = 2.575 to prevent Z-fighting)
  voxBox(2.2, 0.2, 1.4, 0x222428, 7.4, 2.52, 0, kitchenBack);
  voxBox(1.8, 0.22, 1.0, 0xd0d5dd, 7.4, 2.55, 0, kitchenBack);
  voxCyl(0.05, 0.05, 0.45, 6, 0xe0e6ed, 7.4, 2.8, -0.5, kitchenBack); // Faucet
  // Upper Wall Cabinets in warm cream/beige (spanning x = 5.4 to 12.1 -> width 6.7, center x = 8.75)
  voxBox(6.7, 2.6, 1.4, mat(0xede4d5, { variance: 6 }), 8.75, 6.4, -0.1, kitchenBack);
  [6.2, 7.8, 9.6, 11.2].forEach(hx => {
    voxCyl(0.05, 0.05, 0.15, 6, brassMat, hx, 6.0, 0.65, kitchenBack).rotation.x = Math.PI / 2;
  });
  // Open Shelves with cereal boxes & mugs
  voxBox(6.7, 0.15, 1.3, darkWoodMat, 8.75, 4.7, -0.1, kitchenBack);
  [6.2, 7.6, 9.4, 11.0].forEach((cx, ci) => {
    voxBox(0.65, 0.95, 0.45, [0xe03828, 0x2868d4, 0xf2b92e, 0x38a855][ci], cx, 5.25, -0.1, kitchenBack);
  });

  // Retro White Stove & Oven (x = 9.5 to 12.1 -> width 2.6, center x = 10.8, zero overlap with sink cabinet!)
  const stoveGroup = new THREE.Group();
  stoveGroup.position.set(10.8, 0, 0.1);
  voxBox(2.6, 2.45, 2.0, 0xf5f3ee, 0, 1.23, 0, stoveGroup);
  voxBox(2.1, 1.1, 0.12, 0x242426, 0, 1.1, 1.02, stoveGroup); // Oven window
  // Burner grates on top
  voxBox(0.7, 0.08, 0.7, 0x1e1e1e, -0.6, 2.50, -0.4, stoveGroup);
  voxBox(0.7, 0.08, 0.7, 0x1e1e1e, 0.6, 2.50, -0.4, stoveGroup);
  voxBox(0.7, 0.08, 0.7, 0x1e1e1e, -0.6, 2.50, 0.4, stoveGroup);
  voxBox(0.7, 0.08, 0.7, 0x1e1e1e, 0.6, 2.50, 0.4, stoveGroup);
  // Frying pan with sunny-side-up fried egg!
  voxCyl(0.38, 0.35, 0.15, 8, 0x242426, -0.6, 2.60, 0.4, stoveGroup);
  voxBox(0.08, 0.08, 0.45, 0x242426, -0.6, 2.63, 0.75, stoveGroup); // Pan handle
  voxCyl(0.22, 0.22, 0.06, 8, 0xffffff, -0.6, 2.66, 0.4, stoveGroup); // Egg white
  voxCyl(0.09, 0.09, 0.08, 8, 0xf5a623, -0.6, 2.70, 0.4, stoveGroup); // Yolk
  // Whistling stainless steel tea kettle
  voxCyl(0.32, 0.38, 0.42, 8, mat(0xe8ecef, { metalness: 0.85, roughness: 0.2 }), 0.6, 2.73, -0.4, stoveGroup);
  kitchenBack.add(stoveGroup);

  // Retro White Refrigerator covered in colorful magnets & notes! (x = 12.2 to 14.8 -> center x = 13.5, strictly inside East wall at 15.02!)
  const fridge = new THREE.Group();
  fridge.position.set(13.5, 0, 0.2);
  voxBox(2.6, 6.8, 2.2, 0xf5f3ee, 0, 3.4, 0, fridge);
  voxBox(2.62, 0.12, 2.22, 0xd0cbc0, 0, 4.4, 0, fridge); // Door split
  // Colorful magnets and notes on fridge door!
  [[-0.55, 5.2, 0xe03828], [0.4, 5.6, 0x38a855], [-0.4, 3.6, 0xf2b92e], [0.55, 3.2, 0x2868d4]].forEach(([mx, my, mc]) => {
    voxBox(0.32, 0.32, 0.08, mc, mx, my, 1.14, fridge);
  });
  kitchenBack.add(fridge);
  kitchenGroup.add(kitchenBack);
  joeyGroup.add(kitchenGroup);

  // 7. FOOSBALL TABLE (桌上足球台, x = 8.8, z = 2.6)
  const foosball = new THREE.Group();
  foosball.position.set(8.8, 0.24, 2.6);
  // Sturdy black wooden cabinet
  voxBox(3.6, 1.6, 5.2, 0x1e1e20, 0, 1.4, 0, foosball);
  // Green soccer turf pitch inside
  voxBox(3.0, 0.1, 4.6, foosballMat, 0, 2.1, 0, foosball);
  // 4 Angled black legs
  [-1.5, 1.5].forEach(lx => {
    [-2.2, 2.2].forEach(lz => {
      voxBox(0.45, 1.6, 0.45, 0x141416, lx, 0.7, lz, foosball);
    });
  });

  // Animated rotating rods with players!
  const foosballRods = [];
  [-1.5, -0.5, 0.5, 1.5].forEach((rz, ri) => {
    const rodGroup = new THREE.Group();
    rodGroup.position.set(0, 2.4, rz);
    // Silver metal rod
    voxCyl(0.04, 0.04, 4.8, 6, mat(0xe8ecef, { metalness: 0.9, roughness: 0.15 }), 0, 0, 0, rodGroup).rotation.z = Math.PI / 2;
    // Black rubber handles on both sides
    voxCyl(0.1, 0.1, 0.35, 6, 0x141414, -2.5, 0, 0, rodGroup).rotation.z = Math.PI / 2;
    voxCyl(0.1, 0.1, 0.35, 6, 0x141414, 2.5, 0, 0, rodGroup).rotation.z = Math.PI / 2;
    // Tiny painted voxel players on the rods (Red vs Blue)
    const pCol = (ri % 2 === 0) ? 0xd42828 : 0x2862c4;
    [-0.7, 0.7].forEach(px => {
      voxBox(0.24, 0.45, 0.18, pCol, px, -0.12, 0, rodGroup);
      voxBox(0.18, 0.2, 0.18, 0xfce4b6, px, 0.18, 0, rodGroup); // Head
    });
    foosball.add(rodGroup);
    foosballRods.push({
      group: rodGroup,
      baseSpeed: (ri % 2 === 0 ? 1 : -1) * (3.5 + ri * 0.8),
      ri
    });
  });

  // Soccer ball that bounces between sides!
  const foosballBall = voxSphere(0.12, 8, 0xffffff, 0, 2.22, 0, foosball);

  animatedFoosball.rods = foosballRods;
  animatedFoosball.ball = foosballBall;

  tagInteractive(foosball, {
    type: 'foosball',
    message: '⚽ 桌上足球台！Joey 和 Chandler 决定生活一切重大事项的决斗场！"GOAL!"'
  });
  joeyGroup.add(foosball);

  // 8. FULL EAST PARTY WALL (x = 15.4, z: -10.8 to +8.8 -> length 19.6) & ENTRANCE DOOR #19 + PAT THE DOG
  const entry19Group = new THREE.Group();
  entry19Group.position.set(15.4, 0.24, -1.0);
  voxBox(0.75, 9.2, 19.6, wallMat, 0, 4.6, 0, entry19Group);
  voxBox(0.95, 0.48, 19.8, whiteTrimMat, 0, 9.35, 0, entry19Group);
  // Interior baseboard strictly on Joey's interior face (-X), stopping before Door #19
  voxBox(0.14, 0.60, 14.3, darkWoodMat, -0.44, 0.45, -2.65, entry19Group);

  // Door #19 inner face (aligned at world z = 5.9 -> rel z = 6.9, stepped in -X for zero Z-fighting)
  voxBox(0.16, 7.6, 3.6, mat(0xd4be96, { variance: 6 }), -0.46, 3.8, 6.9, entry19Group);
  voxBox(0.14, 1.4, 2.6, 0xd8d0e8, -0.54, 6.4, 6.9, entry19Group); // Transom window
  voxBox(0.18, 7.8, 0.20, whiteTrimMat, -0.47, 3.9, 5.0, entry19Group);
  voxBox(0.18, 7.8, 0.20, whiteTrimMat, -0.47, 3.9, 8.8, entry19Group);
  voxBox(0.18, 0.24, 4.0, whiteTrimMat, -0.47, 7.8, 6.9, entry19Group);

  // THE ICONIC 3D ROYAL-BLUE BEZEL MAGNA DOODLE SKETCH BOARD!
  const magnaGroup = new THREE.Group();
  magnaGroup.position.set(-0.58, 4.45, 6.9);
  const royalBlueMat = mat(0x1b5ac2, { roughness: 0.4 });
  voxBox(0.08, 1.56, 1.56, magnaMat, 0, 0, 0, magnaGroup);
  // 3D Raised Royal-Blue Plastic Frame & Eraser Slider Bar
  voxBox(0.13, 0.16, 1.62, royalBlueMat, -0.02, 0.74, 0, magnaGroup);
  voxBox(0.13, 0.22, 1.62, royalBlueMat, -0.02, -0.72, 0, magnaGroup);
  voxBox(0.13, 1.62, 0.16, royalBlueMat, -0.02, 0, -0.74, magnaGroup);
  voxBox(0.13, 1.62, 0.16, royalBlueMat, -0.02, 0, 0.74, magnaGroup);
  voxBox(0.16, 0.12, 0.18, 0xe03131, -0.05, -0.72, 0.18, magnaGroup); // Red magnetic eraser knob
  entry19Group.add(magnaGroup);
  tagInteractive(magnaGroup, {
    type: 'door',
    message: '🎨 门后经典的蓝色磁力涂鸦板 (Magna Doodle)！每一集都有不同的涂鸦与留言！'
  });

  // White-Framed Sticky-Note Bulletin Board & Framed Wall Prints on East Wall (exact joey_apt_top.jpg detail!)
  const memoBoard = new THREE.Group();
  memoBoard.position.set(-0.44, 4.35, 3.35);
  voxBox(0.10, 2.05, 2.35, whiteTrimMat, 0, 0, 0, memoBoard);
  voxBox(0.08, 1.75, 2.05, 0xc89f6d, -0.03, 0, 0, memoBoard); // Corkboard interior
  [[-0.55, 0.42, 0xf7d84a], [0.15, 0.48, 0xfaf8f5], [0.62, 0.25, 0x5ba4e5], [-0.35, -0.32, 0xff9e7d], [0.35, -0.38, 0xf7d84a]].forEach(([nz, ny, nc]) => {
    voxBox(0.06, 0.42, 0.42, nc, -0.06, ny, nz, memoBoard);
  });
  entry19Group.add(memoBoard);

  // Two White-Framed B&W Art Prints on East Wall near Fridge + Front-Right Warm Wall Sconce
  [-6.2, -3.6].forEach(fz => {
    voxBox(0.10, 1.65, 1.45, whiteTrimMat, -0.44, 5.85, fz, entry19Group);
    voxBox(0.08, 1.15, 0.98, 0x2b2d30, -0.47, 5.85, fz, entry19Group);
  });
  voxBox(0.22, 0.48, 0.22, brassMat, -0.48, 5.6, 9.2, entry19Group);
  const entry19Sconce = voxCyl(0.24, 0.15, 0.42, 8, mat(0xfff0c2, { emissive: 0xffaa33, emissiveIntensity: 1.5, grain: false }), -0.62, 5.85, 9.2, entry19Group);
  lampBulbs.push(entry19Sconce.material);

  // Brass doorknob & deadbolt chain
  voxBox(0.22, 0.58, 0.20, 0x1e1a18, -0.60, 3.4, 8.25, entry19Group);
  voxBox(0.26, 0.24, 0.24, brassMat, -0.66, 3.3, 8.25, entry19Group);

  // PAT THE DOG (Sculpted White Porcelain Italian Greyhound Statue poised gracefully facing the living room!)
  const patDog = new THREE.Group();
  patDog.position.set(-2.15, 0, 3.25);
  patDog.rotation.y = -Math.PI / 2 - 0.18; // Faces into Joey's living room just like joey_apt_top.jpg!
  // Molded white porcelain plinth
  voxBox(1.55, 0.28, 2.55, 0xf7f5ef, 0, 0.14, 0, patDog);
  voxBox(1.38, 0.12, 2.38, 0xffffff, 0, 0.32, 0, patDog);
  const whiteCeramic = mat(0xffffff, { roughness: 0.14, metalness: 0.06, grain: false });
  // Seated haunches & slender sloping greyhound torso/deep chest
  voxSphere(0.46, 12, whiteCeramic, 0, 0.78, -0.58, patDog).scale.set(0.92, 1.15, 1.18);
  const greyhoundBody = voxCyl(0.34, 0.44, 1.45, 12, whiteCeramic, 0, 1.38, -0.08, patDog);
  greyhoundBody.rotation.x = 0.72;
  voxSphere(0.42, 12, whiteCeramic, 0, 1.72, 0.42, patDog).scale.set(0.88, 1.08, 1.05); // Deep greyhound chest
  // Two tall slender front legs + tucked hind paws
  [-0.22, 0.22].forEach(lx => {
    voxCyl(0.09, 0.07, 1.42, 8, whiteCeramic, lx, 1.02, 0.52, patDog);
    voxBox(0.16, 0.12, 0.26, whiteCeramic, lx, 0.40, 0.60, patDog);
    voxBox(0.20, 0.14, 0.36, whiteCeramic, lx * 1.35, 0.42, -0.42, patDog);
  });
  // Graceful arched swan neck & long tapered greyhound head/snout
  const neck = voxCyl(0.18, 0.26, 1.05, 10, whiteCeramic, 0, 2.32, 0.58, patDog);
  neck.rotation.x = -0.22;
  voxSphere(0.24, 10, whiteCeramic, 0, 2.86, 0.68, patDog).scale.set(0.85, 0.90, 1.15);
  const snout = voxCyl(0.08, 0.17, 0.62, 10, whiteCeramic, 0, 2.80, 1.08, patDog);
  snout.rotation.x = Math.PI / 2 + 0.18;
  voxSphere(0.055, 8, 0x1a1a1a, 0, 2.75, 1.38, patDog); // Glossy black nose tip
  // Swept-back rose ears & gold collar ring
  [-0.17, 0.17].forEach(ex => {
    const ear = voxBox(0.08, 0.14, 0.30, whiteCeramic, ex, 2.98, 0.50, patDog);
    ear.rotation.x = -0.35;
  });
  voxCyl(0.22, 0.23, 0.08, 10, brassMat, 0, 2.02, 0.53, patDog).rotation.x = -0.22;
  // Warm spotlight shining down on Pat the Dog!
  const patSpot = new THREE.PointLight(0xffeedd, 0.8, 6.5);
  patSpot.position.set(0, 4.2, 0.8);
  patDog.add(patSpot);
  warmPointLights.push(patSpot);

  tagInteractive(patDog, {
    type: 'pat_dog',
    message: '🐕 Pat the Dog！Joey 在《我们的生活》成名发财后买下的巨型白色陶瓷大狗雕像！'
  });
  entry19Group.add(patDog);
  joeyGroup.add(entry19Group);
}

// ==================== BUILD 4TH FLOOR DUAL APARTMENTS (JOEY & CHANDLER #19 + HALLWAY + MONICA & RACHEL #20) ====================
function buildMonicaApartmentDiorama() {
  const _prevScene = scene;
  const masterAptGroup = monicaDioramaGroup || scene;

  // 0. MASTER SOFT DROP SHADOW PLANE & EXPANDED 4TH FLOOR PLINTH BASE (Covers Joey + Narrowed Hallway + Monica)
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 44),
    new THREE.MeshBasicMaterial({ map: PixelTextures.softShadowFloor(), transparent: true, depthWrite: false })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0.0, -0.82, 0.0);
  masterAptGroup.add(shadowPlane);

  // Master Plinth spanning across both apartments + narrowed hallway (worldX: -37.2 to +36.8, worldZ: -14.4 to +10.0)
  voxBox(74.0, 0.55, 24.4, 0xe8e2d5, -0.2, -0.52, -2.2, masterAptGroup);
  voxBox(73.2, 0.45, 23.6, 0xf7f4ed, -0.2, -0.15, -2.2, masterAptGroup);

  // Build Central Hallway connecting Apartment 19 (Left) & Apartment 20 (Right)
  const hallwaySubGroup = new THREE.Group();
  hallwaySubGroup.position.set(0, 0, 0);
  masterAptGroup.add(hallwaySubGroup);
  buildHallwayDiorama(hallwaySubGroup);

  // Build Joey & Chandler's Apartment 19 (Left Wing, centered at x = -19.8)
  const joeySubGroup = new THREE.Group();
  joeySubGroup.position.set(-19.8, 0, 0);
  masterAptGroup.add(joeySubGroup);
  buildJoeyApartmentDiorama(joeySubGroup);

  // Build Monica & Rachel's Apartment 20 (Right Wing, centered at x = +19.8)
  const monicaSubGroup = new THREE.Group();
  monicaSubGroup.position.set(19.8, 0, 0);
  masterAptGroup.add(monicaSubGroup);
  scene = monicaSubGroup;

  const brickMat = mat(0xffffff, { map: PixelTextures.brick(4, 3), roughness: 0.86 });
  const purpleWallMat = mat(0x9d7ec9, { variance: 9, rx: 4, ry: 3 });
  const purpleDoorMat = mat(0x9170bf, { variance: 10 });
  const skyBlueMat = mat(0x38a5e0, { variance: 10 });
  const butterYellowMat = mat(0xede580, { variance: 8 });
  const tealDoorMat = mat(0x166b60, { variance: 10 });
  const whiteTrimMat = mat(0xf6f3ec, { variance: 6 });
  const honeyWoodMat = mat(0xc78946, { variance: 12 });
  const darkWalnutMat = mat(0x3b2215, { variance: 12 });
  const brassMat = mat(0xf2bf38, { metalness: 0.65, roughness: 0.25 });
  const floralCurtainMat = mat(0xffffff, { map: PixelTextures.floralCurtain(2, 2), roughness: 0.82 });
  const redFloralPillowMat = mat(0xffffff, { map: PixelTextures.redFloralPillow(), roughness: 0.8 });
  const redPlaidMat = mat(0xffffff, { map: PixelTextures.redPlaidThrow(2, 2), roughness: 0.82 });
  const livingRugMat = mat(0xffffff, { map: PixelTextures.monicaLivingRug(), roughness: 0.85 });

  // Terracotta red diamond tile floor for Monica's apartment (Strictly inside walls: x = -15.4 to +15.0, z = -10.8 to +8.8, clipped at 45° kitchen corner!)
  voxBox(25.8, 0.32, 19.6, mat(0xffffff, { map: PixelTextures.monicaTerracottaTiles(11, 8), roughness: 0.82 }), 2.1, 0.08, -1.0);
  voxBox(4.6, 0.32, 15.0, mat(0xffffff, { map: PixelTextures.monicaTerracottaTiles(2, 6), roughness: 0.82 }), -13.1, 0.08, 1.3);

  // Raised Honey-Hardwood Platform in Back Hallway & Window Alcove (from x = -4.25 to 15.0, z = -10.8 to -4.8 -> depth 6.0)
  const hardwoodMat = mat(0xffffff, { map: PixelTextures.monicaHardwood(7, 4), roughness: 0.78 });
  voxBox(19.25, 0.38, 6.0, 0x7a421d, 5.375, 0.43, -7.8); // Step riser
  voxBox(19.15, 0.40, 5.92, hardwoodMat, 5.375, 0.46, -7.8);

  // Helper for Warm Glowing Lamps in Monica's Apartment
  function addAptWarmLight(x, y, z, intensity = 0.65, dist = 11.5) {
    const pl = new THREE.PointLight(0xffa43b, intensity, dist);
    pl.position.set(x, y, z);
    scene.add(pl);
    warmPointLights.push(pl);
    return pl;
  }

  // ==================== 1. LEFT BOUNDARY WALL: PURPLE ENTRY & RED-BRICK KITCHEN ====================
  const LEFT_WALL_X = -15.4;

  // 1A) FRONT-LEFT PURPLE ENTRY WALL & ICONIC PURPLE DOOR (z: 2.0 to 8.8)
  const entryGroup = new THREE.Group();
  entryGroup.position.set(LEFT_WALL_X, 0.24, 5.4);
  voxBox(0.75, 9.2, 6.8, purpleWallMat, 0, 4.6, 0, entryGroup);
  voxBox(0.95, 0.48, 7.0, whiteTrimMat, 0, 9.35, 0, entryGroup);

  // Iconic Purple Front Door with Molded Panels & Ornate Baroque Yellow Peephole Frame!
  voxBox(0.28, 7.6, 3.6, purpleDoorMat, 0.42, 3.8, 0.5, entryGroup);
  // Molded purple door trim panels (upper & lower recessed frames from monica_apt_top.jpg!)
  const deepPurplePanel = mat(0x7c5ca8, { variance: 8 });
  voxBox(0.08, 2.35, 2.55, deepPurplePanel, 0.57, 4.55, 0.5, entryGroup);
  voxBox(0.08, 2.15, 2.55, deepPurplePanel, 0.57, 1.65, 0.5, entryGroup);
  voxBox(0.16, 1.4, 2.6, 0xd8d0e8, 0.56, 6.4, 0.5, entryGroup); // Frosted transom window
  voxBox(0.32, 7.8, 0.20, whiteTrimMat, 0.44, 3.9, -1.4, entryGroup);
  voxBox(0.32, 7.8, 0.20, whiteTrimMat, 0.44, 3.9, 2.4, entryGroup);
  voxBox(0.32, 0.24, 4.0, whiteTrimMat, 0.44, 7.8, 0.5, entryGroup);

  // Legendary Sculpted 3D Baroque Gold/Yellow Peephole Frame (true hollow frame with ornate corner flourishes!)
  const peepFrameMat = mat(0xf5bd2e, { roughness: 0.35, metalness: 0.35 });
  const pfGroup = new THREE.Group();
  pfGroup.position.set(0.63, 4.62, 0.5);
  voxBox(0.12, 1.02, 0.16, peepFrameMat, 0, 0, -0.36, pfGroup); // Left baroque bar
  voxBox(0.12, 1.02, 0.16, peepFrameMat, 0, 0, 0.36, pfGroup);  // Right baroque bar
  voxBox(0.12, 0.16, 0.86, peepFrameMat, 0, 0.46, 0, pfGroup);  // Top bar
  voxBox(0.12, 0.16, 0.86, peepFrameMat, 0, -0.46, 0, pfGroup); // Bottom bar
  // 4 Sculpted Corner Rosettes + Top/Bottom Crest Flourishes
  [[-0.48, -0.40], [-0.48, 0.40], [0.48, -0.40], [0.48, 0.40]].forEach(([cy, cz]) => {
    voxSphere(0.11, 8, peepFrameMat, 0.02, cy, cz, pfGroup);
  });
  voxSphere(0.10, 8, peepFrameMat, 0.03, 0.56, 0, pfGroup);
  voxSphere(0.09, 8, peepFrameMat, 0.03, -0.56, 0, pfGroup);
  // Brass Peephole Lens in the center
  voxCyl(0.08, 0.08, 0.16, 10, brassMat, 0.0, 0, 0, pfGroup).rotation.z = Math.PI / 2;
  voxCyl(0.045, 0.045, 0.18, 8, 0x18120e, 0.01, 0, 0, pfGroup).rotation.z = Math.PI / 2;
  entryGroup.add(pfGroup);

  // Brass doorknob & lock
  voxBox(0.22, 0.58, 0.20, 0x1e1a18, 0.58, 3.4, 1.85, entryGroup);
  voxBox(0.26, 0.24, 0.24, brassMat, 0.64, 3.3, 1.85, entryGroup);
  voxBox(0.22, 0.18, 0.18, brassMat, 0.60, 4.1, 1.85, entryGroup);

  // Coat Hook + Hanger + Hanging Striped Apron/Towel (at z = -2.2 within entryGroup -> world z = 3.2)
  voxBox(0.22, 0.22, 0.22, brassMat, 0.45, 5.4, -2.2, entryGroup);
  voxBox(0.14, 0.35, 0.95, 0xfaf8f5, 0.50, 5.0, -2.2, entryGroup);
  voxBox(0.18, 2.4, 0.88, mat(0xffffff, { map: PixelTextures.stripedCurtain() }), 0.52, 3.65, -2.2, entryGroup);

  // Welcome Mat in front of door
  voxBox(2.2, 0.08, 3.4, livingRugMat, 1.75, 0.04, 0.5, entryGroup);
  tagInteractive(entryGroup, { type: 'door', message: '🚪 Monica 公寓标志性紫门与黄色猫眼相框！' });
  scene.add(entryGroup);

  // 1B) LEFT RED-BRICK KITCHEN WALL (z: -6.2 to 2.0, length = 8.2)
  const leftBrickWall = new THREE.Group();
  leftBrickWall.position.set(LEFT_WALL_X, 0.24, -2.1);
  voxBox(0.75, 9.2, 8.2, brickMat, 0, 4.6, 0, leftBrickWall);
  voxBox(0.95, 0.48, 8.4, whiteTrimMat, 0, 9.35, 0, leftBrickWall);

  // 3 Hanging Cast-Iron Frying Pans (matching photo 1 & 3!)
  const panRack = new THREE.Group();
  panRack.position.set(0.45, 6.2, 2.8);
  voxBox(0.15, 0.16, 2.6, 0x26201c, 0, 0.65, 0, panRack);
  [[-0.85, 0x222426], [0.0, 0x1e2022], [0.85, 0x282a2c]].forEach(([pz, pCol], pi) => {
    voxBox(0.12, 0.72, 0.12, 0x1e1e1e, 0.08, 0.3, pz, panRack);
    const pan = voxCyl(0.44, 0.38, 0.20, 10, pCol, 0.14, -0.22, pz, panRack);
    pan.rotation.z = Math.PI / 2;
    if (pi === 0) {
      const inner = voxCyl(0.36, 0.34, 0.22, 10, 0xe8b4c8, 0.16, -0.22, pz, panRack);
      inner.rotation.z = Math.PI / 2;
    }
  });
  leftBrickWall.add(panRack);

  // Tall Sky-Blue Open Upper Shelves (stocked with groceries!)
  const blueUpperShelf = new THREE.Group();
  blueUpperShelf.position.set(0.85, 5.4, -0.3);
  voxBox(1.35, 4.2, 3.6, skyBlueMat, 0, 0, 0, blueUpperShelf);
  [-1.3, 0.0, 1.3].forEach(sy => {
    voxBox(1.42, 0.16, 3.65, skyBlueMat, 0.05, sy, 0, blueUpperShelf);
  });
  [-1.15, -0.38, 0.38, 1.15].forEach((sz, si) => {
    voxBox(0.65, 0.82, 0.55, [0xe84829, 0xf2c12e, 0x2864b8, 0xf5efe6][si], 0.2, 0.55, sz, blueUpperShelf);
    voxCyl(0.24, 0.24, 0.62, 8, [0xf2b92e, 0x3878c8, 0xd93829, 0x5ebf8d][si], 0.2, -0.82, sz, blueUpperShelf);
    voxBox(0.55, 0.60, 0.52, [0xfaf6ed, 0x2b5da8, 0xe89b27, 0xd9453b][si], 0.2, 1.75, sz, blueUpperShelf);
  });
  leftBrickWall.add(blueUpperShelf);

  // Lower Sky-Blue Stove Counter + Black 4-Burner Stove + Cooking Pots
  voxBox(1.9, 2.2, 6.4, skyBlueMat, 1.15, 1.1, 0.1, leftBrickWall);
  voxBox(2.05, 0.18, 6.5, honeyWoodMat, 1.15, 2.25, 0.1, leftBrickWall);
  voxBox(1.65, 0.16, 2.4, 0x1a1c1e, 1.2, 2.38, 0.5, leftBrickWall); // Stove
  voxCyl(0.38, 0.32, 0.42, 10, 0xf2b8c6, 1.2, 2.65, 1.1, leftBrickWall); // Pink pot
  voxCyl(0.35, 0.32, 0.52, 10, 0x242628, 1.2, 2.70, -0.2, leftBrickWall); // Black kettle
  scene.add(leftBrickWall);

  // 1C) Front Sky-Blue Peninsula Counter & Open Bookcase (Projects inward at z = 1.8)
  const peninsula = new THREE.Group();
  peninsula.position.set(-12.7, 0.24, 1.8);
  voxBox(5.4, 2.45, 1.75, skyBlueMat, 0, 1.22, 0, peninsula);
  voxBox(5.6, 0.18, 1.92, skyBlueMat, 0, 2.52, 0, peninsula);
  [-0.75, 0.0, 0.75].forEach(sy => {
    voxBox(5.1, 0.14, 1.5, 0x2688bf, 0, 1.22 + sy, 0.15, peninsula);
  });
  [-1.8, -0.8, 0.2, 1.2, 2.0].forEach((px, pi) => {
    voxBox(0.65, 0.48, 0.62, [0xfaf6f0, 0xd93829, 0xf2c12e, 0x3878c8, 0x4aa858][pi], px, 1.62, 0.35, peninsula);
    voxBox(0.68, 0.45, 0.62, [0xeb9838, 0xfaf6f0, 0x4aa858, 0xd9453b, 0xf2c12e][pi], px, 0.85, 0.35, peninsula);
  });
  // Cookbooks on top ("FRUIT candy" & Berry Book)
  const book1 = voxBox(1.15, 1.25, 0.18, 0xfaf6f0, -0.6, 3.18, 0.25, peninsula);
  book1.rotation.x = -0.22;
  const book2 = voxBox(1.45, 1.32, 0.22, 0xf7bfd0, 0.85, 3.22, 0.30, peninsula);
  book2.rotation.x = -0.22;
  voxBox(0.55, 0.65, 0.24, 0xc92828, 0.55, 3.22, 0.32, peninsula);
  scene.add(peninsula);

  // ==================== 2. KITCHEN 45° ANGLED CORNER WALL (SINK & WINDOW) & CORNER POCHÉ ENCLOSURE ====================
  // Seamlessly bridges Left Wall (-15.4, -6.2) to Back Wall (-10.8, -10.8) at +45° (+Math.PI / 4)!
  const cornerWallGroup = new THREE.Group();
  cornerWallGroup.position.set(-13.1, 0.24, -8.5);
  cornerWallGroup.rotation.y = Math.PI / 4;

  // 45°-rotated floor filler strictly on the interior side of the 45° wall (zero tiles sticking out behind the wall!)
  voxBox(6.4, 0.31, 3.2, mat(0xffffff, { map: PixelTextures.monicaTerracottaTiles(3, 2), roughness: 0.82 }), 0, -0.165, 1.6, cornerWallGroup);

  // Diagonal brick wall slab
  voxBox(6.55, 9.2, 0.75, brickMat, 0, 4.6, 0, cornerWallGroup);
  voxBox(6.75, 0.48, 0.95, whiteTrimMat, 0, 9.35, 0, cornerWallGroup);

  // Structural Corner Poché Enclosure (Seals the exterior corner between Hallway at x = -15.4 and Back Wall at z = -10.8 so there is zero gap!)
  voxBox(0.75, 9.2, 4.6, brickMat, -15.4, 4.84, -8.5);
  voxBox(0.95, 0.48, 4.8, whiteTrimMat, -15.4, 9.59, -8.5);
  voxBox(4.6, 9.2, 0.75, brickMat, -13.1, 4.84, -10.8);
  voxBox(4.8, 0.48, 0.95, whiteTrimMat, -13.1, 9.59, -10.8);
  // Seamless miter corner posts at (-15.4, -6.2), (-15.4, -10.8), and (-10.8, -10.8)
  voxBox(0.78, 9.2, 0.78, brickMat, -15.4, 4.84, -6.2);
  voxBox(0.96, 0.48, 0.96, whiteTrimMat, -15.4, 9.59, -6.2);
  voxBox(0.78, 9.2, 0.78, brickMat, -15.4, 4.84, -10.8);
  voxBox(0.96, 0.48, 0.96, whiteTrimMat, -15.4, 9.59, -10.8);
  voxBox(0.78, 9.2, 0.78, brickMat, -10.8, 4.84, -10.8);
  voxBox(0.96, 0.48, 0.96, whiteTrimMat, -10.8, 9.59, -10.8);
  // Architectural poché cap sealing the triangular void between the 45° wall and the orthogonal outer corner (strictly inside triangle!)
  voxBox(3.6, 0.48, 1.0, whiteTrimMat, -13.6, 9.59, -10.3);
  voxBox(2.6, 0.48, 1.0, whiteTrimMat, -14.1, 9.59, -9.4);
  voxBox(1.6, 0.48, 1.0, whiteTrimMat, -14.6, 9.59, -8.5);

  // Kitchen Window on interior face of 45° wall with 4 light-blue panes (stepped in Z so zero Z-fighting!)
  voxBox(3.0, 3.0, 0.14, skyBlueMat, 0, 5.4, 0.45, cornerWallGroup); // Frame (front at +0.52)
  voxBox(2.5, 2.5, 0.14, 0xdff2fc, 0, 5.4, 0.53, cornerWallGroup);   // Glass (front at +0.60)
  voxBox(2.5, 0.14, 0.14, skyBlueMat, 0, 5.4, 0.60, cornerWallGroup); // Horizontal mullion (front at +0.67)
  voxBox(0.14, 2.5, 0.14, skyBlueMat, 0, 5.4, 0.60, cornerWallGroup); // Vertical mullion (front at +0.67)
  // Floral curtain valance & side ruffles
  voxBox(3.4, 1.20, 0.36, floralCurtainMat, 0, 6.85, 0.68, cornerWallGroup);
  voxBox(0.85, 3.1, 0.32, floralCurtainMat, -1.35, 5.3, 0.68, cornerWallGroup);
  voxBox(0.85, 3.1, 0.32, floralCurtainMat, 1.35, 5.3, 0.68, cornerWallGroup);

  // Sky-Blue Angled Corner Sink Cabinet + White Porcelain Drop-in Sink Basin
  voxBox(3.8, 2.2, 1.95, skyBlueMat, 0, 1.1, 1.18, cornerWallGroup);
  voxBox(3.9, 0.18, 2.05, honeyWoodMat, 0, 2.25, 1.18, cornerWallGroup);
  voxBox(2.2, 0.36, 1.35, 0xfafcfb, 0, 2.40, 1.20, cornerWallGroup); // White sink rim
  voxBox(1.8, 0.30, 1.05, 0xdce8eb, 0, 2.46, 1.20, cornerWallGroup); // Basin interior
  voxCyl(0.07, 0.07, 0.62, 8, 0xd4af37, 0, 2.75, 0.65, cornerWallGroup); // Gold faucet
  scene.add(cornerWallGroup);

  // ==================== 3. BACK RED-BRICK KITCHEN WALL (z = -10.8, x: -10.8 to -4.6) ====================
  const backKitchen = new THREE.Group();
  backKitchen.position.set(-7.6, 0.24, -10.8);
  // Ends cleanly at x = -4.60 so it never overlaps with the hallway partition wall!
  voxBox(6.0, 9.2, 0.75, brickMat, -0.1, 4.6, 0, backKitchen);
  voxBox(6.2, 0.48, 0.95, whiteTrimMat, -0.1, 9.35, 0, backKitchen);

  // Pale Butter-Yellow Two-Door Upper Wall Cabinet (Centered at x = -8.8 in world)
  const yellowCab = new THREE.Group();
  yellowCab.position.set(-1.2, 6.2, 0.85);
  voxBox(2.8, 3.0, 1.1, butterYellowMat, 0, 0, 0, yellowCab);
  voxBox(1.2, 2.55, 0.16, 0xd6cf6b, -0.65, 0, 0.54, yellowCab);
  voxBox(1.2, 2.55, 0.16, 0xd6cf6b, 0.65, 0, 0.54, yellowCab);
  voxBox(0.14, 2.7, 0.22, butterYellowMat, 0, 0, 0.56, yellowCab);
  // Glass cabinet door panes & interior stacked dishes (matches monica_apt_top.jpg!)
  voxBox(0.92, 2.15, 0.08, 0xc8c26e, -0.65, 0, 0.60, yellowCab);
  voxBox(0.92, 2.15, 0.08, 0xc8c26e, 0.65, 0, 0.60, yellowCab);
  voxCyl(0.05, 0.05, 0.14, 6, 0xfaf8f5, -0.18, -0.2, 0.68, yellowCab).rotation.x = Math.PI / 2;
  voxCyl(0.05, 0.05, 0.14, 6, 0xfaf8f5, 0.18, -0.2, 0.68, yellowCab).rotation.x = Math.PI / 2;
  backKitchen.add(yellowCab);

  // Two Decorative Vintage Ceramic Wall Plates & Glass Wall Sconce beside Yellow Cabinet (exact monica_apt_top.jpg detail!)
  [[6.75, 0x5c8ab8], [5.45, 0x6b8e55]].forEach(([py, rimCol]) => {
    const plate = voxCyl(0.42, 0.42, 0.08, 14, 0xfaf7f0, -3.05, py, 0.42, backKitchen);
    plate.rotation.x = Math.PI / 2;
    const innerPlate = voxCyl(0.28, 0.28, 0.09, 12, rimCol, -3.05, py, 0.43, backKitchen);
    innerPlate.rotation.x = Math.PI / 2;
  });
  const kitGlassShade = voxSphere(0.32, 10, mat(0xfff4cc, { emissive: 0xffb84d, emissiveIntensity: 1.55, grain: false }), -3.25, 7.85, 0.58, backKitchen);
  lampBulbs.push(kitGlassShade.material);
  addAptWarmLight(-8.8, 7.2, -9.2, 0.68, 11.0);

  // Wooden Stand with Microwave Oven + Roast Chicken (at x = -8.8 in world)
  voxBox(1.5, 1.9, 1.5, honeyWoodMat, -1.2, 0.95, 1.15, backKitchen);
  voxBox(1.45, 1.05, 1.3, 0x1e2022, -1.2, 2.45, 1.15, backKitchen);
  voxBox(0.90, 0.65, 0.12, 0xf5d68a, -1.35, 2.45, 1.82, backKitchen); // Glowing window

  // White Retro Refrigerator with Notes & Magnets (at x = -6.0 in world)
  voxBox(2.15, 4.65, 2.05, 0xf7f6f2, 1.6, 2.32, 1.3, backKitchen);
  voxBox(2.18, 0.08, 2.08, 0xd8d5ce, 1.6, 3.1, 1.3, backKitchen); // Freezer seam
  voxBox(0.52, 0.62, 0.08, 0x3b444b, 1.45, 3.7, 2.35, backKitchen); // Magnet photo
  voxBox(0.42, 0.42, 0.08, 0xd9453b, 2.05, 3.5, 2.35, backKitchen); // Red note

  // Clean Kitchen-side Dark Walnut Trim Post (at world x = -4.55, width 0.14 -> -4.62 to -4.48, strictly separated from purple wall at -4.46!)
  voxBox(0.14, 9.15, 1.60, darkWalnutMat, 3.05, 4.58, 0.80, backKitchen);
  scene.add(backKitchen);

  // ==================== 4. ROUND KITCHEN DINING TABLE & 4 PASTEL CHAIRS ====================
  // Tucked snugly in the kitchen dining area (x = -7.6, z = -0.5)
  const kitchenTable = new THREE.Group();
  kitchenTable.position.set(-7.6, 0.24, -0.5);
  voxCyl(1.85, 1.85, 0.18, 16, honeyWoodMat, 0, 1.56, 0, kitchenTable);
  voxCyl(0.24, 0.32, 1.52, 10, honeyWoodMat, 0, 0.76, 0, kitchenTable);
  voxCyl(0.85, 0.92, 0.12, 10, honeyWoodMat, 0, 0.06, 0, kitchenTable);
  // Two tall beer mugs with fluffy white foam!
  voxCyl(0.20, 0.17, 0.45, 8, 0xd98a2b, -0.55, 1.88, -0.25, kitchenTable);
  voxCyl(0.21, 0.20, 0.12, 8, 0xfaf8f5, -0.55, 2.12, -0.25, kitchenTable);
  voxCyl(0.20, 0.17, 0.45, 8, 0xd98a2b, 0.55, 1.88, -0.20, kitchenTable);
  voxCyl(0.21, 0.20, 0.12, 8, 0xfaf8f5, 0.55, 2.12, -0.20, kitchenTable);
  voxBox(0.55, 0.45, 0.20, 0xb8763e, -0.10, 1.88, -0.75, kitchenTable);
  scene.add(kitchenTable);

  function addKitchenChair(x, z, rotY, chairColor) {
    const ch = new THREE.Group();
    ch.position.set(x, 0.24, z);
    ch.rotation.y = rotY;
    const cMat = mat(chairColor, { variance: 10 });
    voxBox(1.18, 0.16, 1.18, 0xf7f4ee, 0, 0.96, 0, ch);
    voxBox(1.14, 1.05, 0.16, cMat, 0, 1.56, -0.52, ch);
    [[-0.46, -0.46], [0.46, -0.46], [-0.46, 0.46], [0.46, 0.46]].forEach(([lx, lz]) => {
      voxBox(0.14, 0.94, 0.14, cMat, lx, 0.47, lz, ch);
    });
    scene.add(ch);
  }
  addKitchenChair(-7.6, 1.5, Math.PI, 0xdfc2dc);       // Front chair (Joey sits here!)
  addKitchenChair(-7.6, -2.5, 0, 0xe8cad8);           // Back chair
  addKitchenChair(-9.6, -0.5, Math.PI / 2, 0xd6d2c4);  // Left cream chair
  addKitchenChair(-5.6, -0.5, -Math.PI / 2, 0xe5cf8e); // Right yellow chair (Monica sits here!)

  // Authentic Vintage Kitchen Hanging Pendant Lamps (Dining Table & Peninsula)
  function addKitchenPendant(px, pz) {
    const pend = new THREE.Group();
    pend.position.set(px, 0.24, pz);
    voxCyl(0.02, 0.02, 3.2, 6, 0x111111, 0, 7.6, 0, pend); // Black drop wire
    voxCyl(0.65, 0.16, 0.38, 10, mat(0x2d4f3e, { roughness: 0.35 }), 0, 6.05, 0, pend); // Forest green enamel cone shade
    voxCyl(0.16, 0.16, 0.22, 8, brassMat, 0, 6.32, 0, pend); // Brass fitting
    const pendBulb = voxCyl(0.20, 0.20, 0.28, 8, mat(0xfffae2, { emissive: 0xffb538, emissiveIntensity: 1.8, grain: false }), 0, 5.85, 0, pend);
    lampBulbs.push(pendBulb.material);
    const pl = new THREE.PointLight(0xffa43b, 0.75, 10.5);
    pl.position.set(0, 5.75, 0);
    pend.add(pl);
    warmPointLights.push(pl);
    scene.add(pend);
  }
  addKitchenPendant(-7.6, -0.5);  // Over dining table
  addKitchenPendant(-11.5, 1.8);  // Over kitchen counter peninsula

  // ==================== 5. RECESSED MONICA'S BATHROOM & HALLWAY (x: -4.45 to -1.2, z: -10.8 to -13.6) ====================
  // Authentic Monica's Bathroom: Checkered black & white tiles, clawfoot bathtub, Chandler's yellow rubber duckie,
  // shower curtain, vanity mirror, glowing sconce, hollow white door frame and teal ajar door!
  const hallwayGroup = new THREE.Group();
  hallwayGroup.position.set(-2.8, 0.65, -10.8);

  // Black & White Checkered Bathroom Floor (strictly behind threshold z = 0.0)
  const bathFloorMat = mat(0xffffff, { map: PixelTextures.monicaBathroomTile(3, 4) });
  voxBox(3.2, 0.10, 2.7, bathFloorMat, 0, 0.05, -1.38, hallwayGroup);

  // Back White Subway-Tiled Bathroom Wall
  voxBox(3.4, 8.8, 0.36, mat(0xf0eef2, { map: PixelTextures.kitchenTile(3, 8) }), 0, 4.4, -2.65, hallwayGroup);
  // Left interior bathroom wall
  voxBox(0.32, 8.8, 2.6, purpleWallMat, -1.54, 4.4, -1.35, hallwayGroup);
  // Right interior bathroom wall
  voxBox(0.32, 8.8, 2.6, purpleWallMat, 1.54, 4.4, -1.35, hallwayGroup);

  // White Clawfoot Bathtub (Positioned clearly in view through the open doorway!)
  const bathTubMat = mat(0xffffff, { roughness: 0.12, metalness: 0.05 });
  voxBox(1.38, 1.15, 2.05, bathTubMat, 0.25, 0.65, -1.30, hallwayGroup);
  // Gold clawfeet
  [[-0.32, -0.45], [0.82, -0.45], [-0.32, -2.15], [0.82, -2.15]].forEach(([fx, fz]) => {
    voxBox(0.16, 0.18, 0.16, brassMat, fx, 0.12, fz, hallwayGroup);
  });
  // Inner turquoise bathwater surface & bubble foam
  voxBox(1.12, 0.08, 1.80, mat(0x76c2de, { roughness: 0.1, transparent: true, opacity: 0.88 }), 0.25, 1.02, -1.30, hallwayGroup, false);
  voxBox(0.32, 0.12, 0.28, 0xfafcff, 0.45, 1.08, -1.65, hallwayGroup); // Bubble foam
  voxBox(0.24, 0.10, 0.24, 0xfafcff, -0.05, 1.07, -1.50, hallwayGroup);
  // Chrome Tub Faucet & Knobs
  voxBox(0.10, 0.38, 0.14, 0xd4d8dc, 0.25, 1.38, -2.22, hallwayGroup);

  // Chandler's Yellow Rubber Duckie (🐥 Floating right in front so you can spot it immediately!)
  voxBox(0.26, 0.20, 0.30, 0xffd214, 0.22, 1.14, -0.95, hallwayGroup); // Body
  voxBox(0.18, 0.18, 0.18, 0xffd214, 0.22, 1.30, -0.84, hallwayGroup); // Head
  voxBox(0.12, 0.07, 0.10, 0xff6a00, 0.22, 1.28, -0.72, hallwayGroup); // Orange beak

  // Shower Curtain on Brass Rail
  voxBox(2.6, 0.06, 0.06, brassMat, 0.0, 4.6, -0.45, hallwayGroup);
  voxBox(0.42, 3.8, 0.16, mat(0xcae5eb, { variance: 8 }), 0.92, 2.65, -0.45, hallwayGroup); // Gathered drape on right

  // Vanity Mirror & Wall Sconce on Back Subway Tile Wall
  voxBox(0.95, 1.65, 0.06, mat(0xc5dbe8, { roughness: 0.1 }), -0.55, 3.6, -2.42, hallwayGroup);
  voxBox(1.05, 1.75, 0.04, brassMat, -0.55, 3.6, -2.44, hallwayGroup);
  const bathSconce = voxCyl(0.18, 0.28, 0.45, 8, mat(0xfff2c6, { emissive: 0xffaa33, emissiveIntensity: 1.6, grain: false }), 0.35, 4.9, -2.35, hallwayGroup);
  lampBulbs.push(bathSconce.material);
  addAptWarmLight(-2.6, 5.2, -12.1, 0.85, 8.5); // Warm interior bathroom light!

  // HOLLOW White Door Frame & Transom (Replaces solid block so doorway & transom are wide open!)
  const transGlassMat = new THREE.MeshStandardMaterial({
    color: 0x8eb8d4, transparent: true, opacity: 0.32, roughness: 0.15, depthWrite: false
  });
  // Left & Right vertical door jambs
  voxBox(0.24, 7.6, 0.50, whiteTrimMat, -1.28, 3.8, 0.0, hallwayGroup);
  voxBox(0.24, 7.6, 0.50, whiteTrimMat, 1.28, 3.8, 0.0, hallwayGroup);
  // Horizontal transom bar above doorway (at y = 5.95) & top lintel (at y = 7.48)
  voxBox(2.32, 0.22, 0.50, whiteTrimMat, 0.0, 5.95, 0.0, hallwayGroup);
  voxBox(2.80, 0.24, 0.50, whiteTrimMat, 0.0, 7.48, 0.0, hallwayGroup);
  // Clear Transom Window Glass & Cross Muntin (y = 6.06 to 7.36)
  voxBox(2.30, 1.28, 0.10, transGlassMat, 0.0, 6.71, 0.0, hallwayGroup, false);
  voxBox(0.10, 1.28, 0.24, whiteTrimMat, 0.0, 6.71, 0.0, hallwayGroup);
  // Upper Purple Wall Header above door frame (y = 7.60 to 8.80) & Top Crown Molding
  voxBox(2.80, 1.20, 0.55, purpleWallMat, 0.0, 8.20, 0.0, hallwayGroup);
  voxBox(3.00, 0.48, 0.95, whiteTrimMat, 0.0, 8.95, 0.0, hallwayGroup);

  // Teal Bathroom Door — Swung Ajar inward to the left so the bathtub & rubber duckie are clearly visible!
  const ajarDoor = new THREE.Group();
  ajarDoor.position.set(-1.14, 0, -0.08);
  ajarDoor.rotation.y = -0.88; // Swung inward into the bathroom
  voxBox(2.15, 5.82, 0.20, tealDoorMat, 1.07, 2.91, 0, ajarDoor);
  // Recessed panels on teal door
  voxBox(1.65, 2.15, 0.24, mat(0x11564d), 1.07, 4.15, 0, ajarDoor);
  voxBox(1.65, 2.15, 0.24, mat(0x11564d), 1.07, 1.55, 0, ajarDoor);
  // Brass doorknob on both sides
  voxBox(0.16, 0.16, 0.34, brassMat, 1.92, 2.85, 0, ajarDoor);
  hallwayGroup.add(ajarDoor);

  // Exterior hallway return wall & warm sconce (at rel x = -1.53 -> world x = -4.33, width 0.26 -> -4.46 to -4.20, zero overlap with walnut post!)
  voxBox(0.26, 8.8, 1.54, purpleWallMat, -1.53, 4.4, 0.78, hallwayGroup);
  const hallSconce = voxCyl(0.22, 0.32, 0.52, 8, mat(0xfff2c6, { emissive: 0xffaa33, emissiveIntensity: 1.5, grain: false }), -1.12, 6.2, 0.72, hallwayGroup);
  lampBulbs.push(hallSconce.material);
  addAptWarmLight(-2.8, 6.8, -9.8, 0.65, 10.0);

  tagInteractive(hallwayGroup, {
    type: 'bathroom',
    message: '🛁 Monica 的卫生间 · 发现钱德勒最爱泡澡的小黄鸭！🐥 "What is so wrong with a grown man taking a bath?!"'
  });
  scene.add(hallwayGroup);

  // ==================== 6. BACK-RIGHT RAISED WINDOW ALCOVE (x: -1.2 to 15.0, z: -10.8 to -4.8) ====================
  const windowAlcove = new THREE.Group();
  windowAlcove.position.set(6.9, 0.65, -10.8);

  // Open Back Purple Wall Cutout (Clean openings for NYC Window & Balcony Door!)
  // Left wall section (from rel x = -8.1 to -4.7, width 3.4)
  voxBox(3.4, 8.8, 0.72, purpleWallMat, -6.4, 4.4, 0, windowAlcove);
  // Top wall header above window (rel x = -4.7 to +4.9, width 9.6, height 1.5, y = 7.3 to 8.8)
  voxBox(9.6, 1.5, 0.72, purpleWallMat, 0.1, 8.05, 0, windowAlcove);
  // Bottom wall below window sill (rel x = -4.7 to +4.9, width 9.6, height 1.9, y = 0 to 1.9)
  voxBox(9.6, 1.9, 0.72, purpleWallMat, 0.1, 0.95, 0, windowAlcove);
  // Top wall header above Balcony Door (rel x = 4.9 to 8.1, width 3.2, height 1.5, y = 7.3 to 8.8)
  voxBox(3.2, 1.5, 0.72, purpleWallMat, 6.5, 8.05, 0, windowAlcove);
  // Vertical column between window and balcony door (rel x = 4.9 to 5.2)
  voxBox(0.4, 7.3, 0.72, purpleWallMat, 5.0, 3.65, 0, windowAlcove);
  // Right outer edge column (rel x = 7.7 to 8.1)
  voxBox(0.6, 7.3, 0.72, purpleWallMat, 7.8, 3.65, 0, windowAlcove);

  // Crown molding along the top of the entire back wall
  voxBox(16.4, 0.48, 0.95, whiteTrimMat, 0, 8.95, 0, windowAlcove);

  // Large Black-Grid Bay Window Glass
  const winGlassMat = new THREE.MeshStandardMaterial({
    color: 0x8eb8d4, transparent: true, opacity: 0.22, roughness: 0.15, depthWrite: false
  });

  // Authentic Balcony Door (阳台的门 · centered at rel x = 6.4, world x = 13.3)
  const balconyDoorGroup = new THREE.Group();
  balconyDoorGroup.position.set(6.4, 0, 0);
  // Hollow White Door Frame Casing (Left/Right jambs, transom bar, top lintel)
  voxBox(0.22, 7.35, 0.82, whiteTrimMat, -1.08, 3.67, 0.05, balconyDoorGroup);
  voxBox(0.22, 7.35, 0.82, whiteTrimMat, 1.08, 3.67, 0.05, balconyDoorGroup);
  voxBox(2.38, 0.24, 0.82, whiteTrimMat, 0, 7.23, 0.05, balconyDoorGroup);
  voxBox(1.96, 0.22, 0.82, whiteTrimMat, 0, 5.36, 0.05, balconyDoorGroup);

  // Rectangular Transom Window above door (亮子采光窗 · open and transparent!)
  voxBox(1.92, 1.64, 0.12, winGlassMat, 0, 6.30, 0.08, balconyDoorGroup, false);
  voxBox(1.92, 0.10, 0.32, whiteTrimMat, 0, 6.30, 0.08, balconyDoorGroup);
  voxBox(0.10, 1.64, 0.32, whiteTrimMat, 0, 6.30, 0.08, balconyDoorGroup);

  // Pivoting Purple Paneled Door Leaf (hinge on left jamb at x = -0.98)
  const balcDoorMat = mat(0x78568c, { variance: 10 });
  const balcDoorPivot = new THREE.Group();
  balcDoorPivot.position.set(-0.98, 0, 0.08);
  voxBox(1.95, 5.25, 0.46, balcDoorMat, 0.98, 2.62, 0, balcDoorPivot);
  // Recessed upper & lower molded panels on door face
  voxBox(1.55, 2.05, 0.10, mat(0x654378), 0.98, 3.85, 0.26, balcDoorPivot);
  voxBox(1.55, 2.05, 0.10, mat(0x654378), 0.98, 1.45, 0.26, balcDoorPivot);
  // Polished Brass Knob & Lock Plate
  voxBox(0.16, 0.16, 0.25, brassMat, 1.70, 2.6, 0.28, balcDoorPivot);
  voxBox(0.10, 0.42, 0.08, brassMat, 1.70, 2.6, 0.25, balcDoorPivot);
  balconyDoorGroup.add(balcDoorPivot);

  const balcDoorData = {
    pivot: balcDoorPivot,
    isOpen: false,
    openAngle: -1.35,
    closeAngle: 0,
    currentAngle: 0,
    targetAngle: 0,
    toggle() {
      this.isOpen = !this.isOpen;
      this.targetAngle = this.isOpen ? this.openAngle : this.closeAngle;
      SoundEngine.playSFX('door');
      flash(this.isOpen ? '🚪 阳台门推开！通往曼哈顿消防梯露台！' : '🚪 阳台门已关上。');
    }
  };
  animatedDoors.push(balcDoorData);

  tagInteractive(balcDoorPivot, {
    type: 'animated_door',
    door: balcDoorData,
    scenario: 'ugly_naked',
    message: '🚪 阳台门 · 通往曼哈顿消防梯露台！老友们曾在这里用长筷子戳对面的丑裸男 🥢'
  });
  windowAlcove.add(balconyDoorGroup);

  // Exterior Manhattan Fire Escape Platform & Iron Railing (消防梯露台与黑色铁艺护栏)
  const fireEscape = new THREE.Group();
  fireEscape.position.set(0.1, 0, -0.65);
  // Iron platform deck
  voxBox(14.2, 0.18, 1.6, 0x181a1d, 0, 0.09, 0, fireEscape);
  // Handrails
  voxBox(14.2, 0.14, 0.14, 0x181a1d, 0, 2.2, -0.75, fireEscape);
  voxBox(14.2, 0.14, 0.14, 0x181a1d, 0, 0.35, -0.75, fireEscape);
  for (let bx = -6.8; bx <= 6.8; bx += 0.85) {
    voxBox(0.08, 1.85, 0.08, 0x181a1d, bx, 1.25, -0.75, fireEscape);
  }
  // Side Railings
  [-7.0, 7.0].forEach(sx => {
    voxBox(0.14, 0.14, 1.6, 0x181a1d, sx, 2.2, 0, fireEscape);
    voxBox(0.14, 0.14, 1.6, 0x181a1d, sx, 0.35, 0, fireEscape);
    voxBox(0.08, 1.85, 0.08, 0x181a1d, sx, 1.25, -0.3, fireEscape);
    voxBox(0.08, 1.85, 0.08, 0x181a1d, sx, 1.25, 0.3, fireEscape);
  });
  // Fire Escape Vertical Emergency Ladder
  const ladderX = -5.8;
  voxBox(0.10, 8.2, 0.10, 0x181a1d, ladderX - 0.5, 4.1, -0.65, fireEscape);
  voxBox(0.10, 8.2, 0.10, 0x181a1d, ladderX + 0.5, 4.1, -0.65, fireEscape);
  for (let ly = 0.6; ly <= 8.0; ly += 0.65) {
    voxBox(1.0, 0.08, 0.08, 0x181a1d, ladderX, ly, -0.65, fireEscape);
  }

  // Cute Voxel Pigeon perched on the Fire Escape Railing (曼哈顿常客小鸽子 🐦)
  const pigeonGroup = new THREE.Group();
  pigeonGroup.position.set(2.2, 2.27, -0.75);
  // Pigeon body
  voxBox(0.24, 0.22, 0.36, 0x6e7a85, 0, 0.14, 0, pigeonGroup);
  // Iridescent purple & teal neck collar
  voxBox(0.22, 0.18, 0.18, 0x583e6b, 0, 0.22, 0.12, pigeonGroup);
  voxBox(0.23, 0.08, 0.19, 0x24624b, 0, 0.30, 0.12, pigeonGroup);
  // Tail feathers slanting downward
  const pTail = voxBox(0.16, 0.05, 0.22, 0x333b44, 0, 0.15, -0.22, pigeonGroup);
  pTail.rotation.x = -0.28;
  // Pink voxel feet clasping railing
  voxBox(0.05, 0.10, 0.08, 0xdb7870, -0.06, 0.02, 0, pigeonGroup);
  voxBox(0.05, 0.10, 0.08, 0xdb7870, 0.06, 0.02, 0, pigeonGroup);

  // Animated pigeon head (pivot at neck for lifelike bobs & rail pecking)
  const pigeonHead = new THREE.Group();
  pigeonHead.position.set(0, 0.34, 0.14);
  voxBox(0.18, 0.18, 0.18, 0x7c8a96, 0, 0.08, 0, pigeonHead); // Head
  voxBox(0.04, 0.04, 0.04, 0x111111, -0.10, 0.10, 0.04, pigeonHead); // Left eye
  voxBox(0.04, 0.04, 0.04, 0x111111, 0.10, 0.10, 0.04, pigeonHead);  // Right eye
  voxBox(0.06, 0.05, 0.10, 0xeb9578, 0, 0.07, 0.13, pigeonHead);      // Peach beak
  pigeonGroup.add(pigeonHead);

  // Animated wings (flapping on click or idle flutter)
  const pLeftWing = new THREE.Group();
  pLeftWing.position.set(-0.13, 0.18, 0);
  voxBox(0.06, 0.18, 0.32, 0x47525d, 0, -0.04, 0, pLeftWing);
  voxBox(0.07, 0.04, 0.24, 0x1a1e22, 0, -0.04, 0, pLeftWing); // Black wing bar
  pigeonGroup.add(pLeftWing);

  const pRightWing = new THREE.Group();
  pRightWing.position.set(0.13, 0.18, 0);
  voxBox(0.06, 0.18, 0.32, 0x47525d, 0, -0.04, 0, pRightWing);
  voxBox(0.07, 0.04, 0.24, 0x1a1e22, 0, -0.04, 0, pRightWing);
  pigeonGroup.add(pRightWing);

  animatedPigeon.group = pigeonGroup;
  animatedPigeon.head = pigeonHead;
  animatedPigeon.leftWing = pLeftWing;
  animatedPigeon.rightWing = pRightWing;

  tagInteractive(pigeonGroup, {
    type: 'pigeon',
    message: '🐦 曼哈顿常客小鸽子咕咕！"Hey, don\'t touch my breadcrumbs!"'
  });
  fireEscape.add(pigeonGroup);
  windowAlcove.add(fireEscape);

  // Manhattan Lower Street & Roadway (visible through bay window below fire escape)
  const streetGroup = new THREE.Group();
  streetGroup.position.set(0.1, -0.15, -1.85);
  // Dark asphalt roadway
  voxBox(28.0, 0.20, 2.4, mat(0x23272d, { roughness: 0.9 }), 0, 0, 0, streetGroup);
  // Sidewalk concrete curb
  voxBox(28.0, 0.22, 0.45, mat(0x7a828e, { roughness: 0.85 }), 0, 0.08, 1.15, streetGroup);
  // White dashed lane divider markings
  for (let rx = -12.0; rx <= 12.0; rx += 3.2) {
    voxBox(1.6, 0.02, 0.14, 0xededeb, rx, 0.11, 0, streetGroup);
  }
  windowAlcove.add(streetGroup);

  // Iconic Animated NYC Yellow Cab (经典纽约黄色计程车 🚕)
  const cabGroup = new THREE.Group();
  cabGroup.position.set(animatedYellowCab.x, -0.06, -1.85);

  const taxiYellowMat = mat(0xf2b90c, { roughness: 0.35, metalness: 0.1 });
  const darkGlassMat = mat(0x283848, { roughness: 0.15, metalness: 0.35 });
  const chromeMat = mat(0xd4d8dc, { metalness: 0.85, roughness: 0.15 });
  const tireMat = mat(0x1a1a1a, { roughness: 0.9 });
  const hubMat = mat(0xcccccc, { roughness: 0.2, metalness: 0.8 });

  // Lower chassis & Main yellow body
  voxBox(3.4, 0.28, 1.55, 0x181818, 0, 0.24, 0, cabGroup);
  voxBox(3.4, 0.52, 1.58, taxiYellowMat, 0, 0.58, 0, cabGroup);

  // Black and white checkerboard side stripes
  voxBox(3.2, 0.15, 0.04, mat(0xffffff, { map: PixelTextures.taxiChecker() }), 0, 0.68, 0.80, cabGroup);
  voxBox(3.2, 0.15, 0.04, mat(0xffffff, { map: PixelTextures.taxiChecker() }), 0, 0.68, -0.80, cabGroup);

  // Cabin greenhouse with dark glass
  voxBox(1.95, 0.50, 1.44, darkGlassMat, -0.15, 1.04, 0, cabGroup);
  voxBox(1.85, 0.10, 1.48, taxiYellowMat, -0.15, 1.32, 0, cabGroup); // Yellow roof

  // Rooftop glowing "TAXI" sign
  const cabSign = voxBox(0.68, 0.24, 0.34, mat(0xffffff, {
    map: PixelTextures.taxiSign(),
    emissive: 0xffe680,
    emissiveIntensity: 0.8
  }), -0.15, 1.48, 0, cabGroup);
  lampBulbs.push(cabSign.material);

  // Chrome bumpers & front radiator grille
  voxBox(0.18, 0.20, 1.68, chromeMat, 1.72, 0.38, 0, cabGroup);
  voxBox(0.18, 0.20, 1.68, chromeMat, -1.72, 0.38, 0, cabGroup);
  voxBox(0.12, 0.32, 1.05, chromeMat, 1.71, 0.64, 0, cabGroup);

  // Glowing headlights with forward beam
  const hlMat = mat(0xfffee6, { emissive: 0xffffbb, emissiveIntensity: 1.8, grain: false });
  voxBox(0.14, 0.14, 0.18, hlMat, 1.71, 0.64, 0.58, cabGroup);
  voxBox(0.14, 0.14, 0.18, hlMat, 1.71, 0.64, -0.58, cabGroup);
  lampBulbs.push(hlMat);
  const cabFrontSpot = new THREE.PointLight(0xfffae0, 0.85, 10.5);
  cabFrontSpot.position.set(2.4, 0.65, 0);
  cabGroup.add(cabFrontSpot);
  animatedYellowCab.frontSpot = cabFrontSpot;

  // Glowing red taillights
  const tlMat = mat(0xff2222, { emissive: 0xff1111, emissiveIntensity: 1.6, grain: false });
  voxBox(0.14, 0.12, 0.16, tlMat, -1.71, 0.64, 0.58, cabGroup);
  voxBox(0.14, 0.12, 0.16, tlMat, -1.71, 0.64, -0.58, cabGroup);
  lampBulbs.push(tlMat);

  // 4 Wheels
  animatedYellowCab.wheels = [];
  [
    [1.1, 0.82], [-1.1, 0.82], [1.1, -0.82], [-1.1, -0.82]
  ].forEach(([wx, wz]) => {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(wx, 0.30, wz);
    const tire = voxCyl(0.30, 0.30, 0.24, 10, tireMat, 0, 0, 0, wheelGroup);
    tire.rotation.x = Math.PI / 2;
    const hub = voxCyl(0.16, 0.16, 0.26, 8, hubMat, 0, 0, 0, wheelGroup);
    hub.rotation.x = Math.PI / 2;
    cabGroup.add(wheelGroup);
    animatedYellowCab.wheels.push(wheelGroup);
  });

  animatedYellowCab.group = cabGroup;
  tagInteractive(cabGroup, {
    type: 'taxi',
    message: '🚕 哔哔——！纽约黄色计程车呼啸穿梭在西村街头！"Hey, I\'m walkin\' here!"'
  });
  windowAlcove.add(cabGroup);

  // Exterior NYC Skyline Panoramic Backdrop Plane (Framed neatly behind fire escape & street!)
  const nycGeo = new THREE.PlaneGeometry(14.2, 7.0);
  const nycMat = new THREE.MeshBasicMaterial({
    map: PixelTextures.nycSkyline('studio'),
    depthWrite: false
  });
  nycBackdropMesh = new THREE.Mesh(nycGeo, nycMat);
  nycBackdropMesh.position.set(0.1, 4.6, -2.65);
  windowAlcove.add(nycBackdropMesh);

  // Large Black-Grid Bay Window (Centered at x = 7.0 in world)
  voxBox(9.6, 5.4, 0.12, winGlassMat, 0.1, 4.6, 0.42, windowAlcove, false);
  [-4.7, -2.35, 0.1, 2.45, 4.8].forEach(wx => {
    voxBox(0.18, 5.5, 0.48, 0x1a1c1e, wx, 4.6, 0.42, windowAlcove);
  });
  [1.9, 3.7, 5.5, 7.3].forEach(wy => {
    voxBox(9.7, 0.18, 0.48, 0x1a1c1e, 0.1, wy, 0.42, windowAlcove);
  });

  // Grand Cream-Yellow Floral Valance & Tied-Back Side Curtains
  voxBox(10.8, 1.35, 0.65, floralCurtainMat, 0.1, 7.65, 0.68, windowAlcove);
  voxBox(1.45, 6.4, 0.58, floralCurtainMat, -4.6, 4.2, 0.68, windowAlcove);
  voxBox(1.45, 6.4, 0.58, floralCurtainMat, 4.8, 4.2, 0.68, windowAlcove);

  // Window Sill Bench + Red Floral Cushion
  voxBox(9.6, 1.25, 1.6, 0xf5f0e6, 0.1, 0.62, 1.0, windowAlcove);
  voxBox(1.6, 0.85, 0.95, redFloralPillowMat, -3.4, 1.45, 1.1, windowAlcove);

  // Warm Ochre-Yellow Writing Desk + Books + Glowing Floral Table Lamp + Desk Chair
  const yellowDesk = new THREE.Group();
  yellowDesk.position.set(0.3, 0, 3.3);
  const deskMat = mat(0xe3a129, { variance: 10 });
  voxBox(4.4, 0.38, 1.85, deskMat, 0, 1.68, 0, yellowDesk);
  [[-1.95, -0.75], [1.95, -0.75], [-1.95, 0.75], [1.95, 0.75]].forEach(([lx, lz]) => {
    voxBox(0.22, 1.65, 0.22, deskMat, lx, 0.82, lz, yellowDesk);
  });
  voxBox(0.65, 0.72, 0.48, 0xfaf6f0, -1.35, 2.22, -0.25, yellowDesk);
  voxBox(0.22, 0.70, 0.48, 0xc92828, -0.95, 2.22, -0.25, yellowDesk);
  voxBox(0.75, 0.10, 0.62, 0xf2c12e, -0.15, 1.92, 0.1, yellowDesk);
  // Glowing Floral Table Lamp on Desk
  voxCyl(0.26, 0.32, 0.42, 8, 0xfaf6f0, 1.35, 2.08, -0.1, yellowDesk);
  const deskShade = voxCyl(0.38, 0.58, 0.75, 10, mat(0xfff0c4, {
    map: PixelTextures.floralCurtain(1, 1),
    emissive: 0xffaa33,
    emissiveIntensity: 1.35
  }), 1.35, 2.65, -0.1, yellowDesk);
  lampBulbs.push(deskShade.material);
  windowAlcove.add(yellowDesk);
  addAptWarmLight(8.5, 3.8, -7.5, 0.85, 12.0);

  // Wooden Desk Chair & Small Floral Rug on Platform
  const deskChair = new THREE.Group();
  deskChair.position.set(0.3, 0, 4.8);
  deskChair.rotation.y = Math.PI - 0.25;
  voxBox(1.18, 0.16, 1.18, 0xfaf6f0, 0, 0.96, 0, deskChair);
  voxBox(1.18, 0.95, 0.16, darkWalnutMat, 0, 1.52, -0.52, deskChair);
  [[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]].forEach(([lx, lz]) => {
    voxBox(0.14, 0.94, 0.14, darkWalnutMat, lx, 0.47, lz, deskChair);
  });
  windowAlcove.add(deskChair);
  voxBox(2.6, 0.06, 2.2, livingRugMat, 3.8, 0.04, 5.2, windowAlcove);

  // Cozy White Armchair with Blue Throw Pillow on Left of Platform (Ross sits here! x = 1.6 in world)
  const whiteArmchair = new THREE.Group();
  whiteArmchair.position.set(-5.3, 0, 3.6);
  whiteArmchair.rotation.y = 0.52;
  voxBox(2.1, 0.55, 1.95, 0xf7f5f0, 0, 0.55, 0, whiteArmchair);
  voxBox(1.95, 1.45, 0.42, 0xf7f5f0, 0, 1.42, -0.75, whiteArmchair);
  voxBox(0.32, 1.05, 1.9, darkWalnutMat, -0.92, 0.95, 0, whiteArmchair);
  voxBox(0.32, 1.05, 1.9, darkWalnutMat, 0.92, 0.95, 0, whiteArmchair);
  voxBox(1.05, 0.85, 0.35, 0x5c7ec9, 0, 1.25, -0.38, whiteArmchair);
  windowAlcove.add(whiteArmchair);
  tagInteractive(windowAlcove, { type: 'window', scenario: 'ugly_naked' });
  scene.add(windowAlcove);

  // ==================== 7. CENTER & RIGHT LIVING ROOM (EXPANSIVE 2/3 OF APARTMENT!) ====================
  // 7A) Large Cream Patterned Persian Area Rug (centered at x = 4.8, z = 1.8)
  voxBox(11.2, 0.08, 9.2, livingRugMat, 4.8, 0.25, 1.8);

  // 7B) Long White Fabric Sofa (Facing Right +X toward Coffee Table & TV! Located at x = -1.6, z = 1.8)
  const whiteSofa = new THREE.Group();
  whiteSofa.position.set(-1.6, 0.25, 1.8);
  whiteSofa.rotation.y = Math.PI / 2;
  const whiteFabricMat = mat(0xf6f4ee, { variance: 8 });
  voxBox(6.6, 0.62, 2.2, whiteFabricMat, 0, 0.42, 0, whiteSofa);
  voxBox(6.4, 1.65, 0.52, whiteFabricMat, 0, 1.45, -0.82, whiteSofa);
  [-2.0, 0, 2.0].forEach(cx => {
    voxBox(1.9, 0.28, 1.65, whiteFabricMat, cx, 0.86, 0.16, whiteSofa);
  });
  voxBox(0.65, 1.22, 2.22, whiteFabricMat, -3.0, 0.95, 0, whiteSofa);
  voxBox(0.65, 1.22, 2.22, whiteFabricMat, 3.0, 0.95, 0, whiteSofa);
  // Red floral throw pillows & plaid throw blanket
  voxBox(1.15, 0.92, 0.38, redFloralPillowMat, -1.8, 1.38, -0.38, whiteSofa);
  voxBox(1.15, 0.92, 0.38, redFloralPillowMat, 1.7, 1.38, -0.38, whiteSofa);
  voxBox(1.65, 0.14, 2.28, redPlaidMat, -2.1, 1.72, -0.45, whiteSofa);
  scene.add(whiteSofa);

  // 7C) End Table Behind Sofa with Red-and-White Floral Lamp (at x = -1.6, z = -2.2)
  const backEndTable = new THREE.Group();
  backEndTable.position.set(-1.6, 0.25, -2.2);
  voxBox(1.7, 1.45, 1.7, 0x1e2022, 0, 0.72, 0, backEndTable);
  voxCyl(0.28, 0.34, 0.42, 8, 0xfaf6f0, 0, 1.65, 0, backEndTable);
  const redLampShade = voxCyl(0.42, 0.65, 0.82, 10, mat(0xffffff, {
    map: PixelTextures.redFloralPillow(),
    emissive: 0xff7b2e,
    emissiveIntensity: 1.25
  }), 0, 2.22, 0, backEndTable);
  lampBulbs.push(redLampShade.material);
  scene.add(backEndTable);
  addAptWarmLight(-1.6, 3.2, -2.2, 0.78, 11.0);

  // 7C2) Monica's Iconic Arched Brass Floor Lamp (拱形铜制落地灯 · 弧形金属杆伸向沙发与茶几上方)
  const archedLamp = new THREE.Group();
  archedLamp.position.set(0.6, 0.25, -2.2);
  voxCyl(0.65, 0.72, 0.18, 12, brassMat, 0, 0.09, 0, archedLamp); // Heavy circular brass base
  voxCyl(0.06, 0.06, 4.2, 8, brassMat, 0, 2.18, 0, archedLamp);   // Vertical stem
  const arch1 = voxCyl(0.06, 0.06, 2.2, 8, brassMat, 0.2, 4.8, 0.35, archedLamp);
  arch1.rotation.x = 0.42;
  const arch2 = voxCyl(0.06, 0.06, 1.8, 8, brassMat, 0.4, 5.85, 0.95, archedLamp);
  arch2.rotation.x = 0.85;
  const arch3 = voxCyl(0.06, 0.06, 0.9, 8, brassMat, 0.4, 6.05, 1.55, archedLamp);
  arch3.rotation.x = 1.45;
  voxCyl(0.68, 0.32, 0.46, 12, brassMat, 0.4, 5.45, 1.85, archedLamp); // Brass dome shade
  const floorBulb = voxCyl(0.24, 0.24, 0.28, 8, mat(0xfffbe6, { emissive: 0xffaa33, emissiveIntensity: 2.0, grain: false }), 0.4, 5.30, 1.85, archedLamp);
  lampBulbs.push(floorBulb.material);
  const floorLight = new THREE.PointLight(0xffa43b, 0.85, 12.0);
  floorLight.position.set(0.4, 5.2, 1.85);
  archedLamp.add(floorLight);
  warmPointLights.push(floorLight);
  tagInteractive(archedLamp, {
    type: 'lamp',
    message: '💡 Monica 的经典拱形铜制落地灯 · 为温暖的客厅洒下琥珀色光晕'
  });
  scene.add(archedLamp);

  // 7D) Tiered Grey Side Table in front of Sofa with Magazines (at x = -1.6, z = 5.8)
  const frontSideTable = new THREE.Group();
  frontSideTable.position.set(-1.6, 0.25, 5.8);
  const greyWoodMat = mat(0x9a9c9e, { variance: 10 });
  voxBox(1.85, 0.16, 1.85, greyWoodMat, 0, 1.42, 0, frontSideTable);
  voxBox(1.65, 0.14, 1.65, greyWoodMat, 0, 0.52, 0, frontSideTable);
  [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]].forEach(([lx, lz]) => {
    voxBox(0.16, 1.42, 0.16, greyWoodMat, lx, 0.71, lz, frontSideTable);
  });
  const m1 = voxBox(0.85, 0.95, 0.16, 0x2b68b8, -0.15, 1.92, 0, frontSideTable);
  m1.rotation.z = 0.25;
  const m2 = voxBox(0.85, 0.92, 0.16, 0xd9453b, 0.25, 1.90, 0.15, frontSideTable);
  m2.rotation.z = -0.22;
  scene.add(frontSideTable);

  // 7E) Square Light-Oak Coffee Table in Center of Living Room (x = 4.2, z = 1.8)
  const aptCoffeeTable = new THREE.Group();
  aptCoffeeTable.position.set(4.2, 0.25, 1.8);
  const lightOakMat = mat(0xd8b480, { variance: 10 });
  voxBox(3.6, 0.20, 3.4, lightOakMat, 0, 1.18, 0, aptCoffeeTable);
  voxBox(3.3, 0.14, 3.1, lightOakMat, 0, 0.38, 0, aptCoffeeTable);
  [[-1.6, -1.5], [1.6, -1.5], [-1.6, 1.5], [1.6, 1.5]].forEach(([lx, lz]) => {
    voxBox(0.20, 1.18, 0.20, lightOakMat, lx, 0.59, lz, aptCoffeeTable);
  });
  // Open book & ceramic mugs
  voxBox(0.95, 0.10, 1.15, 0x2b62a8, -0.45, 1.32, 0.45, aptCoffeeTable).rotation.y = 0.35;
  voxCyl(0.28, 0.24, 0.06, 8, 0x222426, -0.65, 1.31, -0.55, aptCoffeeTable);
  voxCyl(0.18, 0.15, 0.28, 8, 0x3b2a1e, -0.65, 1.46, -0.55, aptCoffeeTable);
  voxCyl(0.28, 0.24, 0.06, 8, 0x222426, 0.65, 1.31, -0.35, aptCoffeeTable);
  voxCyl(0.18, 0.15, 0.28, 8, 0x3b2a1e, 0.65, 1.46, -0.35, aptCoffeeTable);
  tagInteractive(aptCoffeeTable, { type: 'coffee', scenario: 'trivia' });
  scene.add(aptCoffeeTable);

  // 7F) Mustard-Gold Plush Armchair with Blue Pillow & Blanket (Chandler's seat at x = 4.5, z = -2.0)
  const mustardChair = new THREE.Group();
  mustardChair.position.set(4.5, 0.25, -2.0);
  mustardChair.rotation.y = -0.22;
  const mustardMat = mat(0xc4923b, { variance: 14 });
  voxBox(2.65, 0.62, 2.25, mustardMat, 0, 0.42, 0, mustardChair);
  voxBox(2.45, 1.55, 0.55, mustardMat, 0, 1.42, -0.82, mustardChair);
  voxBox(0.58, 1.18, 2.25, mustardMat, -1.08, 0.92, 0, mustardChair);
  voxBox(0.58, 1.18, 2.25, mustardMat, 1.08, 0.92, 0, mustardChair);
  voxBox(1.18, 0.88, 0.36, 0x587ec9, 0.1, 1.25, -0.38, mustardChair);
  voxBox(0.72, 0.68, 1.65, mat(0xffffff, { map: PixelTextures.stripedCurtain() }), -1.12, 1.25, 0.25, mustardChair);
  scene.add(mustardChair);

  // 7G) Foreground Dark-Walnut Long Bench with Woven Runner & Books (at x = 4.2, z = 6.6)
  const frontBench = new THREE.Group();
  frontBench.position.set(4.2, 0.25, 6.6);
  voxBox(6.8, 0.22, 1.65, darkWalnutMat, 0, 1.12, 0, frontBench);
  voxBox(6.4, 0.16, 1.35, darkWalnutMat, 0, 0.35, 0, frontBench);
  [[-3.0, -0.65], [3.0, -0.65], [-3.0, 0.65], [3.0, 0.65]].forEach(([lx, lz]) => {
    voxBox(0.22, 1.12, 0.22, darkWalnutMat, lx, 0.56, lz, frontBench);
  });
  voxBox(6.88, 0.06, 1.25, mat(0xffffff, { map: PixelTextures.stripedCurtain() }), 0, 1.25, 0, frontBench);
  voxBox(1.15, 0.28, 0.95, 0xf2e8c9, -1.35, 1.42, 0, frontBench).rotation.y = 0.38;
  voxBox(1.12, 0.32, 0.92, 0xe8b427, 1.75, 1.44, 0.05, frontBench).rotation.y = -0.25;
  scene.add(frontBench);

  // ==================== 8. RIGHT LAVENDER WALL (x = 15.0, z: -10.8 to +8.8 -> length 19.6) ====================
  const rightWall = new THREE.Group();
  rightWall.position.set(15.0, 0.24, -1.0);
  voxBox(0.75, 9.2, 19.6, purpleWallMat, 0, 4.6, 0, rightWall);
  voxBox(0.95, 0.48, 19.8, whiteTrimMat, 0, 9.35, 0, rightWall);

  // Monica's Bedroom Door (z = -5.4 within rightWall -> world z = -6.55)
  voxBox(0.88, 7.4, 3.2, purpleDoorMat, -0.1, 4.1, -5.4, rightWall);
  voxBox(0.22, 0.22, 0.22, brassMat, -0.58, 3.6, -4.1, rightWall);

  // 3 Small Framed Photos + Iconic French Vintage Poster ("Jouets")
  [5.8, 4.4, 3.0].forEach(fy => {
    voxBox(0.18, 0.95, 0.85, 0x5c3d24, -0.42, fy, -2.4, rightWall);
    voxBox(0.20, 0.68, 0.58, 0xe8dfc8, -0.45, fy, -2.4, rightWall);
  });
  // Large Gold-Framed French Poster (world z = 1.25)
  voxBox(0.22, 4.4, 3.8, 0xb89648, -0.42, 5.2, 2.4, rightWall);
  voxBox(0.24, 3.9, 3.3, mat(0xffffff, { map: PixelTextures.frenchPoster() }), -0.46, 5.2, 2.4, rightWall);

  // Glowing Wall Sconce
  const rightSconce = voxCyl(0.32, 0.52, 0.72, 8, mat(0xffebb3, {
    emissive: 0xff9d2e,
    emissiveIntensity: 1.5,
    grain: false
  }), -0.85, 6.4, 4.8, rightWall);
  lampBulbs.push(rightSconce.material);
  addAptWarmLight(13.8, 6.6, 3.6, 0.82, 12.0);

  // Warm Wood TV Cabinet + Retro CRT TV (Facing the White Sofa! at world z = 2.4)
  const tvStand = new THREE.Group();
  tvStand.position.set(-1.55, 0.0, 2.4);
  voxBox(1.85, 1.85, 3.8, honeyWoodMat, 0, 0.92, 0, tvStand);
  voxBox(1.35, 1.65, 2.2, 0x1c1e20, 0.05, 2.65, -0.2, tvStand);
  voxBox(0.12, 1.32, 1.85, 0x2e3842, -0.60, 2.65, -0.2, tvStand);
  rightWall.add(tvStand);

  // Potted Monstera Plant in Gold Planter + Round Mat
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-1.8, 0.0, 6.0);
  voxCyl(0.52, 0.38, 1.15, 10, brassMat, 0, 0.58, 0, plantGroup);
  [
    [-0.65, 2.0, -0.4, 0.35], [0.45, 2.35, -0.5, -0.25],
    [-0.45, 1.65, 0.55, 0.42], [0.55, 1.85, 0.45, -0.35], [0, 2.55, 0.1, 0.1]
  ].forEach(([lx, ly, lz, lrot]) => {
    voxCyl(0.05, 0.05, 1.2, 6, 0x3b6e28, lx * 0.5, ly - 0.5, lz * 0.5, plantGroup);
    const leaf = voxBox(0.95, 0.12, 0.78, 0x4e8c35, lx, ly, lz, plantGroup);
    leaf.rotation.z = lrot;
    voxBox(0.65, 0.14, 0.48, 0x8cc468, lx, ly + 0.02, lz, plantGroup).rotation.z = lrot;
  });
  rightWall.add(plantGroup);
  voxCyl(1.35, 1.35, 0.06, 14, livingRugMat, -1.6, 0.04, 7.8, rightWall);
  scene.add(rightWall);

  scene = _prevScene;
  optimizeStaticDioramaMeshes(monicaDioramaGroup, 'Apartments4F');
}

// Lazy-build 4th-Floor Dual Apartments either during idle frames or immediately on demand
function ensureMonicaDioramaBuilt() {
  if (isMonicaDioramaBuilt) return;
  isMonicaDioramaBuilt = true;
  try {
    buildMonicaApartmentDiorama();
    if (typeof syncAtmosphereToCurrentTime === 'function') {
      syncAtmosphereToCurrentTime(false);
    }
  } catch (err) {
    console.error('buildMonicaApartmentDiorama error:', err);
  }
}
