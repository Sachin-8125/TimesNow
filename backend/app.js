import express from 'express';
import { env } from './src/config/env.js';
import {
    errorHandler,
    notFoundHandler,
} from './src/middleware/errorHandler.js';
import { authRoutes } from './src/routes/authRoutes.js';
import { newsRoutes } from './src/routes/newsRoutes.js';

const app = express();

const ALLOWED_ORIGINS = new Set([
    env.clientUrl,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
]);

function parseCookies(req, res, next) {
    const cookieHeader = req.headers.cookie;
    const cookies = {};

    if (typeof cookieHeader === 'string' && cookieHeader.length > 0) {
        for (const pair of cookieHeader.split(';')) {
            const separatorIdx = pair.indexOf('=');
            if (separatorIdx <= 0) continue;
            const name = pair.slice(0, separatorIdx).trim();
            const rawValue = pair.slice(separatorIdx + 1).trim();
            if (!name) continue;
            try {
                cookies[name] = decodeURIComponent(rawValue);
            } catch {
                cookies[name] = rawValue;
            }
        }
    }

    req.cookies = cookies;
    next();
}

app.use((req, res, next) => {
    const requestOrigin = req.headers.origin;
    if (requestOrigin && ALLOWED_ORIGINS.has(requestOrigin)) {
        res.setHeader('Access-Control-Allow-Origin', requestOrigin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader(
            'Access-Control-Allow-Methods',
            'GET,POST,PUT,DELETE,OPTIONS',
        );
        res.setHeader(
            'Access-Control-Allow-Headers',
            'Content-Type,Authorization',
        );
    }

    if (req.method === 'OPTIONS') {
        return res.status(204).end();
    }

    return next();
});

app.use(express.json());
app.use(parseCookies);

app.get('/api/health', (req, res) => {
    res.json({ message: 'Server is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/news', newsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
