import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CATEGORIES,
  KEYS,
  PROGRESSIONS,
  YOUTUBE_PROGRESSIONS,
  createAeolianTriads,
  createExercise,
  createIonianTriads,
  createTriadNotes,
  createUnseenExercise,
  modeTonicName,
  spellDiatonicModeNote,
} from '../theory.js';

test('generates a complete, playable exercise in every category', () => {
  for (const category of CATEGORIES) {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const exercise = createExercise(category.id);

      assert.equal(exercise.category, category.id);
      assert.ok(exercise.title.length > 0);
      assert.ok(exercise.instruction.length > 0);
      assert.ok(exercise.options.length >= 2);
      assert.ok(exercise.options.some((option) => option.id === exercise.correct.id));
      assert.ok(exercise.audio.events.length > 0);
      assert.ok(exercise.audio.events.every((event) => (
        event.notes.length > 0
        && event.notes.every((note) => Number.isInteger(note) && note >= 0 && note <= 127)
        && event.duration > 0
        && event.gap >= 0
      )));
    }
  }
});

test('creates major and minor triads from the selected root', () => {
  assert.deepEqual(createTriadNotes(60, 'major'), [60, 64, 67]);
  assert.deepEqual(createTriadNotes(60, 'minor'), [60, 63, 67]);
});

test('creates the seven Ionian triads, including the diminished leading-tone chord', () => {
  const triads = createIonianTriads(60);

  assert.deepEqual(triads, [
    { degree: 'I', quality: 'major', notes: [60, 64, 67] },
    { degree: 'ii', quality: 'minor', notes: [62, 65, 69] },
    { degree: 'iii', quality: 'minor', notes: [64, 67, 71] },
    { degree: 'IV', quality: 'major', notes: [65, 69, 72] },
    { degree: 'V', quality: 'major', notes: [67, 71, 74] },
    { degree: 'vi', quality: 'minor', notes: [69, 72, 76] },
    { degree: 'vii°', quality: 'diminished', notes: [71, 74, 77] },
  ]);
  assert.deepEqual(createIonianTriads(61)[0].notes, [61, 65, 68]);
});

test('creates the seven Aeolian triads, including the diminished supertonic', () => {
  const triads = createAeolianTriads(60);

  assert.deepEqual(triads, [
    { degree: 'i', quality: 'minor', notes: [60, 63, 67] },
    { degree: 'ii°', quality: 'diminished', notes: [62, 65, 68] },
    { degree: 'III', quality: 'major', notes: [63, 67, 70] },
    { degree: 'iv', quality: 'minor', notes: [65, 68, 72] },
    { degree: 'v', quality: 'minor', notes: [67, 70, 74] },
    { degree: 'VI', quality: 'major', notes: [68, 72, 75] },
    { degree: 'VII', quality: 'major', notes: [70, 74, 77] },
  ]);
  assert.deepEqual(createAeolianTriads(69)[0].notes, [69, 72, 76]);
});

test('creates separate mode triads one octave lower with the same degrees and qualities', () => {
  for (const createTriads of [createIonianTriads, createAeolianTriads]) {
    for (const upperRoot of [60, 48]) {
      const upperOctave = createTriads(upperRoot);
      const lowerOctave = createTriads(upperRoot - 12);

      assert.deepEqual(
        lowerOctave.map(({ degree, quality, notes }) => ({
          degree,
          quality,
          notes: notes.map((midi) => midi + 12),
        })),
        upperOctave,
      );
    }
  }
});

test('spells diatonic triads with note names that match their scale degrees', () => {
  const fMajorSupertonic = createIonianTriads(65)[1].notes;
  const cAeolianMediant = createAeolianTriads(60)[2].notes;

  assert.deepEqual(
    fMajorSupertonic.map((midi) => spellDiatonicModeNote(65, midi, 'ionian')),
    ['G4', 'B♭4', 'D5'],
  );
  assert.deepEqual(
    cAeolianMediant.map((midi) => spellDiatonicModeNote(60, midi, 'aeolian')),
    ['E♭4', 'G4', 'B♭4'],
  );
  assert.equal(modeTonicName(61, 'ionian'), 'D♭');
  assert.equal(modeTonicName(61, 'aeolian'), 'C♯');
});

