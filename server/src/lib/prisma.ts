import { PrismaClient } from '@prisma/client';

// One client per process. DATABASE_URL is read from the environment.
export const prisma = new PrismaClient();
