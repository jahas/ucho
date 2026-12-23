import {
  CATEGORIES,
  createAeolianTriads,
  createExercise,
  createIonianTriads,
  createUnseenExercise,
  modeTonicName,
  spellDiatonicModeNote,
} from './theory.js';
import {
  createPianoSampleUrls,
  pianoToneNoteName,
  PIANO_SAMPLE_MAX_MIDI,
  PIANO_SAMPLE_MIN_MIDI,
} from './piano-samples.js';
import * as Tone from 'tone';

const APP_BASE_URL = import.meta.env.BASE_URL;
const SESSION_LENGTH = 10;
const LETTERS = ['A', 'B', 'C', 'D'];
const WHITE_PITCH_CLASSES = new Set([0, 2, 4, 5, 7, 9, 11]);
const TRIAD_QUALITY_LABELS = {
  major: 'DUROWY',
  minor: 'MOLOWY',
  diminished: 'ZMNIEJSZONY',
};
const TRIAD_QUALITY_SUFFIXES = { major: 'dur', minor: 'moll', diminished: 'zmniejszony' };
const state = {
  view: 'quiz',
  category: 'progressions',
  intervalMode: 'ascending',
  noteMode: 'easy',
  exercise: null,
  answered: 0,
  correct: 0,
  streak: 0,
  isAnswered: false,
  isComplete: false,
  cabinetEnabled: true,
  pianoRootMidi: 60,
  pianoScaleRoots: { ionian: null, aeolian: null },
  pianoChordsEnabled: { ionian: false, aeolian: false },
  playbackSpeed: 1,
};
const seenQuestions = new Set();

const elements = {
  quizView: document.querySelector('#quiz-view'),
  pianoView: document.querySelector('#piano-view'),
  workspaceTitle: document.querySelector('#workspace-title'),
  newSessionButton: document.querySelector('#new-session-button'),
  playbackSpeed: document.querySelector('#playback-speed'),
  playbackSpeedValue: document.querySelector('#playback-speed-value'),
  pianoKeyboard: document.querySelector('#piano-keyboard'),
  pianoRootLabel: document.querySelector('#piano-root-label'),
  pianoScaleLabel: document.querySelector('#piano-scale-label'),
  pianoChordButtons: document.querySelector('#piano-chord-buttons'),
  pianoAeolianScaleLabel: document.querySelector('#piano-aeolian-scale-label'),
  pianoAeolianChordButtons: document.querySelector('#piano-aeolian-chord-buttons'),
  pianoChordHints: document.querySelectorAll('[data-chord-hint]'),
  pianoVolume: document.querySelector('#piano-volume'),
  pianoVolumeValue: document.querySelector('#piano-volume-value'),
  pianoStatus: document.querySelector('#piano-status'),
  categoryBadge: document.querySelector('#category-badge'),
  questionCounter: document.querySelector('#question-counter'),
  questionTitle: document.querySelector('#question-title'),
  questionInstruction: document.querySelector('#question-instruction'),
  intervalModes: document.querySelector('#interval-modes'),
  noteModes: document.querySelector('#note-modes'),
  audioDescription: document.querySelector('#audio-description'),
  audioStatus: document.querySelector('#audio-status'),
  audioPlayer: document.querySelector('#audio-player'),
  playButton: document.querySelector('#play-button'),
  answerGrid: document.querySelector('#answer-grid'),
  feedback: document.querySelector('#feedback'),
  continueButton: document.querySelector('#continue-button'),
  progressCount: document.querySelector('#progress-count'),
  progressFill: document.querySelector('#progress-fill'),
  progressCaption: document.querySelector('#progress-caption'),
  scoreValue: document.querySelector('#score-value'),
  scoreCaption: document.querySelector('#score-caption'),
  correctStat: document.querySelector('#correct-stat'),
  streakStat: document.querySelector('#streak-stat'),
};

let activeSynths = [];
let pianoSampler;
let pianoSamplerPromise;
let playbackTimer;
let playbackGeneration = 0;
let cabinetEffectsPromise;
let instrumentPlaybackGeneration = 0;
let pianoVolumeGain;
const instrumentSynths = new Set();
const instrumentSynthTimers = new Set();

