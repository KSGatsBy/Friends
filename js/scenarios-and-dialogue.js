// ============================================================================
// SCENARIO PROPS, EPISODE DIRECTOR, CONVERSATION ENGINE, SEARCH & VOCAB BOOK
// ============================================================================

function createTurkeyHeadMesh() {
  const turkeyGroup = new THREE.Group();
  turkeyGroup.name = 'turkeyHeadProp';
  turkeyGroup.position.set(0, 0.45, 0); // Fits atop Monica's Mii head!

  const turkeyMat = mat(0xc97d3a, { roughness: 0.75 });
  const drumstickMat = mat(0xa85e26, { roughness: 0.75 });
  const boneMat = mat(0xfdfaf0, { roughness: 0.6 });
  const glassesYellowMat = mat(0xf9d71c, { roughness: 0.3 });
  const darkLensMat = mat(0x18181a, { roughness: 0.1 });
  const fezMat = mat(0xb31b1b, { roughness: 0.8 });

  // Plump roasted turkey body
  voxBox(1.08, 0.95, 1.02, turkeyMat, 0, 0.15, 0, turkeyGroup);
  voxBox(0.25, 0.65, 0.75, drumstickMat, -0.60, 0.1, 0, turkeyGroup);
  voxBox(0.25, 0.65, 0.75, drumstickMat, 0.60, 0.1, 0, turkeyGroup);

  // Two drumsticks pointing up and forward
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.55, 0.45, -0.15);
  leftLeg.rotation.z = -0.4;
  leftLeg.rotation.x = -0.3;
  voxBox(0.32, 0.65, 0.32, drumstickMat, 0, 0.25, 0, leftLeg);
  voxBox(0.16, 0.35, 0.16, boneMat, 0, 0.65, 0, leftLeg);
  turkeyGroup.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.55, 0.45, -0.15);
  rightLeg.rotation.z = 0.4;
  rightLeg.rotation.x = -0.3;
  voxBox(0.32, 0.65, 0.32, drumstickMat, 0, 0.25, 0, rightLeg);
  voxBox(0.16, 0.35, 0.16, boneMat, 0, 0.65, 0, rightLeg);
  turkeyGroup.add(rightLeg);

  // Iconic oversized yellow sunglasses!
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.12, 0.54);
  voxBox(0.96, 0.42, 0.10, glassesYellowMat, 0, 0, 0, glassesGroup);
  voxBox(0.36, 0.30, 0.12, darkLensMat, -0.25, 0, 0.01, glassesGroup);
  voxBox(0.36, 0.30, 0.12, darkLensMat, 0.25, 0, 0.01, glassesGroup);
  turkeyGroup.add(glassesGroup);

  // Red fez hat with yellow tassel
  voxCyl(0.22, 0.18, 0.35, 10, fezMat, 0, 0.78, 0, turkeyGroup);
  voxBox(0.06, 0.18, 0.06, glassesYellowMat, 0.08, 0.74, 0.12, turkeyGroup);

  return turkeyGroup;
}

function createVoxelFork() {
  const fork = new THREE.Group();
  fork.name = 'silverForkProp';
  const silverMat = mat(0xe8ebed, { metalness: 0.85, roughness: 0.2 });
  voxBox(0.06, 0.45, 0.06, silverMat, 0, -0.15, 0, fork);
  voxBox(0.14, 0.08, 0.06, silverMat, 0, 0.1, 0, fork);
  voxBox(0.04, 0.18, 0.04, silverMat, -0.05, 0.22, 0, fork);
  voxBox(0.04, 0.18, 0.04, silverMat, 0, 0.22, 0, fork);
  voxBox(0.04, 0.18, 0.04, silverMat, 0.05, 0.22, 0, fork);
  return fork;
}

function createCleaningSponge() {
  const sponge = new THREE.Group();
  sponge.name = 'cleaningSpongeProp';
  const yellowMat = mat(0xffd166, { roughness: 0.9 });
  const greenScrubMat = mat(0x06d6a0, { roughness: 0.8 });
  voxBox(0.24, 0.12, 0.36, yellowMat, 0, 0, 0, sponge);
  voxBox(0.24, 0.04, 0.36, greenScrubMat, 0, 0.08, 0, sponge);
  return sponge;
}

function attachScenarioProp(parentGroup, propMesh) {
  if (!parentGroup) return;
  const existing = parentGroup.getObjectByName(propMesh.name);
  if (existing) parentGroup.remove(existing);
  parentGroup.add(propMesh);
}

function removeScenarioProp(parentGroup, propName) {
  if (!parentGroup) return;
  const existing = parentGroup.getObjectByName(propName);
  if (existing) parentGroup.remove(existing);
}

