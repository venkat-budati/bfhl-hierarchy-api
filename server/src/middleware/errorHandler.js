export function notFoundHandler(request, response) {
  response.status(404).json({
    error: `Route ${request.method} ${request.originalUrl} was not found.`,
  });
}

export function errorHandler(error, _request, response, _next) {
  const isJsonSyntaxError = error?.type === 'entity.parse.failed';
  const statusCode = isJsonSyntaxError ? 400 : error.statusCode || error.status || 500;
  const message = isJsonSyntaxError ? 'Invalid JSON payload.' : error.message || 'Internal server error.';

  if (statusCode >= 500) {
    console.error(error);
  }

  response.status(statusCode).json({ error: message });
}
