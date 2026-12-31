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
const MIXOLYDIAN_SCALE = [0, 2, 4, 5, 7, 9, 10, 12];
const PROGRESSION_SCALES = {
  ionian: MAJOR_SCALE,
  aeolian: AEOLIAN_SCALE,
  mixolydian: MIXOLYDIAN_SCALE,
};
const PROGRESSION_CHORD_INTERVALS = {
  major: [0, 4, 7],
};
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
const NOTE_LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const NATURAL_PITCH_CLASSES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const MODE_SPELLINGS = {
  ionian: {
    intervals: MAJOR_SCALE,
    tonics: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
  },
  aeolian: {
    intervals: AEOLIAN_SCALE,
    tonics: ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'],
  },
};

export const PROGRESSIONS = [
  { id: 'one-four-five', label: 'I – IV – V', degrees: [0, 3, 4] },
  { id: 'one-five-four', label: 'I – V – IV', degrees: [0, 4, 3] },
  { id: 'six-four-one', label: 'vi – IV – I', degrees: [5, 3, 0] },
  { id: 'two-five-one', label: 'ii – V – I', degrees: [1, 4, 0] },
  { id: 'one-six-two-five', label: 'I – vi – ii – V', degrees: [0, 5, 1, 4] },
  { id: 'one-four-two-five', label: 'I – IV – ii – V', degrees: [0, 3, 1, 4] },
  { id: 'one-five-six-four', label: 'I – V – vi – IV', degrees: [0, 4, 5, 3] },
  { id: 'one-six-four-five', label: 'I – vi – IV – V', degrees: [0, 5, 3, 4] },
  { id: 'one-four-five-one', label: 'I – IV – V – I', degrees: [0, 3, 4, 0] },
  { id: 'six-four-one-five', label: 'vi – IV – I – V', degrees: [5, 3, 0, 4] },
  { id: 'pachelbel-fragment', label: 'I – V – vi – iii – IV', degrees: [0, 4, 5, 2, 3] },
  { id: 'one-six-two-five-one', label: 'I – vi – ii – V – I', degrees: [0, 5, 1, 4, 0] },
  { id: 'one-four-five-four-one', label: 'I – IV – V – IV – I', degrees: [0, 3, 4, 3, 0] },
  { id: 'one-three-six-four', label: 'I – iii – vi – IV', degrees: [0, 2, 5, 3] },
  { id: 'one-four-one-five', label: 'I – IV – I – V', degrees: [0, 3, 0, 4] },
  { id: 'six-two-five-one', label: 'vi – ii – V – I', degrees: [5, 1, 4, 0] },
  { id: 'one-five-four-five', label: 'I – V – IV – V', degrees: [0, 4, 3, 4] },
  { id: 'one-four-six-five', label: 'I – IV – vi – V', degrees: [0, 3, 5, 4] },
  {
    id: 'minor-one-six-three-seven',
    label: 'i – VI – III – VII',
    mode: 'aeolian',
    degrees: [0, 5, 2, 6],
  },
  {
    id: 'minor-one-seven-six-five',
    label: 'i – VII – VI – V',
    mode: 'aeolian',
    degrees: [0, 6, 5, 4],
    qualityOverrides: { 3: 'major' },
  },
  {
    id: 'one-flat-seven-four',
    label: 'I – ♭VII – IV',
    mode: 'mixolydian',
    degrees: [0, 6, 3],
  },
  {
    id: 'one-flat-seven-four-flat-seven',
    label: 'I – ♭VII – IV – ♭VII',
    mode: 'mixolydian',
    degrees: [0, 6, 3, 6],
  },
  {
    id: 'one-flat-seven-four-flat-seven-four',
    label: 'I – ♭VII – IV – ♭VII – IV',
    mode: 'mixolydian',
    degrees: [0, 6, 3, 6, 3],
  },
];