// ==================== SCENARIO & TOPIC DIRECTOR ====================
function triggerScenario(scenarioKey) {
  if (scenarioKey === 'smellycat') {
    SoundEngine.playSmellyCatSong();
  } else if (scenarioKey !== 'recliners') {
    SoundEngine.playSFX('sitcom_laugh');
  }

  if (scenarioKey === 'break') {
    const q = allLines.find(l => l.id === 1) || FALLBACK_LINES[0];
    playConversationScene(q);
    triggerCrowdEmotes({ rachel: "💢", chandler: "😬", monica: "🙄", joey: "👀" });
    flash('💔 触发名场面：Ross 与 Rachel 争论 "We were on a break!"');
  } else if (scenarioKey === 'smellycat') {
    const q = allLines.find(l => l.id === 4) || FALLBACK_LINES[3];
    if (currentLocation === 'cafe') {
      sendCharacterWalk('phoebe', 7.9, 1.52, 1.15, -2.1, '🎸 舞台弹唱中', 7500, () => {
        spawnMusicNotes(charObjects.phoebe.group.position);
        triggerCrowdEmotes({ rachel: "🎵", monica: "👏", joey: "🎶", chandler: "😺", ross: "👏" });
      });
    } else {
      spawnMusicNotes(charObjects.phoebe.group.position);
      triggerCrowdEmotes({ rachel: "🎵", monica: "👏", joey: "🎶", chandler: "😺", ross: "👏" });
    }
    playConversationScene(q);
    flash('🎸 Phoebe 开始弹唱《Smelly Cat》！');
  } else if (scenarioKey === 'food') {
    const q = allLines.find(l => l.id === 8) || FALLBACK_LINES[7];
    if (currentLocation === 'cafe') {
      sendCharacterWalk('joey', -8.2, 1.08, 1.8, -2.5, '🍰 盯着吧台零食与蛋糕', 7000, () => {
        triggerCrowdEmotes({ gunther: "😳", rachel: "😂", monica: "🤦‍♀️", chandler: "🍟" });
      });
    } else {
      camTargetPos = new THREE.Vector3(18.0, 9.0, -1.0);
      camTargetLook = new THREE.Vector3(16.0, 2.0, -7.5);
      sendCharacterWalk('joey', 16.0, 1.05, -7.5, 3.14, '🍗 打开 Monica 的冰箱找吃的', 7500, () => {
        triggerCrowdEmotes({ monica: "😱", chandler: "😂", rachel: "🍕", ross: "👀" });
      }, 'food');
    }
    playConversationScene(q);
    flash('🍰 Joey 寻找美食："Joey doesn\'t share food!"');
  } else if (scenarioKey === 'coffee_run') {
    if (currentLocation === 'monica') {
      switchDioramaScene('cafe');
      return;
    }
    sendCharacterWalk('rachel', -7.6, 1.08, -1.5, -1.5, '☕ 找 Gunther 端咖啡', 6800, () => {
      boostCoffeeSteam();
      triggerCrowdEmotes({ gunther: "😍", ross: "👀", monica: "☕", phoebe: "✨" });
    });
    const coffeeScene = {
      id: 98, season: 3, episode: 12, timestamp: "00:05:18", character: "Gunther",
      text: "Here's your fresh hazelnut latte, Rachel. On the house.",
      translation: "瑞秋，这是刚做好的榛果拿铁，算我请你的。",
      emotes: { gunther: "😍", rachel: "☕", joey: "🙋‍♂️", chandler: "😏" },
      context_before: ["Rachel: Hey Gunther, can I grab a fresh pot for the table?", "Gunther: I already brewed your favorite blend."],
      context_after: ["Joey: Hey Gunther, is my muffin on the house too?", "Gunther: Five dollars, Joey."]
    };
    playConversationScene(coffeeScene);
    flash('☕ Rachel 起身穿过宽敞过道走向吧台找 Gunther 端咖啡！');
  } else if (scenarioKey === 'pivot') {
    const q = allLines.find(l => l.id === 3) || FALLBACK_LINES[2];
    playConversationScene(q);
    triggerCrowdEmotes({ chandler: "💢", rachel: "😂", joey: "💪", monica: "😮" });
    flash('🛋️ Ross 激动指挥搬沙发："PIVOT! PIVOT! PIVOT!"');
  } else if (scenarioKey === 'lobster') {
    const q = allLines.find(l => l.text.toLowerCase().includes('lobster')) || FALLBACK_LINES.find(l => l.id === 12) || FALLBACK_LINES[FALLBACK_LINES.length - 1];
    playConversationScene(q);
    triggerCrowdEmotes({ ross: "❤️", rachel: "🦞", monica: "🥰", joey: "❓" });
    flash('🦞 Phoebe 阐述著名的“龙虾灵魂伴侣理论”："He\'s her lobster!"');
  } else if (scenarioKey === 'unagi') {
    const q = allLines.find(l => l.text.toLowerCase().includes('unagi')) || FALLBACK_LINES[8];
    if (currentLocation === 'cafe' && charObjects.ross) {
      camTargetPos = new THREE.Vector3(2.8, 6.8, 12.2);
      camTargetLook = new THREE.Vector3(1.5, 2.2, 3.6);
      sendCharacterWalk('ross', 1.6, 1.08, 5.2, -2.5, '🍣 演示 Unagi 太阳穴戒备指法', 7600, () => {
        triggerCrowdEmotes({ ross: "👉😑", rachel: "🍣😂", phoebe: "🙅‍♀️", chandler: "🤦‍♂️" });
      }, 'unagi');
    } else {
      triggerCrowdEmotes({ ross: "👉😑", rachel: "🍣😂", phoebe: "🙅‍♀️", chandler: "🤦‍♂️" });
    }
    playConversationScene(q);
    flash('🍣 名场面：Ross 双指点太阳穴传授“Unagi 终极警觉”——被瑞秋吐槽是淡水鳗鱼！');
  } else if (scenarioKey === 'seven') {
    const q = allLines.find(l => l.text.toLowerCase().includes('seven')) || FALLBACK_LINES[9];
    playConversationScene(q);
    triggerCrowdEmotes({ monica: "🖐️🔥", rachel: "😳", chandler: "🤯", joey: "👀", phoebe: "😂" });
    flash('🖐️ 名场面：Monica 在餐巾纸上画出神秘数字秘籍："Seven! Seven! Seven!"');
  } else if (scenarioKey === 'recliners') {
    if (typeof ensureMonicaDioramaBuilt === 'function') ensureMonicaDioramaBuilt();
    SoundEngine.playSFX('recliner');
    animatedRecliners.forEach(r => {
      r.isReclined = true;
      r.targetProgress = 1.0;
    });
    // Return Joey & Chandler to their beloved Barcaloungers if walking
    ['joey', 'chandler'].forEach(k => {
      const co = charObjects[k];
      if (co && currentLocation === 'monica') {
        co.walkState = null;
        co.group.position.copy(co.monicaPose.pos);
        co.group.rotation.set(0, co.monicaPose.rotY, 0);
        co.isSeated = true;
      }
    });
    camTargetPos = new THREE.Vector3(-14.2, 8.8, 10.6);
    camTargetLook = new THREE.Vector3(-19.5, 1.8, 1.2);
    triggerCrowdEmotes({ joey: "🛋️🍕", chandler: "🛋️🍺", monica: "🙄", rachel: "📺" });
    const reclinerScene = {
      id: 208, season: 2, episode: 15, timestamp: "00:09:15", character: "Joey",
      text: "Sweet Rosita! Push the lever back, Chandler — nobody moves for two whole days!",
      translation: "亲爱的罗西塔宝座！钱德勒快把把手往后扳——咱俩整整两天一步都不准动！",
      emotes: { joey: "🛋️😍", chandler: "🛋️😎", monica: "🤦‍♀️", rachel: "😂" },
      context_before: [
        "Joey: Behold... two genuine leather Barcaloungers facing our new big-screen TV!",
        "Chandler: Oh my God... could we BE any more comfortable?!"
      ],
      context_after: [
        "Monica: Are you two seriously ordering delivery from ten feet away so you don't stand up?",
        "Joey: Shhh! Baywatch is starting!"
      ]
    };
    playConversationScene(reclinerScene);
    flash('🛋️ 名场面：Joey & Chandler 同步踢出灵魂皮躺椅脚托，瘫着看《海滩救护队》！');
    setTimeout(() => {
      if (currentLocation === 'monica') {
        animatedRecliners.forEach(r => {
          r.isReclined = false;
          r.targetProgress = 0.0;
        });
        setCameraPreset('island');
      }
    }, 10000);
  } else if (scenarioKey === 'peephole') {
    if (typeof ensureMonicaDioramaBuilt === 'function') ensureMonicaDioramaBuilt();
    SoundEngine.playSFX('door');
    camTargetPos = new THREE.Vector3(8.6, 7.6, 11.4);
    camTargetLook = new THREE.Vector3(3.6, 2.4, 5.8);
    sendCharacterWalk('monica', 4.3, 1.05, 5.8, -1.57, '🚪 贴着紫门金相框猫眼偷看', 8200, () => {
      triggerCrowdEmotes({ monica: "👀🚪", rachel: "🤫", phoebe: "😮", chandler: "👂" });
    }, 'peephole');
    sendCharacterWalk('rachel', 5.2, 1.05, 6.5, -1.85, '🤫 凑在门后小声八卦', 8200, null, 'peephole');
    sendCharacterWalk('phoebe', 5.3, 1.05, 5.0, -1.35, '👀 踮脚往猫眼瞧', 8200, null, 'peephole');

    const peepholeScene = {
      id: 209, season: 8, episode: 2, timestamp: "00:06:50", character: "Monica",
      text: "Shhh! Everybody quiet — look through the yellow peephole frame, somebody's at #19!",
      translation: "嘘！大家别出声——快从黄色猫眼框往外看，有人敲对门 19 号！",
      emotes: { monica: "👀", rachel: "🤫", phoebe: "😱", joey: "🍕" },
      context_before: [
        "Rachel: Wait, did you guys hear footsteps on the fourth-floor stairs?",
        "Phoebe: Ooh, move over, let me look through the peephole too!"
      ],
      context_after: [
        "Joey: *opens #19* Relax guys, it's just my two extra-large pizzas!",
        "Chandler: False alarm, back to the living room!"
      ]
    };
    playConversationScene(peepholeScene);
    flash('🚪 名场面：女孩们全员贴在 20 号紫色大门的黄色猫眼相框后探头八卦！');
    setTimeout(() => {
      if (currentLocation === 'monica') setCameraPreset('island');
    }, 9600);
  } else if (scenarioKey === 'foosball') {
    SoundEngine.playSFX('foosball');
    animatedFoosball.spinUntil = performance.now() + 8500;
    camTargetPos = new THREE.Vector3(-11.0, 9.5, 9.5);
    camTargetLook = new THREE.Vector3(-11.0, 2.0, 2.6);
    sendCharacterWalk('joey', -13.3, 1.05, 2.6, 1.57, '⚽ 操控黄色球员猛烈进攻', 7800, () => {
      triggerCrowdEmotes({ joey: "⚽🔥", chandler: "😱", monica: "👀", rachel: "📣" });
    }, 'foosball');
    sendCharacterWalk('chandler', -8.7, 1.05, 2.6, -1.57, '⚽ 防守球门快速转杆', 7800, () => {
      triggerCrowdEmotes({ chandler: "🧤💥", joey: "💢", monica: "😆" });
    }, 'foosball');
    const foosballScene = {
      id: 205, season: 4, episode: 12, timestamp: "00:12:30", character: "Joey",
      text: "And the ball goes to the yellow guys! Joey shoots... GOOOAAAL!",
      translation: "球传到了黄色小人脚下！乔伊起脚射门……球进啦——！",
      emotes: { joey: "⚽🔥", chandler: "😫", monica: "😏", rachel: "🎉" },
      context_before: [
        "Chandler: No spinning the rods, Joey! That's against the rules!",
        "Joey: There are no rules when the Chick and the Duck are watching!"
      ],
      context_after: [
        "Chandler: Oh man, another goal?! I want a rematch!",
        "Monica: Step aside boys, let a real foosball champion show you how it's done!"
      ]
    };
    playConversationScene(foosballScene);
    flash('⚽ Joey & Chandler 在 19 号公寓桌上足球激烈对决："GOOOAAAL!"');
    setTimeout(() => {
      if (currentLocation === 'monica') setCameraPreset('island');
    }, 9500);
  } else if (scenarioKey === 'cheesecake') {
    SoundEngine.playSFX('cheesecake');
    animatedCheesecake.nibbleUntil = performance.now() + 12500;
    spawnSparkles(new THREE.Vector3(0, 0.6, 4.0), [0xffd15c, 0xffeb99, 0xc42735, 0xffffff], 20);

    animatedDoors.forEach(d => {
      d.isOpen = true;
      d.targetAngle = d.openAngle;
    });

    camTargetPos = new THREE.Vector3(0, 6.2, 9.6);
    camTargetLook = new THREE.Vector3(0, 0.45, 4.0);

    if (charObjects.chandler) {
      charObjects.chandler.group.position.set(-3.2, 1.05, 5.9);
      charObjects.chandler.group.rotation.y = 0;
      charObjects.chandler.isSeated = false;
      sendCharacterWalk('chandler', -0.95, 0.45, 4.2, 1.57, '🍰 蹲在走廊地板上偷吃蛋糕', 9800, () => {
        attachScenarioProp(charObjects.chandler.rightArm, createVoxelFork());
        triggerCrowdEmotes({ chandler: "😋🍰", rachel: "🍴" });
      }, 'cheesecake', { x: -3.2, y: 1.05, z: 5.9 });
    }

    if (charObjects.rachel) {
      charObjects.rachel.group.position.set(3.2, 1.05, 5.9);
      charObjects.rachel.group.rotation.y = 0;
      charObjects.rachel.isSeated = false;
      sendCharacterWalk('rachel', 0.95, 0.45, 4.2, -1.57, '🍰 拿出小叉子加入分食', 9800, () => {
        attachScenarioProp(charObjects.rachel.rightArm, createVoxelFork());
        triggerCrowdEmotes({ rachel: "🤤", chandler: "🤤" });
      }, 'cheesecake', { x: 3.2, y: 1.05, z: 5.9 });
    }

    setTimeout(() => {
      if (charObjects.joey && currentLocation === 'monica') {
        charObjects.joey.group.position.set(-3.2, 1.05, 5.9);
        charObjects.joey.group.rotation.y = 0;
        charObjects.joey.isSeated = false;
        SoundEngine.playSFX('door');
        sendCharacterWalk('joey', -1.75, 0.55, 4.0, 1.15, '🍴 走出门看到地板蛋糕', 7200, () => {
          triggerCrowdEmotes({ joey: "😳", chandler: "🍰", rachel: "🍰" });
          setTimeout(() => {
            SoundEngine.playSFX('cheesecake');
            SoundEngine.playAudienceLaugh(0.95);
            attachScenarioProp(charObjects.joey.rightArm, createVoxelFork());
            triggerCrowdEmotes({ joey: "🍴😎", chandler: "😳", rachel: "😂" });
            flash('🍴 Joey 掏出西装内袋叉子："Alright, what are we having?"');
          }, 1100);
        }, 'cheesecake', { x: -3.2, y: 1.05, z: 5.9 });
      }
    }, 2600);

    const cheesecakeScene = {
      id: 206, season: 7, episode: 11, timestamp: "00:18:40", character: "Joey",
      text: "Alright, what are we having?",
      translation: "行吧，咱们今天吃的是什么好吃的？",
      emotes: { joey: "🍴😎", chandler: "🍰", rachel: "😂", monica: "😱" },
      context_before: [
        "Chandler: Rachel, look! Mama's Little Bakery cheesecake dropped on the hallway carpet!",
        "Rachel: We can't eat floor cheesecake... wait, which piece hasn't touched the dirt?!"
      ],
      context_after: [
        "Joey: *pulls out fork from coat pocket*",
        "Chandler: You carry a fork in your pocket?! Always prepared!"
      ]
    };
    playConversationScene(cheesecakeScene);
    flash('🍰 名场面：4楼过道掉落芝士蛋糕！Joey 从西装口袋掏出叉子："Alright, what are we having?"');

    setTimeout(() => {
      if (currentLocation === 'monica') {
        animatedDoors.forEach(d => {
          d.isOpen = false;
          d.targetAngle = d.closeAngle;
        });
        SoundEngine.playSFX('door');
        setTimeout(() => {
          if (currentLocation === 'monica') setCameraPreset('island');
        }, 1200);
      }
    }, 12800);
  } else if (scenarioKey === 'canoe') {
    SoundEngine.playSFX('canoe');
    animatedCanoe.activeUntil = performance.now() + 8500;
    camTargetPos = new THREE.Vector3(-17.6, 9.0, 13.5);
    camTargetLook = new THREE.Vector3(-17.6, 1.8, 6.9);
    sendCharacterWalk('joey', -19.4, 1.25, 6.9, 1.57, '🛶 坐在独木舟里划桨', 7800, () => {
      triggerCrowdEmotes({ joey: "🛶✨", chandler: "🤦‍♂️", monica: "😂" });
    }, 'canoe');
    sendCharacterWalk('chandler', -15.8, 1.25, 6.9, -1.57, '🛶 坐在独木舟另一头生无可恋', 7800, () => {
      triggerCrowdEmotes({ chandler: "😐", joey: "🚣‍♂️", rachel: "🤣" });
    }, 'canoe');
    const canoeScene = {
      id: 207, season: 4, episode: 2, timestamp: "00:14:05", character: "Chandler",
      text: "Our apartment got completely cleaned out... but hey, we have a canoe!",
      translation: "我们家被小偷彻底搬空了……但是瞧，我们有一艘独木舟！",
      emotes: { chandler: "😐", joey: "🛶", monica: "🤦‍♀️", rachel: "🤣", ross: "🦖" },
      context_before: [
        "Joey: The guy bet me I couldn't fit in the entertainment center, locked me in, and took everything!",
        "Chandler: You traded our stereo and TV for a wooden CANOE?!"
      ],
      context_after: [
        "Joey: Come on Chandler, grab an oar! Row with me!",
        "Chandler: Row to where, Joey?! To the kitchen?!"
      ]
    };
    playConversationScene(canoeScene);
    flash('🛶 名场面：客厅皮划艇！Joey & Chandler 坐在空荡客厅里的独木舟划桨！');
    setTimeout(() => {
      if (currentLocation === 'monica') setCameraPreset('island');
    }, 9500);
  } else if (scenarioKey === 'turkey') {
    if (charObjects.monica) {
      attachScenarioProp(charObjects.monica.head, createTurkeyHeadMesh());
    }
    camTargetPos = new THREE.Vector3(6.5, 9.0, 12.0);
    camTargetLook = new THREE.Vector3(5.2, 2.0, 5.9);
    sendCharacterWalk('monica', 5.2, 1.05, 5.9, -1.57, '🦃 紫门前跳火鸡舞', 7800, () => {
      triggerCrowdEmotes({ chandler: "❤️", joey: "😱", rachel: "😂", phoebe: "👏" });
    }, 'turkey');
    const turkeyScene = {
      id: 201, season: 5, episode: 8, timestamp: "00:19:42", character: "Chandler",
      text: "You look so great with that turkey on your head... I love you.",
      translation: "你头上套着火鸡跳舞的样子太美了……我爱你。",
      emotes: { monica: "🦃", chandler: "❤️", joey: "😳", rachel: "🥰" },
      context_before: [
        "Monica: Look! I put the turkey on my head with sunglasses to cheer you up!",
        "Monica: Doing the turkey dance by the purple door!"
      ],
      context_after: [
        "Monica: Wait... what did you just say?!",
        "Joey: Did the turkey just wink at me?!"
      ]
    };
    playConversationScene(turkeyScene);
    flash('🦃 名场面：Monica 走到紫色大门前跳起火鸡舞，Chandler 脱口而出 "I love you!"');
    setTimeout(() => {
      if (currentLocation === 'monica') setCameraPreset('island');
    }, 9500);
  } else if (scenarioKey === 'trivia') {
    const triviaScene = {
      id: 202, season: 4, episode: 12, timestamp: "00:16:10", character: "Ross",
      text: "Lightning round! What is Chandler Bing's job?!",
      translation: "闪电抢答环节！钱德勒·宾的工作到底是什么？！",
      emotes: { rachel: "😱", monica: "😫", chandler: "😏", joey: "🏆", ross: "⚡" },
      context_before: [
        "Monica: I bet the apartment that we know you guys better than you know us!",
        "Ross: Ten seconds left on the clock!"
      ],
      context_after: [
        "Rachel: Oh! Oh! He's a... a transponster?!",
        "Monica: THAT'S NOT EVEN A WORD! NOOOO!"
      ]
    };
    playConversationScene(triviaScene);
    triggerCrowdEmotes({ rachel: "😱", monica: "😫", chandler: "😏", joey: "🏆", ross: "⚡" });
    flash('🏆 公寓归属权大竞猜："He\'s a transponster!" — "THAT\'S NOT EVEN A WORD!"');
  } else if (scenarioKey === 'ugly_naked') {
    camTargetPos = new THREE.Vector3(25.0, 8.5, -2.0);
    camTargetLook = new THREE.Vector3(26.7, 2.5, -7.8);
    sendCharacterWalk('joey', 26.7, 1.48, -7.8, 3.14, '🔭 趴在大飘窗往外看', 7800, () => {
      triggerCrowdEmotes({ rachel: "👀", monica: "😮", phoebe: "🫣", chandler: "🔭", ross: "😳" });
    }, 'ugly_naked');
    const windowScene = {
      id: 203, season: 3, episode: 8, timestamp: "00:08:25", character: "Phoebe",
      text: "Look out the big window! Ugly Naked Guy is decorating his Christmas tree!",
      translation: "快往大格子窗外看！丑裸男正在装饰他的圣诞树呢！",
      emotes: { phoebe: "🫣", joey: "🔭", rachel: "👀", monica: "😮", ross: "😳" },
      context_before: [
        "Joey: Hey guys, come over to the window alcove!",
        "Rachel: Wait, what is he doing across the street?"
      ],
      context_after: [
        "Chandler: My eyes! MY EYES!",
        "Monica: Okay, step away from the floral curtains!"
      ]
    };
    playConversationScene(windowScene);
    flash('🔭 老友们凑在黑色大格子落地窗前围观街对面：“MY EYES! MY EYES!”');
    setTimeout(() => {
      if (currentLocation === 'monica') setCameraPreset('island');
    }, 9500);
  } else if (scenarioKey === 'clean') {
    if (charObjects.monica) attachScenarioProp(charObjects.monica.rightArm, createCleaningSponge());
    camTargetPos = new THREE.Vector3(12.0, 9.0, 4.5);
    camTargetLook = new THREE.Vector3(10.3, 2.0, -1.8);
    sendCharacterWalk('monica', 10.3, 1.05, -1.8, -1.57, '🧹 检查蓝色橱柜与灶台卫生', 7800, () => {
      triggerCrowdEmotes({ monica: "✨", chandler: "🧹", rachel: "😅", joey: "🍪" });
    }, 'clean');
    const cleanScene = {
      id: 204, season: 7, episode: 5, timestamp: "00:04:15", character: "Monica",
      text: "Not just health-department clean... MONICA clean!",
      translation: "不只是卫生局标准的干净……而是莫妮卡级别的干净！",
      emotes: { monica: "🧼", chandler: "😅", rachel: "🧹", joey: "🍪", phoebe: "✨" },
      context_before: [
        "Chandler: Honey, I already wiped the kitchen counter and the round table.",
        "Monica: Did you use the coasters on the coffee table?"
      ],
      context_after: [
        "Joey: Hey Monica, can I eat this cookie over the sink?",
        "Monica: Over the sink with a plate under your chin!"
      ]
    };
    playConversationScene(cleanScene);
    flash('🧹 Monica 巡视开放式厨房：“Not just clean... MONICA clean!”');
    setTimeout(() => {
      if (currentLocation === 'monica') setCameraPreset('island');
    }, 9500);
  }
}

