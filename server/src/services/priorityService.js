const {
  ISSUE_CATEGORIES,
  ISSUE_STATUSES,
  PRIORITY_LEVELS,
  AFFECTED_SCOPES,
} = require('../constants/enums');
const { normalizeText } = require('../utils/textUtils');

const CATEGORY_WEIGHTS = {
  [ISSUE_CATEGORIES.INFRASTRUCTURE_SAFETY]: 18,
  [ISSUE_CATEGORIES.ELECTRICAL]: 15,
  [ISSUE_CATEGORIES.PLUMBING]: 14,
  [ISSUE_CATEGORIES.WIFI_NETWORK]: 12,
  [ISSUE_CATEGORIES.SANITATION]: 12,
  [ISSUE_CATEGORIES.CLASSROOM_EQUIPMENT]: 10,
  [ISSUE_CATEGORIES.HOSTEL_MAINTENANCE]: 10,
  [ISSUE_CATEGORIES.OTHER]: 6,
};

const SCOPE_WEIGHTS = {
  [AFFECTED_SCOPES.ENTIRE_BUILDING]: 20,
  [AFFECTED_SCOPES.CLASSROOM_FLOOR]: 12,
  [AFFECTED_SCOPES.INDIVIDUAL]: 4,
};

const SAFETY_TERMS = [
  'spark',
  'sparking',
  'fire',
  'shock',
  'flood',
  'flooding',
  'collapse',
  'exposed wire',
  'short circuit',
  'gas',
  'smoke',
  'burn',
  'electrocution',
];

function hasSafetyKeyword(text = '') {
  const normalized = normalizeText(text);
  return SAFETY_TERMS.some((term) => normalized.includes(term));
}

function mapScoreToPriorityLevel(score) {
  if (score >= 75) return PRIORITY_LEVELS.CRITICAL;
  if (score >= 55) return PRIORITY_LEVELS.HIGH;
  if (score >= 30) return PRIORITY_LEVELS.MEDIUM;
  return PRIORITY_LEVELS.LOW;
}

function calculatePriority({
  category = ISSUE_CATEGORIES.OTHER,
  locationCriticality = 10,
  safetyHazard = false,
  affectedScope = AFFECTED_SCOPES.INDIVIDUAL,
  title = '',
  description = '',
  status = ISSUE_STATUSES.REPORTED,
  createdAt = new Date(),
  reportCount = 1,
  now = new Date(),
}) {
  const safety =
    Boolean(safetyHazard) || hasSafetyKeyword(`${title} ${description}`) ? 25 : 0;

  const affectedUsers = SCOPE_WEIGHTS[affectedScope] ?? SCOPE_WEIGHTS.INDIVIDUAL;
  const categoryScore = CATEGORY_WEIGHTS[category] ?? CATEGORY_WEIGHTS.OTHER;
  const location = Math.min(15, Math.max(0, Number(locationCriticality ?? 10)));

  let age = 0;
  if (status !== ISSUE_STATUSES.RESOLVED && status !== ISSUE_STATUSES.REJECTED) {
    const createdMs = new Date(createdAt).getTime();
    const nowMs = new Date(now).getTime();
    const ageHours = Math.max(0, (nowMs - createdMs) / (1000 * 60 * 60));
    age = Math.min(10, Math.floor(ageHours / 24) * 2);
  }

  const count = Math.max(1, Number(reportCount) || 1);
  const duplicates = Math.min(12, (count - 1) * 4);

  const priorityScore = Math.min(
    100,
    safety + affectedUsers + categoryScore + location + age + duplicates
  );

  return {
    priorityScore,
    priorityLevel: mapScoreToPriorityLevel(priorityScore),
    priorityBreakdown: {
      safety,
      affectedUsers,
      category: categoryScore,
      location,
      age,
      duplicates,
    },
  };
}

module.exports = {
  calculatePriority,
  mapScoreToPriorityLevel,
  hasSafetyKeyword,
};