function loadCabinetEffects() {
  if (cabinetEffectsPromise) return cabinetEffectsPromise;

  const distortion = new Tone.Distortion({ distortion: 0.16, oversample: '2x' });
  const convolver = new Tone.Convolver();
  const bass = new Tone.Filter({ type: 'lowshelf', frequency: 500, gain: -1 });
  const mid = new Tone.Filter({ type: 'peaking', frequency: 1500, Q: Math.SQRT1_2, gain: 1.5 });
  const treble = new Tone.Filter({ type: 'highshelf', frequency: 3000, gain: -2 });
  const outputGain = new Tone.Gain(11.2);
  distortion.chain(convolver, bass, mid, treble, outputGain);

  const effects = { input: distortion, output: outputGain, nodes: [distortion, convolver, bass, mid, treble, outputGain] };
  cabinetEffectsPromise = convolver.load(`${APP_BASE_URL}impulses/fox_ac30.wav`)
    .then(() => effects)
    .catch((error) => {
      effects.nodes.forEach((node) => node.dispose());
      cabinetEffectsPromise = undefined;
      throw error;
    });

  return cabinetEffectsPromise;
}

function loadPianoSampler() {
  if (pianoSampler) return Promise.resolve(pianoSampler);
  if (pianoSamplerPromise) return pianoSamplerPromise;

  let sampler;
  pianoSamplerPromise = new Promise((resolve, reject) => {
    sampler = new Tone.Sampler({
      urls: createPianoSampleUrls(),
      baseUrl: `${APP_BASE_URL}piano/piano-mp3/`,
      attack: 0.003,
      release: 0.2,
      volume: 4,
      onload: () => resolve(sampler),
      onerror: reject,
    });
  }).then((loadedSampler) => {
    pianoSampler = loadedSampler;
    return loadedSampler;
  }).catch((error) => {
    sampler?.dispose();
    pianoSamplerPromise = undefined;
    throw error;
  });

  return pianoSamplerPromise;
}

function getPianoVolumeGain() {
  if (!pianoVolumeGain) {
    pianoVolumeGain = new Tone.Gain(Number(elements.pianoVolume.value) / 100);
  }
  return pianoVolumeGain;
}

function connectCabinetOutput(effects, destination) {
  effects.output.disconnect();
  if (destination) effects.output.connect(destination);
  else effects.output.toDestination();
}

function updatePlaybackSpeed() {
  state.playbackSpeed = Number(elements.playbackSpeed.value);
  elements.playbackSpeedValue.value = `${state.playbackSpeed.toLocaleString('pl-PL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}×`;
}

function renderWorkspace() {
  const pianoIsActive = state.view === 'piano';
  elements.quizView.hidden = pianoIsActive;
  elements.pianoView.hidden = !pianoIsActive;
  elements.newSessionButton.hidden = pianoIsActive;
  elements.workspaceTitle.textContent = pianoIsActive ? 'PIANINO' : 'TRENING SŁUCHU';

  document.querySelectorAll('.nav-item').forEach((button) => {
    const active = button.dataset.workspace
      ? pianoIsActive && button.dataset.workspace === state.view
      : !pianoIsActive && button.dataset.category === state.category;
    button.setAttribute('aria-current', String(active));
  });
}

function updatePianoChordLabels() {
  const ionianRootMidi = state.pianoScaleRoots.ionian ?? state.pianoRootMidi;
  const aeolianRootMidi = state.pianoScaleRoots.aeolian ?? state.pianoRootMidi;
  elements.pianoRootLabel.textContent = pianoToneNoteName(state.pianoRootMidi);
  elements.pianoScaleLabel.textContent = `Gama jońska ${modeTonicName(ionianRootMidi, 'ionian')}-dur`;
  elements.pianoAeolianScaleLabel.textContent = `Gama eolska ${modeTonicName(aeolianRootMidi, 'aeolian')}-moll`;
  updatePianoChordButtons(
    elements.pianoChordButtons,
    state.pianoChordsEnabled.ionian,
    () => createIonianTriads(ionianRootMidi),
    ionianRootMidi,
    'ionian',
  );
  updatePianoChordButtons(
    elements.pianoAeolianChordButtons,
    state.pianoChordsEnabled.aeolian,
    () => createAeolianTriads(aeolianRootMidi),
    aeolianRootMidi,
    'aeolian',
  );
  elements.pianoChordHints.forEach((hint) => {
    hint.hidden = !state.pianoChordsEnabled[hint.dataset.chordHint];
  });
  updatePianoScaleLockButtons();

  elements.pianoKeyboard.querySelectorAll('.piano-key').forEach((key) => {
    const isRoot = Number(key.dataset.midi) === state.pianoRootMidi;
    key.classList.toggle('is-tonic', isRoot);
    key.setAttribute('aria-pressed', String(isRoot));
  });
}

