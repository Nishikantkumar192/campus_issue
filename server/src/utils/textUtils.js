const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'being', 'by', 'for',
  'from', 'has', 'have', 'he', 'her', 'his', 'in', 'into', 'is', 'it', 'its',
  'near', 'no', 'not', 'of', 'on', 'or', 'our', 'please', 'fix', 'issue',
  'problem', 'complaint', 'report', 'that', 'the', 'their', 'there', 'these',
  'this', 'to', 'very', 'was', 'were', 'will', 'with', 'working',
]);

const SYNONYM_MAP = {
  lights: 'light',
  bulb: 'light',
  bulbs: 'light',
  tubelight: 'light',
  tubelights: 'light',
  tube: 'light',
  lamp: 'light',
  lamps: 'light',
  led: 'light',
  fans: 'fan',
  leaking: 'leak',
  leakage: 'leak',
  leaks: 'leak',
  dripping: 'leak',
  drip: 'leak',
  internet: 'wifi',
  router: 'wifi',
  network: 'wifi',
  ssid: 'wifi',
  signal: 'wifi',
  damaged: 'broken',
  faulty: 'broken',
  dead: 'broken',
  malfunctioning: 'broken',
  outage: 'broken',
  failed: 'broken',
  sparking: 'spark',
  sparks: 'spark',
  flickering: 'flicker',
  flickers: 'flicker',
  blinking: 'flicker',
  flooding: 'flood',
  flooded: 'flood',
  taps: 'tap',
  faucet: 'tap',
  toilets: 'washroom',
  restroom: 'washroom',
  bathroom: 'washroom',
  washrooms: 'washroom',
  projectors: 'projector',
  chairs: 'chair',
  tables: 'table',
  windows: 'window',
  doors: 'door',
  classrooms: 'classroom',
  drains: 'drain',
  drainage: 'drain',
  clogged: 'clog',
  blocked: 'clog',
};

function normalizeText(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeFloor(floor = '') {
  return normalizeText(floor)
    .replace(/\bground\b/g, 'ground')
    .replace(/\bfirst\b/g, '1st')
    .replace(/\bsecond\b/g, '2nd')
    .replace(/\bthird\b/g, '3rd')
    .replace(/\bfourth\b/g, '4th')
    .replace(/\bflr\b/g, 'floor')
    .replace(/\s+/g, '_');
}

function normalizeRoom(roomOrArea = '') {
  let cleaned = normalizeText(roomOrArea)
    .replace(/\bno\b/g, ' ')
    .replace(/\bnumber\b/g, ' ')
    .replace(/\brm\b/g, 'room')
    .replace(/\s+/g, ' ')
    .trim();

  if (/^\d+[a-z]?$/.test(cleaned)) {
    cleaned = `room ${cleaned}`;
  }
  return cleaned.replace(/\s+/g, '_');
}

function buildNormalizedLocationKey(building = '', floor = '', roomOrArea = '') {
  const b = normalizeText(building).replace(/\s+/g, '_');
  const f = normalizeFloor(floor);
  const r = normalizeRoom(roomOrArea);
  return `${b}|${f}|${r}`;
}

function roomsMatch(roomA = '', roomB = '') {
  const normA = normalizeRoom(roomA);
  const normB = normalizeRoom(roomB);
  if (!normA || !normB) return false;
  if (normA === normB) return true;
  if (normA.includes(normB) || normB.includes(normA)) return true;

  const numA = normA.match(/\d+/)?.[0];
  const numB = normB.match(/\d+/)?.[0];
  return Boolean(numA && numB && numA === numB);
}

function extractKeywords(text = '') {
  const normalized = normalizeText(text).replace(/\bwi fi\b/g, 'wifi');
  if (!normalized) return [];

  const result = new Set();
  for (const rawToken of normalized.split(' ')) {
    if (!rawToken) continue;
    if (rawToken.length < 2) continue;
    if (STOPWORDS.has(rawToken)) continue;
    const mapped = SYNONYM_MAP[rawToken] || rawToken;
    if (!STOPWORDS.has(mapped)) {
      result.add(mapped);
    }
  }
  return [...result];
}

module.exports = {
  normalizeText,
  normalizeFloor,
  normalizeRoom,
  buildNormalizedLocationKey,
  roomsMatch,
  extractKeywords,
};