function handleCustomUserTopic(userInput) {
  const clean = userInput.trim();
  if (!clean) return;
  const ql = clean.toLowerCase();

  const matched = allLines.find(l =>
    l.text.toLowerCase().includes(ql) ||
    (l.translation && l.translation.includes(ql)) ||
    l.character.toLowerCase() === ql
  );

  if (matched) {
    playConversationScene(matched);
    flash(`🎬 已为你匹配老友记原剧对白：${matched.character} 正在回应！`);
    return;
  }

  const customScene = {
    id: 999, season: 1, episode: 1, timestamp: "LIVE", character: "Chandler",
    text: `Could "${clean}" BE any more interesting?!`,
    translation: `“${clean}”这件事还能再有意思一点吗？！`,
    emotes: { rachel: "😮", monica: "✨", joey: "👍", phoebe: "🔮", ross: "🤓" },
    context_before: [
      `Rachel: Hey guys, listen to this topic: "${clean}"!`,
      `Monica: I KNOW! I was literally just thinking about that!`
    ],
    context_after: [
      `Phoebe: Oh, my grandma used to sing a song about "${clean}"!`,
      `Joey: As long as it comes with a sandwich, I'm in!`
    ]
  };
  playConversationScene(customScene);
  flash(`✨ 你抛出了新话题："${clean}"，六人组热烈讨论中！`);
}