function updatePianoChordButtons(container, enabled, createTriads, rootMidi, mode) {
  if (!enabled) {
    if (container.childElementCount > 0) container.replaceChildren();
    container.hidden = true;
    return;
  }

  container.hidden = false;
  renderPianoChordButtons(container, createTriads(), rootMidi, mode);
}

function updatePianoScaleLockButtons() {
  document.querySelectorAll('[data-scale-lock]').forEach((button) => {
    const scale = button.dataset.scaleLock;
    const isLocked = state.pianoScaleRoots[scale] !== null;
    const action = isLocked ? 'Odblokuj' : 'Zablokuj';
    const scaleName = scale === 'ionian' ? 'jońskiej' : 'eolskiej';

    button.textContent = action;
    button.setAttribute('aria-pressed', String(isLocked));
    button.setAttribute('aria-label', `${action} akordy gamy ${scaleName}`);
    button.classList.toggle('is-locked', isLocked);
  });
}

function renderPianoChordButtons(container, triads, rootMidi, mode) {
  container.replaceChildren(...triads.map((triad) => {
    const noteNames = triad.notes.map((midi) => spellDiatonicModeNote(rootMidi, midi, mode));
    const chordRootName = noteNames[0];
    const suffix = TRIAD_QUALITY_SUFFIXES[triad.quality];
    const button = document.createElement('button');
    button.className = `piano-chord-button${triad.quality === 'minor' ? ' is-minor' : ''}${triad.quality === 'diminished' ? ' is-diminished' : ''}`;
    button.type = 'button';
    button.dataset.quality = triad.quality;
    button.setAttribute(
      'aria-label',
      `Zagraj ${triad.degree}, akord ${chordRootName} ${suffix}: ${noteNames.join(', ')}`,
    );

    const degree = document.createElement('span');
    degree.className = 'piano-chord-quality';
    degree.textContent = `${triad.degree} · ${TRIAD_QUALITY_LABELS[triad.quality]}`;
    const name = document.createElement('strong');
    name.textContent = `${chordRootName} ${suffix}`;
    const notes = document.createElement('small');
    notes.textContent = noteNames.join(' · ');
    button.append(degree, name, notes);
    button.addEventListener('click', () => playPianoNotes(triad.notes, 1.05));
    return button;
  }));
}

function createPianoKeyboard() {
  const whiteKeys = [];
  const blackKeys = [];
  const whiteKeyCount = Array.from(
    { length: PIANO_SAMPLE_MAX_MIDI - PIANO_SAMPLE_MIN_MIDI + 1 },
    (_, index) => PIANO_SAMPLE_MIN_MIDI + index,
  ).filter((midi) => WHITE_PITCH_CLASSES.has(midi % 12)).length;
  let whiteKeysBefore = 0;

  for (let midi = PIANO_SAMPLE_MIN_MIDI; midi <= PIANO_SAMPLE_MAX_MIDI; midi += 1) {
    const noteName = pianoToneNoteName(midi);
    const isWhite = WHITE_PITCH_CLASSES.has(midi % 12);
    const key = document.createElement('button');
    key.className = `piano-key ${isWhite ? 'piano-key-white' : 'piano-key-black'}`;
    key.type = 'button';
    key.dataset.midi = String(midi);
    key.setAttribute('aria-label', `Zagraj ${noteName} i ustaw jako tonikę akordów`);
    key.setAttribute('aria-pressed', 'false');

    if (isWhite) {
      key.textContent = midi % 12 === 0 ? noteName : noteName.charAt(0);
      if (whiteKeysBefore === whiteKeyCount - 1) key.classList.add('is-last-white');
      whiteKeys.push(key);
      whiteKeysBefore += 1;
    } else {
      key.style.left = `${(whiteKeysBefore / whiteKeyCount) * 100}%`;
      blackKeys.push(key);
    }

  }

  elements.pianoKeyboard.replaceChildren(...whiteKeys, ...blackKeys);
  updatePianoChordLabels();
}

