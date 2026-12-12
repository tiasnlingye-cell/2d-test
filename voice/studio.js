const voiceStudio = document.getElementById('voice-studio');
const studioPerson = document.getElementById('voice-person');
const studioKind = document.getElementById('voice-kind');
const studioEntries = document.getElementById('voice-entries');
const studioInput = document.getElementById('voice-file');
const studioTotal = document.getElementById('voice-total');
const studioNotice = document.getElementById('voice-notice');
const studioExport = document.getElementById('voice-export');
const studioSaveActions = document.getElementById('voice-save-actions');
const studioDownload = document.getElementById('voice-download');
const studioSaveAs = document.getElementById('voice-save-as');
const studioExit = document.getElementById('voice-exit');
const packagedVoice = (window.STATION_VOICE_PACK || { id:'station-v0.6', tracks:{} });
const voicePeople = ['erin','navigator','mechanic','astronaut'].map(id => ({
  id, name:CHARACTERS[id].name
}));
const voiceKinds = [
  { id:'all', name:'全部类型' },
  { id:'blessing', name:'变身祝福' },
  { id:'comfort', name:'安慰对话' },
  { id:'prelude', name:'项链前奏' },
  { id:'return', name:'复原对话' }
];

function voiceGroup(actor, kind, title, prefix, lines) {
  return { actor, kind, title, entries: lines.map((line, index) => ({ key:prefix + '-' + index, line })) };
}

const studioGroups = [
  voiceGroup('astronaut','return','复原对话','astronaut-return',hubData.astronaut.lines),
  voiceGroup('erin','blessing','变身祝福','blessing',hubData.princess.blessing),
  ...hubData.princess.comfort.map((lines, index) =>
    voiceGroup('erin','comfort','安慰对话 · 第 ' + (index + 1) + ' 组','comfort-' + index,lines)),
  voiceGroup('erin','prelude','项链前奏','prelude',['我在。']),
  voiceGroup('navigator','blessing','变身祝福','navigator-blessing',hubData.relics.navigator.lines),
  voiceGroup('mechanic','blessing','变身祝福','mechanic-blessing',hubData.relics.mechanic.lines)
];
const voiceCatalog = new Map(studioGroups.flatMap(group => group.entries.map(entry => [entry.key, entry])));
const voiceEdits = new Map();
const activeImports = new Set();
const audioTypes = {
  mp3:'audio/mpeg', wav:'audio/wav', ogg:'audio/ogg', m4a:'audio/mp4',
  aac:'audio/aac', webm:'audio/webm', flac:'audio/flac'
};
const allowedAudio = new Set([...Object.values(audioTypes), 'audio/x-wav','audio/x-m4a','audio/x-flac','audio/mp3']);
let chosenVoice = null;
let audition = null;
let auditionKey = null;
const studioEntry = document.getElementById('voice-admin-hall');
let preparedVoice = null;

function isSavedVoice(recording) {
  if (!recording || typeof recording.name !== 'string' || typeof recording.src !== 'string') return false;
  const head = /^data:([^;]+);base64,/.exec(recording.src.slice(0, 95));
  return Boolean(head && allowedAudio.has(head[1]));
}
for (const [key, track] of Object.entries(packagedVoice.tracks || {})) {
  if (voiceCatalog.has(key) && isSavedVoice(track)) voiceEdits.set(key, track);
}

function resolveVoice(key) {
  return voiceEdits.get(key)?.src || null;
}

function openVoiceDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('2d-test:beta:voice-studio', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('edits');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('浏览器的语音存储正在被其他页面占用。'));
  });
}

