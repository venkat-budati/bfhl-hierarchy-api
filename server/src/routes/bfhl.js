import { Router } from 'express';
import { appConfig } from '../config.js';
import { buildBfhlResponse } from '../services/bfhlService.js';

const router = Router();

router.get('/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

router.post('/bfhl', (request, response, next) => {
  try {
    const payload = buildBfhlResponse(request.body, appConfig.responseIdentity);
    response.status(200).json(payload);
  } catch (error) {
    next(error);
  }
});

export default router;