function stopPianoPlayback() {
  instrumentPlaybackGeneration += 1;
  pianoSampler?.releaseAll();
  instrumentSynthTimers.forEach((timer) => window.clearTimeout(timer));
  instrumentSynthTimers.clear();
  instrumentSynths.forEach((synth) => {
    try { synth.dispose(); } catch { /* Synth may have been disposed already. */ }
  });
  instrumentSynths.clear();
}

async function playPianoNotes(midiNotes, duration) {
  const generation = instrumentPlaybackGeneration;
  const noteNames = midiNotes.map(pianoToneNoteName);
  let cabinetInput;
  let cabinetEffects;
  let sampler;
  let playbackNotice = '';
  elements.pianoStatus.textContent = 'Przygotowuję brzmienie…';

  try {
    await Tone.start();
  } catch {
    if (generation === instrumentPlaybackGeneration && state.view === 'piano') {
      elements.pianoStatus.textContent = 'Nie udało się uruchomić dźwięku. Spróbuj ponownie.';
    }
    return;
  }

  if (generation !== instrumentPlaybackGeneration || state.view !== 'piano') return;

  if (state.cabinetEnabled) {
    try {
      cabinetEffects = await loadCabinetEffects();
      cabinetInput = cabinetEffects.input;
    } catch {
      if (generation !== instrumentPlaybackGeneration || state.view !== 'piano') return;
      state.cabinetEnabled = false;
      playbackNotice = 'Wzmacniacz niedostępny; używam czystego brzmienia. ';
    }
  }

  try {
    sampler = await loadPianoSampler();
  } catch {
    if (generation !== instrumentPlaybackGeneration || state.view !== 'piano') return;
    playbackNotice += 'Próbki niedostępne; gram syntezatorem. ';
  }

  if (generation !== instrumentPlaybackGeneration || state.view !== 'piano') return;

  const playbackSpeed = state.playbackSpeed;
  const scaledDuration = duration / playbackSpeed;
  const startAt = Tone.now() + 0.04;
  const pianoOutput = getPianoVolumeGain();
  pianoOutput.disconnect();
  pianoOutput.toDestination();
  if (cabinetEffects) connectCabinetOutput(cabinetEffects, pianoOutput);

  if (sampler) {
    sampler.disconnect();
    sampler.connect(cabinetInput ?? pianoOutput);
    sampler.triggerAttackRelease(noteNames, scaledDuration, startAt);
  } else {
    const synths = midiNotes.map(() => new Tone.PluckSynth({
      dampening: 4200,
      resonance: 0.995,
      release: 0.12,
      volume: -10,
    }));
    synths.forEach((synth, index) => {
      synth.connect(cabinetInput ?? pianoOutput);
      const frequency = 440 * (2 ** ((midiNotes[index] - 69) / 12));
      synth.triggerAttack(frequency, startAt);
      synth.triggerRelease(startAt + scaledDuration);
      instrumentSynths.add(synth);
    });
    let timer;
    timer = window.setTimeout(() => {
      synths.forEach((synth) => {
        synth.dispose();
        instrumentSynths.delete(synth);
      });
      instrumentSynthTimers.delete(timer);
    }, (scaledDuration + 0.24) * 1000);
    instrumentSynthTimers.add(timer);
  }

  elements.pianoStatus.textContent = `${playbackNotice}Grasz: ${noteNames.join(' · ')}.`;
}

function getCategory(categoryId) {
  return CATEGORIES.find((category) => category.id === categoryId) ?? CATEGORIES[0];
}