// ==================== MULTI-TURN CONVERSATION ENGINE ====================
let currentSceneQuote = null;
let activeSpeakerKey = null;
let conversationTimer = null;
let isDialogueModalOpen = false;
let sceneOrderIndex = 0;

function parseDialogueTurn(rawStr) {
  const idx = rawStr.indexOf(':');
  if (idx !== -1) {
    const rawName = rawStr.slice(0, idx).trim().toLowerCase();
    const text = rawStr.slice(idx + 1).trim();
    const charKey = CHAR_META[rawName] ? rawName : 'joey';
    return { charKey, speakerName: rawStr.slice(0, idx).trim(), text };
  }
  return { charKey: 'rachel', speakerName: 'Rachel', text: rawStr };
}

function buildConversationSteps(quoteItem) {
  const steps = [];
  (quoteItem.context_before || []).forEach(line => {
    steps.push({ ...parseDialogueTurn(line), isMain: false, quoteItem });
  });
  steps.push({
    charKey: quoteItem.character.toLowerCase(),
    speakerName: quoteItem.character,
    text: quoteItem.text,
    translation: quoteItem.translation || '',
    isMain: true,
    quoteItem
  });
  (quoteItem.context_after || []).forEach(line => {
    steps.push({ ...parseDialogueTurn(line), isMain: false, quoteItem });
  });
  return steps;
}

