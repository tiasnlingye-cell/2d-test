// 说话者、立绘、语音和逐句推进。文本与音轨索引在 voice/。
function stopVoice() {
  if (voiceAudio) voiceAudio.pause();
  voiceAudio = null;
}

function speakLine(voice, index) {
  stopVoice();
  if (!voice || !soundEnabled) return;
  const recording = resolveVoice(voice + '-' + index);
  if (!recording) return;
  voiceAudio = new Audio(recording);
  voiceAudio.play().catch(() => {
    // Dialogue remains fully operable where media playback is restricted.
  });
}

function drawDialogueLine() {
  const { index, lines, speaker, voice } = conversation;
  dialogueSpeaker.textContent = speaker;
  dialogueLine.textContent = lines[index];
  nextLine.firstChild.textContent = index === lines.length - 1 ? '结束 ' : '继续 ';
  speakLine(voice, index);
}

function beginDialogue({ actor, speaker, lines, voice, source, after }) {
  if (conversation || stationLobby.hidden) return;
  stopHallWalking();
  conversation = { speaker: CHARACTERS[actor]?.name ?? speaker, lines, voice, source, after, index: 0 };
  hubControls.inert = true;
  const portrait = dialoguePortraits.get(actor);
  projection.hidden = !portrait;
  if (portrait) {
    projection.dataset.form = actor;
    projectionHero.replaceChildren(portrait);
  }
  royalCrownDetail.hidden = true;
  inspectRoyalCrown.hidden = actor !== 'erin';
  inspectRoyalCrown.setAttribute('aria-expanded', 'false');
  drawDialogueLine();
  dialogue.hidden = false;
  nextLine.focus({ preventScroll: true });
}

function advanceDialogue() {
  if (!conversation) return;
  if (conversation.index + 1 < conversation.lines.length) {
    conversation.index++;
    drawDialogueLine();
    return;
  }
  const { source, after } = conversation;
  conversation = null;
  dialogue.hidden = true;
  projection.hidden = true;
  projectionHero.replaceChildren();
  necklaceDisplay.hidden = true;
  hubControls.inert = false;
  stopVoice();
  if (after) {
    after();
    return;
  }
  (source?.disabled ? portalEntry : source)?.focus({ preventScroll: true });
}

dialogue.addEventListener('click', advanceDialogue);
inspectRoyalCrown.addEventListener('click', (event) => {
  event.stopPropagation();
  royalCrownDetail.hidden = !royalCrownDetail.hidden;
  inspectRoyalCrown.setAttribute('aria-expanded', String(!royalCrownDetail.hidden));
});
