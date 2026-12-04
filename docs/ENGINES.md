# Core Engines — Duplicate Detection & Priority Scoring

## 1. Deterministic Duplicate Detection (`duplicateService.js`)

### Pipeline
1. **Normalize** text: lowercase, strip punctuation, apply location normalizer (`"Room No. 204"` → `"room_204"`, `"Second Floor"` → `"2nd_floor"`).
2. **Extract Keywords**: filter stopwords while keeping campus nouns/verbs (`light`, `fan`, `wifi`, `leak`, `broken`, `spark`, `projector`, `ac`, `water`, `tap`), and map synonyms (`lights/bulb/tubelight -> light`, `leakage/dripping -> leak`, `internet/router -> wifi`, `damaged -> broken`).
3. **Candidate Pre-filter**: open issues (`REPORTED`, `ASSIGNED`, `IN_PROGRESS`, `mergedIntoIssueId: null`) in the same `building`.
4. **Weighted Similarity (`0.00 – 1.00`)**:
   - `categoryMatch` (**0.30**): `1.0` exact, `0.3` related pair (`PLUMBING`/`SANITATION`, `ELECTRICAL`/`CLASSROOM_EQUIPMENT`), `0.0` otherwise.
   - `locationMatch` (**0.40**): building match `+0.50`, floor match `+0.25`, room/area match `+0.25` (0 if building differs).
   - `keywordSimilarity` (**0.30**): Jaccard similarity $|A \cap B| / |A \cup B|$.
5. **Thresholds**:
   - `>= 0.75` → `PROBABLE_DUPLICATE`
   - `0.50 – 0.74` → `POSSIBLE_RELATED`
   - `< 0.50` → `SEPARATE`

---

## 2. Deterministic Priority Engine (`priorityService.js`)

`priorityScore = min(100, safety + affectedUsers + category + location + age + duplicates)`

| Factor | Scoring Rule | Max |
| :--- | :--- | :---: |
| **Safety** | `safetyHazard === true` OR safety keywords (`spark`, `fire`, `shock`, `flood`, `collapse`, `exposed wire`, `gas`) → `25`, else `0` | 25 |
| **Affected Scope** | `ENTIRE_BUILDING`: `20`, `CLASSROOM_FLOOR`: `12`, `INDIVIDUAL`: `4` | 20 |
| **Category** | `INFRASTRUCTURE_SAFETY`: `18`, `ELECTRICAL`: `15`, `PLUMBING`: `14`, `WIFI_NETWORK`: `12`, `SANITATION`: `12`, `CLASSROOM_EQUIPMENT`: `10`, `HOSTEL_MAINTENANCE`: `10`, `OTHER`: `6` | 18 |
| **Location** | `locations.criticalityWeight` (capped at `15`, default `10`) | 15 |
| **Age** | `min(10, floor(ageHours / 24) * 2)` (`0` when `RESOLVED`/`REJECTED`) | 10 |
| **Duplicates** | `min(12, (reportCount - 1) * 4)` | 12 |

### Tier Mapping
- `75–100` → `CRITICAL`
- `55–74` → `HIGH`
- `30–54` → `MEDIUM`
- `0–29` → `LOW`