test('spells every tonic and scale degree with its diatonic letter and correct pitch', () => {
  const letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const naturalPitchClasses = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const modes = {
    ionian: [0, 2, 4, 5, 7, 9, 11],
    aeolian: [0, 2, 3, 5, 7, 8, 10],
  };

  for (const [mode, intervals] of Object.entries(modes)) {
    for (let pitchClass = 0; pitchClass < 12; pitchClass += 1) {
      const rootMidi = 60 + pitchClass;
      const tonicLetter = modeTonicName(rootMidi, mode).match(/[A-G]/)[0];
      const tonicLetterIndex = letters.indexOf(tonicLetter);

      intervals.forEach((interval, degree) => {
        const midi = rootMidi + interval;
        const spelledNote = spellDiatonicModeNote(rootMidi, midi, mode);
        const [, letter, accidental] = spelledNote.match(/^([A-G])([♯♭]?)-?\d+$/);
        const accidentalOffset = accidental === '♯' ? 1 : accidental === '♭' ? -1 : 0;

        assert.equal(letter, letters[(tonicLetterIndex + degree) % letters.length]);
        assert.equal(
          (naturalPitchClasses[letter] + accidentalOffset + 12) % 12,
          midi % 12,
          `${spelledNote} should represent MIDI note ${midi}`,
        );
      });
    }
  }
});

test('spells chord-exercise feedback without changing the played MIDI notes', () => {
  const values = [0.2, 0.1];
  let randomCall = 0;
  const fMinor = createExercise('chords', () => values[randomCall++] ?? 0.5);

  assert.equal(fMinor.correct.id, 'minor');
  assert.deepEqual(fMinor.audio.events.at(-1).notes, [65, 68, 72]);
  assert.deepEqual(fMinor.spelledNotes, ['F4', 'A♭4', 'C5']);
});

test('exercise generation skips previously heard questions, ignoring option order', () => {
  const makeExercise = (notes, options, presentation = 'ascending') => ({
    category: 'intervals',
    presentation,
    correct: { id: 'perfect-fifth' },
    audio: { events: notes.map((note) => ({ notes: [note] })) },
    options,
  });
  const first = makeExercise([60, 67], ['Kwinta', 'Kwarta']);
  const sameQuestion = makeExercise([60, 67], ['Kwarta', 'Kwinta']);
  const differentQuestion = makeExercise([60, 65], ['Kwarta', 'Kwinta']);
  const seen = new Set();

  assert.strictEqual(createUnseenExercise(() => first, seen), first);
  const candidates = [sameQuestion, differentQuestion];
  assert.strictEqual(createUnseenExercise(() => candidates.shift(), seen), differentQuestion);
  assert.equal(seen.size, 2);
});

test('exercise generation allows a repeat when its question pool is exhausted', () => {
  const repeated = {
    category: 'scales',
    correct: { id: 'C' },
    audio: { events: [{ notes: [60, 62, 64] }] },
  };
  const seen = new Set();
  createUnseenExercise(() => repeated, seen);
  let attempts = 0;

  assert.strictEqual(createUnseenExercise(() => {
    attempts += 1;
    return repeated;
  }, seen), repeated);
  assert.equal(attempts, 128);
});

test('scale exercises use exactly the requested six tonics', () => {
  const allowedKeys = new Set(KEYS.map((key) => key.id));
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const exercise = createExercise('scales');
    const tonic = exercise.correct.id;
    assert.ok(allowedKeys.has(tonic));
    assert.equal(exercise.options.length, 4);
    assert.ok(exercise.options.some((option) => option.id === tonic));
    assert.equal(exercise.audio.events.length, 15);
  }
});

test('interval exercises offer four distinct choices including the answer', () => {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const exercise = createExercise('intervals');
    assert.equal(exercise.options.length, 4);
    assert.equal(new Set(exercise.options.map((option) => option.id)).size, 4);
    assert.ok(exercise.options.some((option) => option.id === exercise.correct.id));
    assert.equal(exercise.audio.events.length, 2);
  }
});

test('interval exercises support rising, falling, and simultaneous notes', () => {
  const create = (intervalMode) => createExercise('intervals', () => 0.5, { intervalMode });
  const rising = create('ascending');
  const falling = create('descending');
  const harmonic = create('harmonic');

  assert.ok(rising.audio.events[0].notes[0] < rising.audio.events[1].notes[0]);
  assert.ok(falling.audio.events[0].notes[0] > falling.audio.events[1].notes[0]);
  assert.equal(harmonic.audio.events.length, 1);
  assert.equal(harmonic.audio.events[0].notes.length, 2);
  assert.ok(harmonic.audio.events[0].notes[0] < harmonic.audio.events[0].notes[1]);
  assert.deepEqual(rising.correct, falling.correct);
  assert.deepEqual(rising.correct, harmonic.correct);
  assert.deepEqual(rising.options, falling.options);
  assert.deepEqual(rising.options, harmonic.options);
});

