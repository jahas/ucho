export const KEYS = [
  { id: 'C', label: 'C', semitones: 0 },
  { id: 'F', label: 'F', semitones: 5 },
  { id: 'B', label: 'B', semitones: 11 },
  { id: 'G', label: 'G', semitones: 7 },
  { id: 'D', label: 'D', semitones: 2 },
  { id: 'A', label: 'A', semitones: 9 },
];

export const CATEGORIES = [
  { id: 'progressions', label: 'Progresje', badge: 'PROGRESJE' },
  { id: 'chords', label: 'Akordy', badge: 'AKORDY' },
  { id: 'intervals', label: 'Interwały', badge: 'INTERWAŁY' },
  { id: 'note-recognition', label: 'Dźwięki', badge: 'DŹWIĘKI' },
  { id: 'scales', label: 'Gamy', badge: 'GAMY' },
];

const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11, 12];
const AEOLIAN_SCALE = [0, 2, 3, 5, 7, 8, 10, 12];
const IONIAN_TRIADS = [
  { degree: 'I', quality: 'major' },
  { degree: 'ii', quality: 'minor' },
  { degree: 'iii', quality: 'minor' },
  { degree: 'IV', quality: 'major' },
  { degree: 'V', quality: 'major' },
  { degree: 'vi', quality: 'minor' },
  { degree: 'vii°', quality: 'diminished' },
];
const AEOLIAN_TRIADS = [
  { degree: 'i', quality: 'minor' },
  { degree: 'ii°', quality: 'diminished' },
  { degree: 'III', quality: 'major' },
  { degree: 'iv', quality: 'minor' },
  { degree: 'v', quality: 'minor' },
  { degree: 'VI', quality: 'major' },
  { degree: 'VII', quality: 'major' },
];
const CHROMATIC_NOTES = [
  { id: '0', label: 'C', semitones: 0 },
  { id: '1', label: 'C♯', semitones: 1 },
  { id: '2', label: 'D', semitones: 2 },
  { id: '3', label: 'D♯', semitones: 3 },
  { id: '4', label: 'E', semitones: 4 },
  { id: '5', label: 'F', semitones: 5 },
  { id: '6', label: 'F♯', semitones: 6 },
  { id: '7', label: 'G', semitones: 7 },
  { id: '8', label: 'G♯', semitones: 8 },
  { id: '9', label: 'A', semitones: 9 },
  { id: '10', label: 'A♯', semitones: 10 },
  { id: '11', label: 'B', semitones: 11 },
];
const C_MAJOR_NOTES = [0, 2, 4, 5, 7, 9, 11].map((pitch) => CHROMATIC_NOTES[pitch]);
const INTERVALS = [
  { id: 'minor-second', label: 'Sekunda mała', semitones: 1 },
  { id: 'major-second', label: 'Sekunda wielka', semitones: 2 },
  { id: 'minor-third', label: 'Tercja mała', semitones: 3 },
  { id: 'major-third', label: 'Tercja wielka', semitones: 4 },
  { id: 'perfect-fourth', label: 'Kwarta czysta', semitones: 5 },
  { id: 'perfect-fifth', label: 'Kwinta czysta', semitones: 7 },
  { id: 'minor-sixth', label: 'Seksta mała', semitones: 8 },
  { id: 'major-sixth', label: 'Seksta wielka', semitones: 9 },
  { id: 'octave', label: 'Oktawa czysta', semitones: 12 },
];

const PROGRESSIONS = [
  { id: 'one-four-five', label: 'I – IV – V', degrees: [0, 3, 4] },
  { id: 'one-five-four', label: 'I – V – IV', degrees: [0, 4, 3] },
  { id: 'six-four-one', label: 'vi – IV – I', degrees: [5, 3, 0] },
  { id: 'two-five-one', label: 'ii – V – I', degrees: [1, 4, 0] },
  { id: 'one-five-six-four', label: 'I – V – vi – IV', degrees: [0, 4, 5, 3] },
  { id: 'one-six-four-five', label: 'I – vi – IV – V', degrees: [0, 5, 3, 4] },
  { id: 'one-four-five-one', label: 'I – IV – V – I', degrees: [0, 3, 4, 0] },
  { id: 'six-four-one-five', label: 'vi – IV – I – V', degrees: [5, 3, 0, 4] },
];

function pick(items, random) {
  return items[Math.floor(random() * items.length)];
}

