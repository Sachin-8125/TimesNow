import { z } from 'zod';
import {
    fetchNewsFeed,
    fetchTopHeadlines,
} from '../services/worldNewsService.js';

const booleanQueryParam = z
    .union([z.boolean(), z.enum(['true', 'false', '1', '0'])])
    .optional()
    .transform((value) => value === true || value === 'true' || value === '1');

const topHeadlinesQuerySchema = z.object({
    country: z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z]{2}$/, 'country must be a 2-letter ISO code')
        .optional()
        .default('us'),
    refresh: booleanQueryParam,
});

const liveFeedQuerySchema = z.object({
    section: z.string().trim().max(60).optional().default('All Desks'),
    q: z.string().trim().max(120).optional().default(''),
    country: z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z]{2}$/, 'country must be a 2-letter ISO code')
        .optional()
        .default('us'),
    number: z.coerce.number().int().min(1).max(24).optional().default(12),
    refresh: booleanQueryParam,
});

export async function getTopHeadlines(req, res, next) {
    try {
        const params = topHeadlinesQuerySchema.parse(req.query);
        const result = await fetchTopHeadlines(params);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}

export async function getLiveFeed(req, res, next) {
    try {
        const params = liveFeedQuerySchema.parse(req.query);
        const result = await fetchNewsFeed(params);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}
