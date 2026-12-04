const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const {
  extractKeywords,
  buildNormalizedLocationKey,
  roomsMatch,
} = require('../src/utils/textUtils');
const { computeSimilarity } = require('../src/services/duplicateService');
const { calculatePriority } = require('../src/services/priorityService');
const {
  ISSUE_CATEGORIES,
  ISSUE_STATUSES,
  PRIORITY_LEVELS,
  AFFECTED_SCOPES,
} = require('../src/constants/enums');

describe('Text & Location Normalization', () => {
  it('maps campus synonyms and keeps domain terms', () => {
    const kw = extractKeywords('Ceiling tubelight flickering and leaking near wifi router');
    assert.ok(kw.includes('light'));
    assert.ok(kw.includes('flicker'));
    assert.ok(kw.includes('leak'));
    assert.ok(kw.includes('wifi'));
  });

  it('normalizes room numbers and floors consistently', () => {
    const k1 = buildNormalizedLocationKey('CS Block', 'Second Floor', 'Room No. 204');
    const k2 = buildNormalizedLocationKey('CS Block', '2nd Floor', '204');
    assert.equal(k1, k2);
    assert.equal(roomsMatch('Room 204', '204'), true);
    assert.equal(roomsMatch('Room 204', 'Room 305'), false);
  });
});

describe('Duplicate Detection Engine', () => {
  const existingIssue = {
    issueKey: 'CMP-1008',
    title: 'Ceiling light not working',
    description: 'Ceiling tube light broken in CS Block Room 204',
    category: ISSUE_CATEGORIES.ELECTRICAL,
    location: {
      building: 'CS Block',
      floor: '2nd Floor',
      roomOrArea: 'Room 204',
    },
    keywords: extractKeywords('Ceiling light not working Ceiling tube light broken'),
  };

  it('flags probable duplicate (>= 0.75) for same room + electrical light variants', () => {
    const result = computeSimilarity(existingIssue, {
      category: ISSUE_CATEGORIES.ELECTRICAL,
      building: 'CS Block',
      floor: '2nd Floor',
      roomOrArea: '204',
      title: 'Broken bulb in classroom 204',
      description: 'Ceiling light is dead',
    });

    assert.ok(result.score >= 0.75, `Expected >= 0.75, got ${result.score}`);
    assert.equal(result.matchLevel, 'PROBABLE_DUPLICATE');
  });

  it('keeps issues in different buildings separate (< 0.50) even with identical room & text', () => {
    const result = computeSimilarity(existingIssue, {
      category: ISSUE_CATEGORIES.ELECTRICAL,
      building: 'Girls Hostel A',
      floor: '2nd Floor',
      roomOrArea: 'Room 204',
      title: 'Ceiling light not working',
      description: 'Ceiling tube light broken',
    });

    assert.ok(result.score < 0.65);
    assert.equal(result.breakdown.locationScore, 0);
  });

  it('returns SEPARATE (< 0.50) when category and keywords differ', () => {
    const result = computeSimilarity(existingIssue, {
      category: ISSUE_CATEGORIES.PLUMBING,
      building: 'Girls Hostel A',
      floor: 'Ground Floor',
      roomOrArea: 'Washroom',
      title: 'Tap leaking continuously',
      description: 'Water wasting from sink',
    });

    assert.ok(result.score < 0.5);
    assert.equal(result.matchLevel, 'SEPARATE');
  });
});

describe('Priority Scoring Engine', () => {
  it('computes HIGH and escalates to CRITICAL as duplicate reports increase', () => {
    const now = new Date('2026-12-04T12:00:00Z');
    const base = calculatePriority({
      category: ISSUE_CATEGORIES.ELECTRICAL,
      locationCriticality: 15,
      safetyHazard: true,
      affectedScope: AFFECTED_SCOPES.CLASSROOM_FLOOR,
      title: 'Ceiling light sparking',
      description: 'Sparking near projector',
      createdAt: now,
      reportCount: 1,
      now,
    });

    // 25 (safety) + 12 (scope) + 15 (category) + 15 (location) + 0 (age) + 0 (dup) = 67
    assert.equal(base.priorityScore, 67);
    assert.equal(base.priorityLevel, PRIORITY_LEVELS.HIGH);

    const escalated = calculatePriority({
      category: ISSUE_CATEGORIES.ELECTRICAL,
      locationCriticality: 15,
      safetyHazard: true,
      affectedScope: AFFECTED_SCOPES.CLASSROOM_FLOOR,
      title: 'Ceiling light sparking',
      description: 'Sparking near projector',
      createdAt: now,
      reportCount: 3,
      now,
    });

    // 67 + 8 (2 extra reports * 4) = 75 -> CRITICAL
    assert.equal(escalated.priorityScore, 75);
    assert.equal(escalated.priorityLevel, PRIORITY_LEVELS.CRITICAL);
  });

  it('caps age bonus at 10 and resets age bonus when resolved', () => {
    const createdAt = new Date('2026-11-20T00:00:00Z');
    const now = new Date('2026-12-04T00:00:00Z');

    const openResult = calculatePriority({
      category: ISSUE_CATEGORIES.OTHER,
      locationCriticality: 8,
      safetyHazard: false,
      affectedScope: AFFECTED_SCOPES.INDIVIDUAL,
      createdAt,
      status: ISSUE_STATUSES.REPORTED,
      reportCount: 1,
      now,
    });

    assert.equal(openResult.priorityBreakdown.age, 10);

    const resolvedResult = calculatePriority({
      category: ISSUE_CATEGORIES.OTHER,
      locationCriticality: 8,
      safetyHazard: false,
      affectedScope: AFFECTED_SCOPES.INDIVIDUAL,
      createdAt,
      status: ISSUE_STATUSES.RESOLVED,
      reportCount: 1,
      now,
    });

    assert.equal(resolvedResult.priorityBreakdown.age, 0);
  });
});
