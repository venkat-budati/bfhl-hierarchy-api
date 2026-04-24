function splitEdgeList(input) {
  return input
    .split(/\r?\n|,/)
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
}

function normalizeJsonPayload(parsedValue) {
  if (Array.isArray(parsedValue)) {
    return {
      payload: { data: parsedValue },
      entryCount: parsedValue.length,
      modeLabel: 'JSON array',
    };
  }

  if (!parsedValue || typeof parsedValue !== 'object') {
    return {
      payload: { data: [] },
      entryCount: 0,
      modeLabel: 'JSON input',
      error: 'JSON input must be either an object with a "data" array or a raw array.',
    };
  }

  if (!Object.hasOwn(parsedValue, 'data')) {
    return {
      payload: { data: [] },
      entryCount: 0,
      modeLabel: 'JSON input',
      error: 'JSON input must include a "data" array.',
    };
  }

  if (!Array.isArray(parsedValue.data)) {
    return {
      payload: { data: [] },
      entryCount: 0,
      modeLabel: 'JSON input',
      error: 'The "data" field must be an array.',
    };
  }

  return {
    payload: { data: parsedValue.data },
    entryCount: parsedValue.data.length,
    modeLabel: 'JSON body',
  };
}

export function parseSubmissionInput(input) {
  const trimmedInput = input.trim();

  if (trimmedInput.length === 0) {
    return {
      payload: { data: [] },
      entryCount: 0,
      modeLabel: 'Empty input',
    };
  }

  if (trimmedInput.startsWith('{') || trimmedInput.startsWith('[')) {
    try {
      return normalizeJsonPayload(JSON.parse(trimmedInput));
    } catch {
      return {
        payload: { data: [] },
        entryCount: 0,
        modeLabel: 'JSON input',
        error: 'The input looks like JSON but could not be parsed. Fix the JSON syntax or paste plain edges instead.',
      };
    }
  }

  const edgeEntries = splitEdgeList(trimmedInput);

  return {
    payload: { data: edgeEntries },
    entryCount: edgeEntries.length,
    modeLabel: 'Edge list',
  };
}