function playConversationScene(quoteItem) {
  if (!quoteItem) return;
  clearTimeout(conversationTimer);
  currentSceneQuote = quoteItem;
  const steps = buildConversationSteps(quoteItem);
  let stepIdx = 0;

  // Occasionally trigger autonomous character walking between scenes!
  if (currentLocation === 'cafe') {
    if (quoteItem.id === 4 && !charObjects.phoebe?.walkState) {
      sendCharacterWalk('phoebe', 7.9, 1.52, 1.15, -2.1, '🎸 舞台弹唱', 7000);
    } else if (quoteItem.id === 8 && !charObjects.joey?.walkState) {
      sendCharacterWalk('joey', -7.8, 1.08, -2.8, -1.4, '🍰 偷瞄蛋糕', 6500);
    }
  }

  function runStep() {
    if (isDialogueModalOpen) {
      conversationTimer = setTimeout(runStep, 1500);
      return;
    }
    const step = steps[stepIdx];
    showSpeakerBubble(step.charKey, step.text, step.isMain ? step.translation : '', `${stepIdx + 1}/${steps.length}`, quoteItem);

    if (step.isMain) {
      const defaultEmotes = { rachel: "☕", monica: "😄", chandler: "😏", joey: "👀", phoebe: "✨", ross: "🤔" };
      triggerCrowdEmotes(quoteItem.emotes || defaultEmotes);
      // Warm sitcom audience chuckle after main punchline lands
      setTimeout(() => {
        if (typeof SoundEngine !== 'undefined' && SoundEngine.playAudienceLaugh) {
          SoundEngine.playAudienceLaugh(0.65);
        }
      }, 950);
    }

    if (step.charKey === 'phoebe' && charObjects.phoebe) {
      spawnMusicNotes(charObjects.phoebe.group.position);
    }

    stepIdx++;
    if (stepIdx < steps.length) {
      conversationTimer = setTimeout(runStep, step.isMain ? 3600 : 2700);
    } else {
      conversationTimer = setTimeout(() => {
        sceneOrderIndex = (sceneOrderIndex + 1) % allLines.length;
        playConversationScene(allLines[sceneOrderIndex]);
      }, 3200);
    }
  }
  runStep();
}

