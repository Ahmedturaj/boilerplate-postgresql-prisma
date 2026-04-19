import app from './app';
import config from './app/config';
import prisma from './app/config/prisma';

const PORT = config.port;

const main = async () => {
  try {
    if (!config.databaseUrl) {
      throw new Error('DATABASE_URL is not defined in environment variables.');
    }

    await prisma.$connect();
    console.log('✅ PostgreSQL connected successfully via Prisma');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error: any) {
    console.error('❌ Error starting server:', error.message || error);
    process.exit(1);
  }
};

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

main();
