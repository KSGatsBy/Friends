// ============================================================================
// CENTRAL PERK & 4TH FLOOR APARTMENTS · SHARED STATE, PRESETS & FALLBACK DATA
// ============================================================================

const FALLBACK_LINES = [
  {
    id: 1, season: 3, episode: 2, timestamp: "00:04:23", character: "Ross",
    text: "We were on a break!",
    translation: "我们当时已经分手（处于冷静期）了！",
    emotes: { rachel: "💢", chandler: "😬", monica: "🙄", joey: "👀" },
    context_before: ["Monica: What are you doing here?", "Ross: I came to talk to Rachel."],
    context_after: ["Rachel: You had no right to sleep with that girl!", "Chandler: Oh boy, here we go again."]
  },
  {
    id: 2, season: 1, episode: 1, timestamp: "00:02:15", character: "Joey",
    text: "How you doin'?",
    translation: "近来可好啊，美女？",
    emotes: { rachel: "😳", phoebe: "😂", monica: "🤦‍♀️", chandler: "😏" },
    context_before: ["Rachel: Hi, I'm Rachel. I'm new here.", "Joey: Oh, really? Well, let me tell you something."],
    context_after: ["Rachel: Is that your signature line?", "Monica: Joey, stop it. She just got here."]
  },
  {
    id: 3, season: 5, episode: 16, timestamp: "00:12:35", character: "Ross",
    text: "PIVOT! PIVOT! PIVOT!",
    translation: "拐弯！往这边拐！拐啊！",
    emotes: { chandler: "💢", rachel: "😂", joey: "💪", monica: "😮" },
    context_before: ["Chandler: I can't push this couch anymore.", "Ross: You just have to turn it slightly."],
    context_after: ["Chandler: SHUT UP! SHUT UP! SHUT UP!", "Rachel: I don't think it's gonna pivot anymore."]
  },
  {
    id: 4, season: 2, episode: 6, timestamp: "00:08:42", character: "Phoebe",
    text: "Smelly cat, smelly cat, what are they feeding you?",
    translation: "臭臭猫，臭臭猫，他们到底给你喂了什么？",
    emotes: { rachel: "🎵", monica: "👏", joey: "🎶", chandler: "😺", ross: "👏" },
    context_before: ["Monica: Phoebe, are you playing at Central Perk tonight?", "Phoebe: Yes! I'm walking up to the mic right now!"],
    context_after: ["Rachel: Oh, that's... weirdly catchy.", "Phoebe: Thanks! It's not his fault."]
  },
  {
    id: 5, season: 4, episode: 12, timestamp: "00:15:10", character: "Chandler",
    text: "Could I BE any more sarcastic?",
    translation: "我还能再讽刺一点吗？",
    emotes: { monica: "😂", joey: "🤣", ross: "😑", rachel: "☕" },
    context_before: ["Monica: Chandler, can you take this seriously for once?", "Chandler: I am taking it very seriously."],
    context_after: ["Monica: That tone is exactly what I'm talking about.", "Joey: Honestly, I think he's got a point."]
  },
  {
    id: 6, season: 8, episode: 14, timestamp: "00:05:30", character: "Rachel",
    text: "No uterus, no opinion.",
    translation: "没子宫的人，没资格发表意见。",
    emotes: { monica: "👏", phoebe: "💯", ross: "🤐", chandler: "😬" },
    context_before: ["Ross: Wait, Braxton Hicks contractions aren't even real pain, right?", "Monica: Ross, tread very carefully."],
    context_after: ["Ross: I'm just reading what the parenting book says!", "Monica: Seriously, Ross, stop talking."]
  },
  {
    id: 7, season: 10, episode: 3, timestamp: "00:11:20", character: "Monica",
    text: "I KNOW!",
    translation: "我知道！！",
    emotes: { rachel: "❤️", chandler: "🙉", joey: "😆", phoebe: "✨" },
    context_before: ["Rachel: Can you believe we always get the best couch in Central Perk?", "Phoebe: And Gunther always brings our coffee first!"],
    context_after: ["Chandler: And there's the volume we all love.", "Joey: My ears are still ringing."]
  },
  {
    id: 8, season: 10, episode: 9, timestamp: "00:18:45", character: "Joey",
    text: "Joey doesn't share food!",
    translation: "乔伊从不跟人分享食物！",
    emotes: { joey: "🍰", rachel: "😂", phoebe: "🍟", monica: "🙄", gunther: "🧁" },
    context_before: ["Rachel: Joey, why are you staring at Gunther's cake counter?", "Joey: Everything was fine until she reached for my fries last night."],
    context_after: ["Phoebe: You didn't let her have one single fry?", "Joey: It's a rule! That chocolate cake on the bar is all mine too."]
  },
  {
    id: 9, season: 6, episode: 17, timestamp: "00:03:50", character: "Ross",
    text: "Unagi is a state of total awareness.",
    translation: "“鳗鱼（Unagi）”是一种全然戒备的终极境界。",
    emotes: { rachel: "🍣", phoebe: "😂", chandler: "🤦‍♂️" },
    context_before: ["Rachel: Ross, why are you touching your temples like that?", "Phoebe: Did you get another bad headache?"],
    context_after: ["Rachel: Pretty sure unagi is freshwater eel at the sushi bar.", "Chandler: Say it again and I'll order you with soy sauce."]
  },
  {
    id: 10, season: 4, episode: 11, timestamp: "00:20:10", character: "Monica",
    text: "Seven! Seven! Seven!",
    translation: "七！七！七！",
    emotes: { rachel: "😳", chandler: "🤯", joey: "👀", phoebe: "😂" },
    context_before: ["Chandler: I really need some relationship advice here.", "Rachel: Well, Monica drew a whole diagram on a napkin."],
    context_after: ["Joey: Wait, why are there numbers on that napkin?", "Chandler: I think I need another cup of coffee."]
  },
  {
    id: 12, season: 2, episode: 14, timestamp: "00:19:40", character: "Phoebe",
    text: "See? He's her lobster!",
    translation: "看到了吧？他就是她的那只龙虾（天生一对）！",
    emotes: { ross: "❤️", rachel: "🦞", monica: "🥰", joey: "❓" },
    context_before: ["Joey: Why do you keep calling Ross a lobster?", "Phoebe: Because lobsters fall in love and mate for life!"],
    context_after: ["Monica: They actually walk around the tank holding claws?", "Chandler: Great, now I feel guilty about seafood."]
  }
];