function showSpeakerBubble(charKey, text, translation = '', stepLabel = '', quoteItem = null) {
  Object.values(charObjects).forEach(co => {
    co.isTalking = (co.key === charKey);
    co.bubbleEl.classList.remove('active');
  });

  activeSpeakerKey = charKey;
  const target = charObjects[charKey] || charObjects.rachel;
  if (!target) return;

  const epStr = quoteItem ? `S${String(quoteItem.season).padStart(2,'0')}E${String(quoteItem.episode).padStart(2,'0')}` : '';

  // Sync active subtitle state for 60FPS Social Media Video Compositor
  activeSubtitleState.charKey = charKey;
  activeSubtitleState.speaker = CHAR_META[charKey]?.name || charKey;
  activeSubtitleState.color = CHAR_META[charKey]?.color || '#4A90D9';
  activeSubtitleState.text = text;
  activeSubtitleState.translation = translation || '';
  activeSubtitleState.epLabel = epStr ? `${epStr} · ${stepLabel}` : stepLabel;
  activeSubtitleState.updatedAt = performance.now();

  const textEl = target.bubbleEl.querySelector('.vb-text');
  const transEl = target.bubbleEl.querySelector('.vb-trans');
  const stepEl = target.bubbleEl.querySelector('.vb-step');
  if (textEl) textEl.textContent = `"${text}"`;
  if (transEl) {
    transEl.textContent = translation || '';
    transEl.style.display = translation ? 'block' : 'none';
  }
  if (stepEl) stepEl.textContent = activeSubtitleState.epLabel;
  target.bubbleEl.classList.add('active');

  const tickerSpeaker = document.getElementById('ticker-speaker');
  const tickerText = document.getElementById('ticker-text');
  if (tickerSpeaker && tickerText) {
    tickerSpeaker.textContent = activeSubtitleState.speaker;
    tickerSpeaker.style.background = activeSubtitleState.color;
    tickerText.textContent = `"${text}"`;
  }

  SoundEngine.speakLine(charKey, text);
}

// ==================== MUSICAL NOTES, SPARKLES & STEAM BOOST ====================
function spawnMusicNotes(originPos) {
  const colors = [0x5ebf8d, 0xf5a623, 0xe8739a];
  for (let i = 0; i < 3; i++) {
    const m = voxBox(0.18, 0.18, 0.18, colors[i % 3],
      originPos.x + (Math.random() - 0.5) * 1.2,
      originPos.y + 2.6 + i * 0.4,
      originPos.z + (Math.random() - 0.5) * 1.0
    );
    m.castShadow = false;
    noteParticles.push({ mesh: m, vy: 0.025 + Math.random() * 0.015, life: 1.0 });
  }
}

function spawnSparkles(originPos, colorHex = 0xffd15c, count = 8) {
  const palette = Array.isArray(colorHex) ? colorHex : [colorHex, 0xffffff, 0xffae42];
  for (let i = 0; i < count; i++) {
    const col = palette[i % palette.length];
    const s = 0.12 + Math.random() * 0.10;
    const m = voxBox(s, s, s, mat(col, { emissive: col, emissiveIntensity: 0.6 }),
      originPos.x + (Math.random() - 0.5) * 1.2,
      originPos.y + Math.random() * 0.6,
      originPos.z + (Math.random() - 0.5) * 1.2
    );
    m.castShadow = false;
    sparkleParticles.push({
      mesh: m,
      vx: (Math.random() - 0.5) * 0.04,
      vy: 0.025 + Math.random() * 0.035,
      vz: (Math.random() - 0.5) * 0.04,
      rotSpeed: (Math.random() - 0.5) * 0.2,
      life: 1.0
    });
  }
}

function boostCoffeeSteam() {
  SoundEngine.playSFX('espresso');
  steamParticles.forEach(sp => {
    sp.mesh.scale.set(2.0, 2.0, 2.0);
    setTimeout(() => sp.mesh.scale.set(1, 1, 1), 1600);
  });
  flash('☕ 热咖啡蒸汽升腾！Central Perk 暖意满满');
}