test('note-recognition difficulty controls the C-major scale and chromatic targets', () => {
  const create = (noteMode) => createExercise('note-recognition', () => 0.5, { noteMode });
  const easy = create('easy');
  const medium = create('medium');
  const hard = create('hard');
  const cMajorPitches = new Set([0, 2, 4, 5, 7, 9, 11]);
  const chromaticPitches = new Set(Array.from({ length: 12 }, (_, pitch) => pitch));

  assert.equal(easy.audio.events.length, 10);
  assert.deepEqual(
    easy.audio.events.slice(0, 8).map((event) => event.notes[0]),
    [60, 62, 64, 65, 67, 69, 71, 72],
  );
  assert.deepEqual(easy.audio.events[8].notes, [60]);
  assert.equal(easy.audio.events[9].notes[0], 60 + Number(easy.correct.id));
  assert.ok(cMajorPitches.has(easy.audio.events[9].notes[0] - 60));

  assert.equal(medium.audio.events.length, 1);
  assert.ok(cMajorPitches.has(medium.audio.events[0].notes[0] - 60));
  assert.equal(hard.audio.events.length, 1);
  assert.ok(chromaticPitches.has(hard.audio.events[0].notes[0] - 60));

  for (const exercise of [easy, medium, hard]) {
    assert.equal(exercise.options.length, 4);
    assert.ok(exercise.options.some((option) => option.id === exercise.correct.id));
  }
  assert.ok(easy.options.every((option) => cMajorPitches.has(Number(option.id))));
  assert.ok(medium.options.every((option) => cMajorPitches.has(Number(option.id))));
  assert.ok(hard.options.every((option) => chromaticPitches.has(Number(option.id))));
});

test('note-recognition examples leave more time to hear each note', () => {
  const create = (noteMode) => createExercise('note-recognition', () => 0.5, { noteMode });
  const easy = create('easy');
  const medium = create('medium');
  const hard = create('hard');

  assert.ok(easy.audio.events.slice(0, 8).every((event) => (
    event.duration >= 0.34 && event.gap >= 0.12
  )));
  assert.ok(easy.audio.events[8].duration >= 0.65);
  assert.ok(easy.audio.events[8].gap >= 0.3);
  assert.ok(easy.audio.events[9].duration >= 1.1);
  assert.ok(medium.audio.events[0].duration >= 1.1);
  assert.ok(hard.audio.events[0].duration >= 1.1);
});

test('progressions use playable triads and chord questions play notes before the full chord', () => {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const progression = createExercise('progressions');
    assert.ok(progression.audio.events.every((event) => event.notes.length === 3));

    const chord = createExercise('chords');
    assert.equal(chord.options.length, 2);
    assert.equal(chord.audio.events.length, 4);
    const [root, third, fifth, fullChord] = chord.audio.events;
    const sequentialNotes = [root, third, fifth].map((event) => {
      assert.equal(event.notes.length, 1);
      assert.ok(event.duration > 0);
      return event.notes[0];
    });

    assert.ok(sequentialNotes[0] < sequentialNotes[1]);
    assert.ok(sequentialNotes[1] < sequentialNotes[2]);
    assert.deepEqual(fullChord.notes, sequentialNotes);
    assert.ok(fullChord.duration > 0);
  }
});

test('every catalogued progression is playable and has four same-length answer choices', () => {
  const createExerciseForProgression = (index) => {
    let call = 0;
    const progressionSelection = (index + 0.25) / PROGRESSIONS.length;
    return createExercise('progressions', () => {
      call += 1;
      if (call === 1) return 0;
      if (call === 2) return progressionSelection;
      return 0.5;
    });
  };

  const exercises = PROGRESSIONS.map((progression, index) => {
    const exercise = createExerciseForProgression(index);

    assert.equal(exercise.correct.id, progression.id);
    assert.equal(exercise.audio.events.length, progression.degrees.length);
    assert.ok(exercise.audio.events.every((event) => event.notes.length === 3));
    assert.ok(exercise.audio.events.length >= 3 && exercise.audio.events.length <= 5);
    assert.ok(exercise.audio.events.every((event) => (
      event.notes.every((note, noteIndex) => noteIndex === 0 || event.notes[noteIndex - 1] < note)
    )));
    const sameLengthCount = PROGRESSIONS.filter((candidate) => candidate.degrees.length === progression.degrees.length).length;
    const expectedOptions = Math.min(4, sameLengthCount);
    assert.equal(exercise.options.length, expectedOptions);
    assert.equal(new Set(exercise.options.map((option) => option.id)).size, expectedOptions);

    for (const option of exercise.options) {
      assert.equal(
        option.label.split(' – ').length,
        exercise.audio.events.length,
        `Expected ${option.label} to have ${exercise.audio.events.length} chords`,
      );
    }
    return exercise;
  });

  const byId = new Map(exercises.map((exercise) => [exercise.correct.id, exercise]));
  assert.equal(PROGRESSIONS.length, 23);
  assert.deepEqual(
    byId.get('pachelbel-fragment').audio.events.map((event) => event.notes),
    [[48, 52, 55], [55, 59, 62], [57, 60, 64], [52, 55, 59], [53, 57, 60]],
  );
  assert.deepEqual(
    byId.get('minor-one-six-three-seven').audio.events.map((event) => event.notes),
    [[48, 51, 55], [56, 60, 63], [51, 55, 58], [58, 62, 65]],
  );
  assert.deepEqual(
    byId.get('minor-one-seven-six-five').audio.events.map((event) => event.notes),
    [[48, 51, 55], [58, 62, 65], [56, 60, 63], [55, 59, 62]],
  );
  assert.deepEqual(
    byId.get('one-flat-seven-four').audio.events.map((event) => event.notes),
    [[48, 52, 55], [58, 62, 65], [53, 57, 60]],
  );
});

