import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  uri: process.env.MONGO_URI,
  name: process.env.MONGO_DB || 'aisb',
}));
