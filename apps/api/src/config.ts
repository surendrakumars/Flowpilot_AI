import 'dotenv/config';
import { z } from 'zod';
const schema = z.object({ DATABASE_URL:z.string().url(), JWT_ACCESS_SECRET:z.string().min(32), JWT_REFRESH_SECRET:z.string().min(32), PORT:z.coerce.number().default(4000), CLIENT_URL:z.string().url().default('http://localhost:5173'), OPENAI_API_KEY:z.string().optional() });
export const env = schema.parse(process.env);
