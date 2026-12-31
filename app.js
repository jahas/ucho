import {
  CATEGORIES,
  createAeolianTriads,
  createExercise,
  createIonianTriads,
  createUnseenExercise,
  modeTonicName,
  spellDiatonicModeNote,
} from './theory.js';
import { answerFeedbackText } from './answer-feedback.js';
import {
  categoryAccuracyPercent,
  categoriesWithAnswers,
  clearCategoryResultsCookie,
  createCategoryResults,
  loadCategoryResultsFromCookie,
  recordCategoryAnswer,
  saveCategoryResultsToCookie,
} from './session-results.js';
import {
  createPianoSampleUrls,
  pianoPolishNoteName,
  pianoToneNoteName,
  polishNoteSpelling,
  PIANO_SAMPLE_MAX_MIDI,
  PIANO_SAMPLE_MIN_MIDI,
} from './piano-samples.js';
import * as Tone from 'tone';

const APP_BASE_URL = import.meta.env.BASE_URL;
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
  progressionMode: 'easy',
  exercise: null,
  asked: 0,
  categoryResults: loadCategoryResultsFromCookie(CATEGORIES, document.cookie),
  isAnswered: false,
  cabinetEnabled: true,
  pianoRootMidi: 60,
  pianoScaleRoots: { ionian: null, aeolian: null },
  pianoChordsEnabled: { ionian: false, aeolian: false },
  playbackSpeed: 1,
};
const seenQuestions = new Set();

const elements = {
  navButtons: [...document.querySelectorAll('.nav-item')],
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
  masterVolume: document.querySelector('#master-volume'),
  masterVolumeValue: document.querySelector('#master-volume-value'),
  pianoStatus: document.querySelector('#piano-status'),
  categoryBadge: document.querySelector('#category-badge'),
  questionCounter: document.querySelector('#question-counter'),
  questionTitle: document.querySelector('#question-title'),
  questionInstruction: document.querySelector('#question-instruction'),
  intervalModes: document.querySelector('#interval-modes'),
  noteModes: document.querySelector('#note-modes'),
  progressionModes: document.querySelector('#progression-modes'),
  audioDescription: document.querySelector('#audio-description'),
  audioStatus: document.querySelector('#audio-status'),
  audioPlayer: document.querySelector('#audio-player'),
  audioPlayerMain: document.querySelector('#audio-player-main'),
  audioPlayerControls: document.querySelector('#audio-player-controls'),
  youtubePlayer: document.querySelector('#youtube-player'),
  youtubeFrame: document.querySelector('#youtube-frame'),
  youtubeStatus: document.querySelector('#youtube-status'),
  youtubeWatchLink: document.querySelector('#youtube-watch-link'),
  hintBox: document.querySelector('#progression-hint'),
  hintButton: document.querySelector('#hint-button'),
  playButton: document.querySelector('#play-button'),
  answerGrid: document.querySelector('#answer-grid'),
  feedback: document.querySelector('#feedback'),
  continueButton: document.querySelector('#continue-button'),
  categoryChartLegend: document.querySelector('#category-chart-legend'),
  categoryResultsChart: document.querySelector('#category-results-chart'),
  categoryResultsEmpty: document.querySelector('#category-results-empty'),
};