const WORD_DICT = {
  "break": { phonetic: "/breɪk/", meaning: "n. 休息；暂停；（感情的）分手冷静期" },
  "doin": { phonetic: "/ˈduːɪn/", meaning: "v. (口语) doing，近来如何" },
  "pivot": { phonetic: "/ˈpɪvət/", meaning: "v./n. 枢轴旋转；转向；拐弯" },
  "smelly": { phonetic: "/ˈsmeli/", meaning: "adj. 有臭味的，难闻的" },
  "feeding": { phonetic: "/ˈfiːdɪŋ/", meaning: "v. 喂养，给……食物" },
  "sarcastic": { phonetic: "/sɑːrˈkæstɪk/", meaning: "adj. 讽刺的，挖苦的，阴阳怪气的" },
  "uterus": { phonetic: "/ˈjuːtərəs/", meaning: "n. 子宫" },
  "opinion": { phonetic: "/əˈpɪnjən/", meaning: "n. 意见，看法，主张" },
  "share": { phonetic: "/ʃer/", meaning: "v. 分享，分担，共用" },
  "unagi": { phonetic: "/uːˈnɑːɡi/", meaning: "n. 日语“淡水鳗鱼”；Ross 自创的“全然戒备状态”" },
  "awareness": { phonetic: "/əˈwernəs/", meaning: "n. 警觉，意识，察觉" },
  "total": { phonetic: "/ˈtoʊtl/", meaning: "adj. 完全的，彻底的，全部的" },
  "lobster": { phonetic: "/ˈlɑːbstər/", meaning: "n. 龙虾；《老友记》俚语指“灵魂伴侣”" },
  "sucks": { phonetic: "/sʌks/", meaning: "v. (俚语) 糟透了，令人不快" },
  "uncomfortable": { phonetic: "/ʌnˈkʌmftəbl/", meaning: "adj. 不自在的，尴尬的" },
  "sandwich": { phonetic: "/ˈsænwɪtʃ/", meaning: "n. 三明治" },
  "coffee": { phonetic: "/ˈkɔːfi/", meaning: "n. 咖啡" },
  "refill": { phonetic: "/ˈriːfɪl/", meaning: "n./v. 续杯，再装满" },
  "cheesecake": { phonetic: "/ˈtʃiːzkeɪk/", meaning: "n. 芝士蛋糕，奶油干酪蛋糕" },
  "canoe": { phonetic: "/kəˈnuː/", meaning: "n. 独木舟，皮划艇" },
  "turkey": { phonetic: "/ˈtɜːrki/", meaning: "n. 火鸡（感恩节经典料理）" },
  "recliner": { phonetic: "/rɪˈklaɪnər/", meaning: "n. 活动躺椅（Joey 与 Chandler 的挚爱）" },
  "foosball": { phonetic: "/ˈfuːzbɔːl/", meaning: "n. 桌上足球游戏" },
  "peephole": { phonetic: "/ˈpiːphoʊl/", meaning: "n. 门上的猫眼，窥视孔" },
  "transponster": { phonetic: "/trænˈspɑːnstər/", meaning: "n. Rachel 情急之下瞎编的词（试图猜 Chandler 的职业）" },
  "hazelnut": { phonetic: "/ˈheɪzlnʌt/", meaning: "n. 榛子，榛果" },
  "latte": { phonetic: "/ˈlɑːteɪ/", meaning: "n. 拿铁咖啡" }
};

