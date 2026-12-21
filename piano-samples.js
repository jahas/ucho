export const PIANO_SAMPLE_BASE_URL = '/piano/piano-mp3/';
export const PIANO_SAMPLE_MIN_MIDI = 48;
export const PIANO_SAMPLE_MAX_MIDI = 83;

const SAMPLE_NOTE_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const TONE_NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function validateSampleMidi(midi) {
  if (!Number.isInteger(midi) || midi < PIANO_SAMPLE_MIN_MIDI || midi > PIANO_SAMPLE_MAX_MIDI) {
    throw new RangeError(`No piano sample is bundled for MIDI note ${midi}`);
  }
}

function validateToneMidi(midi) {
  if (!Number.isInteger(midi) || midi < 0 || midi > 127) {
    throw new RangeError(`MIDI note must be between 0 and 127, received ${midi}`);
  }
}

export function pianoSampleFilename(midi) {
  validateSampleMidi(midi);

  const pitchClass = midi % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${SAMPLE_NOTE_NAMES[pitchClass]}${octave}.mp3`;
}

export function pianoToneNoteName(midi) {
  validateToneMidi(midi);

  const pitchClass = midi % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${TONE_NOTE_NAMES[pitchClass]}${octave}`;
}

export function createPianoSampleUrls() {
  return Object.fromEntries(
    Array.from(
      { length: PIANO_SAMPLE_MAX_MIDI - PIANO_SAMPLE_MIN_MIDI + 1 },
      (_, index) => {
        const midi = PIANO_SAMPLE_MIN_MIDI + index;
        return [midi, pianoSampleFilename(midi)];
      },
    ),
  );
}
