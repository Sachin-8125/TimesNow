import express from 'express';
import { env } from './src/config/env.js';
import {
    errorHandler,
    notFoundHandler,
} from './src/middleware/errorHandler.js';
import { newsRoutes } from './src/routes/newsRoutes.js';

const app = express();

const ALLOWED_ORIGINS = new Set([
    env.clientUrl,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
]);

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

app.get('/api/health', (req, res) => {
    res.json({ message: 'Server is running' });
});

app.use('/api/news', newsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
