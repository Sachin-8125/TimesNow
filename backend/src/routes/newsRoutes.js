import { Router } from 'express';
import {
    getLiveFeed,
    getTopHeadlines,
} from '../controllers/newsController.js';

const router = Router();

router.get('/top', getTopHeadlines);
router.get('/feed', getLiveFeed);

export { router as newsRoutes };