const CHAR_META = {
  rachel:   { name: "Rachel",   color: "#E8739A", role: "橙色大沙发左座" },
  monica:   { name: "Monica",   color: "#F5A623", role: "橙色大沙发中座" },
  chandler: { name: "Chandler", color: "#8E6FD4", role: "橙色大沙发右座" },
  ross:     { name: "Ross",     color: "#4A90D9", role: "右侧单人灰扶手椅" },
  joey:     { name: "Joey",     color: "#E85D5D", role: "吧台橙色高脚凳" },
  phoebe:   { name: "Phoebe",   color: "#5EBF8D", role: "右侧红沙发吉他角" },
  gunther:  { name: "Gunther",  color: "#D4AF37", role: "左侧咖啡吧台店长" }
};

// ==================== 3D VOXEL SCENE STATE ====================
let scene, camera, renderer, controls, raycaster, mouse;
let isRetroPixel = false;
let timeOfDay = 0; // 0: Studio Canvas, 1: Day, 2: Evening, 3: Night
let allLines = [];
let vocabWords = new Set();

const charObjects = {};
const interactiveMeshes = [];
const warmPointLights = [];
const lampBulbs = [];
const steamParticles = [];
const noteParticles = [];
let dustParticles = null;
let nycBackdropMesh = null;
let currentPolaroidDataUrl = null;
let currentPolaroidQuote = null;
let serviceSignGroup = null;
let camTargetPos = null;
let camTargetLook = null;

// Dual-Diorama Scene State (Central Perk <-> 4th-Floor Dual Apartments 360° Spin Switch!)
let stageSpinGroup = null;
let cafeDioramaGroup = null;
let monicaDioramaGroup = null;
let isMonicaDioramaBuilt = false; // Lazy-built in idle callback or on first switch
let currentLocation = 'cafe';     // 'cafe' | 'monica'
let spinTransition = null;        // { startTime, duration, targetLocation, swapped }

// Live Subtitle & Aspect Ratio State for Social Media Video Compositor
const activeSubtitleState = {
  charKey: 'ross',
  speaker: 'Ross',
  color: '#4A90D9',
  text: 'We were on a break!',
  translation: '我们当时已经分手（处于冷静期）了！',
  epLabel: 'S03E02',
  updatedAt: 0
};
let currentAspectMode = 'auto'; // 'auto' | '16:9' | '9:16' | '3:4'

// Dynamic 4th-Floor & Interactive Prop Animations
const animatedDoors = [];
const animatedRecliners = [];
const animatedFoosball = {
  rods: [],
  ball: null,
  spinUntil: 0
};
const animatedCanoe = {
  group: null,
  oar1: null,
  oar2: null,
  activeUntil: 0
};
const animatedPets = {
  duck: null,
  duckHead: null,
  chick: null,
  chickHead: null,
  quackUntil: 0
};
const animatedCheesecake = {
  group: null,
  fork: null,
  nibbleUntil: 0
};
const sparkleParticles = [];

// Dynamic Manhattan Street & Window Micro-Ecology State
const animatedYellowCab = {
  group: null,
  wheels: [],
  headlights: [],
  taillights: [],
  frontSpot: null,
  x: -12.5,
  speed: 4.6,
  isWaiting: false,
  resumeTime: 0
};
const animatedPigeon = {
  group: null,
  head: null,
  leftWing: null,
  rightWing: null,
  flutterTimer: 0,
  nextPeckTime: 2500
};
let joeyTvLight = null;
let joeyTvScreenMesh = null;
const hallwaySconceLights = [];

// Isometric Camera Presets (Supports both Central Perk and 4th Floor Apartments!)
const CAM_PRESETS = {
  island:   { pos: new THREE.Vector3(-27.5, 27.0, 35.0), look: new THREE.Vector3(-0.3, 1.8, 0.4), slider: 22 },
  overview: { pos: new THREE.Vector3(-13.0, 20.0, 26.5), look: new THREE.Vector3(-0.3, 2.1, 0.8), slider: 48 },
  couch:    { pos: new THREE.Vector3(-0.6, 6.8, 13.5),   look: new THREE.Vector3(-0.6, 2.1, 4.2), slider: 86 },
  bar:      { pos: new THREE.Vector3(-3.2, 7.5, 11.5),   look: new THREE.Vector3(-9.2, 2.5, -0.5), slider: 78 },
  stage:    { pos: new THREE.Vector3(4.5, 7.5, 12.2),    look: new THREE.Vector3(10.2, 2.5, 2.2), slider: 78 }
};

const MONICA_CAM_PRESETS = {
  island:   { pos: new THREE.Vector3(0.0, 68.0, 102.0), look: new THREE.Vector3(0.0, 2.0, -1.0), slider: 15 },
  overview: { pos: new THREE.Vector3(0.0, 48.0, 74.0), look: new THREE.Vector3(0.0, 2.2, -0.5), slider: 38 },
  couch:    { pos: new THREE.Vector3(-19.8, 12.0, 18.0), look: new THREE.Vector3(-16.8, 2.2, 1.5), slider: 75 },
  bar:      { pos: new THREE.Vector3(19.8, 12.0, 18.0), look: new THREE.Vector3(16.8, 2.2, 1.5), slider: 75 },
  stage:    { pos: new THREE.Vector3(0.0, 9.0, 16.0), look: new THREE.Vector3(0.0, 1.8, 3.5), slider: 82 }
};