test('hard progression exercises keep the same progression choices but spread chords across two octaves', () => {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const exercise = createExercise('progressions', Math.random, { progressionMode: 'hard' });
    assert.equal(exercise.progressionMode, 'hard');
    const expected = PROGRESSIONS.find((p) => p.id === exercise.correct.id);
    const sameLength = PROGRESSIONS.filter((p) => p.degrees.length === expected.degrees.length).length;
    assert.equal(exercise.options.length, Math.min(4, sameLength));
    assert.ok(exercise.options.some((option) => option.id === exercise.correct.id));
    assert.ok(exercise.audio.events.every((event) => event.notes.length === 3));
    assert.deepEqual(exercise.hint, { firstChordDegree: expected.label.split(' – ')[0] });
    const notes = exercise.audio.events.flatMap((event) => event.notes);
    assert.ok(Math.max(...notes) - Math.min(...notes) >= 12);
    assert.equal(exercise.audio.events.length, expected.degrees.length);
  }
});

test('youtube progression exercises use embeddable clip metadata and no Tone events', () => {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const exercise = createExercise('progressions', Math.random, { progressionMode: 'youtube' });
    const expected = PROGRESSIONS.find((p) => p.id === exercise.correct.id);
    const sameLength = PROGRESSIONS.filter((p) => p.degrees.length === expected.degrees.length).length;
    assert.equal(exercise.progressionMode, 'youtube');
    assert.deepEqual(exercise.audio.events, []);
    assert.equal(exercise.options.length, Math.min(4, sameLength));
    assert.ok(exercise.options.some((option) => option.id === exercise.correct.id));
    assert.match(exercise.youtube.embedUrl, /^https:\/\/www\.youtube-nocookie\.com\/embed\//);
    assert.ok(Number.isInteger(exercise.youtube.startSeconds));
    assert.ok(exercise.youtube.startSeconds >= 0);
    assert.ok(exercise.sourceLabel.includes('—'));
    assert.ok(YOUTUBE_PROGRESSIONS.some((clip) => clip.videoId === exercise.youtube.videoId && clip.progressionId === exercise.correct.id));
    assert.deepEqual(exercise.hint, { firstChordDegree: expected.label.split(' – ')[0] });
  }
});

test('question signature distinguishes youtube progression clips', () => {
  const a = { category: 'progressions', progressionMode: 'youtube', correct: { id: 'one-five-six-four' }, audio: { events: [] }, youtube: { videoId: 'aaa', startSeconds: 0 } };
  const b = { category: 'progressions', progressionMode: 'youtube', correct: { id: 'one-five-six-four' }, audio: { events: [] }, youtube: { videoId: 'bbb', startSeconds: 0 } };
  const seen = new Set();
  createUnseenExercise(() => a, seen);
  assert.equal(seen.size, 1);
  createUnseenExercise(() => b, seen);
  assert.equal(seen.size, 2);
});

test('youtube progression catalog has 60 unique popular-song clips mapped to known progressions', () => {
  assert.equal(YOUTUBE_PROGRESSIONS.length, 60);
  const ids = new Set(PROGRESSIONS.map((p) => p.id));
  const seenSongs = new Set();
  const seenVideos = new Set();
  for (const clip of YOUTUBE_PROGRESSIONS) {
    assert.ok(ids.has(clip.progressionId), `Unknown progression: ${clip.progressionId}`);
    assert.match(clip.videoId, /^[A-Za-z0-9_-]{6,}$/);
    assert.ok(Number.isInteger(clip.startSeconds) && clip.startSeconds >= 0);
    assert.match(clip.section, /^(intro|zwrotka|refren|bridge|outro)([ /].*)?$/i);
    const songKey = `${clip.song.toLowerCase()}|${clip.artist.toLowerCase()}`;
    assert.ok(!seenSongs.has(songKey), `Duplicate song: ${songKey}`);
    assert.ok(!seenVideos.has(clip.videoId), `Duplicate video: ${clip.videoId}`);
    seenSongs.add(songKey);
    seenVideos.add(clip.videoId);
  }
  const usedProgressions = new Set(YOUTUBE_PROGRESSIONS.map((c) => c.progressionId));
  assert.ok(usedProgressions.size >= 10);
});