export const YOUTUBE_PROGRESSIONS = [
  { id: 'let-it-be-verse', song: 'Let It Be', artist: 'The Beatles', videoId: 'QDYfEBY9NM4', startSeconds: 0, progressionId: 'one-five-six-four' , section: 'zwrotka'},
  { id: 'with-or-without-you-intro', song: 'With or Without You', artist: 'U2', videoId: 'ujNeHIo7oTE', startSeconds: 0, progressionId: 'one-five-six-four' , section: 'intro'},
  { id: 'dont-stop-believin-intro', song: "Don't Stop Believin'", artist: 'Journey', videoId: '1k8craCGpgs', startSeconds: 17, progressionId: 'one-five-six-four' , section: 'intro'},
  { id: 'no-woman-no-cry-chorus', song: 'No Woman, No Cry', artist: 'Bob Marley & The Wailers', videoId: 'IT8XvzIfi4U', startSeconds: 0, progressionId: 'one-five-six-four' , section: 'refren'},
  { id: 'someone-like-you-chorus', song: 'Someone Like You', artist: 'Adele', videoId: 'hLQl3WQQoQ0', startSeconds: 73, progressionId: 'one-five-six-four' , section: 'refren'},
  { id: 'im-yours-intro', song: "I'm Yours", artist: 'Jason Mraz', videoId: 'EkHTsc9PU2A', startSeconds: 0, progressionId: 'one-five-six-four' , section: 'intro / zwrotka'},
  { id: 'let-it-go-chorus', song: 'Let It Go', artist: 'Idina Menzel', videoId: 'L0MK7qz13bU', startSeconds: 70, progressionId: 'one-five-six-four' , section: 'refren'},
  { id: 'when-i-come-around-verse', song: 'When I Come Around', artist: 'Green Day', videoId: 'i8dh9gDzmz8', startSeconds: 0, progressionId: 'one-five-six-four' , section: 'zwrotka'},
  { id: 'forever-young-chorus', song: 'Forever Young', artist: 'Alphaville', videoId: 't1TcDHrkQYg', startSeconds: 60, progressionId: 'one-five-six-four' , section: 'refren'},
  { id: 'take-on-me-chorus', song: 'Take On Me', artist: 'a-ha', videoId: 'djV11Xbc914', startSeconds: 54, progressionId: 'one-five-six-four' , section: 'refren'},
  { id: 'demons-chorus', song: 'Demons', artist: 'Imagine Dragons', videoId: 'mWRsgZuwf_8', startSeconds: 58, progressionId: 'one-five-six-four' , section: 'refren'},
  { id: 'numb-intro', song: 'Numb', artist: 'Linkin Park', videoId: 'kXYiU_JCYtU', startSeconds: 21, progressionId: 'six-four-one-five' , section: 'intro'},
  { id: 'she-will-be-loved-chorus', song: 'She Will Be Loved', artist: 'Maroon 5', videoId: 'nIjVuRTm-dc', startSeconds: 67, progressionId: 'six-four-one-five' , section: 'refren'},
  { id: 'let-her-go-chorus', song: 'Let Her Go', artist: 'Passenger', videoId: 'RBumgq5yVrA', startSeconds: 72, progressionId: 'six-four-one-five' , section: 'refren'},
  { id: 'complicated-chorus', song: 'Complicated', artist: 'Avril Lavigne', videoId: '5NPBIwQyPWE', startSeconds: 60, progressionId: 'six-four-one-five' , section: 'refren'},
  { id: 'grenade-chorus', song: 'Grenade', artist: 'Bruno Mars', videoId: 'SR6iYWJxHqs', startSeconds: 64, progressionId: 'six-four-one-five' , section: 'refren'},
  { id: 'run-chorus', song: 'Run', artist: 'Snow Patrol', videoId: 'AOBs8dU4Pb8', startSeconds: 68, progressionId: 'six-four-one-five' , section: 'refren'},
  { id: 'apologize-chorus', song: 'Apologize', artist: 'Timbaland ft. OneRepublic', videoId: 'ZSM3w1v-A_Y', startSeconds: 58, progressionId: 'six-four-one-five' , section: 'refren'},
  { id: 'hello-chorus', song: 'Hello', artist: 'Adele', videoId: 'YQHsXMglC9A', startSeconds: 72, progressionId: 'six-four-one-five' , section: 'refren'},
  { id: 'zombie-chorus', song: 'Zombie', artist: 'The Cranberries', videoId: '6Ejga4kJUts', startSeconds: 48, progressionId: 'six-four-one-five' , section: 'refren'},
  { id: 'love-story-chorus', song: 'Love Story', artist: 'Taylor Swift', videoId: '8xg3vE8Ie_E', startSeconds: 55, progressionId: 'six-four-one-five' , section: 'refren'},
  { id: 'stand-by-me-verse', song: 'Stand By Me', artist: 'Ben E. King', videoId: 'hwZNL7QVJjE', startSeconds: 0, progressionId: 'one-six-four-five' , section: 'zwrotka'},
  { id: 'every-breath-you-take-verse', song: 'Every Breath You Take', artist: 'The Police', videoId: 'OMOGaugKpzs', startSeconds: 0, progressionId: 'one-six-four-five' , section: 'zwrotka'},
  { id: 'i-will-always-love-you-chorus', song: 'I Will Always Love You', artist: 'Whitney Houston', videoId: '3JWTaaS7LdU', startSeconds: 180, progressionId: 'one-six-four-five' , section: 'refren'},
  { id: 'octopus-garden-verse', song: "Octopus's Garden", artist: 'The Beatles', videoId: 'De1LCQvbqV4', startSeconds: 0, progressionId: 'one-six-four-five' , section: 'zwrotka'},
  { id: 'baby-verse', song: 'Baby', artist: 'Justin Bieber', videoId: 'kffacxfA7G4', startSeconds: 15, progressionId: 'one-six-four-five' , section: 'zwrotka'},
  { id: 'twist-and-shout-verse', song: 'Twist and Shout', artist: 'The Beatles', videoId: '2RicaUqd9Hg', startSeconds: 0, progressionId: 'one-four-five' , section: 'zwrotka'},
  { id: 'la-bamba-verse', song: 'La Bamba', artist: 'Ritchie Valens', videoId: 'Jp6j5HJ-Cok', startSeconds: 0, progressionId: 'one-four-five' , section: 'zwrotka'},
  { id: 'wild-thing-verse', song: 'Wild Thing', artist: 'The Troggs', videoId: 'gSWInYFVksg', startSeconds: 0, progressionId: 'one-four-five' , section: 'zwrotka'},
  { id: 'louie-louie-verse', song: 'Louie Louie', artist: 'The Kingsmen', videoId: '1RZJ4ESU52U', startSeconds: 0, progressionId: 'one-four-five' , section: 'zwrotka'},
  { id: 'sweet-home-alabama-verse', song: 'Sweet Home Alabama', artist: 'Lynyrd Skynyrd', videoId: '-35W_FWCT9Q', startSeconds: 0, progressionId: 'one-flat-seven-four' , section: 'zwrotka / riff'},
  { id: 'all-along-the-watchtower-verse', song: 'All Along the Watchtower', artist: 'Jimi Hendrix', videoId: 'TLV4_xaYynY', startSeconds: 0, progressionId: 'one-flat-seven-four' , section: 'zwrotka'},
  { id: 'born-this-way-chorus', song: 'Born This Way', artist: 'Lady Gaga', videoId: 'wV1FrqwZyKw', startSeconds: 70, progressionId: 'one-flat-seven-four' , section: 'refren'},
  { id: 'umbrella-chorus', song: 'Umbrella', artist: 'Rihanna ft. Jay-Z', videoId: 'CvBfHwUxHIk', startSeconds: 58, progressionId: 'one-four-six-five' , section: 'refren'},
  { id: 'all-the-small-things-chorus', song: 'All the Small Things', artist: 'blink-182', videoId: '9Ht5RZpzPqw', startSeconds: 55, progressionId: 'one-five-four-five' , section: 'refren'},
  { id: 'africa-chorus', song: 'Africa', artist: 'Toto', videoId: 'FTQbiNvZqaY', startSeconds: 67, progressionId: 'six-two-five-one' , section: 'refren'},
  { id: 'hit-the-road-jack-verse', song: 'Hit the Road Jack', artist: 'Ray Charles', videoId: '0rEsVp5tiDQ', startSeconds: 0, progressionId: 'minor-one-seven-six-five' , section: 'zwrotka'},
  { id: 'sultans-of-swing-verse', song: 'Sultans of Swing', artist: 'Dire Straits', videoId: 'l5Zpmaz2OKE', startSeconds: 0, progressionId: 'minor-one-seven-six-five' , section: 'zwrotka'},
  { id: 'rolling-in-the-deep-chorus', song: 'Rolling in the Deep', artist: 'Adele', videoId: 'rYEDA3JcQqw', startSeconds: 60, progressionId: 'minor-one-seven-six-five' , section: 'refren'},
  { id: 'love-the-way-you-lie-chorus', song: 'Love the Way You Lie', artist: 'Eminem ft. Rihanna', videoId: 'uelHwf8o7_U', startSeconds: 65, progressionId: 'minor-one-six-three-seven' , section: 'refren'},
  { id: 'sugar-chorus', song: 'Sugar', artist: 'Maroon 5', videoId: '09R8_2nJtjg', startSeconds: 60, progressionId: 'one-six-four-five', section: 'refren' },
  { id: 'just-the-way-you-are-verse', song: 'Just the Way You Are', artist: 'Bruno Mars', videoId: 'LjhCEhWiKXk', startSeconds: 0, progressionId: 'one-six-four-five', section: 'zwrotka' },
  { id: 'riptide-chorus', song: 'Riptide', artist: 'Vance Joy', videoId: 'uJ_1HMAGb4k', startSeconds: 0, progressionId: 'one-six-four-five', section: 'refren' },
  { id: 'stitches-chorus', song: 'Stitches', artist: 'Shawn Mendes', videoId: 'VbfpW0pbvaU', startSeconds: 45, progressionId: 'one-six-four-five', section: 'refren' },
  { id: 'beast-of-burden-chorus', song: 'Beast of Burden', artist: 'The Rolling Stones', videoId: '824t1k5VZJY', startSeconds: 45, progressionId: 'one-six-four-five', section: 'refren' },
  { id: 'happy-birthday-harmony', song: 'Happy Birthday', artist: 'Traditional', videoId: '_z-1fTlSDF0', startSeconds: 0, progressionId: 'one-four-five-one', section: 'zwrotka / całość' },
  { id: 'good-riddance-verse', song: 'Good Riddance (Time of Your Life)', artist: 'Green Day', videoId: 'CnQ8N1KacJc', startSeconds: 0, progressionId: 'one-four-five-one', section: 'zwrotka' },
  { id: 'leaving-on-a-jet-plane-verse', song: 'Leaving on a Jet Plane', artist: 'John Denver', videoId: 'rrgYb789vLs', startSeconds: 0, progressionId: 'one-four-five-one', section: 'zwrotka' },
  { id: 'blowin-in-the-wind-verse', song: "Blowin' in the Wind", artist: 'Bob Dylan', videoId: 'vWwgrjjIMXA', startSeconds: 0, progressionId: 'one-four-five-one', section: 'zwrotka' },
  { id: 'hey-jude-outro', song: 'Hey Jude', artist: 'The Beatles', videoId: 'A_MjCqQoLLA', startSeconds: 260, progressionId: 'one-flat-seven-four', section: 'outro / coda' },
  { id: 'dreams-verse', song: 'Dreams', artist: 'Fleetwood Mac', videoId: 'mrZRURcb1cM', startSeconds: 0, progressionId: 'one-flat-seven-four', section: 'zwrotka' },
  { id: 'cant-stop-verse', song: "Can't Stop", artist: 'Red Hot Chili Peppers', videoId: '8DyziWtkfBw', startSeconds: 30, progressionId: 'one-flat-seven-four', section: 'zwrotka' },
  { id: 'have-you-ever-seen-the-rain-verse', song: 'Have You Ever Seen the Rain', artist: 'Creedence Clearwater Revival', videoId: 'u1V8YRJnr4Q', startSeconds: 0, progressionId: 'one-five-four-five', section: 'intro / zwrotka' },
  { id: 'scar-tissue-verse', song: 'Scar Tissue', artist: 'Red Hot Chili Peppers', videoId: 'mzJj5-lubeM', startSeconds: 0, progressionId: 'one-five-four-five', section: 'zwrotka' },
  { id: 'what-a-wonderful-world-verse', song: 'What a Wonderful World', artist: 'Louis Armstrong', videoId: 'VqhCQZaH4Vs', startSeconds: 0, progressionId: 'one-six-two-five', section: 'zwrotka' },
  { id: 'blue-moon-verse', song: 'Blue Moon', artist: 'Elvis Presley', videoId: 'Myv65kMaUrs', startSeconds: 0, progressionId: 'one-six-two-five', section: 'zwrotka' },
  { id: 'everytime-we-touch-chorus', song: 'Everytime We Touch', artist: 'Cascada', videoId: '4G6QDNC4jPs', startSeconds: 55, progressionId: 'six-four-one', section: 'refren' },
  { id: 'save-tonight-chorus', song: 'Save Tonight', artist: 'Eagle-Eye Cherry', videoId: 'Nntd2fgMUYw', startSeconds: 52, progressionId: 'six-four-one', section: 'refren' },
  { id: 'hotel-california-chorus', song: 'Hotel California', artist: 'Eagles', videoId: '09839DpTctU', startSeconds: 60, progressionId: 'minor-one-seven-six-five', section: 'refren' },
  { id: 'stairway-to-heaven-intro', song: 'Stairway to Heaven', artist: 'Led Zeppelin', videoId: 'QkF3oxziUI4', startSeconds: 0, progressionId: 'minor-one-six-three-seven', section: 'intro' },
];

