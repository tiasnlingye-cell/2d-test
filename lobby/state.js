// 大厅控件和会话状态。新增控件引用集中在此。
const hubData = STATION_DIALOGUES;
const titleScreen = document.querySelector('.stage');
const stationLobby = document.getElementById('lobby');
const stationLevel = document.getElementById('level');
const hubControls = document.getElementById('hub-controls');
const hallSettings = document.getElementById('hall-settings');
const settingsButton = document.getElementById('open-hall-settings');
const hubRoom = document.getElementById('hub-room');
const portalEntry = document.getElementById('portal-entry');
const warp = document.getElementById('portal-cinematic');
const transformButton = document.getElementById('transform');
const toTitleButton = document.getElementById('title-back');
const report = document.getElementById('report');
const hubToast = document.getElementById('hub-toast');
const hallActor = document.getElementById('hall-actor');
const hubCanvas = document.getElementById('lobby-hero');
const projectionHero = document.getElementById('projection-hero');
const dialogue = document.getElementById('dialogue');
const dialogueSpeaker = document.getElementById('dialogue-speaker');
const dialogueLine = document.getElementById('dialogue-line');
const nextLine = document.getElementById('dialogue-next');
const projection = document.getElementById('projection');
const inspectRoyalCrown = document.getElementById('inspect-royal-crown');
const royalCrownDetail = document.getElementById('royal-crown-detail');
const necklace = document.getElementById('necklace');
const necklaceDisplay = document.getElementById('necklace-show');
const necklaceAside = document.getElementById('necklace-aside');
const activeCharm = document.getElementById('active-charm');
const bedArea = document.getElementById('personal-bed');
const bedRest = document.getElementById('bed-rest');
const crownRelic = document.getElementById('crown-relic');
const relicButtons = [...document.querySelectorAll('[data-relic]')];

const crownFlight = document.getElementById('crown-flight');
const hallObjects = [...hubRoom.querySelectorAll('[data-object]')];
const hallSpawn = hallCellCenter([9, 8]);
const hallKeys = new Set(['KeyA', 'KeyD', 'KeyS', 'KeyW', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
const hall = {
  ...hallSpawn,
  facing: 1,
  spriteView: 'front',
  phase: 0,
  walking: false,
  route: [],
  arrival: null,
  keys: new Set(),
  time: 0,
  frame: 0,
  locked: false,
  toastTimer: 0,
  timer: 0,
  portalTimer: 0,
};
let activeForm = 'astronaut';
let heldRelic = null;
let comfortIndex = 0;
let conversation = null;
let voiceAudio = null;
let dialoguePortraits;

warp.firstElementChild.style.backgroundImage = getComputedStyle(
  document.querySelector('.art'),
  '::after'
).backgroundImage;
