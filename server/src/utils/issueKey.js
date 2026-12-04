/**
 * Generates the next human-readable issue key (e.g., CMP-1001).
 * @param {import('mongoose').Model} IssueModel
 * @returns {Promise<string>}
 */
async function generateNextIssueKey(IssueModel) {
  const latest = await IssueModel.findOne({ issueKey: /^CMP-\d+$/ })
    .sort({ createdAt: -1, issueKey: -1 })
    .select('issueKey')
    .lean();

  if (!latest || !latest.issueKey) {
    return 'CMP-1001';
  }

  const numericPart = Number.parseInt(latest.issueKey.replace('CMP-', ''), 10);
  const nextNumber = Number.isNaN(numericPart) ? 1001 : numericPart + 1;
  return `CMP-${nextNumber}`;
}

module.exports = { generateNextIssueKey };