function getModeSpelling(mode) {
  const spelling = MODE_SPELLINGS[mode];
  if (!spelling) throw new TypeError(`Unsupported scale mode: ${mode}`);
  return spelling;
}

function validateSpellingMidi(midi) {
  if (!Number.isInteger(midi) || midi < 0 || midi > 127) {
    throw new RangeError(`Note must be a MIDI note between 0 and 127, received ${midi}`);
  }
}

function parseNoteSpelling(noteName) {
  const match = /^([A-G])([♯♭]?)$/.exec(noteName);
  if (!match) throw new TypeError(`Unsupported note spelling: ${noteName}`);
  return { letter: match[1], accidental: match[2] };
}

function spellMidiOnLetter(midi, letter) {
  validateSpellingMidi(midi);
  const pitchClass = midi % 12;
  const difference = (pitchClass - NATURAL_PITCH_CLASSES[letter] + 12) % 12;
  const accidental = difference === 0 ? '' : difference === 1 ? '♯' : difference === 11 ? '♭' : undefined;
  if (accidental === undefined) {
    throw new RangeError(`MIDI note ${midi} cannot be spelled with the note letter ${letter}`);
  }

  const octave = Math.floor(midi / 12) - 1;
  return `${letter}${accidental}${octave}`;
}

export function modeTonicName(rootMidi, mode) {
  validateSpellingMidi(rootMidi);
  return getModeSpelling(mode).tonics[rootMidi % 12];
}

