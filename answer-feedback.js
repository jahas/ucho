import { polishNoteSpelling } from './piano-samples.js';

export function answerFeedbackText(exercise) {
  if (exercise.category !== 'chords') return polishNoteSpelling(exercise.explanation);

  const explanation = polishNoteSpelling(exercise.explanation);
  const playedNotes = exercise.spelledNotes.map(polishNoteSpelling).join(' · ');
  return `${explanation} Zagrane dźwięki: ${playedNotes}.`;
}
