import 'dotenv/config'; // Load env vars for runtime access
// 1. Import the generated client from the custom output path
import { PrismaClient } from './generated/prisma/client';
// 2. Import the PostgreSQL adapter
import { PrismaPg } from '@prisma/adapter-pg';

// Get the connection string from environment variables
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set.');
}

// 3. Instantiate the PrismaPg adapter with the connection string
// In v7, you instantiate the adapter directly, not the separate pg driver first.
const adapter = new PrismaPg({ connectionString });

// 4. Instantiate PrismaClient and pass the adapter
const prisma = new PrismaClient({
  adapter,
  // optional: logging: ['query', 'error'],
});

export { prisma }; // Export the single instance
