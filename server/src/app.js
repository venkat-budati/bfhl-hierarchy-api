import { existsSync } from 'node:fs';
import path from 'node:path';
import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { appConfig } from './config.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import bfhlRouter from './routes/bfhl.js';

const app = express();
const clientIndexPath = path.join(appConfig.clientDistPath, 'index.html');

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '100kb' }));

app.use(bfhlRouter);

if (existsSync(clientIndexPath)) {
  app.use(express.static(appConfig.clientDistPath));
  app.get('*', (request, response, next) => {
    if (request.path.startsWith('/bfhl') || request.path.startsWith('/health')) {
      return next();
    }

    response.sendFile(clientIndexPath);
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
