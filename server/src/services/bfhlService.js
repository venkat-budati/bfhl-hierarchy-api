const EDGE_PATTERN = /^([A-Z])->([A-Z])$/;

export class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
  }
}

export function buildBfhlResponse(payload, identity) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new HttpError(400, 'Request body must be a JSON object.');
  }

  if (!Array.isArray(payload.data)) {
    throw new HttpError(400, 'Request body must include a "data" array.');
  }

  return {
    ...identity,
    ...analyzeHierarchyData(payload.data),
  };
}

export function analyzeHierarchyData(entries) {
  const {
    acceptedEdges,
    validUniqueEdges,
    invalid_entries,
    duplicate_edges,
  } = parseAndFilterEdges(entries);

  const hierarchies = buildHierarchies(acceptedEdges, validUniqueEdges);

  return {
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: buildSummary(hierarchies),
  };
}

export function parseAndFilterEdges(entries) {
  const invalid_entries = [];
  const duplicate_edges = [];
  const seenEdges = new Set();
  const recordedDuplicates = new Set();
  const childToParent = new Map();
  const acceptedEdges = [];
  const validUniqueEdges = [];

  for (const entry of entries) {
    const validation = validateEdgeEntry(entry);

    if (!validation.isValid) {
      invalid_entries.push(validation.normalizedEntry);
      continue;
    }

    if (seenEdges.has(validation.canonicalEdge)) {
      if (!recordedDuplicates.has(validation.canonicalEdge)) {
        duplicate_edges.push(validation.canonicalEdge);
        recordedDuplicates.add(validation.canonicalEdge);
      }

      continue;
    }

    seenEdges.add(validation.canonicalEdge);
    validUniqueEdges.push({
      parent: validation.parent,
      child: validation.child,
      canonicalEdge: validation.canonicalEdge,
    });

    if (childToParent.has(validation.child)) {
      continue;
    }

    childToParent.set(validation.child, validation.parent);
    acceptedEdges.push({
      parent: validation.parent,
      child: validation.child,
      canonicalEdge: validation.canonicalEdge,
    });
  }

  return {
    acceptedEdges,
    validUniqueEdges,
    invalid_entries,
    duplicate_edges,
  };
}

export function validateEdgeEntry(entry) {
  const normalizedEntry = normalizeEntry(entry);
  const match = normalizedEntry.match(EDGE_PATTERN);

  if (!match) {
    return {
      isValid: false,
      normalizedEntry,
    };
  }

  const [, parent, child] = match;

  if (parent === child) {
    return {
      isValid: false,
      normalizedEntry,
    };
  }

  return {
    isValid: true,
    normalizedEntry,
    canonicalEdge: `${parent}->${child}`,
    parent,
    child,
  };
}

function normalizeEntry(entry) {
  if (typeof entry === 'string') {
    return entry.trim();
  }

  if (entry === null || entry === undefined) {
    return '';
  }

  if (typeof entry === 'object') {
    return JSON.stringify(entry);
  }

  return String(entry).trim();
}

export function buildHierarchies(acceptedEdges, validUniqueEdges = acceptedEdges) {
  if (acceptedEdges.length === 0) {
    return [];
  }

  const {
    adjacency,
    incomingCount,
    nodeOrder,
    neighbors,
  } = buildGraph(acceptedEdges);
  const { adjacency: fullAdjacency } = buildGraph(validUniqueEdges);

  const components = findConnectedComponents(nodeOrder, neighbors);
  return components.map((componentNodes) =>
    buildHierarchyForComponent(componentNodes, adjacency, fullAdjacency, incomingCount),
  );
}

