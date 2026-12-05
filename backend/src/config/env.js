import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '../..');

dotenv.config({
    path: [path.join(backendRoot, '.env.local'), path.join(backendRoot, '.env')],
    override: true,
});

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().default(3000),
    MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
    JWT_ACCESS_SECRET: z.string().min(32, 'ACCESS_SECRET must be atleast 32 chars'),
    JWT_REFRESH_SECRET: z.string().min(32, 'REFRESH_SECRET must be at least 32 chars'),
    ACCESS_TOKEN_TTL: z.string().default('15m'),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().default(7),
    CLIENT_URL: z.url().default('http://localhost:5173'),
    WORLD_NEWS_API_KEY: z.string().trim().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error('Invalid environment variables');
    throw new Error('Invalid environment variables');
}

export const env = {
    nodeEnv: parsed.data.NODE_ENV,
    port: parsed.data.PORT,
    mongoUri: parsed.data.MONGODB_URI,
    jwtAccessSecret: parsed.data.JWT_ACCESS_SECRET,
    jwtRefreshSecret: parsed.data.JWT_REFRESH_SECRET,
    accessTokenTtl: parsed.data.ACCESS_TOKEN_TTL,
    refreshTokenTtlDays: parsed.data.REFRESH_TOKEN_TTL_DAYS,
    clientUrl: parsed.data.CLIENT_URL,
    worldNewsApiKey: parsed.data.WORLD_NEWS_API_KEY,
};

export const isProduction = env.nodeEnv === 'production';
