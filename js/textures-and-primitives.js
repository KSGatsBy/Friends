// ==================== FINE-GRAINED MAGICAVOXEL PIXEL TEXTURES ====================
const PixelTextures = {
  _cache: {},
  createCanvas(w, h, drawFn, repeatX = 1, repeatY = 1) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    if (repeatX > 1 || repeatY > 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    return tex;
  },

  // Stippled / Dithered Voxel Surface (gives that crisp MagicaVoxel micro-block feel!)
  voxelGrain(baseHex, variance = 14, rx = 2, ry = 2) {
    const key = `${baseHex}_${variance}_${rx}_${ry}`;
    if (this._cache[key]) return this._cache[key];
    const col = new THREE.Color(baseHex);
    const r0 = Math.round(col.r * 255);
    const g0 = Math.round(col.g * 255);
    const b0 = Math.round(col.b * 255);

    const tex = this.createCanvas(16, 16, (ctx) => {
      for (let x = 0; x < 16; x++) {
        for (let y = 0; y < 16; y++) {
          const hash = ((x * 37 + y * 17) % 7) - 3;
          const d = Math.round((hash / 3) * variance);
          const r = Math.min(255, Math.max(0, r0 + d));
          const g = Math.min(255, Math.max(0, g0 + d));
          const b = Math.min(255, Math.max(0, b0 + d));
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }, rx, ry);
    this._cache[key] = tex;
    return tex;
  },

  slateFloor(rx = 10, ry = 8) {
    return this.createCanvas(32, 32, (ctx) => {
      ctx.fillStyle = '#5c605a';
      ctx.fillRect(0, 0, 32, 32);
      const tones = ['#555953', '#626660', '#585c56', '#666a64'];
      for (let x = 0; x < 32; x += 2) {
        for (let y = 0; y < 32; y += 2) {
          ctx.fillStyle = tones[((x * 7 + y * 13) % tones.length)];
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }, rx, ry);
  },

  greenMarble(rx = 4, ry = 2) {
    return this.createCanvas(32, 32, (ctx) => {
      ctx.fillStyle = '#758574';
      ctx.fillRect(0, 0, 32, 32);
      const veins = ['#596959', '#93a38f', '#b5c2ae', '#4a574a'];
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = veins[i % veins.length];
        const vx = (i * 11) % 30;
        const vy = (i * 7) % 30;
        ctx.fillRect(vx, vy, 4, 1);
        ctx.fillRect(vx + 1, vy + 1, 3, 1);
      }
    }, rx, ry);
  },

  runnerRug() {
    return this.createCanvas(48, 64, (ctx, w, h) => {
      ctx.fillStyle = '#dfd0b8';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#69221f';
      ctx.lineWidth = 3;
      ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.fillStyle = '#8c2d22';
      ctx.fillRect(7, 7, w - 14, h - 14);
      ctx.strokeStyle = '#e0c699';
      ctx.lineWidth = 1;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      for (let x = 13; x < w - 13; x += 6) {
        for (let y = 13; y < h - 13; y += 6) {
          ctx.fillStyle = (x + y) % 12 === 0 ? '#2b211e' : '#d99b52';
          ctx.fillRect(x, y, 3, 3);
        }
      }
    });
  },

  floralCushion() {
    return this.createCanvas(16, 16, (ctx) => {
      ctx.fillStyle = '#dfc8ab';
      ctx.fillRect(0, 0, 16, 16);
      [[2,2,'#c95b48'],[9,3,'#6b8c5e'],[5,9,'#d48846'],[11,11,'#c95b48'],[3,13,'#6b8c5e']].forEach(([x,y,c]) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 3, 3);
      });
    }, 2, 2);
  },

  woodPlanks(rx = 8, ry = 8) {
    return this.createCanvas(32, 32, (ctx) => {
      const tones = ['#5a3b26', '#523522', '#63422b', '#4b301e'];
      for (let row = 0; row < 4; row++) {
        ctx.fillStyle = tones[row % tones.length];
        ctx.fillRect(0, row * 8, 32, 7);
        ctx.fillStyle = '#382214';
        ctx.fillRect(0, row * 8 + 7, 32, 1);
        ctx.fillRect((row * 11) % 32, row * 8, 1, 8);
        // Subtle voxel grain dots
        ctx.fillStyle = 'rgba(255,220,180,0.06)';
        for (let x = 0; x < 32; x += 3) {
          ctx.fillRect(x, row * 8 + (x % 5), 2, 1);
        }
      }
    }, rx, ry);
  },

  brick(rx = 4, ry = 3) {
    return this.createCanvas(32, 32, (ctx) => {
      ctx.fillStyle = '#cdb29e';
      ctx.fillRect(0, 0, 32, 32);
      const colors = ['#9e362b', '#b24032', '#872a20', '#ba4a3a'];
      for (let row = 0; row < 4; row++) {
        const y = row * 8;
        const offset = (row % 2) * 8;
        for (let col = -1; col < 3; col++) {
          ctx.fillStyle = colors[(row + col + 4) % colors.length];
          ctx.fillRect(col * 16 + offset + 1, y + 1, 14, 6);
          ctx.fillStyle = 'rgba(255,230,200,0.14)';
          ctx.fillRect(col * 16 + offset + 1, y + 1, 14, 1);
        }
      }
    }, rx, ry);
  },

  persianRug() {
    return this.createCanvas(64, 48, (ctx, w, h) => {
      ctx.fillStyle = '#dfd0b8';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#69221f';
      ctx.fillRect(3, 3, w - 6, h - 6);
      ctx.strokeStyle = '#d9ac5e';
      ctx.lineWidth = 2;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#401615';
      ctx.fillRect(10, 10, w - 20, h - 20);
      for (let x = 13; x < w - 13; x += 6) {
        for (let y = 12; y < h - 12; y += 6) {
          ctx.fillStyle = '#d4a259';
          ctx.fillRect(x, y, 4, 4);
          ctx.fillStyle = (x + y) % 2 === 0 ? '#b84035' : '#e6d7be';
          ctx.fillRect(x + 1, y + 1, 2, 2);
        }
      }
    });
  },

  stageTiles(rx = 6, ry = 8) {
    return this.createCanvas(16, 16, (ctx) => {
      ctx.fillStyle = '#e5d8c3';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#cfc0a6';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillStyle = '#2e241d';
      ctx.fillRect(13, 13, 3, 3);
    }, rx, ry);
  },

  stripedCurtain() {
    return this.createCanvas(32, 32, (ctx) => {
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#2b5e3b' : '#f4ecdc';
        ctx.fillRect(i * 4, 0, 4, 32);
      }
    }, 1, 2);
  },

  motorcyclePoster() {
    return this.createCanvas(64, 44, (ctx, w, h) => {
      ctx.fillStyle = '#d86428';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f5ad47';
      ctx.fillRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#c94322';
      ctx.fillRect(6, 18, w - 12, 18);
      ctx.fillStyle = '#1d1412';
      ctx.fillRect(12, 24, 12, 12);
      ctx.fillRect(40, 24, 12, 12);
      ctx.fillStyle = '#e0d9cc';
      ctx.fillRect(15, 27, 6, 6);
      ctx.fillRect(43, 27, 6, 6);
      ctx.fillStyle = '#991f16';
      ctx.fillRect(20, 16, 24, 10);
      ctx.fillStyle = '#f4e8d1';
      ctx.fillRect(24, 18, 12, 4);
      ctx.fillStyle = '#1d1412';
      ctx.fillRect(38, 10, 6, 8);
    });
  },

  serviceSign() {
    // High-resolution crisp CENTRAL PERK hanging sign texture (512x160 with LinearFilter for sharp typography!)
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d');

    // Deep vintage red background with warm cream-gold double border
    ctx.fillStyle = '#c4211a';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#fff3db';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 140);
    ctx.strokeStyle = '#e5a93c';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 472, 120);

    // Left & Right Hunter-Green Coffee Cup Emblem Accents
    ctx.fillStyle = '#1d5c3f';
    ctx.beginPath();
    ctx.arc(68, 80, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff3db';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Cute white coffee cup + steam inside left emblem
    ctx.fillStyle = '#fff8eb';
    ctx.fillRect(52, 74, 28, 20);
    ctx.strokeStyle = '#fff8eb';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(82, 84, 6, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.fillRect(48, 96, 36, 4);
    // Steam lines
    ctx.lineWidth = 3;
    [58, 66, 74].forEach(sx => {
      ctx.beginPath();
      ctx.moveTo(sx, 69);
      ctx.lineTo(sx + 2, 57);
      ctx.stroke();
    });

    // Ultra-crisp "CENTRAL PERK" main title
    ctx.fillStyle = '#2b0906';
    ctx.font = '900 44px "Georgia", "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CENTRAL PERK', 284, 74);

    ctx.fillStyle = '#fff8eb';
    ctx.fillText('CENTRAL PERK', 281, 71);

    // Subtitle ribbon
    ctx.fillStyle = '#ffd97d';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText('★ COFFEE · TEA · PASTRIES ★', 281, 114);

    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  },

  centralPerkWindowLogo() {
    // High-resolution crisp CENTRAL PERK window decal (512x256)
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.clearRect(0, 0, 512, 256);

    // Hunter-green oval center medallion
    ctx.fillStyle = '#1f5e3b';
    ctx.beginPath();
    ctx.ellipse(256, 118, 115, 76, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#f5d478';
    ctx.stroke();

    // Steaming coffee cup above ribbon
    ctx.fillStyle = '#fff8eb';
    ctx.fillRect(236, 56, 40, 28);
    ctx.fillRect(228, 86, 56, 6);
    ctx.strokeStyle = '#ff7b24';
    ctx.lineWidth = 4;
    [244, 256, 268].forEach(sx => {
      ctx.beginPath();
      ctx.moveTo(sx, 50);
      ctx.lineTo(sx, 34);
      ctx.stroke();
    });

    // Iconic Red Banner across center
    ctx.fillStyle = '#cf291d';
    ctx.fillRect(46, 102, 420, 58);
    ctx.strokeStyle = '#fff5e4';
    ctx.lineWidth = 5;
    ctx.strokeRect(50, 106, 412, 50);

    // Crisp White "CENTRAL PERK" text
    ctx.fillStyle = '#1f0805';
    ctx.font = '900 40px "Georgia", "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CENTRAL PERK', 259, 134);
    ctx.fillStyle = '#fff8eb';
    ctx.fillText('CENTRAL PERK', 256, 131);

    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  },

  chalkboard() {
    return this.createCanvas(32, 48, (ctx, w, h) => {
      ctx.fillStyle = '#1e2622';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f0d58c';
      ctx.fillRect(6, 6, 20, 3);
      ctx.fillStyle = '#d4e8dc';
      for (let y = 14; y < 40; y += 5) {
        ctx.fillRect(5, y, 14, 2);
        ctx.fillStyle = '#e89954';
        ctx.fillRect(22, y, 5, 2);
        ctx.fillStyle = '#d4e8dc';
      }
    });
  },

  leopardPrint() {
    return this.createCanvas(16, 16, (ctx) => {
      ctx.fillStyle = '#d89b48';
      ctx.fillRect(0, 0, 16, 16);
      [[2,2],[9,3],[5,8],[12,10],[3,13],[10,14]].forEach(([x, y]) => {
        ctx.fillStyle = '#26170c';
        ctx.fillRect(x, y, 3, 3);
        ctx.fillStyle = '#874c18';
        ctx.fillRect(x+1, y+1, 1, 1);
      });
    }, 2, 2);
  },

  floralRed() {
    return this.createCanvas(16, 16, (ctx) => {
      ctx.fillStyle = '#a3211e';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#de8d47';
      ctx.fillRect(3, 3, 3, 3);
      ctx.fillRect(11, 10, 3, 3);
      ctx.fillStyle = '#f5d79c';
      ctx.fillRect(4, 4, 1, 1);
      ctx.fillRect(12, 11, 1, 1);
    }, 3, 2);
  },

  // ==================== MONICA'S APARTMENT TEXTURES ====================
  monicaTerracottaTiles(rx = 13, ry = 9) {
    return this.createCanvas(32, 32, (ctx) => {
      ctx.fillStyle = '#a64b3d';
      ctx.fillRect(0, 0, 32, 32);
      const tones = ['#9e4335', '#ad5244', '#983f31', '#a4483a'];
      for (let tx = 0; tx < 2; tx++) {
        for (let ty = 0; ty < 2; ty++) {
          const ox = tx * 16;
          const oy = ty * 16;
          ctx.fillStyle = tones[(tx + ty * 2) % tones.length];
          ctx.fillRect(ox + 1, oy + 1, 14, 14);
          // Subtle inner bevel highlight
          ctx.fillStyle = 'rgba(255, 210, 185, 0.10)';
          ctx.fillRect(ox + 2, oy + 2, 12, 1);
          // Grout lines
          ctx.fillStyle = '#752f24';
          ctx.fillRect(ox, oy, 16, 1);
          ctx.fillRect(ox, oy, 1, 16);
          // Signature tiny corner diamond accent (matching the physical miniature tile floor!)
          ctx.fillStyle = '#4a1c15';
          ctx.fillRect(ox - 1, oy - 1, 3, 3);
          ctx.fillStyle = '#d89b7c';
          ctx.fillRect(ox, oy, 1, 1);
        }
      }
    }, rx, ry);
  },

  monicaHardwood(rx = 6, ry = 4) {
    return this.createCanvas(32, 32, (ctx) => {
      const planks = ['#b86830', '#a85a24', '#c4743b', '#9c5220'];
      for (let r = 0; r < 4; r++) {
        ctx.fillStyle = planks[r % planks.length];
        ctx.fillRect(0, r * 8, 32, 7);
        ctx.fillStyle = '#6e3612';
        ctx.fillRect(0, r * 8 + 7, 32, 1);
        ctx.fillRect((r * 13) % 32, r * 8, 1, 8);
      }
    }, rx, ry);
  },

  monicaLivingRug() {
    return this.createCanvas(64, 64, (ctx, w, h) => {
      ctx.fillStyle = '#efe6d5';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#9c7a5b';
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.strokeStyle = '#c45b4a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#f5ede0';
      ctx.fillRect(11, 11, w - 22, h - 22);
      // Ornate floral medallions & corners
      for (let x = 14; x < w - 14; x += 8) {
        for (let y = 14; y < h - 14; y += 8) {
          ctx.fillStyle = (x + y) % 16 === 0 ? '#c96b58' : '#8a9c78';
          ctx.fillRect(x, y, 4, 4);
          ctx.fillStyle = '#d9b26f';
          ctx.fillRect(x + 1, y + 1, 2, 2);
        }
      }
    });
  },

  floralCurtain(rx = 4, ry = 4) {
    return this.createCanvas(64, 64, (ctx) => {
      ctx.fillStyle = '#f7e8b8';
      ctx.fillRect(0, 0, 64, 64);
      const flowers = [
        [10, 10], [38, 14], [22, 36], [50, 44], [12, 52], [46, 20], [28, 18], [34, 54]
      ];
      flowers.forEach(([fx, fy]) => {
        ctx.fillStyle = '#4e7d44';
        ctx.fillRect(fx - 2, fy + 4, 10, 4);
        ctx.fillStyle = '#c93434';
        ctx.fillRect(fx, fy, 8, 8);
        ctx.fillStyle = '#f59898';
        ctx.fillRect(fx + 2, fy + 2, 4, 4);
        ctx.fillStyle = '#fbe282';
        ctx.fillRect(fx + 3, fy + 3, 2, 2);
      });
    }, rx, ry);
  },

  redPlaidThrow(rx = 2, ry = 2) {
    return this.createCanvas(16, 16, (ctx) => {
      ctx.fillStyle = '#faf4eb';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = 'rgba(196, 36, 36, 0.75)';
      ctx.fillRect(0, 0, 16, 5);
      ctx.fillRect(0, 8, 16, 4);
      ctx.fillRect(0, 0, 5, 16);
      ctx.fillRect(8, 0, 4, 16);
    }, rx, ry);
  },

  redFloralPillow() {
    return this.createCanvas(16, 16, (ctx) => {
      ctx.fillStyle = '#fcf9f2';
      ctx.fillRect(0, 0, 16, 16);
      [[3, 3], [10, 4], [5, 10], [11, 11]].forEach(([x, y]) => {
        ctx.fillStyle = '#3d703b';
        ctx.fillRect(x - 1, y + 2, 4, 2);
        ctx.fillStyle = '#cf2727';
        ctx.fillRect(x, y, 3, 3);
      });
    }, 2, 2);
  },

  frenchPoster() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 160;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#dfd3be';
    ctx.fillRect(0, 0, 128, 160);
    ctx.strokeStyle = '#8c6f46';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 112, 144);
    // Vintage header text lines
    ctx.fillStyle = '#3b2d22';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('JOUETS · PARIS', 64, 28);
    // Vintage diagonal touring car silhouette (matching the right wall poster in reference!)
    ctx.save();
    ctx.translate(64, 92);
    ctx.rotate(-0.35);
    ctx.fillStyle = '#38302a';
    ctx.fillRect(-34, -10, 68, 20);
    ctx.fillStyle = '#5c4e43';
    ctx.fillRect(-18, -22, 36, 14);
    ctx.fillStyle = '#1e1916';
    [[-24, 12], [22, 12]].forEach(([wx, wy]) => {
      ctx.beginPath();
      ctx.arc(wx, wy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d4c5ae';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.restore();
    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  },

  softShadowFloor() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 18, 64, 64, 62);
    grad.addColorStop(0, 'rgba(35, 25, 15, 0.28)');
    grad.addColorStop(0.65, 'rgba(35, 25, 15, 0.10)');
    grad.addColorStop(1, 'rgba(35, 25, 15, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  },

  monicaBathroomTile(rx = 4, ry = 4) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const tileSize = 64;
    for (let y = 0; y < 128; y += tileSize) {
      for (let x = 0; x < 128; x += tileSize) {
        const isWhite = ((x / tileSize) + (y / tileSize)) % 2 === 0;
        ctx.fillStyle = isWhite ? '#f6f4ee' : '#1e2024';
        ctx.fillRect(x, y, tileSize, tileSize);
        // Subtle porcelain bevel
        ctx.strokeStyle = isWhite ? '#ded8cc' : '#33373d';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, tileSize - 2, tileSize - 2);
      }
    }
    ctx.strokeStyle = '#c5beaf';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 0); ctx.lineTo(64, 128);
    ctx.moveTo(0, 64); ctx.lineTo(128, 64);
    ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    return tex;
  },

  kitchenTile(rx = 4, ry = 8) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8f7f5';
    ctx.fillRect(0, 0, 128, 64);
    ctx.strokeStyle = '#d6d2ca';
    ctx.lineWidth = 2;
    // Brick subway tile pattern
    ctx.strokeRect(0, 0, 64, 32);
    ctx.strokeRect(64, 0, 64, 32);
    ctx.strokeRect(-32, 32, 64, 32);
    ctx.strokeRect(32, 32, 64, 32);
    ctx.strokeRect(96, 32, 64, 32);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    return tex;
  },

  // ==================== JOEY & CHANDLER'S APARTMENT & HALLWAY TEXTURES ====================
  joeyParquet(rx = 12, ry = 8) {
    return this.createCanvas(32, 32, (ctx) => {
      // 90s Parquet Wood Floor: Alternating 16x16 blocks of horizontal vs vertical planks
      const tonesH = ['#61391e', '#522e17', '#6e4124', '#4c2813'];
      const tonesV = ['#5a341b', '#482612', '#693e21', '#442310'];

      // Quadrant 0: Top-Left (Horizontal slats)
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = tonesH[i % tonesH.length];
        ctx.fillRect(0, i * 4, 15, 3);
        ctx.fillStyle = '#32180a';
        ctx.fillRect(0, i * 4 + 3, 16, 1);
      }
      // Quadrant 1: Top-Right (Vertical slats)
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = tonesV[i % tonesV.length];
        ctx.fillRect(16 + i * 4, 0, 3, 15);
        ctx.fillStyle = '#32180a';
        ctx.fillRect(16 + i * 4 + 3, 0, 1, 16);
      }
      // Quadrant 2: Bottom-Left (Vertical slats)
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = tonesV[(i + 2) % tonesV.length];
        ctx.fillRect(i * 4, 16, 3, 15);
        ctx.fillStyle = '#32180a';
        ctx.fillRect(i * 4 + 3, 16, 1, 16);
      }
      // Quadrant 3: Bottom-Right (Horizontal slats)
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = tonesH[(i + 2) % tonesH.length];
        ctx.fillRect(16, 16 + i * 4, 15, 3);
        ctx.fillStyle = '#32180a';
        ctx.fillRect(16, 16 + i * 4 + 3, 16, 1);
      }
      // Dividing border lines
      ctx.fillStyle = '#281308';
      ctx.fillRect(15, 0, 1, 32);
      ctx.fillRect(0, 15, 32, 1);
    }, rx, ry);
  },

  joeyStripedRug() {
    return this.createCanvas(64, 64, (ctx, w, h) => {
      // Modern off-white woven geometric rug under Barcaloungers (matching reference photo!)
      ctx.fillStyle = '#f0ebe1';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#635d55';
      ctx.lineWidth = 1.5;
      // Cross-hatched diagonal thin accent lines
      for (let x = -32; x < w + 32; x += 12) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 48, h);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(70,65,58,0.55)';
      ctx.lineWidth = 1.0;
      for (let x = w + 32; x > -32; x -= 14) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x - 36, h);
        ctx.stroke();
      }
      // Border trim
      ctx.strokeStyle = '#c5bcaf';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, w - 4, h - 4);
    });
  },

  magnaDoodle() {
    return this.createCanvas(64, 64, (ctx, w, h) => {
      // Iconic Blue Magna Doodle sketch board on Joey's front door
      ctx.fillStyle = '#1c5ec7';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0f4496';
      ctx.strokeRect(1, 1, w - 2, h - 2);
      // Yellow slide eraser knob at bottom
      ctx.fillStyle = '#f5c518';
      ctx.fillRect(12, h - 8, 40, 5);
      ctx.fillStyle = '#d99e08';
      ctx.fillRect(28, h - 9, 8, 7);
      // Drawing screen
      ctx.fillStyle = '#dbe1e6';
      ctx.fillRect(8, 8, w - 16, h - 20);
      // Magna doodle sketch: Stick figure Joey + pizza slice doodle!
      ctx.fillStyle = '#343c44';
      ctx.beginPath();
      ctx.arc(32, 22, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(31, 28, 2, 12);
      ctx.fillRect(24, 32, 16, 2);
      ctx.fillRect(27, 40, 4, 2);
      ctx.fillRect(33, 40, 4, 2);
      // Little heart / note
      ctx.fillStyle = '#c72424';
      ctx.fillRect(44, 18, 5, 4);
      ctx.fillRect(46, 22, 3, 2);
    });
  },

  foosballTurf() {
    return this.createCanvas(64, 48, (ctx, w, h) => {
      // Foosball Pitch: Vibrant green with white markings
      ctx.fillStyle = '#267838';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(3, 3, w - 6, h - 6);
      // Halfway line & center circle
      ctx.beginPath();
      ctx.moveTo(w / 2, 3);
      ctx.lineTo(w / 2, h - 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 7, 0, Math.PI * 2);
      ctx.stroke();
      // Goal penalty boxes
      ctx.strokeRect(3, 14, 8, 20);
      ctx.strokeRect(w - 11, 14, 8, 20);
    });
  },

  barcaloungerLeather() {
    return this.createCanvas(32, 32, (ctx) => {
      // Chocolate tufted leather for Joey and Chandler's recliners
      ctx.fillStyle = '#382012';
      ctx.fillRect(0, 0, 32, 32);
      const tones = ['#452817', '#3d2314', '#4b2d1a', '#341d10'];
      for (let x = 0; x < 32; x += 8) {
        for (let y = 0; y < 32; y += 8) {
          ctx.fillStyle = tones[((x + y) / 8) % tones.length];
          ctx.fillRect(x + 1, y + 1, 6, 6);
          // Tuft button shadow & highlight
          ctx.fillStyle = '#1c0e07';
          ctx.fillRect(x + 3, y + 3, 2, 2);
          ctx.fillStyle = 'rgba(255,210,170,0.14)';
          ctx.fillRect(x + 2, y + 1, 4, 1);
        }
      }
    }, 2, 2);
  },

  hallwayRunner(rx = 3, ry = 8) {
    return this.createCanvas(32, 32, (ctx) => {
      // Classic NYC 4th-Floor Forest-Green & Cream-Gold Hallway Runner (matches blueprint!)
      ctx.fillStyle = '#2d5c3b';
      ctx.fillRect(0, 0, 32, 32);
      // Warm cream-gold outer & inner border stripes
      ctx.fillStyle = '#cbb88d';
      ctx.fillRect(0, 0, 3, 32);
      ctx.fillRect(29, 0, 3, 32);
      ctx.fillStyle = '#e8dab5';
      ctx.fillRect(4, 0, 1.5, 32);
      ctx.fillRect(26.5, 0, 1.5, 32);
      // Subtle woven texture & center motif
      for (let y = 2; y < 32; y += 8) {
        ctx.fillStyle = 'rgba(232, 218, 181, 0.25)';
        ctx.fillRect(15, y, 2, 2);
        ctx.fillRect(14, y + 1, 4, 1);
      }
    }, rx, ry);
  },

  nycSkyline(theme = 'studio') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    // 1. Sky Gradient & Atmosphere
    let skyGrad;
    if (theme === 'day') {
      skyGrad = ctx.createLinearGradient(0, 0, 0, 160);
      skyGrad.addColorStop(0, '#5397e0');
      skyGrad.addColorStop(0.65, '#99cbf7');
      skyGrad.addColorStop(1, '#dff0fd');
    } else if (theme === 'evening') {
      skyGrad = ctx.createLinearGradient(0, 0, 0, 160);
      skyGrad.addColorStop(0, '#3a1e4a');
      skyGrad.addColorStop(0.35, '#a33d5a');
      skyGrad.addColorStop(0.70, '#e86a43');
      skyGrad.addColorStop(1, '#fec059');
    } else if (theme === 'night') {
      skyGrad = ctx.createLinearGradient(0, 0, 0, 160);
      skyGrad.addColorStop(0, '#090d1c');
      skyGrad.addColorStop(0.55, '#121a36');
      skyGrad.addColorStop(1, '#1e2b54');
    } else { // studio / default
      skyGrad = ctx.createLinearGradient(0, 0, 0, 160);
      skyGrad.addColorStop(0, '#9bb6d3');
      skyGrad.addColorStop(0.55, '#c5d8ea');
      skyGrad.addColorStop(1, '#e8f1f8');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 512, 256);

    // 2. Stars & Moon (Night) or Fluffy Clouds (Day) or Sunset Glow (Evening)
    if (theme === 'night') {
      // Moon
      ctx.fillStyle = '#fffae8';
      ctx.beginPath();
      ctx.arc(420, 38, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f1730';
      ctx.beginPath();
      ctx.arc(425, 36, 13, 0, Math.PI * 2);
      ctx.fill();
      // Stars
      ctx.fillStyle = '#ffffff';
      const starCoords = [[45,22],[90,45],[135,18],[180,52],[240,30],[310,24],[360,60],[470,35],[65,68],[285,48]];
      starCoords.forEach(([sx, sy]) => {
        ctx.fillRect(sx, sy, 2, 2);
      });
    } else if (theme === 'day') {
      // Fluffy pixel clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      [[60, 35, 70, 16], [85, 25, 45, 18], [280, 42, 80, 18], [315, 30, 55, 20], [440, 48, 55, 15]].forEach(([cx, cy, cw, ch]) => {
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(cx, cy, cw, ch, ch / 2);
        else ctx.rect(cx, cy, cw, ch);
        ctx.fill();
      });
    } else if (theme === 'evening') {
      // Warm glowing sunset disc
      const sunGrad = ctx.createRadialGradient(260, 120, 4, 260, 120, 55);
      sunGrad.addColorStop(0, 'rgba(255, 240, 180, 0.95)');
      sunGrad.addColorStop(0.4, 'rgba(255, 180, 80, 0.55)');
      sunGrad.addColorStop(1, 'rgba(255, 120, 60, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(260, 120, 55, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Distant Manhattan High-rise Silhouette (Empire State / Mid-town)
    const distColor = theme === 'night' ? '#182442' : (theme === 'evening' ? '#683652' : '#8fa6bd');
    ctx.fillStyle = distColor;
    const distBuildings = [
      [20, 75, 42, 100], [75, 90, 36, 85], [125, 60, 24, 115], // Spire
      [133, 40, 8, 20], [136, 28, 2, 12],
      [160, 85, 48, 90], [220, 70, 40, 105], [275, 95, 45, 80],
      [335, 65, 38, 110], [385, 80, 50, 95], [450, 72, 42, 103]
    ];
    distBuildings.forEach(([bx, by, bw, bh]) => ctx.fillRect(bx, by, bw, bh));

    // 4. Midground Greenwich Village Red Brick Facades & Brownstones
    const bColor1 = theme === 'night' ? '#221e28' : (theme === 'evening' ? '#5c2d28' : '#883d31');
    const bColor2 = theme === 'night' ? '#1c1822' : (theme === 'evening' ? '#4d221e' : '#733328');
    const bColor3 = theme === 'night' ? '#282230' : (theme === 'evening' ? '#69332e' : '#994637');
    const trimColor = theme === 'night' ? '#3d3a4a' : (theme === 'evening' ? '#8a6460' : '#d2c2b0');

    // Building 1 (Left): x = 0 to 175
    ctx.fillStyle = bColor1;
    ctx.fillRect(0, 92, 175, 164);
    ctx.fillStyle = trimColor;
    ctx.fillRect(0, 88, 175, 6);
    ctx.fillRect(0, 96, 175, 2);

    // Building 2 (Center - Across the street, Ugly Naked Guy's apartment!): x = 165 to 360
    ctx.fillStyle = bColor2;
    ctx.fillRect(165, 80, 195, 176);
    ctx.fillStyle = trimColor;
    ctx.fillRect(165, 75, 195, 7);
    ctx.fillRect(165, 84, 195, 3);

    // Iconic Wooden NYC Rooftop Water Tank on top of Building 2!
    const tankWood = theme === 'night' ? '#241a14' : (theme === 'evening' ? '#4a2d1a' : '#734629');
    const tankRoof = theme === 'night' ? '#1a1310' : (theme === 'evening' ? '#362012' : '#52311c');
    // Wooden Stilts
    ctx.fillStyle = '#1e1c22';
    ctx.fillRect(235, 62, 3, 14);
    ctx.fillRect(268, 62, 3, 14);
    ctx.fillRect(242, 62, 2, 14);
    ctx.fillRect(261, 62, 2, 14);
    // Tank body
    ctx.fillStyle = tankWood;
    ctx.fillRect(230, 36, 46, 26);
    // Metal hoops
    ctx.fillStyle = '#1c1e22';
    ctx.fillRect(230, 42, 46, 2);
    ctx.fillRect(230, 52, 46, 2);
    // Conical roof
    ctx.fillStyle = tankRoof;
    ctx.beginPath();
    ctx.moveTo(226, 36);
    ctx.lineTo(253, 20);
    ctx.lineTo(280, 36);
    ctx.closePath();
    ctx.fill();

    // Building 3 (Right): x = 345 to 512
    ctx.fillStyle = bColor3;
    ctx.fillRect(345, 86, 167, 170);
    ctx.fillStyle = trimColor;
    ctx.fillRect(345, 81, 167, 7);
    ctx.fillRect(345, 90, 167, 2);

    // 5. Windows & Window Lights
    const isNightOrEve = (theme === 'night' || theme === 'evening');
    const winLit = '#ffdf78';
    const winLitAmber = '#ffa642';
    const winDark = theme === 'night' ? '#0f131f' : '#2b394a';
    const winBorder = theme === 'night' ? '#333744' : '#d8d4cb';

    const drawWinGrid = (startX, startY, cols, rows, spacingX, spacingY, wW, wH, litIndices) => {
      let idx = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wx = startX + c * spacingX;
          const wy = startY + r * spacingY;
          ctx.fillStyle = winBorder;
          ctx.fillRect(wx - 2, wy - 2, wW + 4, wH + 4);
          const isLit = isNightOrEve && litIndices.includes(idx);
          ctx.fillStyle = isLit ? (idx % 2 === 0 ? winLit : winLitAmber) : winDark;
          ctx.fillRect(wx, wy, wW, wH);
          ctx.fillStyle = isLit ? 'rgba(50, 40, 20, 0.45)' : winBorder;
          ctx.fillRect(wx + Math.floor(wW / 2), wy, 1, wH);
          ctx.fillRect(wx, wy + Math.floor(wH / 2), wW, 1);
          idx++;
        }
      }
    };

    drawWinGrid(18, 108, 4, 3, 38, 44, 20, 28, [0, 2, 5, 7, 8, 11]);
    drawWinGrid(184, 98, 4, 3, 44, 46, 22, 30, [1, 2, 4, 6, 9, 10]);

    // Easter Egg: Ugly Naked Guy (丑裸男) in center window (r=1, c=1: x=228, y=144)!
    const ungX = 228;
    const ungY = 144;
    ctx.fillStyle = '#ffcf5c';
    ctx.fillRect(ungX, ungY, 22, 30);
    ctx.fillStyle = theme === 'night' ? '#422416' : '#572d1c';
    ctx.fillRect(ungX + 8, ungY + 6, 6, 6);   // Head
    ctx.fillRect(ungX + 5, ungY + 12, 12, 10); // Torso
    ctx.fillRect(ungX + 17, ungY + 8, 3, 7);  // Arm
    ctx.fillRect(ungX + 19, ungY + 6, 3, 3);
    ctx.fillStyle = 'rgba(70, 50, 20, 0.5)';
    ctx.fillRect(ungX + 11, ungY, 1, 30);
    ctx.fillRect(ungX, ungY + 15, 22, 1);

    drawWinGrid(368, 104, 3, 3, 46, 44, 22, 28, [0, 3, 4, 7]);

    // 6. NYC Fire Escape Zig-Zag Stairs
    ctx.strokeStyle = '#1a1c20';
    ctx.lineWidth = 2;
    [104, 148, 192].forEach(py => {
      ctx.strokeRect(84, py, 42, 6);
    });
    ctx.beginPath();
    ctx.moveTo(126, 110); ctx.lineTo(84, 148);
    ctx.moveTo(84, 154); ctx.lineTo(126, 192);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  },

  taxiChecker() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 16;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f2b90c';
    ctx.fillRect(0, 0, 128, 16);
    const size = 8;
    for (let x = 0; x < 128; x += size) {
      for (let y = 0; y < 16; y += size) {
        if ((Math.floor(x / size) + Math.floor(y / size)) % 2 === 0) {
          ctx.fillStyle = '#111111';
          ctx.fillRect(x, y, size, size);
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x, y, size, size);
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
  },

  taxiSign() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 32;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fffce8';
    ctx.fillRect(0, 0, 64, 32);
    ctx.fillStyle = '#f5b000';
    ctx.fillRect(0, 0, 64, 4);
    ctx.fillRect(0, 28, 64, 4);
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TAXI', 32, 16);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    return tex;
  },

  charFace(skinHex, eyeHex, smileColor = '#8c3b2b', charKey = '', exprState = 'normal') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const isBlink = exprState === 'blink';
    const isTalk = exprState === 'talk';
    const isFemale = ['rachel', 'monica', 'phoebe'].includes(charKey);

    // 1. Clean Porcelain / Warm Natural Skin Base + Slimming Lateral Temple/Jaw Contour
    const baseSkin = skinHex || (isFemale ? '#fde6cf' : (charKey === 'gunther' ? '#fbe4cc' : '#f7cdb2'));
    ctx.fillStyle = baseSkin;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle V-line cheek/temple contour shading on outer edges (enhances slender sculpted jaw!)
    const leftShade = ctx.createLinearGradient(0, 0, 46, 0);
    leftShade.addColorStop(0, 'rgba(185, 118, 86, 0.22)');
    leftShade.addColorStop(1, 'rgba(185, 118, 86, 0)');
    ctx.fillStyle = leftShade;
    ctx.fillRect(0, 0, 46, 256);

    const rightShade = ctx.createLinearGradient(256, 0, 210, 0);
    rightShade.addColorStop(0, 'rgba(185, 118, 86, 0.22)');
    rightShade.addColorStop(1, 'rgba(185, 118, 86, 0)');
    ctx.fillStyle = rightShade;
    ctx.fillRect(210, 0, 46, 256);

    const chinGrad = ctx.createLinearGradient(0, 206, 0, 256);
    chinGrad.addColorStop(0, 'rgba(205, 132, 96, 0)');
    chinGrad.addColorStop(1, 'rgba(195, 122, 88, 0.24)');
    ctx.fillStyle = chinGrad;
    ctx.fillRect(0, 206, 256, 50);

    // 2. Soft, High-Placed Cheekbone Glow (delicate & youthful — zero puffy jowl lines!)
    const blushAlpha = isFemale ? 0.28 : 0.11;
    [[64, 144], [192, 144]].forEach(([bx, by]) => {
      const bGrad = ctx.createRadialGradient(bx, by, 2, bx, by, 28);
      bGrad.addColorStop(0, `rgba(242, 132, 118, ${blushAlpha})`);
      bGrad.addColorStop(1, 'rgba(242, 132, 118, 0)');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(bx, by, 28, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle soft shadow right beneath the 3D sculpted nose tip (no heavy black 2D nose lines!)
    const noseShadow = ctx.createRadialGradient(128, 152, 1, 128, 152, 14);
    noseShadow.addColorStop(0, 'rgba(175, 108, 78, 0.24)');
    noseShadow.addColorStop(1, 'rgba(175, 108, 78, 0)');
    ctx.fillStyle = noseShadow;
    ctx.beginPath();
    ctx.ellipse(128, 152, 13, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Helper for Crisp High-Res Expressive Eyes (natural balanced spacing: cx = 92 & 164)
    const drawCleanEye = (cx, cy, irisColor, hasLashes, isLeft) => {
      // Soft upper eyelid fold
      ctx.strokeStyle = 'rgba(168, 108, 82, 0.42)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy + (isBlink ? 5 : 1), 21, Math.PI * 1.16, Math.PI * 1.84);
      ctx.stroke();

      if (isBlink) {
        ctx.strokeStyle = '#1f1512';
        ctx.lineWidth = 4.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 19, cy + 2);
        ctx.quadraticCurveTo(cx, cy + 10, cx + 19, cy + 2);
        ctx.stroke();
        if (hasLashes) {
          const dir = isLeft ? -1 : 1;
          ctx.lineWidth = 3.0;
          ctx.beginPath();
          ctx.moveTo(cx + dir * 15, cy + 3);
          ctx.lineTo(cx + dir * 23, cy + 7);
          ctx.stroke();
        }
        return;
      }

      // Almond sclera
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 19.5, 13.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rich layered iris
      ctx.fillStyle = irisColor;
      ctx.beginPath();
      ctx.arc(cx, cy + 0.5, 11.2, 0, Math.PI * 2);
      ctx.fill();

      // Subtle dark limbal ring
      ctx.strokeStyle = 'rgba(20, 15, 12, 0.35)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy + 0.5, 11.0, 0, Math.PI * 2);
      ctx.stroke();

      // Deep pupil
      ctx.fillStyle = '#14100e';
      ctx.beginPath();
      ctx.arc(cx, cy + 0.5, 5.6, 0, Math.PI * 2);
      ctx.fill();

      // Dual crisp catchlights (lively Nendoroid/miniature sparkle!)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - 3.8, cy - 3.6, 3.1, 0, Math.PI * 2);
      ctx.arc(cx + 3.6, cy + 3.8, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Refined upper lash-line arch
      ctx.strokeStyle = '#1c1310';
      ctx.lineWidth = hasLashes ? 5.0 : 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy + 4.5, 20.2, Math.PI * 1.11, Math.PI * 1.89);
      ctx.stroke();

      // Subtle lower lash-line whisper
      ctx.strokeStyle = 'rgba(65, 40, 30, 0.35)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy - 4.0, 19.0, Math.PI * 0.20, Math.PI * 0.80);
      ctx.stroke();

      // Delicate tapered outer eyelashes for female characters
      if (hasLashes) {
        const dir = isLeft ? -1 : 1;
        ctx.strokeStyle = '#1c1310';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(cx + dir * 16, cy - 4);
        ctx.quadraticCurveTo(cx + dir * 21, cy - 7, cx + dir * 25, cy - 11);
        ctx.moveTo(cx + dir * 18, cy + 0);
        ctx.quadraticCurveTo(cx + dir * 22, cy - 1, cx + dir * 25, cy - 3);
        ctx.stroke();
      }
    };

    const drawBrows = (color, thickness, archLift = 0, tiltInner = 0) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = thickness;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(68, 82);
      ctx.quadraticCurveTo(90, 70 - archLift, 110, 79 + tiltInner);
      ctx.moveTo(188, 82);
      ctx.quadraticCurveTo(166, 70 - archLift, 146, 79 + tiltInner);
      ctx.stroke();
    };

    const drawTalkingMouth = (cy, lipColor, w = 24, h = 13) => {
      ctx.fillStyle = '#4a1818';
      ctx.beginPath();
      ctx.ellipse(128, cy, w, h, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e56b6f';
      ctx.beginPath();
      ctx.ellipse(128, cy + h * 0.42, w * 0.56, h * 0.42, 0, 0, Math.PI);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(128, cy - h * 0.50, w * 0.74, h * 0.32, 0, 0, Math.PI);
      ctx.fill();

      ctx.strokeStyle = lipColor;
      ctx.lineWidth = isFemale ? 4.2 : 3.2;
      ctx.beginPath();
      ctx.ellipse(128, cy, w, h, 0, 0, Math.PI * 2);
      ctx.stroke();
    };

    const drawFemaleSmile = (cy, lipFill, lipLine) => {
      if (isTalk) {
        drawTalkingMouth(cy + 3, lipLine, 22, 12.5);
        return;
      }
      // Soft tinted upper & lower lip fullness + delicate white tooth smile
      ctx.fillStyle = lipFill;
      ctx.beginPath();
      ctx.moveTo(101, cy);
      ctx.quadraticCurveTo(116, cy - 6, 128, cy - 3);
      ctx.quadraticCurveTo(140, cy - 6, 155, cy);
      ctx.quadraticCurveTo(128, cy + 17, 101, cy);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(106, cy + 1);
      ctx.quadraticCurveTo(128, cy + 10, 150, cy + 1);
      ctx.quadraticCurveTo(128, cy + 3, 106, cy + 1);
      ctx.fill();

      ctx.strokeStyle = lipLine;
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(100, cy);
      ctx.quadraticCurveTo(128, cy + 13, 156, cy);
      ctx.stroke();
    };

    if (charKey === 'rachel') {
      drawCleanEye(92, 110, '#297a99', true, true);
      drawCleanEye(164, 110, '#297a99', true, false);
      drawBrows('#875827', 5.2, 5, 1);
      drawFemaleSmile(182, 'rgba(222, 104, 112, 0.72)', '#b34650');
    } else if (charKey === 'monica') {
      drawCleanEye(92, 110, '#1e62c4', true, true);
      drawCleanEye(164, 110, '#1e62c4', true, false);
      drawBrows('#1d1718', 5.6, 7, 0);
      drawFemaleSmile(182, 'rgba(196, 56, 68, 0.82)', '#962430');
    } else if (charKey === 'phoebe') {
      drawCleanEye(92, 110, '#3f88d6', true, true);
      drawCleanEye(164, 110, '#3f88d6', true, false);
      drawBrows('#9c7234', 5.0, 6, -1);
      drawFemaleSmile(182, 'rgba(232, 98, 90, 0.76)', '#be423b');
    } else if (charKey === 'joey') {
      drawCleanEye(92, 110, '#4a2e16', false, true);
      drawCleanEye(164, 110, '#4a2e16', false, false);
      drawBrows('#221b19', 7.2, 2, 3);
      if (isTalk) {
        drawTalkingMouth(184, '#6e352c', 23, 12);
      } else {
        // Charming clean "How you doin'?" asymmetrical smirk
        ctx.strokeStyle = '#5c2c24';
        ctx.lineWidth = 4.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(102, 184);
        ctx.quadraticCurveTo(128, 188, 156, 176);
        ctx.stroke();
      }
    } else if (charKey === 'chandler') {
      drawCleanEye(92, 110, '#265fa0', false, true);
      drawCleanEye(164, 110, '#265fa0', false, false);
      drawBrows('#52321c', 6.2, 4, 1);
      if (isTalk) {
        drawTalkingMouth(184, '#6e362e', 24, 12.5);
      } else {
        // Witty upbeat grin with clean upper teeth
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(103, 181);
        ctx.quadraticCurveTo(128, 195, 153, 181);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#632f27';
        ctx.lineWidth = 3.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(102, 181);
        ctx.quadraticCurveTo(128, 195, 154, 181);
        ctx.closePath();
        ctx.stroke();
      }
    } else if (charKey === 'ross') {
      drawCleanEye(92, 110, '#3b2415', false, true);
      drawCleanEye(164, 110, '#3b2415', false, false);
      // Expressive slightly earnest/worried brows
      drawBrows('#181414', 6.8, 1, -3);
      if (isTalk) {
        drawTalkingMouth(184, '#663129', 22, 12);
      } else {
        ctx.strokeStyle = '#5c2c24';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(104, 184);
        ctx.quadraticCurveTo(128, 191, 152, 183);
        ctx.stroke();
      }
    } else {
      // Gunther
      drawCleanEye(92, 110, '#3b75b0', false, true);
      drawCleanEye(164, 110, '#3b75b0', false, false);
      drawBrows('#bfa048', 5.6, 3, 0);
      if (isTalk) {
        drawTalkingMouth(184, smileColor || '#7a2e22', 21, 11);
      } else {
        ctx.strokeStyle = '#6e352c';
        ctx.lineWidth = 4.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(106, 183);
        ctx.quadraticCurveTo(128, 191, 150, 183);
        ctx.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    return tex;
  }
};


// ==================== GEOMETRY & MATERIAL CACHES + STATIC MESH MERGER ====================
const _boxGeoCache = new Map();
const _cylGeoCache = new Map();
const _sphereGeoCache = new Map();
const _matCache = new Map();

function createBeveledBoxGeo(w, h, d) {
  const minDim = Math.min(w, h, d);
  if (minDim < 0.09) {
    return new THREE.BoxGeometry(w, h, d);
  }

  const geo = new THREE.BoxGeometry(w, h, d, 3, 3, 3);
  const b = Math.min(0.032, minDim * 0.11);
  const hw = w * 0.5;
  const hh = h * 0.5;
  const hd = d * 0.5;
  const inset = b * 0.42;

  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;

  const snapCoord = (v, half, bevel) => {
    const av = Math.abs(v);
    if (Math.abs(av - half) < 1e-4) return v;
    return Math.sign(v) * Math.max(0, half - bevel);
  };

  const remapUV = (u0, newCoord, half, flip) => {
    if (half < 1e-5) return u0;
    const t = (newCoord / (half * 2)) + 0.5;
    return flip ? (1 - t) : t;
  };

  for (let i = 0; i < pos.count; i++) {
    const ox = pos.getX(i);
    const oy = pos.getY(i);
    const oz = pos.getZ(i);
    const fnx = norm.getX(i);
    const fny = norm.getY(i);
    const fnz = norm.getZ(i);

    let nx = snapCoord(ox, hw, b);
    let ny = snapCoord(oy, hh, b);
    let nz = snapCoord(oz, hd, b);

    const onEdgeX = Math.abs(Math.abs(ox) - hw) < 1e-4;
    const onEdgeY = Math.abs(Math.abs(oy) - hh) < 1e-4;
    const onEdgeZ = Math.abs(Math.abs(oz) - hd) < 1e-4;

    let tiltX = fnx;
    let tiltY = fny;
    let tiltZ = fnz;

    if (Math.abs(fnx) > 0.5) {
      if (onEdgeY || onEdgeZ) {
        nx -= Math.sign(nx) * inset;
        if (onEdgeY) { ny -= Math.sign(ny) * inset * 0.35; tiltY += Math.sign(oy) * 0.34; }
        if (onEdgeZ) { nz -= Math.sign(nz) * inset * 0.35; tiltZ += Math.sign(oz) * 0.34; }
      }
      uv.setXY(i, remapUV(uv.getX(i), nz, hd, fnx > 0), remapUV(uv.getY(i), ny, hh, false));
    } else if (Math.abs(fny) > 0.5) {
      if (onEdgeX || onEdgeZ) {
        ny -= Math.sign(ny) * inset;
        if (onEdgeX) { nx -= Math.sign(nx) * inset * 0.35; tiltX += Math.sign(ox) * 0.34; }
        if (onEdgeZ) { nz -= Math.sign(nz) * inset * 0.35; tiltZ += Math.sign(oz) * 0.34; }
      }
      uv.setXY(i, remapUV(uv.getX(i), nx, hw, false), remapUV(uv.getY(i), nz, hd, fny > 0));
    } else {
      if (onEdgeX || onEdgeY) {
        nz -= Math.sign(nz) * inset;
        if (onEdgeX) { nx -= Math.sign(nx) * inset * 0.35; tiltX += Math.sign(ox) * 0.34; }
        if (onEdgeY) { ny -= Math.sign(ny) * inset * 0.35; tiltY += Math.sign(oy) * 0.34; }
      }
      uv.setXY(i, remapUV(uv.getX(i), nx, hw, fnz < 0), remapUV(uv.getY(i), ny, hh, false));
    }

    pos.setXYZ(i, nx, ny, nz);
    const nLen = Math.hypot(tiltX, tiltY, tiltZ) || 1;
    norm.setXYZ(i, tiltX / nLen, tiltY / nLen, tiltZ / nLen);
  }

  return geo;
}

function getCachedBoxGeo(w, h, d) {
  const key = `${w}_${h}_${d}`;
  let geo = _boxGeoCache.get(key);
  if (!geo) {
    geo = createBeveledBoxGeo(w, h, d);
    _boxGeoCache.set(key, geo);
  }
  return geo;
}

function getCachedCylGeo(rt, rb, h, segs) {
  const key = `${rt}_${rb}_${h}_${segs}`;
  let geo = _cylGeoCache.get(key);
  if (!geo) {
    geo = new THREE.CylinderGeometry(rt, rb, h, segs);
    _cylGeoCache.set(key, geo);
  }
  return geo;
}

function getCachedSphereGeo(r, segs) {
  const key = `${r}_${segs}`;
  let geo = _sphereGeoCache.get(key);
  if (!geo) {
    geo = new THREE.SphereGeometry(r, segs, Math.max(6, Math.floor(segs / 2)));
    _sphereGeoCache.set(key, geo);
  }
  return geo;
}

// ==================== VOXEL HELPER PRIMITIVES ====================
function mat(colorHex = 0xffffff, opts = {}) {
  if (colorHex && typeof colorHex === 'object') {
    opts = colorHex;
    colorHex = 0xffffff;
  }
  const safeColor = colorHex ?? 0xffffff;
  const useGrain = (opts.grain === true || (opts.grain !== false && opts.variance !== undefined)) && !opts.map;
  // Cache pure non-emissive, non-transparent materials to cut WebGL shader program switches
  const canCache = !opts.emissive && !opts.transparent && opts.opacity === undefined;
  let cacheKey = '';
  if (canCache) {
    const mapId = opts.map ? opts.map.uuid : (useGrain ? `g_${opts.variance ?? 12}_${opts.rx ?? 2}_${opts.ry ?? 2}` : 'nomap');
    cacheKey = `${safeColor}|${opts.roughness ?? 0.8}|${opts.metalness ?? 0.05}|${mapId}|${opts.side ?? THREE.DoubleSide}`;
    const existing = _matCache.get(cacheKey);
    if (existing) return existing;
  }

  const created = new THREE.MeshStandardMaterial({
    color: useGrain ? 0xffffff : safeColor,
    roughness: opts.roughness ?? 0.8,
    metalness: opts.metalness ?? 0.05,
    map: opts.map || (useGrain ? PixelTextures.voxelGrain(colorHex, opts.variance ?? 12, opts.rx ?? 2, opts.ry ?? 2) : null),
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.DoubleSide
  });

  if (canCache) {
    _matCache.set(cacheKey, created);
  }
  return created;
}

function voxBox(w, h, d, colorOrMat, x = 0, y = 0, z = 0, parent = scene, castShadow = true) {
  const m = (colorOrMat instanceof THREE.Material) ? colorOrMat : mat(colorOrMat);
  const mesh = new THREE.Mesh(getCachedBoxGeo(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  if (parent) parent.add(mesh);
  return mesh;
}

function voxCyl(rt, rb, h, segs, colorOrMat, x = 0, y = 0, z = 0, parent = scene) {
  const m = (colorOrMat instanceof THREE.Material) ? colorOrMat : mat(colorOrMat);
  const mesh = new THREE.Mesh(getCachedCylGeo(rt, rb, h, segs), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (parent) parent.add(mesh);
  return mesh;
}

function voxSphere(r, segs, colorOrMat, x = 0, y = 0, z = 0, parent = scene) {
  const m = (colorOrMat instanceof THREE.Material) ? colorOrMat : mat(colorOrMat);
  const mesh = new THREE.Mesh(getCachedSphereGeo(r, segs), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (parent) parent.add(mesh);
  return mesh;
}

function tagInteractive(obj, data) {
  obj.traverse(child => {
    if (child.isMesh) {
      child.userData = { ...data };
      interactiveMeshes.push(child);
    }
  });
}

// Merge an array of compatible indexed BufferGeometries (position, normal, uv) into a single BufferGeometry
function mergeIndexedGeometries(geos) {
  let totalVerts = 0;
  let totalIndices = 0;
  for (let i = 0; i < geos.length; i++) {
    const g = geos[i];
    totalVerts += g.attributes.position.count;
    totalIndices += g.index.count;
  }

  const posArr = new Float32Array(totalVerts * 3);
  const normArr = new Float32Array(totalVerts * 3);
  const uvArr = new Float32Array(totalVerts * 2);
  const IndexArrayType = totalVerts > 65535 ? Uint32Array : Uint16Array;
  const idxArr = new IndexArrayType(totalIndices);

  let vertOffset = 0;
  let idxOffset = 0;

  for (let i = 0; i < geos.length; i++) {
    const g = geos[i];
    const p = g.attributes.position.array;
    const n = g.attributes.normal.array;
    const u = g.attributes.uv.array;
    const idx = g.index.array;
    const vCount = g.attributes.position.count;

    posArr.set(p, vertOffset * 3);
    normArr.set(n, vertOffset * 3);
    uvArr.set(u, vertOffset * 2);

    for (let j = 0; j < idx.length; j++) {
      idxArr[idxOffset + j] = idx[j] + vertOffset;
    }

    vertOffset += vCount;
    idxOffset += idx.length;
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  merged.setIndex(new THREE.BufferAttribute(idxArr, 1));
  merged.computeBoundingSphere();
  return merged;
}

// Safely batch static opaque non-interactive voxel meshes by material to cut GPU Draw Calls by 75%+
function optimizeStaticDioramaMeshes(rootGroup, label = 'Diorama') {
  if (!rootGroup) return;
  rootGroup.updateMatrixWorld(true);

  const protectedObjects = new Set(interactiveMeshes);
  const protectTree = (obj) => {
    if (!obj) return;
    obj.traverse(c => protectedObjects.add(c));
  };

  protectTree(serviceSignGroup);
  protectTree(joeyTvScreenMesh);
  protectTree(nycBackdropMesh);
  steamParticles.forEach(sp => protectTree(sp.mesh));
  animatedDoors.forEach(d => protectTree(d.pivot));
  animatedRecliners.forEach(r => {
    protectTree(r.backPivot);
    protectTree(r.footPivot);
    protectTree(r.leverPivot);
  });
  if (animatedFoosball && animatedFoosball.rods) {
    animatedFoosball.rods.forEach(rod => protectTree(rod.group));
    protectTree(animatedFoosball.ball);
  }
  if (animatedCanoe) protectTree(animatedCanoe.group);
  if (animatedPets) {
    protectTree(animatedPets.duck);
    protectTree(animatedPets.chick);
  }
  if (animatedCheesecake) protectTree(animatedCheesecake.group);
  if (animatedYellowCab) protectTree(animatedYellowCab.group);
  if (animatedPigeon) protectTree(animatedPigeon.group);

  const bulbMaterials = new Set(lampBulbs);
  const invRootMatrix = new THREE.Matrix4().copy(rootGroup.matrixWorld).invert();
  const relMatrix = new THREE.Matrix4();
  const buckets = new Map();

  rootGroup.traverse(obj => {
    if (!obj.isMesh || obj === rootGroup || !obj.visible) return;
    if (protectedObjects.has(obj)) return;
    if (Array.isArray(obj.material) || !obj.material || obj.material.transparent) return;
    if (bulbMaterials.has(obj.material)) return;

    // Ensure no ancestor up to rootGroup is protected or invisible
    let p = obj.parent;
    while (p && p !== rootGroup) {
      if (!p.visible || protectedObjects.has(p)) return;
      p = p.parent;
    }

    const geo = obj.geometry;
    if (!geo || !geo.index || !geo.attributes.position || !geo.attributes.normal || !geo.attributes.uv) return;

    relMatrix.multiplyMatrices(invRootMatrix, obj.matrixWorld);
    if (relMatrix.determinant() < 0) return; // Skip mirrored scale meshes to preserve face winding

    const key = `${obj.material.uuid}|${obj.castShadow ? 1 : 0}|${obj.receiveShadow ? 1 : 0}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material: obj.material,
        castShadow: obj.castShadow,
        receiveShadow: obj.receiveShadow,
        items: []
      };
      buckets.set(key, bucket);
    }
    bucket.items.push({ mesh: obj, matrix: relMatrix.clone() });
  });

  let mergedMeshCount = 0;
  let batchCount = 0;

  buckets.forEach(bucket => {
    if (bucket.items.length < 2) return;
    const clonedGeos = bucket.items.map(item => {
      const g = item.mesh.geometry.clone();
      g.applyMatrix4(item.matrix);
      return g;
    });

    const mergedGeo = mergeIndexedGeometries(clonedGeos);
    clonedGeos.forEach(g => g.dispose());

    const batchMesh = new THREE.Mesh(mergedGeo, bucket.material);
    batchMesh.castShadow = bucket.castShadow;
    batchMesh.receiveShadow = bucket.receiveShadow;
    batchMesh.name = `mergedBatch_${batchCount}`;
    rootGroup.add(batchMesh);

    bucket.items.forEach(item => {
      if (item.mesh.parent) item.mesh.parent.remove(item.mesh);
    });

    mergedMeshCount += bucket.items.length;
    batchCount++;
  });

  console.info(`[VoxelOptimizer] ${label}: Merged ${mergedMeshCount} static voxel meshes into ${batchCount} batched draw calls.`);
}
