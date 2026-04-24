import app from './app.js';
import { appConfig } from './config.js';

app.listen(appConfig.port, () => {
  console.log(`BFHL server listening on http://localhost:${appConfig.port}`);
});
