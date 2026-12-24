const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const articles = require('../src/lib/articles/editorial-articles.json');
const legacy = require('../src/lib/articles/review-policy.json');
const known = new Set([...articles.map(a => a.slug), ...legacy.flatMap(a => [a.historicalSlug, a.cmsSlug])]);

test('original editorial and legacy article slugs do not collide', () => {
  assert.equal(new Set(articles.map(a => a.slug)).size, articles.length);
  for (const article of articles) assert.ok(!legacy.some(a => a.historicalSlug === article.slug || a.cmsSlug === article.slug));
});

test('public editorial entries contain complete metadata and no internal notes', () => {
  for (const article of articles) {
    assert.match(article.slug, /^[a-z0-9-]+$/);
    assert.ok(article.title && article.description && article.author && article.content);
    assert.ok(Number.isFinite(Date.parse(article.createdAt)) && Number.isFinite(Date.parse(article.updatedAt)));
    assert.ok(fs.existsSync(path.join(__dirname, '../public', article.image)));
    assert.doesNotMatch(article.content, /<!--|PRODUCTION HANDOFF|draft_for_review|github\.com\/temisangerrard\/settley-marketing/);
    assert.doesNotMatch(article.content, /^# /m);
    for (const match of article.content.matchAll(/\]\(\/articles\/([a-z0-9-]+)\)/g)) assert.ok(known.has(match[1]), match[1]);
  }
});