export function spellDiatonicModeNote(rootMidi, midi, mode) {
  validateSpellingMidi(rootMidi);
  validateSpellingMidi(midi);
  const spelling = getModeSpelling(mode);
  const pitchOffset = ((midi - rootMidi) % 12 + 12) % 12;
  const degree = spelling.intervals.slice(0, 7).indexOf(pitchOffset);
  if (degree < 0) {
    throw new RangeError(`MIDI note ${midi} is not diatonic to ${modeTonicName(rootMidi, mode)} ${mode}`);
  }

  const tonicLetter = parseNoteSpelling(spelling.tonics[rootMidi % 12]).letter;
  const tonicLetterIndex = NOTE_LETTERS.indexOf(tonicLetter);
  const noteLetter = NOTE_LETTERS[(tonicLetterIndex + degree) % NOTE_LETTERS.length];
  return spellMidiOnLetter(midi, noteLetter);
}

export function spellRootPositionTriad(rootName, midiNotes) {
  if (!Array.isArray(midiNotes) || midiNotes.length !== 3) {
    throw new TypeError('A root-position triad must contain exactly three MIDI notes');
  }
  const { letter, accidental } = parseNoteSpelling(rootName);
  const expectedRootPitchClass = (
    NATURAL_PITCH_CLASSES[letter]
    + (accidental === '♯' ? 1 : accidental === '♭' ? -1 : 0)
    + 12
  ) % 12;
  if (midiNotes[0] % 12 !== expectedRootPitchClass) {
    throw new RangeError(`${rootName} does not match MIDI root ${midiNotes[0]}`);
  }

  const rootLetterIndex = NOTE_LETTERS.indexOf(letter);
  return midiNotes.map((midi, index) => {
    const noteLetter = NOTE_LETTERS[(rootLetterIndex + index * 2) % NOTE_LETTERS.length];
    return spellMidiOnLetter(midi, noteLetter);
  });
}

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