let activeSynths = [];
let pianoSampler;
let pianoSamplerPromise;
let playbackTimer;
let playbackGeneration = 0;
let cabinetEffectsPromise;
let loadedCabinetEffects;
let cabinetEffectsUnavailable = false;
let connectedPianoSampler;
let connectedPianoSamplerTarget;
let instrumentPlaybackGeneration = 0;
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
    .then(() => {
      loadedCabinetEffects = effects;
      cabinetEffectsUnavailable = false;
      return effects;
    })
    .catch((error) => {
      effects.nodes.forEach((node) => node.dispose());
      loadedCabinetEffects = undefined;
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

function connectCabinetOutput(effects) {
  effects.output.disconnect();
  effects.output.toDestination();
}

function connectPianoSampler(sampler, cabinetInput) {
  const destination = cabinetInput ?? Tone.Destination;
  if (connectedPianoSampler === sampler && connectedPianoSamplerTarget === destination) return;

  sampler.disconnect();
  if (cabinetInput) sampler.connect(cabinetInput);
  else sampler.toDestination();
  connectedPianoSampler = sampler;
  connectedPianoSamplerTarget = destination;
}

function preloadPianoSamples() {
  void loadPianoSampler().catch(() => {});
}

function preparePianoPlayback() {
  if (loadedCabinetEffects) {
    if (pianoSampler && state.cabinetEnabled) {
      connectPianoSampler(pianoSampler, loadedCabinetEffects.input);
    }
    return;
  }

  if (!state.cabinetEnabled) {
    if (pianoSampler) connectPianoSampler(pianoSampler);
    return;
  }

  void loadCabinetEffects()
    .then((effects) => {
      connectCabinetOutput(effects);
      if (pianoSampler) connectPianoSampler(pianoSampler, effects.input);
    })
    .catch(() => {
      cabinetEffectsUnavailable = true;
      state.cabinetEnabled = false;
      if (pianoSampler) connectPianoSampler(pianoSampler);
    });
}

function updatePlaybackSpeed() {
  state.playbackSpeed = Number(elements.playbackSpeed.value);
  elements.playbackSpeedValue.value = `${state.playbackSpeed.toLocaleString('pl-PL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}×`;
}

function updateMasterVolume() {
  const volumePercent = Number(elements.masterVolume.value);
  elements.masterVolumeValue.value = `${volumePercent}%`;

  if (volumePercent === 0) {
    Tone.Destination.mute = true;
    return;
  }

  Tone.Destination.mute = false;
  Tone.Destination.volume.rampTo(20 * Math.log10(volumePercent / 100), 0.03);
}

function renderWorkspace() {
  const pianoIsActive = state.view === 'piano';
  elements.quizView.hidden = pianoIsActive;
  elements.pianoView.hidden = !pianoIsActive;
  elements.newSessionButton.hidden = pianoIsActive;
  elements.workspaceTitle.textContent = pianoIsActive ? 'PIANINO' : 'TRENING SŁUCHU';

  elements.navButtons.forEach((button) => {
    const active = button.dataset.workspace
      ? pianoIsActive && button.dataset.workspace === state.view
      : !pianoIsActive && button.dataset.category === state.category;
    button.setAttribute('aria-current', String(active));
  });
}

function updatePianoChordLabels() {
  const ionianRootMidi = state.pianoScaleRoots.ionian ?? state.pianoRootMidi;
  const aeolianRootMidi = state.pianoScaleRoots.aeolian ?? state.pianoRootMidi;
  elements.pianoRootLabel.textContent = pianoPolishNoteName(state.pianoRootMidi);
  elements.pianoScaleLabel.textContent = `Gama jońska ${polishNoteSpelling(modeTonicName(ionianRootMidi, 'ionian'))}-dur`;
  elements.pianoAeolianScaleLabel.textContent = `Gama eolska ${polishNoteSpelling(modeTonicName(aeolianRootMidi, 'aeolian'))}-moll`;
  updatePianoChordButtons(
    elements.pianoChordButtons,
    state.pianoChordsEnabled.ionian,
    createIonianTriads,
    ionianRootMidi,
    'ionian',
  );
  updatePianoChordButtons(
    elements.pianoAeolianChordButtons,
    state.pianoChordsEnabled.aeolian,
    createAeolianTriads,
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
  renderPianoChordButtons(
    container,
    createTriads(rootMidi),
    createTriads(rootMidi - 12),
    rootMidi,
    rootMidi - 12,
    mode,
  );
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

function renderPianoChordButtons(container, selectedOctaveTriads, lowerOctaveTriads, rootMidi, lowerRootMidi, mode) {
  container.replaceChildren(
    renderPianoChordRegister(selectedOctaveTriads, rootMidi, mode, 'Wybrana oktawa'),
    renderPianoChordRegister(lowerOctaveTriads, lowerRootMidi, mode, 'Oktawę niżej'),
  );
}

function renderPianoChordRegister(triads, rootMidi, mode, registerLabel) {
  const register = document.createElement('div');
  register.className = 'piano-chord-register';

  const heading = document.createElement('span');
  heading.className = 'piano-chord-register-label';
  heading.textContent = registerLabel;

  const buttons = document.createElement('div');
  buttons.className = 'piano-chord-buttons';
  buttons.setAttribute('role', 'group');
  buttons.setAttribute('aria-label', `Akordy: ${registerLabel.toLowerCase()}`);
  buttons.append(...triads.map((triad) => {
    const noteNames = triad.notes.map((midi) => polishNoteSpelling(spellDiatonicModeNote(rootMidi, midi, mode)));
    const chordRootName = noteNames[0];
    const suffix = TRIAD_QUALITY_SUFFIXES[triad.quality];
    const button = document.createElement('button');
    button.className = `piano-chord-button${triad.quality === 'minor' ? ' is-minor' : ''}${triad.quality === 'diminished' ? ' is-diminished' : ''}`;
    button.type = 'button';
    button.dataset.quality = triad.quality;
    button.setAttribute(
      'aria-label',
      `Zagraj ${triad.degree}, akord ${chordRootName} ${suffix}, ${registerLabel.toLowerCase()}: ${noteNames.join(', ')}`,
    );

    const degree = document.createElement('span');
    degree.className = 'piano-chord-quality';
    degree.textContent = `${triad.degree} · ${TRIAD_QUALITY_LABELS[triad.quality]}`;
    const name = document.createElement('strong');
    name.textContent = `${chordRootName} ${suffix}`;
    const notes = document.createElement('small');
    notes.textContent = noteNames.join(' · ');
    button.append(degree, name, notes);
    bindPianoSoundTrigger(button, triad.notes, 1.05);
    return button;
  }));
  register.append(heading, buttons);
  return register;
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
    const noteName = pianoPolishNoteName(midi);
    const isWhite = WHITE_PITCH_CLASSES.has(midi % 12);
    const key = document.createElement('button');
    key.className = `piano-key ${isWhite ? 'piano-key-white' : 'piano-key-black'}`;
    key.type = 'button';
    key.dataset.midi = String(midi);
    key.setAttribute('aria-label', `Zagraj ${noteName} i ustaw jako tonikę akordów`);
    key.setAttribute('aria-pressed', 'false');
    bindPianoSoundTrigger(key, [midi], 0.65, () => {
      state.pianoRootMidi = midi;
      updatePianoChordLabels();
    });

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

function bindPianoSoundTrigger(button, midiNotes, fallbackDuration, onActivate = () => {}) {
  const activate = () => {
    playPianoNotes(midiNotes, fallbackDuration);
    onActivate();
  };

  button.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    activate();
  });
  button.addEventListener('click', (event) => {
    // Pointer input already sounded on pointerdown. Keep click as the keyboard
    // and assistive-technology activation path without replaying pointer input.
    if (event.detail !== 0) return;
    activate();
  });
}

function playPianoNotes(midiNotes, fallbackDuration) {
  const generation = instrumentPlaybackGeneration;
  const noteNames = midiNotes.map(pianoToneNoteName);
  const displayNoteNames = midiNotes.map(pianoPolishNoteName);

  // Start/resume the AudioContext inside the user gesture, but do not wait for
  // the promise before scheduling a ready sample.
  void Tone.start().catch(() => {
    if (generation === instrumentPlaybackGeneration && state.view === 'piano') {
      elements.pianoStatus.textContent = 'Nie udało się uruchomić dźwięku. Spróbuj ponownie.';
    }
  });

  if (!pianoSampler) elements.pianoStatus.textContent = 'Przygotowuję brzmienie…';

  const startPlayback = (sampler, samplesUnavailable = false) => {
    if (generation !== instrumentPlaybackGeneration || state.view !== 'piano') return;

    const cabinetInput = state.cabinetEnabled ? loadedCabinetEffects?.input : undefined;
    const playbackNotice = cabinetEffectsUnavailable
      ? 'Wzmacniacz niedostępny; używam czystego brzmienia. '
      : samplesUnavailable ? 'Próbki niedostępne; gram syntezatorem. ' : '';
    const startAt = Tone.immediate();

    if (sampler) {
      connectPianoSampler(sampler, cabinetInput);
      // Sampler voices are one-shots. No release is sent on pointerup, and
      // another attack may overlap an already playing note (including its pitch).
      sampler.triggerAttack(noteNames, startAt);
    } else {
      const scaledDuration = fallbackDuration / state.playbackSpeed;
      const synths = midiNotes.map(() => new Tone.PluckSynth({
        dampening: 4200,
        resonance: 0.995,
        release: 0.12,
        volume: -10,
      }));
      synths.forEach((synth, index) => {
        if (cabinetInput) synth.connect(cabinetInput);
        else synth.toDestination();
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

    elements.pianoStatus.textContent = `${playbackNotice}Grasz: ${displayNoteNames.join(' · ')}.`;
  };

  if (pianoSampler) {
    startPlayback(pianoSampler);
    return;
  }

  void loadPianoSampler()
    .then((sampler) => startPlayback(sampler))
    .catch(() => startPlayback(undefined, true));
}

function getCategory(categoryId) {
  return CATEGORIES.find((category) => category.id === categoryId) ?? CATEGORIES[0];
}

function youtubeSourceLabel(exercise) {
  if (!exercise?.youtube) return '';
  const section = exercise.youtube.section ? ` (${exercise.youtube.section})` : '';
  return `${exercise.youtube.song} — ${exercise.youtube.artist}${section}`;
}

function renderExercise() {
  const category = getCategory(state.category);
  state.exercise = createUnseenExercise(
    () => createExercise(state.category, Math.random, {
      intervalMode: state.intervalMode,
      noteMode: state.noteMode,
      progressionMode: state.progressionMode,
    }),
    seenQuestions,
  );
  state.asked += 1;
  state.isAnswered = false;
  const isYoutube = state.exercise.progressionMode === 'youtube';
  elements.intervalModes.hidden = state.category !== 'intervals';
  elements.noteModes.hidden = state.category !== 'note-recognition';
  elements.progressionModes.hidden = state.category !== 'progressions';

  elements.categoryBadge.textContent = category.badge;
  elements.questionCounter.textContent = `ĆWICZENIE ${String(state.asked).padStart(2, '0')}`;
  elements.questionTitle.textContent = polishNoteSpelling(state.exercise.title);
  elements.questionInstruction.textContent = polishNoteSpelling(state.exercise.instruction);
  elements.audioDescription.textContent = polishNoteSpelling(state.exercise.audioDescription);
  elements.audioStatus.textContent = isYoutube ? 'Użyj odtwarzacza YouTube' : 'Możesz odsłuchiwać ponownie';
  elements.audioPlayerMain.hidden = isYoutube;
  elements.audioPlayerControls.hidden = false;
  elements.playButton.hidden = isYoutube;
  elements.youtubePlayer.hidden = !isYoutube;
  elements.youtubeFrame.src = isYoutube ? state.exercise.youtube.embedUrl : 'about:blank';
  elements.youtubeFrame.title = isYoutube ? `Fragment: ${youtubeSourceLabel(state.exercise)}` : 'Fragment YouTube';
  elements.youtubeStatus.textContent = isYoutube
    ? `ŹRÓDŁO: ${youtubeSourceLabel(state.exercise)}`
    : '';
  elements.youtubeWatchLink.hidden = true;
  elements.youtubeWatchLink.removeAttribute('href');
  const hasHint = state.category === 'progressions' && Boolean(state.exercise.hint?.firstChordDegree);
  elements.hintBox.hidden = !hasHint;
  elements.hintButton.hidden = false;
  elements.hintButton.disabled = false;
  elements.hintButton.textContent = 'Podpowiedź';
  elements.hintButton.classList.remove('is-revealed');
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
    button.setAttribute('aria-label', `${LETTERS[index]}. ${polishNoteSpelling(option.label)}`);
    button.setAttribute('aria-keyshortcuts', LETTERS[index]);

    const letter = document.createElement('span');
    letter.className = 'answer-letter';
    letter.setAttribute('aria-hidden', 'true');
    letter.textContent = LETTERS[index];

    const label = document.createElement('span');
    label.textContent = polishNoteSpelling(option.label);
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
  document.querySelectorAll('[data-progression-mode]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.progressionMode === state.progressionMode));
  });
  renderCategoryCharts();
}

function categoryChartLabel(category) {
  const label = document.createElement('div');
  label.className = 'category-chart-label';

  const sourceIcon = elements.navButtons
    .find((button) => button.dataset.category === category.id)
    ?.querySelector('.nav-icon svg');
  if (sourceIcon) {
    const icon = sourceIcon.cloneNode(true);
    icon.setAttribute('aria-hidden', 'true');
    label.append(icon);
  }

  const name = document.createElement('span');
  name.textContent = category.label;
  label.append(name);
  return label;
}

function createCategoryMetricRow(labelText, valueText, fills) {
  const row = document.createElement('div');
  row.className = 'category-chart-metric';

  const label = document.createElement('span');
  label.className = 'category-chart-metric-label';
  label.textContent = labelText;

  const track = document.createElement('span');
  track.className = 'category-chart-track';
  track.setAttribute('aria-hidden', 'true');
  fills.forEach(({ className, width }) => {
    const fill = document.createElement('span');
    fill.className = className;
    fill.style.width = `${width}%`;
    track.append(fill);
  });

  const value = document.createElement('strong');
  value.className = 'category-chart-value';
  value.textContent = valueText;
  row.append(label, track, value);
  return row;
}

function createCategoryChartRow(category, result, maxAnswered) {
  const group = document.createElement('div');
  group.className = 'category-chart-category';
  group.setAttribute('role', 'listitem');

  const accuracy = categoryAccuracyPercent(result);
  group.setAttribute(
    'aria-label',
    accuracy === null
      ? `${category.label}: brak odpowiedzi; 0 poprawnych z 0 udzielonych.`
      : `${category.label}: skuteczność ${accuracy} procent; ${result.correct} poprawnych z ${result.answered} udzielonych.`,
  );
  group.append(categoryChartLabel(category));
  group.append(createCategoryMetricRow(
    'Skuteczność',
    accuracy === null ? '—' : `${accuracy}%`,
    [{ className: 'category-chart-fill', width: accuracy ?? 0 }],
  ));
  group.append(createCategoryMetricRow(
    'Odpowiedzi',
    `${result.correct} / ${result.answered}`,
    [
      { className: 'category-chart-fill category-chart-total', width: (result.answered / maxAnswered) * 100 },
      { className: 'category-chart-fill category-chart-correct', width: (result.correct / maxAnswered) * 100 },
    ],
  ));
  return group;
}

function renderCategoryCharts() {
  const categories = categoriesWithAnswers(CATEGORIES, state.categoryResults);
  const hasResults = categories.length > 0;
  const maxAnswered = Math.max(
    1,
    ...categories.map((category) => state.categoryResults[category.id].answered),
  );

  elements.categoryChartLegend.hidden = !hasResults;
  elements.categoryResultsChart.hidden = !hasResults;
  elements.categoryResultsEmpty.hidden = hasResults;
  elements.categoryResultsChart.replaceChildren(...categories.map((category) => (
    createCategoryChartRow(category, state.categoryResults[category.id], maxAnswered)
  )));
}

function revealHint() {
  if (state.category !== 'progressions' || !state.exercise?.hint?.firstChordDegree) return;
  elements.hintButton.textContent = `Pierwszy akord: ${state.exercise.hint.firstChordDegree}`;
  elements.hintButton.disabled = true;
  elements.hintButton.classList.add('is-revealed');
}

function submitAnswer(answerId) {
  if (state.isAnswered) return;
  playbackGeneration += 1;
  state.isAnswered = true;
  const isCorrect = answerId === state.exercise.correct.id;
  recordCategoryAnswer(state.categoryResults, state.exercise.category, isCorrect);
  saveCategoryResultsToCookie(state.categoryResults);
  const explanation = answerFeedbackText(state.exercise);
  const buttons = [...elements.answerGrid.querySelectorAll('.answer-option')];

  buttons.forEach((button) => {
    button.disabled = true;
    if (button.dataset.answer === state.exercise.correct.id) button.classList.add('is-correct');
    else if (button.dataset.answer === answerId) button.classList.add('is-incorrect');
    else if (!isCorrect) button.classList.add('is-reveal');
  });

  const sourceSuffix = state.exercise.youtube ? ` Źródło: ${youtubeSourceLabel(state.exercise)}.` : '';
  if (isCorrect) {
    elements.feedback.textContent = `Dobrze! ${explanation}${sourceSuffix}`;
    elements.feedback.classList.remove('is-incorrect');
  } else {
    elements.feedback.textContent = `Jeszcze nie tym razem. ${explanation}${sourceSuffix}`;
    elements.feedback.classList.add('is-incorrect');
  }
  if (state.exercise.youtube) {
    elements.youtubeStatus.textContent = `ŹRÓDŁO: ${youtubeSourceLabel(state.exercise)}`;
    elements.youtubeWatchLink.href = state.exercise.youtube.watchUrl;
    elements.youtubeWatchLink.hidden = false;
  }

  elements.feedback.hidden = false;
  elements.continueButton.hidden = false;
  renderCategoryCharts();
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
  if (!exercise || exercise.progressionMode === 'youtube' || !exercise.audio?.events?.length) {
    return;
  }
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
    connectPianoSampler(sampler, cabinetInput);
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
  state.asked = 0;
  clearCategoryResultsCookie();
  state.categoryResults = createCategoryResults(CATEGORIES);
  seenQuestions.clear();
  renderExercise();
}

elements.navButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.workspace === 'piano') {
      if (state.view === 'piano') return;
      stopPlayback();
      stopPianoPlayback();
      state.view = 'piano';
      renderWorkspace();
      preparePianoPlayback();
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
document.querySelectorAll('[data-progression-mode]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.progressionMode === state.progressionMode) return;
    state.progressionMode = button.dataset.progressionMode;
    renderExercise();
  });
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
elements.masterVolume.addEventListener('input', updateMasterVolume);
elements.playbackSpeed.addEventListener('input', updatePlaybackSpeed);
elements.playButton.addEventListener('click', playExercise);
elements.hintButton.addEventListener('click', revealHint);
elements.continueButton.addEventListener('click', () => {
  renderExercise();
});
elements.newSessionButton.addEventListener('click', startNewSession);
document.addEventListener('keydown', (event) => {
  const activeElement = document.activeElement;
  if (
    state.view === 'quiz'
    && event.code === 'Space'
    && !['BUTTON', 'INPUT', 'TEXTAREA'].includes(activeElement?.tagName)
    && state.exercise?.progressionMode !== 'youtube'
  ) {
    event.preventDefault();
    playExercise();
    return;
  }

  if (
    event.defaultPrevented
    || event.repeat
    || event.isComposing
    || event.altKey
    || event.ctrlKey
    || event.metaKey
    || activeElement?.matches('input, textarea, select')
    || activeElement?.isContentEditable
  ) return;

  const key = event.key.toUpperCase();
  if (state.view === 'quiz') {
    const answerIndex = LETTERS.indexOf(key);
    if (answerIndex !== -1) {
      if (!state.isAnswered) {
        const answerButton = elements.answerGrid.querySelectorAll('.answer-option')[answerIndex];
        if (answerButton) {
          event.preventDefault();
          answerButton.click();
        }
      }
      return;
    }

    if (key === 'H') {
      if (state.category === 'progressions' && !elements.hintBox.hidden) {
        event.preventDefault();
        revealHint();
      }
      return;
    }

    if (key === 'N') {
      if (state.isAnswered && !elements.continueButton.hidden) {
        event.preventDefault();
        elements.continueButton.click();
      }
      return;
    }
  }

  const navIndex = Number(event.key) - 1;
  const navButton = elements.navButtons[navIndex];
  if (Number.isInteger(navIndex) && navButton && navButton.getAttribute('aria-current') !== 'true') {
    event.preventDefault();
    navButton.click();
  }
});

createPianoKeyboard();
updatePlaybackSpeed();
updateMasterVolume();
renderExercise();
preloadPianoSamples();
