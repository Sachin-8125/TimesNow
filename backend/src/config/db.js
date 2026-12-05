import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
    try {
        await mongoose.connect(env.mongoUri, {
            autoIndex: env.nodeEnv !== 'production',
            serverSelectionTimeoutMS: 5000,
        });
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('Database Connection Failed:', error?.message || error);
        throw error;
    }
}
