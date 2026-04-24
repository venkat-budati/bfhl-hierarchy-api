import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeHierarchyData, buildBfhlResponse } from '../src/services/bfhlService.js';

const identity = {
  user_id: 'john_doe_01011990',
  email_id: 'john.doe@srmist.edu.in',
  college_roll_number: 'RA1234567890123',
};

test('builds a hierarchy for a simple valid tree', () => {
  const response = buildBfhlResponse(
    {
      data: ['A->B', 'A->C', 'B->D'],
    },
    identity,
  );

  assert.deepEqual(response, {
    ...identity,
    hierarchies: [
      {
        root: 'A',
        tree: {
          A: {
            B: {
              D: {},
            },
            C: {},
          },
        },
        depth: 3,
      },
    ],
    invalid_entries: [],
    duplicate_edges: [],
    summary: {
      total_trees: 1,
      total_cycles: 0,
      largest_tree_root: 'A',
    },
  });
});

test('tracks invalid entries, duplicate edges, and first-parent-wins rules', () => {
  const analysis = analyzeHierarchyData([
    ' A->B ',
    'A->B',
    'C->B',
    'hello',
    '1->2',
    'A->A',
    '',
    'B->D',
  ]);

  assert.deepEqual(analysis, {
    hierarchies: [
      {
        root: 'A',
        tree: {
          A: {
            B: {
              D: {},
            },
          },
        },
        depth: 3,
      },
    ],
    invalid_entries: ['hello', '1->2', 'A->A', ''],
    duplicate_edges: ['A->B'],
    summary: {
      total_trees: 1,
      total_cycles: 0,
      largest_tree_root: 'A',
    },
  });
});

test('detects cyclic groups and resolves largest_tree_root tie lexicographically', () => {
  const analysis = analyzeHierarchyData([
    'A->B',
    'B->A',
    'D->E',
    'F->G',
  ]);

  assert.deepEqual(analysis, {
    hierarchies: [
      {
        root: 'A',
        tree: {},
        has_cycle: true,
      },
      {
        root: 'D',
        tree: {
          D: {
            E: {},
          },
        },
        depth: 2,
      },
      {
        root: 'F',
        tree: {
          F: {
            G: {},
          },
        },
        depth: 2,
      },
    ],
    invalid_entries: [],
    duplicate_edges: [],
    summary: {
      total_trees: 2,
      total_cycles: 1,
      largest_tree_root: 'D',
    },
  });
});

test('marks a group as cyclic when a later multi-parent edge closes a loop inside the same tree', () => {
  const analysis = analyzeHierarchyData([
    'A->B',
    'B->C',
    'C->B',
  ]);

  assert.deepEqual(analysis, {
    hierarchies: [
      {
        root: 'A',
        tree: {},
        has_cycle: true,
      },
    ],
    invalid_entries: [],
    duplicate_edges: [],
    summary: {
      total_trees: 0,
      total_cycles: 1,
      largest_tree_root: '',
    },
  });
});

test('handles the mixed challenge sample with trees, a cycle, duplicates, and invalid entries', () => {
  const analysis = analyzeHierarchyData([
    'A->B',
    'A->C',
    'B->D',
    'C->E',
    'E->F',
    'X->Y',
    'Y->Z',
    'Z->X',
    'P->Q',
    'Q->R',
    'G->H',
    'G->H',
    'G->I',
    'hello',
    '1->2',
    'A->',
  ]);

  assert.deepEqual(analysis, {
    hierarchies: [
      {
        root: 'A',
        tree: {
          A: {
            B: {
              D: {},
            },
            C: {
              E: {
                F: {},
              },
            },
          },
        },
        depth: 4,
      },
      {
        root: 'X',
        tree: {},
        has_cycle: true,
      },
      {
        root: 'P',
        tree: {
          P: {
            Q: {
              R: {},
            },
          },
        },
        depth: 3,
      },
      {
        root: 'G',
        tree: {
          G: {
            H: {},
            I: {},
          },
        },
        depth: 2,
      },
    ],
    invalid_entries: ['hello', '1->2', 'A->'],
    duplicate_edges: ['G->H'],
    summary: {
      total_trees: 3,
      total_cycles: 1,
      largest_tree_root: 'A',
    },
  });
});