function renderExercise() {
  const category = getCategory(state.category);
  state.exercise = createUnseenExercise(
    () => createExercise(state.category, Math.random, {
      intervalMode: state.intervalMode,
      noteMode: state.noteMode,
    }),
    seenQuestions,
  );
  state.isAnswered = false;
  state.isComplete = false;
  elements.intervalModes.hidden = state.category !== 'intervals';
  elements.noteModes.hidden = state.category !== 'note-recognition';

  elements.categoryBadge.textContent = category.badge;
  elements.questionCounter.textContent = `ĆWICZENIE ${String(state.answered + 1).padStart(2, '0')}`;
  elements.questionTitle.textContent = state.exercise.title;
  elements.questionInstruction.textContent = state.exercise.instruction;
  elements.audioDescription.textContent = state.exercise.audioDescription;
  elements.audioStatus.textContent = 'Możesz odsłuchiwać ponownie';
  elements.feedback.hidden = true;
  elements.feedback.classList.remove('is-incorrect');
  elements.continueButton.hidden = true;
  elements.continueButton.querySelector('span').textContent = 'Dalej';
  elements.answerGrid.replaceChildren();
  stopPlayback();

  state.exercise.options.forEach((option, index) => {
    const button = document.createElement('button');
    button.className = 'answer-option';
    button.type = 'button';
    button.dataset.answer = option.id;
    button.setAttribute('aria-label', `${LETTERS[index]}. ${option.label}`);

    const letter = document.createElement('span');
    letter.className = 'answer-letter';
    letter.setAttribute('aria-hidden', 'true');
    letter.textContent = LETTERS[index];

    const label = document.createElement('span');
    label.textContent = option.label;
    button.append(letter, label);
    button.addEventListener('click', () => submitAnswer(option.id));
    elements.answerGrid.append(button);
  });

  renderWorkspace();
  document.querySelectorAll('[data-interval-mode]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.intervalMode === state.intervalMode));
  });
  document.querySelectorAll('[data-note-mode]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.noteMode === state.noteMode));
  });
  updateStats();
}

function updateStats() {
  const percentage = state.answered === 0 ? 0 : Math.round((state.correct / state.answered) * 100);
  elements.progressCount.textContent = String(state.answered);
  elements.progressFill.style.width = `${(state.answered / SESSION_LENGTH) * 100}%`;
  const progressTrack = document.querySelector('.progress-track');
  progressTrack.setAttribute('aria-valuenow', String(state.answered));
  progressTrack.setAttribute('aria-valuetext', `${state.answered} z ${SESSION_LENGTH} ćwiczeń`);
  elements.progressCaption.textContent = state.answered === SESSION_LENGTH
    ? 'Świetna robota — cel sesji osiągnięty!'
    : state.answered > 0
      ? `Do końca sesji zostało ${SESSION_LENGTH - state.answered} ${state.answered === SESSION_LENGTH - 1 ? 'ćwiczenie' : 'ćwiczeń'}.`
      : 'Każda odpowiedź przybliża Cię do celu.';
  elements.scoreValue.textContent = String(state.correct);
  elements.correctStat.textContent = `${state.correct}/${state.answered}`;
  elements.streakStat.textContent = String(state.streak);
  elements.scoreCaption.textContent = state.answered === 0
    ? 'Jeszcze nie padła żadna odpowiedź.'
    : `Trafność: ${percentage}% · odpowiedzi: ${state.answered}`;
}

function getAnswerExplanation(exercise) {
  if (exercise.category !== 'chords') return exercise.explanation;

  const playedNotes = exercise.spelledNotes.join(' · ');
  return `${exercise.explanation} Zagrane dźwięki: ${playedNotes}.`;
}

