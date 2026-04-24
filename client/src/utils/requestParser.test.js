import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSubmissionInput } from './requestParser.js';

test('parses a formatted JSON body correctly', () => {
  const parsed = parseSubmissionInput(`{
    "data": ["A->B", "A->C", "B->D"]
  }`);

  assert.deepEqual(parsed, {
    payload: {
      data: ['A->B', 'A->C', 'B->D'],
    },
    entryCount: 3,
    modeLabel: 'JSON body',
  });
});

test('parses a raw edge list correctly', () => {
  const parsed = parseSubmissionInput('A->B\nA->C, B->D');

  assert.deepEqual(parsed, {
    payload: {
      data: ['A->B', 'A->C', 'B->D'],
    },
    entryCount: 3,
    modeLabel: 'Edge list',
  });
});

test('returns a helpful error for malformed JSON input', () => {
  const parsed = parseSubmissionInput('{"data": ["A->B", }');

  assert.deepEqual(parsed, {
    payload: {
      data: [],
    },
    entryCount: 0,
    modeLabel: 'JSON input',
    error: 'The input looks like JSON but could not be parsed. Fix the JSON syntax or paste plain edges instead.',
  });
});
