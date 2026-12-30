export const CATEGORY_RESULTS_COOKIE_NAME = 'ucho-category-results';
export const CATEGORY_RESULTS_COOKIE_MAX_AGE = 30 * 24 * 60 * 60;

export function createCategoryResults(categories) {
  return Object.fromEntries(categories.map(({ id }) => [id, { answered: 0, correct: 0 }]));
}

export function recordCategoryAnswer(results, categoryId, isCorrect) {
  const categoryResult = results[categoryId];
  if (!categoryResult) throw new TypeError(`Unknown exercise category: ${categoryId}`);

  categoryResult.answered += 1;
  if (isCorrect) categoryResult.correct += 1;
}

export function categoryAccuracyPercent({ answered, correct }) {
  return answered === 0 ? null : Math.round((correct / answered) * 100);
}

export function categoriesWithAnswers(categories, results) {
  return categories.filter(({ id }) => results[id]?.answered > 0);
}

export function loadCategoryResultsFromCookie(categories, cookieString) {
  const emptyResults = createCategoryResults(categories);
  const prefix = `${CATEGORY_RESULTS_COOKIE_NAME}=`;
  const encodedValue = cookieString
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix))
    ?.slice(prefix.length);

  if (!encodedValue) return emptyResults;

  try {
    const savedResults = JSON.parse(decodeURIComponent(encodedValue));
    if (!savedResults || typeof savedResults !== 'object' || Array.isArray(savedResults)) {
      return emptyResults;
    }

    for (const { id } of categories) {
      if (!Object.hasOwn(savedResults, id)) continue;
      const result = savedResults[id];
      if (
        !result
        || !Number.isSafeInteger(result.answered)
        || !Number.isSafeInteger(result.correct)
        || result.answered < 0
        || result.correct < 0
        || result.correct > result.answered
      ) {
        return emptyResults;
      }

      emptyResults[id] = { answered: result.answered, correct: result.correct };
    }

    return emptyResults;
  } catch {
    return emptyResults;
  }
}

export function saveCategoryResultsToCookie(results, cookieDocument = document) {
  const secureAttribute = cookieDocument.location?.protocol === 'https:' ? '; Secure' : '';
  cookieDocument.cookie = `${CATEGORY_RESULTS_COOKIE_NAME}=${encodeURIComponent(JSON.stringify(results))}; Max-Age=${CATEGORY_RESULTS_COOKIE_MAX_AGE}; Path=/; SameSite=Lax${secureAttribute}`;
}

export function clearCategoryResultsCookie(cookieDocument = document) {
  const secureAttribute = cookieDocument.location?.protocol === 'https:' ? '; Secure' : '';
  cookieDocument.cookie = `${CATEGORY_RESULTS_COOKIE_NAME}=; Max-Age=0; Path=/; SameSite=Lax${secureAttribute}`;
}
