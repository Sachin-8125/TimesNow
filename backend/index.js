import { app } from './app.js';
import { connectDB } from './src/config/db.js';
import { env } from './src/config/env.js';

async function start() {
    try {
        app.listen(env.port, () => {
            console.log(`Server is running on port ${env.port}`);
        });

        connectDB().catch((error) => {
            console.warn(
                'MongoDB unavailable (news proxy active; DB auth routes offline):',
                error?.message || error,
            );
        });
    } catch (error) {
        console.error('Error starting server:', error);
        process.exit(1);
    }
}

start();