function submitAnswer(answerId) {
  if (state.isAnswered) return;
  playbackGeneration += 1;
  state.isAnswered = true;
  state.answered += 1;
  const isCorrect = answerId === state.exercise.correct.id;
  const explanation = getAnswerExplanation(state.exercise);
  const buttons = [...elements.answerGrid.querySelectorAll('.answer-option')];

  buttons.forEach((button) => {
    button.disabled = true;
    if (button.dataset.answer === state.exercise.correct.id) button.classList.add('is-correct');
    else if (button.dataset.answer === answerId) button.classList.add('is-incorrect');
    else if (!isCorrect) button.classList.add('is-reveal');
  });

  if (isCorrect) {
    state.correct += 1;
    state.streak += 1;
    elements.feedback.textContent = `Dobrze! ${explanation}`;
    elements.feedback.classList.remove('is-incorrect');
  } else {
    state.streak = 0;
    elements.feedback.textContent = `Jeszcze nie tym razem. ${explanation}`;
    elements.feedback.classList.add('is-incorrect');
  }

  state.isComplete = state.answered >= SESSION_LENGTH;
  if (state.isComplete) {
    elements.feedback.textContent += ` Ukończono sesję: ${state.correct}/${SESSION_LENGTH} poprawnych odpowiedzi.`;
    elements.continueButton.querySelector('span').textContent = 'Nowa sesja';
  }
  elements.feedback.hidden = false;
  elements.continueButton.hidden = false;
  updateStats();
}

function stopPlayback() {
  playbackGeneration += 1;
  window.clearTimeout(playbackTimer);
  pianoSampler?.releaseAll();
  activeSynths.forEach((synth) => {
    try { synth.dispose(); } catch { /* Synth may have been disposed already. */ }
  });
  activeSynths = [];
  elements.audioPlayer.classList.remove('is-playing');
  elements.playButton.disabled = false;
  elements.playButton.querySelector('span').textContent = 'Odtwórz dźwięk';
}

async function playExercise() {
  const exercise = state.exercise;
  const useCabinet = state.cabinetEnabled;
  stopPlayback();
  const generation = playbackGeneration;
  elements.playButton.disabled = true;
  elements.playButton.querySelector('span').textContent = 'Przygotowuję…';
  try {
    await Tone.start();
  } catch {
    if (generation !== playbackGeneration || exercise !== state.exercise) return;
    elements.playButton.disabled = false;
    elements.playButton.querySelector('span').textContent = 'Odtwórz dźwięk';
    elements.audioStatus.textContent = 'Nie udało się uruchomić dźwięku. Spróbuj ponownie.';
    return;
  }
  if (generation !== playbackGeneration || exercise !== state.exercise) return;

  let cabinetInput;
  let playbackNotice;
  if (useCabinet) {
    elements.audioStatus.textContent = 'Ładowanie brzmienia wzmacniacza…';
    try {
      const effects = await loadCabinetEffects();
      cabinetInput = effects.input;
      connectCabinetOutput(effects);
    } catch {
      if (generation !== playbackGeneration || exercise !== state.exercise) return;
      state.cabinetEnabled = false;
      playbackNotice = 'Nie udało się załadować IR — odtwarzam czyste brzmienie.';
    }
  }
  if (generation !== playbackGeneration || exercise !== state.exercise) return;

  let sampler;
  elements.audioStatus.textContent = 'Ładowanie próbek fortepianu…';
  try {
    sampler = await loadPianoSampler();
  } catch {
    if (generation !== playbackGeneration || exercise !== state.exercise) return;
    playbackNotice ??= 'Próbki fortepianu niedostępne — odtwarzam syntezowane brzmienie.';
  }
  if (generation !== playbackGeneration || exercise !== state.exercise) return;

  if (sampler) {
    sampler.disconnect();
    if (cabinetInput) sampler.connect(cabinetInput);
    else sampler.toDestination();
  } else {
    const voiceCount = Math.max(...exercise.audio.events.map((event) => event.notes.length));
    activeSynths = Array.from({ length: voiceCount }, () => new Tone.PluckSynth({
      dampening: 4200,
      resonance: 0.995,
      release: 0.12,
      volume: -10,
    }));
    activeSynths.forEach((synth) => {
      if (cabinetInput) synth.connect(cabinetInput);
      else synth.toDestination();
    });
  }

  const now = Tone.now() + 0.04;
  const playbackSpeed = state.playbackSpeed;
  let cursor = 0;
  for (const event of exercise.audio.events) {
    const duration = event.duration / playbackSpeed;
    const gap = event.gap / playbackSpeed;
    const startAt = now + cursor;
    event.notes.forEach((midi, voiceIndex) => {
      if (sampler) {
        sampler.triggerAttackRelease(pianoToneNoteName(midi), duration, startAt);
      } else {
        const synth = activeSynths[voiceIndex];
        const frequency = 440 * (2 ** ((midi - 69) / 12));
        synth.triggerAttack(frequency, startAt);
        synth.triggerRelease(startAt + duration);
      }
    });

    cursor += duration + gap;
  }

  elements.audioPlayer.classList.add('is-playing');
  elements.playButton.disabled = true;
  elements.playButton.querySelector('span').textContent = 'Odtwarzanie…';
  elements.audioStatus.textContent = playbackNotice ?? 'Słuchaj uważnie';
  playbackTimer = window.setTimeout(() => {
    activeSynths.forEach((synth) => synth.dispose());
    activeSynths = [];
    pianoSampler?.releaseAll();
    elements.audioPlayer.classList.remove('is-playing');
    elements.playButton.disabled = false;
    elements.playButton.querySelector('span').textContent = 'Odtwórz ponownie';
    elements.audioStatus.textContent = 'Możesz odsłuchiwać ponownie';
  }, (cursor + 0.24) * 1000);
}

