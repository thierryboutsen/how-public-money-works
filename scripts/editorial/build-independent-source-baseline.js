'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT_DIR, listMarkdownFiles, loadMarkdownFile } = require('../content-utils');

function sha256(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function checklist(document) {
  const lines = fs.readFileSync(document.filePath, 'utf8').split(/\r?\n/);
  const claims = [];
  let inComment = false;
  for (let index = 0; index < lines.length; index += 1) {
    const trimmed = lines[index].trim();
    if (trimmed === '<!--') inComment = true;
    if (inComment && trimmed.startsWith('- claim:')) {
      claims.push({
        line: index + 1,
        claim: trimmed.slice('- claim:'.length).trim(),
        status: lines[index + 1]?.trim().startsWith('status:') ? lines[index + 1].trim().slice('status:'.length).trim() : null
      });
    }
    if (trimmed === '-->') inComment = false;
  }
  return claims;
}

function canonicalConceptId(text) {
  const normalized = text.toLowerCase().replace(/[.,]/g, '').replace(/\s+/g, ' ').trim();
  if (normalized.includes('sources of repayment vary by') && normalized.includes('security structure')) return 'repayment-structure';
  if (normalized.includes('assessing capital assets') && normalized.includes('maintenance') && normalized.includes('replacement')) return 'asset-assess-plan';
  return null;
}

const documents = listMarkdownFiles(path.join(ROOT_DIR, 'content', 'review')).map(loadMarkdownFile);
const grouped = new Map();
for (const document of documents) {
  const pair = document.data.translationKey || document.data.slug;
  if (!grouped.has(pair)) grouped.set(pair, []);
  grouped.get(pair).push(document);
}

const result = {
  schema: 'hpmw.independent-source-baseline.v1',
  generatedAt: new Date().toISOString(),
  source: 'content/review in recovery/editorial-q4-2026-v1',
  documents: [],
  occurrences: [],
  sourceUrls: []
};

for (const [pair, pairDocuments] of grouped.entries()) {
  const ordered = pairDocuments.sort((a, b) => (a.data.language === 'en' ? -1 : 1) - (b.data.language === 'en' ? -1 : 1));
  const conceptClaims = checklist(ordered[0]);
  for (const document of ordered) {
    const content = document.content;
    const claims = checklist(document);
    const bodySha256 = sha256(content);
    const urls = [...new Set([...content.matchAll(/https?:\/\/[^)\s]+/g)].map((match) => match[0]))];
    result.documents.push({
      pair,
      slug: document.data.slug,
      language: document.data.language,
      articlePath: document.relativePath,
      bodySha256,
      claimCount: claims.length,
      sourceUrls: urls
    });
    result.sourceUrls.push(...urls);
    for (let index = 0; index < claims.length; index += 1) {
      result.occurrences.push({
        occurrenceId: `${document.data.slug}:${claims[index].line}`,
        pair,
        claimId: canonicalConceptId(conceptClaims[index]?.claim || claims[index].claim) || `${pair}:claim-${index + 1}`,
        language: document.data.language,
        articlePath: document.relativePath,
        checklistLine: claims[index].line,
        text: claims[index].claim,
        status: claims[index].status,
        bodySha256,
        pairedConceptText: conceptClaims[index]?.claim || null
      });
    }
  }
}

result.sourceUrls = [...new Set(result.sourceUrls)].sort();
result.expected = result.occurrences.map((occurrence) => ({
  occurrenceId: occurrence.occurrenceId,
  pair: occurrence.pair,
  claimId: occurrence.claimId,
  locale: occurrence.language,
  articlePath: occurrence.articlePath,
  checklistLine: occurrence.checklistLine,
  text: occurrence.text,
  independentBodySha256: occurrence.bodySha256
}));
result.requiredSourceUrlsByPair = Object.fromEntries([...grouped.keys()].map((pair) => [pair, [...new Set(result.documents.filter((document) => document.pair === pair).flatMap((document) => document.sourceUrls))].sort()]));
result.summary = {
  documents: result.documents.length,
  occurrences: result.occurrences.length,
  conceptualClaims: new Set(result.occurrences.map((occurrence) => occurrence.claimId)).size,
  sourceUrls: result.sourceUrls.length,
  bilingualPairs: grouped.size
};
const outputPath = path.join(ROOT_DIR, '.editorial', 'source-baseline-independent.json');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
process.stdout.write(`${JSON.stringify({ outputPath: path.relative(ROOT_DIR, outputPath).replaceAll('\\', '/'), summary: result.summary }, null, 2)}\n`);
