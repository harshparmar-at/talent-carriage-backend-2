import { PrismaClient } from '@prisma/client';

/**
 * Singleton instance of PrismaClient to be used across the application.
 * This prevents multiple instances of PrismaClient in development environment
 * which can lead to exceeding connection limits.
 */

// Add prisma to the NodeJS global type
declare global {
	// eslint-disable-next-line no-var
	var prisma: PrismaClient | undefined;
}

// Prevent multiple instances of Prisma Client in development
export const prisma =
	global.prisma ||
	new PrismaClient({
		log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error']
	});

if (process.env.NODE_ENV !== 'production') {
	global.prisma = prisma;
}

export default prisma;
