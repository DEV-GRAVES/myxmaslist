import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validUrl, suggestions, normalizeItems, encodeList, decodeList } from '../list.js';

test('suggests editable details without claiming live price or stock', () => {
  const result = suggestions('https://www.example.com/products/winter-coat?color=red');
  assert.equal(result.name, 'winter coat');
  assert.equal(result.store, 'example.com');
  assert.match(result.notes, /check stock, delivery dates/);
});

test('accepts only safe web links without embedded credentials', () => {
  assert.equal(validUrl('https://example.com/item'), true);
  const credentialsUrl = 'https://' + 'user' + ':' + 'pass' + '@example.com';
  for (const url of ['javascript:alert(1)', 'file:///tmp/item', credentialsUrl, 'not a link']) {
    assert.equal(validUrl(url), false);
  }
});

test('share snapshots round-trip all item fields and unicode', () => {
  const items = [{ url: 'https://example.com/item?a=1&b=2', name: 'Café mug', description: 'Red', cost: 'About $20', store: 'Example', notes: 'Check shipping & discounts.' }];
  assert.deepEqual(decodeList(encodeList(items)), items);
});

test('rejects malformed, unsafe, and oversized shared lists', () => {
  assert.throws(() => decodeList('%not-json'));
  assert.throws(() => decodeList(encodeURIComponent(JSON.stringify([{ url: 'javascript:alert(1)', name: 'Bad' }]))));
  assert.throws(() => normalizeItems(Array(201).fill({ url: 'https://example.com', name: 'Item' })));
  assert.throws(() => decodeList('a'.repeat(100001)));
});