function buildGraph(edges) {
  const adjacency = new Map();
  const incomingCount = new Map();
  const neighbors = new Map();
  const nodeSet = new Set();

  for (const { parent, child } of edges) {
    if (!nodeSet.has(parent)) {
      nodeSet.add(parent);
    }

    if (!nodeSet.has(child)) {
      nodeSet.add(child);
    }

    if (!adjacency.has(parent)) {
      adjacency.set(parent, []);
    }

    if (!adjacency.has(child)) {
      adjacency.set(child, []);
    }

    adjacency.get(parent).push(child);

    if (!incomingCount.has(parent)) {
      incomingCount.set(parent, 0);
    }

    incomingCount.set(child, (incomingCount.get(child) || 0) + 1);

    if (!neighbors.has(parent)) {
      neighbors.set(parent, new Set());
    }

    if (!neighbors.has(child)) {
      neighbors.set(child, new Set());
    }

    neighbors.get(parent).add(child);
    neighbors.get(child).add(parent);
  }

  for (const node of nodeSet) {
    if (!incomingCount.has(node)) {
      incomingCount.set(node, 0);
    }
  }

  return {
    adjacency,
    incomingCount,
    neighbors,
    nodeOrder: Array.from(nodeSet),
  };
}

function findConnectedComponents(nodeOrder, neighbors) {
  const visited = new Set();
  const components = [];

  for (const startNode of nodeOrder) {
    if (visited.has(startNode)) {
      continue;
    }

    const queue = [startNode];
    const componentNodes = [];
    visited.add(startNode);

    while (queue.length > 0) {
      const currentNode = queue.shift();
      componentNodes.push(currentNode);

      for (const neighbor of neighbors.get(currentNode) || []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }

    components.push(componentNodes);
  }

  return components;
}

function buildHierarchyForComponent(componentNodes, adjacency, fullAdjacency, incomingCount) {
  const componentSet = new Set(componentNodes);
  const root = selectRoot(componentNodes, incomingCount);

  if (detectCycle(componentNodes, componentSet, fullAdjacency)) {
    return {
      root,
      tree: {},
      has_cycle: true,
    };
  }

  return {
    root,
    tree: {
      [root]: buildTreeBody(root, adjacency),
    },
    depth: calculateDepth(root, adjacency),
  };
}

function selectRoot(componentNodes, incomingCount) {
  const roots = componentNodes.filter((node) => (incomingCount.get(node) || 0) === 0);

  if (roots.length > 0) {
    return roots.sort()[0];
  }

  return [...componentNodes].sort()[0];
}

function detectCycle(componentNodes, componentSet, adjacency) {
  const state = new Map();

  const visit = (node) => {
    state.set(node, 'visiting');

    for (const child of adjacency.get(node) || []) {
      if (!componentSet.has(child)) {
        continue;
      }

      const childState = state.get(child);

      if (childState === 'visiting') {
        return true;
      }

      if (childState !== 'visited' && visit(child)) {
        return true;
      }
    }

    state.set(node, 'visited');
    return false;
  };

  for (const node of componentNodes) {
    if (state.get(node) !== 'visited' && visit(node)) {
      return true;
    }
  }

  return false;
}

function buildTreeBody(node, adjacency) {
  const children = adjacency.get(node) || [];
  const subtree = {};

  for (const child of children) {
    subtree[child] = buildTreeBody(child, adjacency);
  }

  return subtree;
}

function calculateDepth(node, adjacency) {
  const children = adjacency.get(node) || [];

  if (children.length === 0) {
    return 1;
  }

  return 1 + Math.max(...children.map((child) => calculateDepth(child, adjacency)));
}

function buildSummary(hierarchies) {
  const trees = hierarchies.filter((hierarchy) => !hierarchy.has_cycle);
  const cycles = hierarchies.length - trees.length;

  const largestTree = trees.reduce((currentLargest, candidate) => {
    if (!currentLargest) {
      return candidate;
    }

    if (candidate.depth > currentLargest.depth) {
      return candidate;
    }

    if (candidate.depth === currentLargest.depth && candidate.root.localeCompare(currentLargest.root) < 0) {
      return candidate;
    }

    return currentLargest;
  }, null);

  return {
    total_trees: trees.length,
    total_cycles: cycles,
    largest_tree_root: largestTree ? largestTree.root : '',
  };
}