function shuffle(items, random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function answerOptions(correct, choices, random, count = 4) {
  const distractors = shuffle(choices.filter((choice) => choice.id !== correct.id), random)
    .slice(0, count - 1);
  return shuffle([correct, ...distractors], random);
}

function chordForDegree(tonicMidi, degree, scale = MAJOR_SCALE) {
  return [0, 2, 4].map((step) => {
    const scaleStep = degree + step;
    const octave = Math.floor(scaleStep / 7);
    return tonicMidi + scale[scaleStep % 7] + 12 * octave;
  });
}

export function createTriadNotes(rootMidi, quality) {
  if (!Number.isInteger(rootMidi) || rootMidi < 0 || rootMidi > 120) {
    throw new RangeError(`Triad root must be a MIDI note between 0 and 120, received ${rootMidi}`);
  }

  const third = quality === 'major' ? 4 : quality === 'minor' ? 3 : undefined;
  if (third === undefined) throw new TypeError(`Unsupported triad quality: ${quality}`);

  return [rootMidi, rootMidi + third, rootMidi + 7];
}

export function createIonianTriads(rootMidi) {
  return createModeTriads(rootMidi, IONIAN_TRIADS, MAJOR_SCALE, 'Ionian');
}

export function createAeolianTriads(rootMidi) {
  return createModeTriads(rootMidi, AEOLIAN_TRIADS, AEOLIAN_SCALE, 'Aeolian');
}

function createModeTriads(rootMidi, triads, scale, modeName) {
  if (!Number.isInteger(rootMidi) || rootMidi < 0 || rootMidi > 110) {
    throw new RangeError(`${modeName} tonic must be a MIDI note between 0 and 110, received ${rootMidi}`);
  }

  return triads.map((triad, degreeIndex) => ({
    ...triad,
    notes: chordForDegree(rootMidi, degreeIndex, scale),
  }));
}

function createChordExercise(random) {
  const key = pick(KEYS, random);
  const isMajor = random() >= 0.5;
  const correct = isMajor
    ? { id: 'major', label: 'Durowy' }
    : { id: 'minor', label: 'Molowy' };
  const notes = createTriadNotes(60 + key.semitones, isMajor ? 'major' : 'minor');

  return {
    category: 'chords',
    title: 'Czy słyszysz akord durowy czy molowy?',
    instruction: 'Najpierw usłyszysz składniki po kolei, potem cały akord. Zwróć uwagę na brzmienie tercji.',
    audioDescription: 'Trójdźwięk — składniki po kolei, potem razem',
    audio: {
      events: [
        ...notes.map((note, index) => ({
          notes: [note],
          duration: 0.45,
          gap: index === notes.length - 1 ? 0.25 : 0.1,
        })),
        { notes, duration: 1.15, gap: 0 },
      ],
    },
    correct,
    options: [
      { id: 'major', label: 'Durowy' },
      { id: 'minor', label: 'Molowy' },
    ],
    explanation: `To akord ${isMajor ? 'durowy' : 'molowy'}. Posłuchaj, jak zmiana tercji wpływa na jego charakter.`,
  };
}

function createIntervalExercise(random, presentation = 'ascending') {
  const interval = pick(INTERVALS, random);
  const key = pick(KEYS, random);
  const correct = { id: interval.id, label: interval.label };
  const start = 60 + key.semitones;
  const lower = start;
  const higher = start + interval.semitones;
  const modeLabel = {
    ascending: 'rosnący',
    descending: 'malejący',
    harmonic: 'harmoniczny',
  }[presentation] ?? 'rosnący';
  const audioByPresentation = {
    ascending: {
      description: 'Dwa dźwięki — od niższego do wyższego',
      instruction: 'Usłyszysz dwa dźwięki po kolei. Drugi będzie wyższy.',
      events: [
        { notes: [lower], duration: 0.48, gap: 0.11 },
        { notes: [higher], duration: 0.62, gap: 0 },
      ],
    },
    descending: {
      description: 'Dwa dźwięki — od wyższego do niższego',
      instruction: 'Usłyszysz dwa dźwięki po kolei. Drugi będzie niższy.',
      events: [
        { notes: [higher], duration: 0.48, gap: 0.11 },
        { notes: [lower], duration: 0.62, gap: 0 },
      ],
    },
    harmonic: {
      description: 'Dwa dźwięki — równocześnie',
      instruction: 'Dwa dźwięki zabrzmią jednocześnie. Rozpoznaj odległość między nimi.',
      events: [{ notes: [lower, higher], duration: 0.9, gap: 0 }],
    },
  };
  const audio = audioByPresentation[presentation] ?? audioByPresentation.ascending;
  const semitoneEnding = interval.semitones % 10;
  const semitoneNoun = interval.semitones === 1
    ? 'półton'
    : semitoneEnding >= 2 && semitoneEnding <= 4 && !(interval.semitones >= 12 && interval.semitones <= 14)
      ? 'półtony'
      : 'półtonów';

  return {
    category: 'intervals',
    title: 'Jaki interwał słyszysz?',
    instruction: audio.instruction,
    audioDescription: audio.description,
    presentation,
    audio: { events: audio.events },
    correct,
    options: answerOptions(correct, INTERVALS, random),
    explanation: `To ${interval.label.toLowerCase()} w układzie ${modeLabel} — dźwięki dzieli ${interval.semitones} ${semitoneNoun}.`,
  };
}

function createNoteRecognitionExercise(random, difficulty = 'easy') {
  const selectedDifficulty = ['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'easy';
  const candidateNotes = selectedDifficulty === 'hard' ? CHROMATIC_NOTES : C_MAJOR_NOTES;
  const target = pick(candidateNotes, random);
  const targetMidi = 60 + target.semitones;
  const correct = { id: target.id, label: target.label };
  const isEasy = selectedDifficulty === 'easy';
  const difficultyLabels = { easy: 'Prosty', medium: 'Średni', hard: 'Trudny' };
  const scaleEvents = MAJOR_SCALE.map((semitone) => ({
    notes: [60 + semitone],
    duration: 0.34,
    gap: 0.12,
  }));
  scaleEvents[scaleEvents.length - 1].gap = 0.45;

  return {
    category: 'note-recognition',
    difficulty: selectedDifficulty,
    title: isEasy ? 'Który dźwięk z gamy C-dur usłyszałeś?' : 'Jaki dźwięk słyszysz?',
    instruction: isEasy
      ? 'Najpierw usłyszysz gamę C-dur, potem jeden z jej dźwięków.'
      : selectedDifficulty === 'medium'
        ? 'Usłyszysz pojedynczy dźwięk z gamy C-dur.'
        : 'Usłyszysz pojedynczy dźwięk ze skali chromatycznej.',
    audioDescription: isEasy
      ? 'Gama C-dur i pojedynczy dźwięk'
      : selectedDifficulty === 'medium'
        ? 'Pojedynczy dźwięk z gamy C-dur'
        : 'Pojedynczy dźwięk chromatyczny',
    audio: {
      events: isEasy
        ? [...scaleEvents, { notes: [targetMidi], duration: 1.1, gap: 0 }]
        : [{ notes: [targetMidi], duration: 1.1, gap: 0 }],
    },
    correct,
    options: answerOptions(correct, candidateNotes, random),
    explanation: `To dźwięk ${target.label}. Poziom: ${difficultyLabels[selectedDifficulty].toLowerCase()}.`,
  };
}

function createProgressionExercise(random) {
  const key = pick(KEYS, random);
  const progression = pick(PROGRESSIONS, random);
  const sameLengthProgressions = PROGRESSIONS.filter(
    (candidate) => candidate.degrees.length === progression.degrees.length,
  );
  const tonicMidi = 48 + key.semitones;
  const correct = { id: progression.id, label: progression.label };

  return {
    category: 'progressions',
    title: 'Którą progresję akordów słyszysz?',
    instruction: 'Posłuchaj przykładu i wybierz właściwą kolejność.',
    audioDescription: `Progresja w tonacji ${key.label}-dur`,
    audio: {
      events: progression.degrees.map((degree) => ({
        notes: chordForDegree(tonicMidi, degree),
        duration: 0.62,
        gap: 0.11,
      })),
    },
    correct,
    options: answerOptions(correct, sameLengthProgressions, random),
    explanation: `Słyszana kolejność to ${progression.label}. Spróbuj zapamiętać jej kierunek i napięcie.`,
  };
}

function createScaleExercise(random) {
  const key = pick(KEYS, random);
  const correct = { id: key.id, label: `${key.label}-dur` };
  const ascending = MAJOR_SCALE.map((semitone) => 60 + key.semitones + semitone);
  const descending = ascending.slice(0, -1).reverse();

  return {
    category: 'scales',
    title: 'W jakiej tonacji jest ta gama?',
    instruction: 'Wsłuchaj się w charakterystyczny dźwięk centralny — tonikę.',
    audioDescription: 'Gama durowa w górę i w dół',
    audio: {
      events: [...ascending, ...descending].map((note) => ({ notes: [note], duration: 0.2, gap: 0.025 })),
    },
    correct,
    options: answerOptions(
      correct,
      KEYS.map((choice) => ({ id: choice.id, label: `${choice.label}-dur` })),
      random,
    ),
    explanation: `To gama ${key.label}-dur. Spróbuj zaśpiewać jej pierwszy i ostatni dźwięk.`,
  };
}

export function createExercise(categoryId, random = Math.random, options = {}) {
  switch (categoryId) {
    case 'chords':
      return createChordExercise(random);
    case 'intervals':
      return createIntervalExercise(random, options.intervalMode);
    case 'note-recognition':
      return createNoteRecognitionExercise(random, options.noteMode);
    case 'scales':
      return createScaleExercise(random);
    case 'progressions':
    default:
      return createProgressionExercise(random);
  }
}

function questionSignature(exercise) {
  return JSON.stringify({
    category: exercise.category,
    answer: exercise.correct.id,
    presentation: exercise.presentation ?? null,
    difficulty: exercise.difficulty ?? null,
    notes: exercise.audio.events.map((event) => event.notes),
  });
}

export function createUnseenExercise(createCandidate, seenQuestions) {
  let candidate;
  for (let attempt = 0; attempt < 128; attempt += 1) {
    candidate = createCandidate();
    const signature = questionSignature(candidate);
    if (seenQuestions.has(signature)) continue;

    seenQuestions.add(signature);
    return candidate;
  }

  // Some categories have small finite pools (for example, six scale keys).
  // After enough retries, allow a repeat rather than blocking exercise flow.
  return candidate;
}
