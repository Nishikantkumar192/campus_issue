const Issue = require('../models/Issue');
const { ISSUE_CATEGORIES, ISSUE_STATUSES } = require('../constants/enums');
const {
  normalizeText,
  normalizeFloor,
  roomsMatch,
  extractKeywords,
} = require('../utils/textUtils');

const RELATED_CATEGORY_PAIRS = [
  [ISSUE_CATEGORIES.PLUMBING, ISSUE_CATEGORIES.SANITATION],
  [ISSUE_CATEGORIES.ELECTRICAL, ISSUE_CATEGORIES.CLASSROOM_EQUIPMENT],
  [ISSUE_CATEGORIES.ELECTRICAL, ISSUE_CATEGORIES.INFRASTRUCTURE_SAFETY],
  [ISSUE_CATEGORIES.HOSTEL_MAINTENANCE, ISSUE_CATEGORIES.PLUMBING],
  [ISSUE_CATEGORIES.HOSTEL_MAINTENANCE, ISSUE_CATEGORIES.ELECTRICAL],
];

function areRelatedCategories(catA, catB) {
  return RELATED_CATEGORY_PAIRS.some(
    ([a, b]) => (a === catA && b === catB) || (a === catB && b === catA)
  );
}

function computeSimilarity(candidateIssue, input) {
  // 1. Category Match (0.30)
  let categoryScore = 0;
  if (candidateIssue.category === input.category) {
    categoryScore = 1.0;
  } else if (areRelatedCategories(candidateIssue.category, input.category)) {
    categoryScore = 0.3;
  }

  // 2. Location Match (0.40) - building must match first
  let locationScore = 0;
  const candBuilding = normalizeText(candidateIssue.location?.building);
  const inputBuilding = normalizeText(input.building);

  const sameBuilding = Boolean(candBuilding && inputBuilding && candBuilding === inputBuilding);
  const sameFloor =
    sameBuilding &&
    normalizeFloor(candidateIssue.location?.floor) === normalizeFloor(input.floor);
  const sameRoom =
    sameBuilding &&
    roomsMatch(candidateIssue.location?.roomOrArea, input.roomOrArea);

  if (sameBuilding) {
    locationScore += 0.5;
    if (sameFloor) locationScore += 0.25;
    if (sameRoom) locationScore += 0.25;
  }

  // 3. Keyword Jaccard Similarity (0.30)
  const candKeywords =
    Array.isArray(candidateIssue.keywords) && candidateIssue.keywords.length > 0
      ? candidateIssue.keywords
      : extractKeywords(`${candidateIssue.title || ''} ${candidateIssue.description || ''}`);
  const inputKeywords = extractKeywords(`${input.title || ''} ${input.description || ''}`);

  const setA = new Set(candKeywords);
  const setB = new Set(inputKeywords);
  const shared = [...setA].filter((kw) => setB.has(kw));
  const unionSize = new Set([...setA, ...setB]).size;
  const keywordScore = unionSize === 0 ? 0 : shared.length / unionSize;

  const score = Number(
    (0.3 * categoryScore + 0.4 * locationScore + 0.3 * keywordScore).toFixed(2)
  );

  let matchLevel = 'SEPARATE';
  if (score >= 0.75) {
    matchLevel = 'PROBABLE_DUPLICATE';
  } else if (score >= 0.5) {
    matchLevel = 'POSSIBLE_RELATED';
  }

  const reasons = [];
  if (categoryScore === 1) reasons.push(`Same category (${input.category})`);
  else if (categoryScore > 0) reasons.push('Related issue category');

  if (sameRoom) reasons.push(`Same room/area (${candidateIssue.location.roomOrArea})`);
  else if (sameFloor) reasons.push(`Same floor (${candidateIssue.location.floor})`);
  else if (sameBuilding) reasons.push(`Same building (${candidateIssue.location.building})`);

  if (shared.length > 0) {
    reasons.push(`Shared keywords: ${shared.slice(0, 4).join(', ')}`);
  }

  return {
    score,
    matchLevel,
    breakdown: {
      categoryScore: Number(categoryScore.toFixed(2)),
      locationScore: Number(locationScore.toFixed(2)),
      keywordScore: Number(keywordScore.toFixed(2)),
    },
    reasons,
  };
}

async function findDuplicateCandidates(input, { excludeIssueId = null, limit = 3 } = {}) {
  const normalizedBuilding = String(input.building || '').trim();
  if (!normalizedBuilding) {
    return [];
  }

  const query = {
    status: {
      $in: [
        ISSUE_STATUSES.REPORTED,
        ISSUE_STATUSES.ASSIGNED,
        ISSUE_STATUSES.IN_PROGRESS,
      ],
    },
    mergedIntoIssueId: null,
    'location.building': new RegExp(`^${normalizedBuilding.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
  };

  if (excludeIssueId) {
    query._id = { $ne: excludeIssueId };
  }

  const candidates = await Issue.find(query)
    .select(
      'issueKey title description category location keywords status priorityLevel priorityScore reportCount createdAt primaryPhotoUrl'
    )
    .lean();

  const scored = candidates
    .map((issue) => {
      const result = computeSimilarity(issue, input);
      return {
        issue,
        ...result,
      };
    })
    .filter((entry) => entry.score >= 0.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored;
}

module.exports = {
  computeSimilarity,
  findDuplicateCandidates,
};
