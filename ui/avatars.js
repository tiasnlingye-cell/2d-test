const avatarPicker = document.getElementById('avatar-picker');
const avatarTrigger = document.getElementById('choose-avatar');
const currentAvatar = document.getElementById('current-avatar');
const avatarOptions = document.getElementById('avatar-options');
const avatarStorageKey = '2d-test:beta:player-avatar';
let selectedAvatar = 'question';

try {
  const saved = localStorage.getItem(avatarStorageKey);
  if (Object.hasOwn(PLAYER_AVATARS,saved)) selectedAvatar = saved;
} catch {}

function renderAvatar() {
  const avatar = PLAYER_AVATARS[selectedAvatar];
  currentAvatar.src = avatar.image;
  avatarTrigger.setAttribute('aria-label','更换头像 · 当前为'+avatar.name);
  for (const option of avatarOptions.children) {
    option.setAttribute('aria-pressed',String(option.dataset.avatar===selectedAvatar));
  }
}

for (const [id,avatar] of Object.entries(PLAYER_AVATARS)) {
  const option = document.createElement('button');
  option.type = 'button';
  option.className = 'avatar-option';
  option.dataset.avatar = id;
  const image = document.createElement('img');
  image.className = 'avatar-face';
  image.src = avatar.image;
  image.alt = '';
  image.width = image.height = 88;
  const name = document.createElement('span');
  name.textContent = avatar.name;
  option.append(image,name);
  option.addEventListener('click',() => {
    selectedAvatar = id;
    try { localStorage.setItem(avatarStorageKey,id); } catch {}
    renderAvatar();
    avatarPicker.close();
  });
  avatarOptions.append(option);
}

avatarTrigger.addEventListener('click',() => {
  if (hall.locked || conversation) return;
  stopHallWalking();
  avatarPicker.showModal();
  avatarOptions.querySelector('[aria-pressed="true"]').focus();
});
renderAvatar();