// ==================== CAMERA ZOOM & PRESETS (远观微缩岛 <-> 近看人物) ====================
function setCameraPreset(presetName) {
  const presets = currentLocation === 'monica' ? MONICA_CAM_PRESETS : CAM_PRESETS;
  const p = presets[presetName] || CAM_PRESETS[presetName];
  if (!p) return;
  camTargetPos = p.pos.clone();
  camTargetLook = p.look.clone();
  const slider = document.getElementById('zoom-slider');
  if (slider && p.slider) {
    slider.value = p.slider;
    updateZoomLabel(p.slider);
  }
  document.querySelectorAll('.cam-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.cam === presetName);
  });
  document.querySelectorAll('.char-pill').forEach(pill => pill.classList.remove('active'));
}

function applyZoomSliderValue(val) {
  const t = (val - 15) / 85; // 0 (far miniature island) -> 1 (character close-up)
  const isMonica = (currentLocation === 'monica');
  const farPos = isMonica ? new THREE.Vector3(0.0, 82.0, 122.0) : new THREE.Vector3(-31.0, 30.0, 39.0);
  const nearPos = isMonica ? new THREE.Vector3(0.0, 7.5, 13.5) : new THREE.Vector3(-0.6, 5.8, 11.2);
  const farLook = isMonica ? new THREE.Vector3(0.0, 2.0, -1.0) : new THREE.Vector3(-0.3, 1.8, 0.4);
  const nearLook = isMonica ? new THREE.Vector3(0.0, 2.1, 3.0) : new THREE.Vector3(-0.6, 2.1, 4.2);

  camTargetPos = farPos.clone().lerp(nearPos, t);
  camTargetLook = farLook.clone().lerp(nearLook, t);
  updateZoomLabel(val);
  document.querySelectorAll('.cam-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.char-pill').forEach(pill => pill.classList.remove('active'));
}

function updateZoomLabel(val) {
  const pct = Math.round(THREE.MathUtils.clamp(((val - 15) / 85) * 100, 0, 100));
  const fillEl = document.getElementById('zoom-track-fill');
  const thumbEl = document.getElementById('zoom-track-thumb');
  if (fillEl) fillEl.style.height = `${pct}%`;
  if (thumbEl) thumbEl.style.bottom = `${pct}%`;

  const lbl = document.getElementById('zoom-label');
  if (!lbl) return;
  if (val < 32) lbl.textContent = '微缩全景';
  else if (val < 68) lbl.textContent = (currentLocation === 'monica') ? '双公寓中景' : '咖啡馆中景';
  else lbl.textContent = '人物特写';
}

function focusCharacter(charKey) {
  const co = charObjects[charKey];
  if (!co) return;
  closeDialogueCard();
  const charLines = linesFor(charKey);
  if (charLines.length) {
    const pick = charLines[Math.floor(Math.random() * charLines.length)];
    playConversationScene(pick);
  }

  const p = new THREE.Vector3();
  co.group.getWorldPosition(p);
  camTargetLook = p.clone().add(new THREE.Vector3(0, 1.8, 0));
  camTargetPos = p.clone().add(new THREE.Vector3(0, 5.8, 9.2));

  const slider = document.getElementById('zoom-slider');
  if (slider) {
    slider.value = 88;
    updateZoomLabel(88);
  }

  document.querySelectorAll('.cam-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.char-pill').forEach(pill => {
    pill.classList.toggle('active', pill.dataset.char === charKey);
  });
  flash(`🎥 已聚焦 ${CHAR_META[charKey]?.name || charKey} · 点击头顶气泡可查词发音`);
}

// ==================== INTERACTIVE DIALOGUE & WORD CARD ====================
function linesFor(char) {
  return allLines.filter(l => l.character.toLowerCase() === char.toLowerCase());
}

