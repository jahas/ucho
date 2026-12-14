import assert from 'node:assert/strict';
import test from 'node:test';
import { CATEGORIES, KEYS, createExercise } from '../theory.js';
import { createPluckedStringSamples } from '../audio.js';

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

test('progressions contain playable triads and chord questions have two answers', () => {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const progression = createExercise('progressions');
    assert.ok(progression.audio.events.every((event) => event.notes.length === 3));

    const chord = createExercise('chords');
    assert.equal(chord.options.length, 2);
    assert.equal(chord.audio.events[0].notes.length, 3);
  }
});

test('progression answer choices have the same chord count as the played progression', () => {
  const randomForProgression = (selection) => {
    let call = 0;
    const firstValues = [0, selection];
    return () => firstValues[call++] ?? 0.5;
  };
  const exercises = [
    createExercise('progressions', randomForProgression(0)),
    createExercise('progressions', randomForProgression(0.5)),
  ];

  assert.deepEqual(exercises.map((exercise) => exercise.audio.events.length), [3, 4]);
  for (const exercise of exercises) {
    const playedChordCount = exercise.audio.events.length;
    assert.equal(exercise.options.length, 4);

    for (const option of exercise.options) {
      const answerChordCount = option.label.split(' – ').length;
      assert.equal(
        answerChordCount,
        playedChordCount,
        `Expected ${option.label} to have ${playedChordCount} chords`,
      );
    }
  }
});

test('plucked-string audio produces finite, non-silent samples that decay', () => {
  let seed = 17;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const samples = createPluckedStringSamples(69, 0.5, 8000, random);
  const rms = (slice) => Math.sqrt(slice.reduce((sum, sample) => sum + sample ** 2, 0) / slice.length);

  assert.equal(samples.length, 4000);
  assert.ok(samples.every(Number.isFinite));
  assert.ok(samples.some((sample) => Math.abs(sample) > 0.01));
  assert.ok(rms(samples.slice(3800)) < rms(samples.slice(0, 200)));
});
