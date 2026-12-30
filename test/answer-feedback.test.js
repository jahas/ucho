import assert from 'node:assert/strict';
import test from 'node:test';
import { answerFeedbackText } from '../answer-feedback.js';
import { createExercise } from '../theory.js';

test('chord feedback preserves Polish B-flat spelling after formatting the explanation', () => {
  const values = [0.55, 0.49];
  let randomCall = 0;
  const gMinor = createExercise('chords', () => values[randomCall++] ?? 0.5);

  assert.equal(gMinor.correct.id, 'minor');
  assert.deepEqual(gMinor.audio.events.at(-1).notes, [67, 70, 74]);
  assert.equal(
    answerFeedbackText(gMinor),
    'To akord molowy. Posłuchaj, jak zmiana tercji wpływa na jego charakter. Zagrane dźwięki: G4 · B4 · D5.',
  );
});
