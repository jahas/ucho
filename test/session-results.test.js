import assert from 'node:assert/strict';
import test from 'node:test';
import {
  categoryAccuracyPercent,
  categoriesWithAnswers,
  CATEGORY_RESULTS_COOKIE_MAX_AGE,
  CATEGORY_RESULTS_COOKIE_NAME,
  clearCategoryResultsCookie,
  createCategoryResults,
  loadCategoryResultsFromCookie,
  recordCategoryAnswer,
  saveCategoryResultsToCookie,
} from '../session-results.js';

test('tracks submitted and correct answers independently for each category', () => {
  const results = createCategoryResults([{ id: 'chords' }, { id: 'intervals' }]);

  recordCategoryAnswer(results, 'chords', true);
  recordCategoryAnswer(results, 'chords', false);
  recordCategoryAnswer(results, 'intervals', true);

  assert.deepEqual(results, {
    chords: { answered: 2, correct: 1 },
    intervals: { answered: 1, correct: 1 },
  });
});

test('returns no accuracy for a category with no submitted answers', () => {
  assert.equal(categoryAccuracyPercent({ answered: 0, correct: 0 }), null);
});

test('rounds category accuracy to a whole percentage', () => {
  assert.equal(categoryAccuracyPercent({ answered: 3, correct: 2 }), 67);
  assert.equal(categoryAccuracyPercent({ answered: 4, correct: 0 }), 0);
  assert.equal(categoryAccuracyPercent({ answered: 4, correct: 4 }), 100);
});

test('shows only categories with at least one submitted answer, including all-wrong results', () => {
  const categories = [{ id: 'chords' }, { id: 'scales' }, { id: 'intervals' }];
  const results = createCategoryResults(categories);
  results.chords = { answered: 2, correct: 0 };
  results.intervals = { answered: 1, correct: 1 };

  assert.deepEqual(
    categoriesWithAnswers(categories, results).map(({ id }) => id),
    ['chords', 'intervals'],
  );
});

test('rejects answers for a category that is not being tracked', () => {
  const results = createCategoryResults([{ id: 'chords' }]);

  assert.throws(() => recordCategoryAnswer(results, 'unknown', true), /Unknown exercise category/);
});

test('round-trips category results through a secure 30-day cookie', () => {
  const categories = [{ id: 'chords' }, { id: 'intervals' }];
  const results = {
    chords: { answered: 4, correct: 3 },
    intervals: { answered: 2, correct: 1 },
  };
  const cookieDocument = { cookie: '', location: { protocol: 'https:' } };

  saveCategoryResultsToCookie(results, cookieDocument);

  assert.ok(cookieDocument.cookie.includes(`${CATEGORY_RESULTS_COOKIE_NAME}=`));
  assert.ok(cookieDocument.cookie.includes(`Max-Age=${CATEGORY_RESULTS_COOKIE_MAX_AGE}`));
  assert.ok(cookieDocument.cookie.includes('Path=/; SameSite=Lax; Secure'));
  assert.deepEqual(loadCategoryResultsFromCookie(categories, cookieDocument.cookie), results);
});

test('ignores malformed or impossible cookie data and starts with empty category results', () => {
  const categories = [{ id: 'chords' }];
  const emptyResults = createCategoryResults(categories);
  const malformed = `${CATEGORY_RESULTS_COOKIE_NAME}=not-json`;
  const impossibleResults = encodeURIComponent(JSON.stringify({ chords: { answered: 1, correct: 2 } }));

  assert.deepEqual(loadCategoryResultsFromCookie(categories, malformed), emptyResults);
  assert.deepEqual(
    loadCategoryResultsFromCookie(categories, `${CATEGORY_RESULTS_COOKIE_NAME}=${impossibleResults}`),
    emptyResults,
  );
});

test('expires the saved category results cookie when clearing a session', () => {
  const cookieDocument = { cookie: '', location: { protocol: 'http:' } };

  clearCategoryResultsCookie(cookieDocument);

  assert.equal(
    cookieDocument.cookie,
    `${CATEGORY_RESULTS_COOKIE_NAME}=; Max-Age=0; Path=/; SameSite=Lax`,
  );
});
