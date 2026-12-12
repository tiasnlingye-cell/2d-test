    const stage = document.querySelector('.stage');
    const menu = document.querySelector('.menu');
    const arrival = document.querySelector('.arrival');
    const start = document.querySelector('.start');
    const back = document.querySelector('.back');
    const sound = document.querySelector('.sound');
    const status = document.querySelector('[role="status"]');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let soundEnabled = true;
    let audio;
    let openingTimer;

    try { soundEnabled = localStorage.getItem('2d-test:beta:sound') !== 'off'; } catch {}

    function updateSoundButton() {
      sound.setAttribute('aria-pressed', String(soundEnabled));
      sound.lastElementChild.textContent = soundEnabled ? '音效开' : '音效关';
    }

    async function playSignal(opening = false) {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!soundEnabled || !AudioEngine) return;
      try {
        audio ??= new AudioEngine();
        if (audio.state === 'suspended') await audio.resume();
        if (!soundEnabled) return;

        const notes = opening ? [164.81, 246.94, 329.63, 493.88] : [493.88];
        notes.forEach((frequency, index) => {
          const note = audio.createOscillator();
          const volume = audio.createGain();
          const at = audio.currentTime + index * .11;
          const duration = opening && index === notes.length - 1 ? .24 : .11;
          note.type = index === 0 && opening ? 'triangle' : 'square';
          note.frequency.value = frequency;
          volume.gain.setValueAtTime(.0001, at);
          volume.gain.exponentialRampToValueAtTime(.035, at + .018);
          volume.gain.exponentialRampToValueAtTime(.0001, at + duration);
          note.connect(volume).connect(audio.destination);
          note.start(at);
          note.stop(at + duration + .015);
        });
      } catch {
        // The title screen stays usable when the browser blocks audio.
      }
    }

    function beginOpening() {
      if (stage.dataset.state !== 'title') return;
      stage.dataset.state = 'opening';
      start.disabled = true;
      status.textContent = '正在开启舱门';
      playSignal(true);
      openingTimer = window.setTimeout(() => {
        stage.dataset.state = 'arrived';
        menu.hidden = true;
        arrival.hidden = false;
        status.textContent = '舱门已开启';
        openingTimer = window.setTimeout(() => {
          showStationLobby();
        }, reducedMotion.matches ? 30 : 720);
      }, reducedMotion.matches ? 30 : 1100);
    }

    function returnToTitle() {
      if (stage.dataset.state === 'title') return;
      window.clearTimeout(openingTimer);
      stage.dataset.state = 'title';
      arrival.hidden = true;
      menu.hidden = false;
      start.disabled = false;
      status.textContent = '';
      start.focus({ preventScroll: true });
    }

    updateSoundButton();
    sound.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      updateSoundButton();
      try { localStorage.setItem('2d-test:beta:sound', soundEnabled ? 'on' : 'off'); } catch {}
      if (soundEnabled) playSignal();
    });
    start.addEventListener('click', beginOpening);
    back.addEventListener('click', returnToTitle);
    document.addEventListener('keydown', event => {
      if (stage.hidden || event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Escape' && stage.dataset.state !== 'title') {
        event.preventDefault();
        returnToTitle();
      }
      if (event.key === 'Enter' && stage.dataset.state === 'title' &&
          !(document.activeElement instanceof HTMLButtonElement)) {
        event.preventDefault();
        beginOpening();
      }
    });