const voiceDB = openVoiceDatabase().catch(() => null);
const voiceReady = voiceDB.then(async db => {
  if (!db) return;
  const stored = await new Promise((resolve, reject) => {
    const s = db.transaction('edits').objectStore('edits');
    const range = IDBKeyRange.bound([packagedVoice.id, ''], [packagedVoice.id, '\uffff']);
    const request = s.getAll(range);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  for (const row of stored) {
    if (!voiceCatalog.has(row.key)) continue;
    if (row.track === null) voiceEdits.delete(row.key);
    else if (isSavedVoice(row.track)) voiceEdits.set(row.key, row.track);
  }
}).catch(() => { /* packaged voices remain available */ });

async function saveVoiceEdit(key, track) {
  const db = await voiceDB;
  if (!db) return false;
  return new Promise(resolve => {
    try {
      const transaction = db.transaction('edits', 'readwrite');
      transaction.oncomplete = () => resolve(true);
      transaction.onabort = transaction.onerror = () => resolve(false);
      transaction.objectStore('edits').put({ key, track }, [packagedVoice.id, key]);
    } catch {
      resolve(false);
    }
  });
}

function mentionVoice(message, error = false) {
  studioNotice.textContent = message;
  studioNotice.dataset.error = String(error);
}

function addStudioOptions(select, choices) {
  select.replaceChildren(...choices.map(choice => new Option(choice.name, choice.id)));
}

function refreshVoiceKinds() {
  const previous = studioKind.value;
  const kinds = new Set(studioGroups.filter(group => group.actor === studioPerson.value).map(group => group.kind));
  addStudioOptions(studioKind, voiceKinds.filter(kind => kind.id === 'all' || kinds.has(kind.id)));
  if ([...studioKind.options].some(option => option.value === previous)) studioKind.value = previous;
}

function rowButton(label, className, entry, click, disabled = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.className = className;
  button.setAttribute('aria-label', label + ' ' + entry.line);
  button.disabled = disabled;
  button.addEventListener('click', click);
  return button;
}

function renderStudio() {
  studioTotal.textContent = '已替换 ' + voiceEdits.size + ' / ' + voiceCatalog.size + ' 句';
  studioExport.disabled = activeImports.size > 0;
  const filtered = studioGroups.filter(group => group.actor === studioPerson.value &&
    (studioKind.value === 'all' || group.kind === studioKind.value));
  const groups = filtered.map(group => {
    const block = document.createElement('section');
    block.className = 'voice-group';
    const heading = document.createElement('h3');
    heading.textContent = group.title;
    block.append(heading);
    for (const entry of group.entries) {
      const row = document.createElement('div');
      row.className = 'voice-row';
      row.dataset.voiceKey = entry.key;
      const copy = document.createElement('div');
      const line = document.createElement('p');
      line.textContent = entry.line;
      const state = document.createElement('small');
      const track = voiceEdits.get(entry.key);
      state.dataset.custom = String(Boolean(track));
      state.textContent = activeImports.has(entry.key) ? '正在读取音频…' :
        track ? track.name : '待录入';
      copy.append(line,state);
      const actions = document.createElement('div');
      actions.className = 'voice-row-buttons';
      actions.append(
        rowButton(auditionKey === entry.key ? '停止' : '试听', 'voice-listen', entry, () => listenVoice(entry.key), !resolveVoice(entry.key)),
        rowButton('选文件替换', 'voice-pick', entry, () => {
          chosenVoice = entry.key;
          studioInput.value = '';
          studioInput.click();
        }, activeImports.has(entry.key)),
        rowButton('还原', 'voice-reset', entry, () => removeVoice(entry.key), !track || activeImports.has(entry.key)),
      );
      row.append(copy,actions);
      block.append(row);
    }
    return block;
  });
  studioEntries.replaceChildren(...groups);
}

function stopAudition(refresh = false) {
  if (audition) audition.pause();
  audition = null;
  auditionKey = null;
  if (refresh) renderStudio();
}

function listenVoice(key) {
  if (auditionKey === key) { stopAudition(true); return; }
  stopAudition();
  const src = resolveVoice(key);
  if (!src) return;
  const playing = new Audio(src);
  audition = playing;
  auditionKey = key;
  playing.addEventListener('ended', () => { if (audition === playing) stopAudition(true); });
  playing.play().catch(() => {
    if (audition !== playing) return;
    stopAudition(true);
    mentionVoice('这段音频无法播放。请检查声音权限或文件格式。', true);
  });
  renderStudio();
}

function detectVoiceType(file) {
  const type = file.type.toLowerCase();
  return allowedAudio.has(type) ? type : audioTypes[file.name.split('.').pop().toLowerCase()];
}

function asVoiceData(file) {
  return new Promise((resolve, reject) => {
    const mime = detectVoiceType(file);
    if (!mime || !file.size) { reject(new Error('请选择有内容的 MP3、WAV、OGG、M4A、AAC、WebM 或 FLAC 音频。')); return; }
    const blob = new Blob([file], { type:mime });
    const temporary = URL.createObjectURL(blob);
    const audio = document.createElement('audio');
    let settled = false;
    function complete(error) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      audio.removeAttribute('src');
      audio.load();
      URL.revokeObjectURL(temporary);
      if (error) { reject(error); return; }

      const reader = new FileReader();
      reader.onload = () => resolve({ name:file.name, src:reader.result });
      reader.onerror = () => reject(new Error('读取音频文件失败。'));
      reader.readAsDataURL(blob);
    }
    const timer = window.setTimeout(() => complete(new Error('浏览器未能读取此音频。')), 12000);
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => complete(Number.isFinite(audio.duration) && audio.duration > 0
      ? null : new Error('文件里没有可播放的音轨。'));
    audio.onerror = () => complete(new Error('浏览器无法解码这段音频。'));
    audio.src = temporary;
  });
}

studioInput.addEventListener('change', async () => {
  const key = chosenVoice;
  chosenVoice = null;
  const file = studioInput.files[0];
  if (!file || !voiceCatalog.has(key) || activeImports.has(key)) return;
  activeImports.add(key);
  renderStudio();
  try {
    const track = await asVoiceData(file);
    if (auditionKey === key) stopAudition();
    voiceEdits.set(key, track);
    clearPreparedVoice();
    const saved = await saveVoiceEdit(key, track);
    mentionVoice(saved ? '已替换并保存到当前浏览器。' : '已替换。这次更改可以通过编译下载保存。');
  } catch (error) {
    mentionVoice(error.message || '音频替换失败。', true);
  } finally {
    activeImports.delete(key);
    renderStudio();
  }
});

async function removeVoice(key) {
  if (!voiceEdits.has(key) || activeImports.has(key)) return;
  if (auditionKey === key) stopAudition();
  activeImports.add(key);
  voiceEdits.delete(key);
  clearPreparedVoice();
  renderStudio();
  const saved = await saveVoiceEdit(key, null);
  activeImports.delete(key);
  renderStudio();
  mentionVoice(saved ? '已移除这句台词的录音。' : '已还原。可以通过编译下载保存。');
}

function clearPreparedVoice() {
  if (!preparedVoice) return;
  URL.revokeObjectURL(preparedVoice.url);
  preparedVoice = null;
  studioDownload.removeAttribute('href');
  studioSaveActions.hidden = true;
}

function prepareVoiceBuild() {
  if (activeImports.size) return;
  const id = globalThis.crypto?.randomUUID?.() || 'voice-' + Date.now().toString(36);
  const pack = JSON.stringify({ id, tracks:Object.fromEntries(voiceEdits) })
    .replace(/[<>&]/g, character => '\\u' + character.charCodeAt(0).toString(16).padStart(4, '0'));
  const blob = new Blob(['window.STATION_VOICE_PACK = ',pack,';\n'], {type:'text/javascript;charset=utf-8'});
  clearPreparedVoice();
  preparedVoice = { blob, url:URL.createObjectURL(blob) };
  studioDownload.href = preparedVoice.url;
  studioSaveAs.hidden = typeof window.showDirectoryPicker !== 'function';
  studioSaveActions.hidden = false;
  mentionVoice('文件已生成（' + (blob.size / 1e6).toFixed(1) + ' MB）。直接保存到游戏 voice 文件夹，或下载后替换其中的同名文件。');
  studioDownload.focus({ preventScroll:true });
}

async function savePreparedVoice() {
  const prepared = preparedVoice;
  if (!prepared || typeof window.showDirectoryPicker !== 'function') return;
  try {
    const folder = await window.showDirectoryPicker({ mode:'readwrite' });
    const target = folder.name === 'voice' ? folder : await folder.getDirectoryHandle('voice');
    const item = await target.getFileHandle('voice-pack.js');
    const writable = await item.createWritable();
    await writable.write(prepared.blob);
    await writable.close();
    mentionVoice('已保存到 voice/voice-pack.js。转发整个游戏文件夹即可保留这些语音。');
  } catch (error) {
    if (error.name === 'AbortError') return;
    mentionVoice('未能写入文件夹。请选游戏根目录或 voice 文件夹，也可以下载后手动替换。', true);
  }
}

function enterStudio() {
  if (!hallSettings.open || hall.locked || conversation) return;
  hallSettings.close();
  cancelAnimationFrame(hall.frame);
  stationLobby.hidden = true;
  voiceStudio.hidden = false;
  mentionVoice('');
  studioExport.disabled = true;
  voiceReady.then(() => { if (!voiceStudio.hidden) renderStudio(); });
  studioExit.focus({ preventScroll:true });
  window.scrollTo(0, 0);
}

function exitStudio() {
  if (voiceStudio.hidden) return;
  stopAudition();
  voiceStudio.hidden = true;
  stationLobby.hidden = false;
  hall.time = performance.now();
  hall.frame = requestAnimationFrame(stepHall);
  settingsButton.focus({ preventScroll:true });
  hallSettings.showModal();
  studioEntry.focus({ preventScroll:true });
  window.scrollTo(0, 0);
}

addStudioOptions(studioPerson,voicePeople);
refreshVoiceKinds();
studioPerson.addEventListener('change', () => { stopAudition(); refreshVoiceKinds(); renderStudio(); });
studioKind.addEventListener('change', () => { stopAudition(); renderStudio(); });
studioExport.addEventListener('click', prepareVoiceBuild);
studioSaveAs.addEventListener('click', savePreparedVoice);
studioDownload.addEventListener('click', () => mentionVoice('已请求下载。请将文件放进游戏的 voice 文件夹并替换同名文件。'));
studioExit.addEventListener('click', exitStudio);
studioEntry.addEventListener('click',enterStudio);
document.getElementById('release-download').hidden = !location.hostname.endsWith('.preview.chatgpt.site');