function chordForProgression(tonicMidi, progression, position) {
  const degree = progression.degrees[position];
  const scale = PROGRESSION_SCALES[progression.mode ?? 'ionian'];
  if (!scale) throw new TypeError(`Unsupported progression mode: ${progression.mode}`);

  const quality = progression.qualityOverrides?.[position] ?? progression.chordQuality;
  if (!quality) return chordForDegree(tonicMidi, degree, scale);

  const intervals = PROGRESSION_CHORD_INTERVALS[quality];
  if (!intervals) throw new TypeError(`Unsupported progression chord quality: ${quality}`);

  const octave = Math.floor(degree / 7);
  const rootMidi = tonicMidi + scale[degree % 7] + 12 * octave;
  return intervals.map((interval) => rootMidi + interval);
}

function clampMidi(note) {
  return Math.max(24, Math.min(96, note));
}

function spreadChordAcrossOctaves(notes, position, random) {
  const offsets = position % 2 === 0 ? [-12, 0, 0] : [0, 0, 12];
  const rotate = Math.floor(random() * 3);
  const rotated = offsets.map((_, index) => offsets[(index + rotate) % offsets.length]);
  return notes.map((note, index) => clampMidi(note + rotated[index])).sort((a, b) => a - b);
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
  const spelledNotes = spellRootPositionTriad(key.label, notes);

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
    spelledNotes,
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
  const tonicReferenceEvent = { notes: [60], duration: 0.65, gap: 0.3 };

  return {
    category: 'note-recognition',
    difficulty: selectedDifficulty,
    title: isEasy ? 'Który dźwięk z gamy C-dur usłyszałeś?' : 'Jaki dźwięk słyszysz?',
    instruction: isEasy
      ? 'Najpierw usłyszysz całą gamę C-dur, potem dźwięk C jako punkt odniesienia, a na końcu jeden z dźwięków gamy.'
      : selectedDifficulty === 'medium'
        ? 'Usłyszysz pojedynczy dźwięk z gamy C-dur.'
        : 'Usłyszysz pojedynczy dźwięk ze skali chromatycznej.',
    audioDescription: isEasy
      ? 'Gama C-dur, dźwięk C i rozpoznawany dźwięk'
      : selectedDifficulty === 'medium'
        ? 'Pojedynczy dźwięk z gamy C-dur'
        : 'Pojedynczy dźwięk chromatyczny',
    audio: {
      events: isEasy
        ? [...scaleEvents, tonicReferenceEvent, { notes: [targetMidi], duration: 1.1, gap: 0 }]
        : [{ notes: [targetMidi], duration: 1.1, gap: 0 }],
    },
    correct,
    options: answerOptions(correct, candidateNotes, random),
    explanation: `To dźwięk ${target.label}. Poziom: ${difficultyLabels[selectedDifficulty].toLowerCase()}.`,
  };
}

