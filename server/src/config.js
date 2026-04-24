import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.resolve(currentDirectory, '../.env') });
dotenv.config();

function createUserId(fullName, birthDate) {
  const normalizedName = fullName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  return `${normalizedName || 'your_name'}_${birthDate}`;
}

const parsedPort = Number(process.env.PORT);

export const appConfig = {
  port: Number.isFinite(parsedPort) ? parsedPort : 3001,
  clientDistPath: path.resolve(currentDirectory, '../../client/dist'),
  responseIdentity: {
    user_id: createUserId(
      process.env.USER_FULL_NAME || 'Your Name',
      process.env.USER_DOB_DDMMYYYY || '01011990',
    ),
    email_id: process.env.COLLEGE_EMAIL || 'your.name@srmist.edu.in',
    college_roll_number: process.env.COLLEGE_ROLL_NUMBER || 'RA0000000000000',
  },
};
