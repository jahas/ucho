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
  { id: 'scales', label: 'Gamy', badge: 'GAMY' },
];

const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11, 12];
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

function chordForDegree(tonicMidi, degree) {
  return [0, 2, 4].map((step) => {
    const scaleStep = degree + step;
    const octave = Math.floor(scaleStep / 7);
    return tonicMidi + MAJOR_SCALE[scaleStep % 7] + 12 * octave;
  });
}

function createChordExercise(random) {
  const key = pick(KEYS, random);
  const isMajor = random() >= 0.5;
  const third = isMajor ? 4 : 3;
  const correct = isMajor
    ? { id: 'major', label: 'Durowy' }
    : { id: 'minor', label: 'Molowy' };

  return {
    category: 'chords',
    title: 'Czy słyszysz akord durowy czy molowy?',
    instruction: 'Zwróć uwagę na brzmienie tercji w akordzie.',
    audioDescription: 'Trójdźwięk do rozpoznania',
    audio: {
      events: [{ notes: [60 + key.semitones, 60 + key.semitones + third, 60 + key.semitones + 7], duration: 1.15, gap: 0 }],
    },
    correct,
    options: [
      { id: 'major', label: 'Durowy' },
      { id: 'minor', label: 'Molowy' },
    ],
    explanation: `To akord ${isMajor ? 'durowy' : 'molowy'}. Posłuchaj, jak zmiana tercji wpływa na jego charakter.`,
  };
}

function createIntervalExercise(random) {
  const interval = pick(INTERVALS, random);
  const key = pick(KEYS, random);
  const correct = { id: interval.id, label: interval.label };
  const start = 60 + key.semitones;

  return {
    category: 'intervals',
    title: 'Jaki interwał słyszysz?',
    instruction: 'Dwa dźwięki zabrzmią jeden po drugim. Rozpoznaj odległość między nimi.',
    audioDescription: 'Dwa dźwięki — jeden interwał',
    audio: {
      events: [
        { notes: [start], duration: 0.48, gap: 0.11 },
        { notes: [start + interval.semitones], duration: 0.62, gap: 0 },
      ],
    },
    correct,
    options: answerOptions(correct, INTERVALS, random),
    explanation: `To ${interval.label.toLowerCase()} — dźwięki dzieli ${interval.semitones} ${interval.semitones === 1 ? 'półton' : 'półtony'}.`,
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

export function createExercise(categoryId, random = Math.random) {
  switch (categoryId) {
    case 'chords':
      return createChordExercise(random);
    case 'intervals':
      return createIntervalExercise(random);
    case 'scales':
      return createScaleExercise(random);
    case 'progressions':
    default:
      return createProgressionExercise(random);
  }
}
