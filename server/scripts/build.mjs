import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientIndexFile = path.resolve(scriptDirectory, '../../client/dist/index.html');

if (existsSync(clientIndexFile)) {
  console.log('Server build complete. Frontend assets are available for static serving.');
} else {
  console.log('Server build complete. Frontend assets were not found yet, so only the API will be served.');
}