function startNewSession() {
  state.answered = 0;
  state.correct = 0;
  state.streak = 0;
  seenQuestions.clear();
  renderExercise();
}

document.querySelectorAll('.nav-item').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.workspace === 'piano') {
      if (state.view === 'piano') return;
      stopPlayback();
      stopPianoPlayback();
      state.view = 'piano';
      renderWorkspace();
      return;
    }

    const returningToCurrentQuiz = state.view === 'piano'
      && button.dataset.category === state.category;
    if (state.view === 'piano') stopPianoPlayback();
    state.view = 'quiz';
    if (returningToCurrentQuiz) {
      renderWorkspace();
      return;
    }

    state.category = button.dataset.category;
    if (state.isComplete) {
      state.answered = 0;
      state.correct = 0;
      state.streak = 0;
      seenQuestions.clear();
    }
    renderExercise();
  });
});

document.querySelectorAll('[data-interval-mode]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.intervalMode === state.intervalMode) return;
    state.intervalMode = button.dataset.intervalMode;
    renderExercise();
  });
});
document.querySelectorAll('[data-note-mode]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.noteMode === state.noteMode) return;
    state.noteMode = button.dataset.noteMode;
    renderExercise();
  });
});
elements.pianoKeyboard.addEventListener('click', (event) => {
  const key = event.target.closest('.piano-key');
  if (!key) return;
  state.pianoRootMidi = Number(key.dataset.midi);
  updatePianoChordLabels();
  playPianoNotes([state.pianoRootMidi], 0.65);
});
document.querySelectorAll('[data-scale-lock]').forEach((button) => {
  button.addEventListener('click', () => {
    const scale = button.dataset.scaleLock;
    state.pianoScaleRoots[scale] = state.pianoScaleRoots[scale] === null
      ? state.pianoRootMidi
      : null;
    updatePianoChordLabels();
  });
});
document.querySelectorAll('[data-chords-toggle]').forEach((toggle) => {
  toggle.addEventListener('change', () => {
    state.pianoChordsEnabled[toggle.dataset.chordsToggle] = toggle.checked;
    updatePianoChordLabels();
  });
});
elements.pianoVolume.addEventListener('input', () => {
  const volume = Number(elements.pianoVolume.value);
  elements.pianoVolumeValue.value = `${volume}%`;
  pianoVolumeGain?.gain.rampTo(volume / 100, 0.03);
});
elements.playbackSpeed.addEventListener('input', updatePlaybackSpeed);
elements.playButton.addEventListener('click', playExercise);
elements.continueButton.addEventListener('click', () => {
  if (state.isComplete) startNewSession();
  else renderExercise();
});
elements.newSessionButton.addEventListener('click', startNewSession);
document.addEventListener('keydown', (event) => {
  if (state.view === 'quiz' && event.code === 'Space' && !['BUTTON', 'INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
    event.preventDefault();
    playExercise();
  }
});

createPianoKeyboard();
updatePlaybackSpeed();
renderExercise();