function youtubeEmbedUrl({ videoId, startSeconds }) {
  const params = new URLSearchParams({
    start: String(startSeconds ?? 0),
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
  });
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

function createYoutubeProgressionExercise(random) {
  const clip = pick(YOUTUBE_PROGRESSIONS, random);
  const progression = PROGRESSIONS.find((candidate) => candidate.id === clip.progressionId);
  if (!progression) throw new TypeError(`Unknown progression for YouTube clip: ${clip.progressionId}`);
  const sameLengthProgressions = PROGRESSIONS.filter(
    (candidate) => candidate.degrees.length === progression.degrees.length,
  ).map(({ id, label }) => ({ id, label }));
  const correct = { id: progression.id, label: progression.label };
  return {
    category: 'progressions',
    progressionMode: 'youtube',
    title: 'Którą progresję akordów słyszysz?',
    instruction: 'Odtwórz fragment na YouTube i wybierz progresję, od której się zaczyna.',
    audioDescription: `Fragment piosenki na YouTube${clip.section ? ` — ${clip.section}` : ''} (start od ${clip.startSeconds}s)`,
    youtube: {
      videoId: clip.videoId,
      startSeconds: clip.startSeconds ?? 0,
      endSeconds: clip.endSeconds,
      embedUrl: youtubeEmbedUrl(clip),
      song: clip.song,
      artist: clip.artist,
      section: clip.section,
      watchUrl: `https://www.youtube.com/watch?v=${clip.videoId}&t=${clip.startSeconds ?? 0}s`,
    },
    sourceLabel: `${clip.song} — ${clip.artist}${clip.section ? ` (${clip.section})` : ''}`,
    audio: { events: [] },
    hint: { firstChordDegree: progression.label.split(' – ')[0] },
    correct,
    options: answerOptions(correct, sameLengthProgressions, random),
    explanation: `To progresja ${progression.label}.`,
  };
}

function createProgressionExercise(random, options = {}) {
  const progressionMode = options.progressionMode === 'hard'
    ? 'hard'
    : options.progressionMode === 'youtube'
      ? 'youtube'
      : 'easy';
  if (progressionMode === 'youtube') return createYoutubeProgressionExercise(random);

  const key = pick(KEYS, random);
  const progression = pick(PROGRESSIONS, random);
  const sameLengthProgressions = PROGRESSIONS.filter(
    (candidate) => candidate.degrees.length === progression.degrees.length,
  ).map(({ id, label }) => ({ id, label }));
  const tonicMidi = 48 + key.semitones;
  const correct = { id: progression.id, label: progression.label };
  const audioDescription = progression.mode === 'aeolian'
    ? `Progresja w tonacji ${key.label}-moll`
    : progression.mode === 'mixolydian'
      ? `Progresja w skali ${key.label} miksolidyjskiej`
      : `Progresja w tonacji ${key.label}-dur`;

  return {
    category: 'progressions',
    progressionMode,
    title: 'Którą progresję akordów słyszysz?',
    instruction: progressionMode === 'hard'
      ? 'Posłuchaj przykładu. Akordy są rozłożone na dwie oktawy — wybierz właściwą kolejność.'
      : 'Posłuchaj przykładu i wybierz właściwą kolejność.',
    audioDescription: progressionMode === 'hard' ? `${audioDescription}, dwie oktawy` : audioDescription,
    audio: {
      events: progression.degrees.map((_, position) => ({
        notes: progressionMode === 'hard'
          ? spreadChordAcrossOctaves(chordForProgression(tonicMidi, progression, position), position, random)
          : chordForProgression(tonicMidi, progression, position),
        duration: 0.62,
        gap: 0.11,
      })),
    },
    hint: { firstChordDegree: progression.label.split(' – ')[0] },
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
      return createProgressionExercise(random, options);
  }
}

function questionSignature(exercise) {
  return JSON.stringify({
    category: exercise.category,
    answer: exercise.correct.id,
    presentation: exercise.presentation ?? null,
    difficulty: exercise.difficulty ?? null,
    progressionMode: exercise.progressionMode ?? null,
    youtube: exercise.youtube
      ? { videoId: exercise.youtube.videoId, startSeconds: exercise.youtube.startSeconds }
      : null,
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