function tokenizeSentenceToClickableWords(sentence) {
  return sentence.replace(/([A-Za-z']+)/g, (match) => {
    const clean = match.toLowerCase().replace(/^'+|'+$/g, '');
    return `<span class="word-token" data-word="${clean}">${match}</span>`;
  });
}

function openDialogueCard(quoteItem) {
  if (!quoteItem) return;
  currentSceneQuote = quoteItem;
  isDialogueModalOpen = true;

  const bigQuote = document.getElementById('big-quote');
  const bqChar = bigQuote.querySelector('.bq-char');
  const bqEp = document.getElementById('bq-ep');
  const bqBefore = document.getElementById('bq-context-before');
  const bqAfter = document.getElementById('bq-context-after');
  const bqText = document.getElementById('bq-text');
  const bqTrans = document.getElementById('bq-trans');
  const lookupBox = document.getElementById('word-lookup-box');

  const charKey = quoteItem.character.toLowerCase();
  bqChar.textContent = quoteItem.character;
  bqChar.style.background = CHAR_META[charKey]?.color || '#E85D35';
  bqEp.textContent = `S${String(quoteItem.season).padStart(2,'0')}E${String(quoteItem.episode).padStart(2,'0')} · ${quoteItem.timestamp || '00:10:00'}`;

  bqBefore.innerHTML = (quoteItem.context_before || []).map(l => `<p>💬 ${l}</p>`).join('');
  bqAfter.innerHTML = (quoteItem.context_after || []).map(l => `<p>💬 ${l}</p>`).join('');

  bqText.innerHTML = `"${tokenizeSentenceToClickableWords(quoteItem.text)}"`;
  bqTrans.textContent = quoteItem.translation || '';
  lookupBox.classList.add('hidden');

  bqText.querySelectorAll('.word-token').forEach(tok => {
    tok.addEventListener('click', (e) => {
      e.stopPropagation();
      bqText.querySelectorAll('.word-token').forEach(t => t.classList.remove('selected'));
      tok.classList.add('selected');
      showWordDefinition(tok.dataset.word);
    });
  });

  bigQuote.classList.remove('hidden');
  SoundEngine.speakLine(quoteItem.character, quoteItem.text, true);
}

let currentSelectedWord = '';
function showWordDefinition(rawWord) {
  const w = rawWord.toLowerCase();
  currentSelectedWord = w;
  const info = WORD_DICT[w] || {
    phonetic: `/${w}/`,
    meaning: "老友记高频口语词汇 · 点击右侧可收藏至生词本"
  };
  document.getElementById('wl-word').textContent = w;
  document.getElementById('wl-phonetic').textContent = info.phonetic;
  document.getElementById('wl-meaning').textContent = info.meaning;
  const addBtn = document.getElementById('wl-add-btn');
  if (addBtn) addBtn.onclick = () => addWord(w);
  const speakBtn = document.getElementById('wl-speak-btn');
  if (speakBtn) speakBtn.onclick = () => SoundEngine.speakWord(w);
  document.getElementById('word-lookup-box').classList.remove('hidden');
  SoundEngine.speakWord(w);
}

function closeDialogueCard() {
  isDialogueModalOpen = false;
  document.getElementById('big-quote')?.classList.add('hidden');
}

// ==================== DATA, SEARCH & VOCAB BOOK ====================
async function loadData() {
  try {
    const r = await fetch('data/friends_lines.json');
    if (!r.ok) throw new Error('HTTP error');
    const json = await r.json();
    allLines = json.map(item => {
      const fb = FALLBACK_LINES.find(f => f.id === item.id);
      return { ...item, emotes: fb?.emotes || null };
    });
  } catch (e) {
    allLines = FALLBACK_LINES;
  }
}

function buildSearchIndex() {
  // Fast multi-token client filter in handleSearch replaces external 50KB FlexSearch script
}

function handleSearch() {
  const searchInput = document.getElementById('search-input');
  const seasonFilter = document.getElementById('season-filter');
  const episodeFilter = document.getElementById('episode-filter');
  const q = searchInput.value.trim();
  const s = seasonFilter.value;
  const e = episodeFilter.value;

  let r = allLines;
  if (q) {
    const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    r = r.filter(l => {
      const hay = [
        l.text,
        l.translation || '',
        l.character,
        ...(l.context_before || []),
        ...(l.context_after || [])
      ].join(' ').toLowerCase();
      return tokens.every(tok => hay.includes(tok));
    });
  }
  if (s) r = r.filter(l => l.season === parseInt(s, 10));
  if (e) r = r.filter(l => l.episode === parseInt(e, 10));
  renderResults(r, !!q || !!s || !!e);
}

function renderResults(r, hasQ) {
  const searchResults = document.getElementById('search-results');
  const searchEmpty = document.getElementById('search-empty');
  const resultsCount = document.getElementById('results-count');
  if (!hasQ) {
    searchResults.innerHTML = '';
    searchEmpty.classList.add('hidden');
    resultsCount.classList.add('hidden');
    return;
  }
  if (!r.length) {
    searchResults.innerHTML = '';
    searchEmpty.classList.remove('hidden');
    resultsCount.classList.add('hidden');
    return;
  }
  searchEmpty.classList.add('hidden');
  resultsCount.classList.remove('hidden');
  resultsCount.textContent = `✨ 找到 ${r.length} 段经典对话（点击即可在 3D 场景中重演）`;

  searchResults.innerHTML = r.map(l => {
    const col = CHAR_META[l.character.toLowerCase()]?.color || '#5C3D2E';
    return `
      <div class="result-card" data-id="${l.id}">
        <div class="flex items-center justify-between mb-1">
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-amber-900">S${String(l.season).padStart(2,'0')}E${String(l.episode).padStart(2,'0')}</span>
            <span class="text-xs font-bold text-white px-2 py-0.5 rounded-full" style="background:${col}">${l.character}</span>
          </div>
          <span class="text-xs text-amber-700 font-semibold">▶️ 播放场景</span>
        </div>
        <p class="text-sm font-bold text-gray-900">"${l.text}"</p>
        ${l.translation ? `<p class="text-xs text-gray-500 mt-0.5">${l.translation}</p>` : ''}
      </div>`;
  }).join('');

  searchResults.querySelectorAll('.result-card').forEach(card => {
    card.addEventListener('click', () => {
      const item = allLines.find(x => x.id === parseInt(card.dataset.id, 10));
      if (item) {
        closeAllPanels();
        playConversationScene(item);
        openDialogueCard(item);
      }
    });
  });
}

function loadVocab() {
  try {
    const s = localStorage.getItem('friends_vocab');
    if (s) vocabWords = new Set(JSON.parse(s));
  } catch (e) {
    vocabWords = new Set();
  }
  updateVocabBadge();
}

function saveVocab() {
  try {
    localStorage.setItem('friends_vocab', JSON.stringify([...vocabWords]));
  } catch (e) {}
  updateVocabBadge();
}

function updateVocabBadge() {
  const badge = document.getElementById('vocab-badge');
  if (!badge) return;
  if (vocabWords.size > 0) {
    badge.textContent = vocabWords.size;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

function addWord(w) {
  vocabWords.add(w);
  saveVocab();
  renderVocab();
  flash(`📖 已收入生词本: "${w}"`);
}

function remWord(w) {
  vocabWords.delete(w);
  saveVocab();
  renderVocab();
}

function renderVocab() {
  const vocabList = document.getElementById('vocab-list');
  if (!vocabList) return;
  if (!vocabWords.size) {
    vocabList.innerHTML = '<p class="text-sm text-gray-400 text-center py-8">还没有添加生词 👀<br><span class="text-xs">点击场景中的角色或气泡，再点英文单词即可收藏</span></p>';
    return;
  }
  vocabList.innerHTML = [...vocabWords].sort().map(w => {
    const info = WORD_DICT[w];
    return `
      <div class="flex items-center justify-between px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl text-sm">
        <div>
          <span class="font-bold text-amber-950 mr-2">${w}</span>
          <span class="text-xs text-amber-700">${info ? info.meaning : ''}</span>
        </div>
        <button data-word="${w}" class="text-red-400 hover:text-red-600 font-bold px-2">×</button>
      </div>`;
  }).join('');
  vocabList.querySelectorAll('button').forEach(b => b.addEventListener('click', () => remWord(b.dataset.word)));
}

function closeAllPanels() {
  document.getElementById('search-overlay')?.classList.add('hidden');
  document.getElementById('vocab-overlay')?.classList.add('hidden');
  document.getElementById('ref-overlay')?.classList.add('hidden');
  document.getElementById('polaroid-modal')?.classList.add('hidden');
  document.getElementById('tour-modal')?.classList.add('hidden');
  document.getElementById('video-modal')?.classList.add('hidden');
  document.getElementById('panel-overlay')?.classList.add('hidden');
  closeDialogueCard();
}
