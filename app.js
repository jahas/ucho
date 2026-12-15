import { CATEGORIES, createExercise, createUnseenExercise } from './theory.js';
import {
  createPianoSampleUrls,
  pianoToneNoteName,
  PIANO_SAMPLE_BASE_URL,
} from './piano-samples.js';
import * as Tone from 'tone';

const SESSION_LENGTH = 10;
const LETTERS = ['A', 'B', 'C', 'D'];
const state = {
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
};
const seenQuestions = new Set();

const elements = {
  categoryBadge: document.querySelector('#category-badge'),
  questionCounter: document.querySelector('#question-counter'),
  questionTitle: document.querySelector('#question-title'),
  questionInstruction: document.querySelector('#question-instruction'),
  intervalModes: document.querySelector('#interval-modes'),
  noteModes: document.querySelector('#note-modes'),
  audioDescription: document.querySelector('#audio-description'),
  audioStatus: document.querySelector('#audio-status'),
  audioPlayer: document.querySelector('#audio-player'),
  cabinetToggle: document.querySelector('#cabinet-toggle'),
  cabinetToggleLabel: document.querySelector('#cabinet-toggle-label'),
  cabinetToggleState: document.querySelector('#cabinet-toggle-state'),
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

function loadCabinetEffects() {
  if (cabinetEffectsPromise) return cabinetEffectsPromise;

  const distortion = new Tone.Distortion({ distortion: 0.16, oversample: '2x' });
  const convolver = new Tone.Convolver();
  const bass = new Tone.Filter({ type: 'lowshelf', frequency: 500, gain: -1 });
  const mid = new Tone.Filter({ type: 'peaking', frequency: 1500, Q: Math.SQRT1_2, gain: 1.5 });
  const treble = new Tone.Filter({ type: 'highshelf', frequency: 3000, gain: -2 });
  const outputGain = new Tone.Gain(11.2);
  distortion.chain(convolver, bass, mid, treble, outputGain, Tone.Destination);

  const effects = { input: distortion, nodes: [distortion, convolver, bass, mid, treble, outputGain] };
  cabinetEffectsPromise = convolver.load('/impulses/fox_ac30.wav')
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
      baseUrl: PIANO_SAMPLE_BASE_URL,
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

function updateCabinetToggle() {
  const enabled = state.cabinetEnabled;
  elements.cabinetToggle.setAttribute('aria-pressed', String(enabled));
  elements.cabinetToggle.setAttribute(
    'aria-label',
    `${enabled ? 'Wyłącz' : 'Włącz'} brzmienie wzmacniacza`,
  );
  elements.cabinetToggle.classList.toggle('is-enabled', enabled);
  elements.cabinetToggleLabel.textContent = enabled ? 'Wzmacniacz' : 'Czyste';
  elements.cabinetToggleState.textContent = enabled ? 'ON' : 'OFF';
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

  document.querySelectorAll('.nav-item').forEach((button) => {
    const active = button.dataset.category === state.category;
    button.setAttribute('aria-current', String(active));
  });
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

function submitAnswer(answerId) {
  if (state.isAnswered) return;
  playbackGeneration += 1;
  state.isAnswered = true;
  state.answered += 1;
  const isCorrect = answerId === state.exercise.correct.id;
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
    elements.feedback.textContent = `Dobrze! ${state.exercise.explanation}`;
    elements.feedback.classList.remove('is-incorrect');
  } else {
    state.streak = 0;
    elements.feedback.textContent = `Jeszcze nie tym razem. ${state.exercise.explanation}`;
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
    } catch {
      if (generation !== playbackGeneration || exercise !== state.exercise) return;
      state.cabinetEnabled = false;
      updateCabinetToggle();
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
  let cursor = 0;
  for (const event of exercise.audio.events) {
    const duration = event.duration;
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

    cursor += duration + event.gap;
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
elements.cabinetToggle.addEventListener('click', () => {
  stopPlayback();
  state.cabinetEnabled = !state.cabinetEnabled;
  updateCabinetToggle();
  elements.audioStatus.textContent = state.cabinetEnabled
    ? 'Brzmienie wzmacniacza włączone'
    : 'Czyste brzmienie włączone';
});
elements.playButton.addEventListener('click', playExercise);
elements.continueButton.addEventListener('click', () => {
  if (state.isComplete) startNewSession();
  else renderExercise();
});
document.querySelector('#new-session-button').addEventListener('click', startNewSession);
document.addEventListener('keydown', (event) => {
  if (event.code === 'Space' && !['BUTTON', 'INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
    event.preventDefault();
    playExercise();
  }
});

updateCabinetToggle();
renderExercise();
