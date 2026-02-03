import { prisma } from '@/shared/infrastructure/database/prisma-client';
import { ManagerSession } from './types';
import { normalizePhoneNumber } from './phone.utils';

/**
 * specific type for Prisma Json compatibility
 */
type SessionData = {
	managerId: string;
	managerName: string;
	currentEmployeeIndex: number;
	employees: any[]; // Using any[] for simplicity with Prisma Json, but logically it's EmployeeDiscrepancy[]
	currentStep: 'employee_list' | 'employee_detail' | 'status_selection';
};

/**
 * Persistent session manager for tracking manager conversations using Postgres
 */
class SessionManager {
	// Fixed 23 hours 50 minutes expiration
	private readonly DEFAULT_SESSION_DURATION = 1430;
	private readonly SESSION_DURATION = process.env.WHATSAPP_SESSION_DURATION
		? Number(process.env.WHATSAPP_SESSION_DURATION) * 60 * 1000
		: this.DEFAULT_SESSION_DURATION * 60 * 1000;

	/**
	 * Create or update a session for a manager
	 * Sets a FIXED expiration time from now
	 */
	async createSession(session: ManagerSession): Promise<void> {
		const sessionData = session as unknown as SessionData;

		// Calculate fixed expiration time
		const expiresAt = new Date(Date.now() + this.SESSION_DURATION);

		// Now that managerId is unique, we can use upsert!
		await prisma.whatsAppSession.upsert({
			where: { managerId: session.managerId },
			update: {
				sessionData: sessionData as any,
				expiresAt: expiresAt
			},
			create: {
				managerId: session.managerId,
				sessionData: sessionData as any,
				expiresAt: expiresAt
			}
		});

		console.log(
			`[SessionManager] Created/Updated session for ${session.managerName}. Expires at ${expiresAt.toISOString()}`
		);
	}

	/**
	 * Get session by manager phone number
	 */
	async getSession(managerPhone: string): Promise<ManagerSession | undefined> {
		const normalizedPhone = normalizePhoneNumber(managerPhone, true); // true = database format

		// Find session where connected manager has this phone number
		const sessionRecord = await prisma.whatsAppSession.findFirst({
			where: {
				manager: {
					phoneNumber: normalizedPhone
				}
			}
		});

		if (!sessionRecord) {
			console.log(`[SessionManager] Session NOT found for ${managerPhone}`);
			return undefined;
		}

		// Check if session has expired based on fixed time
		if (new Date() > sessionRecord.expiresAt) {
			console.log(
				`[SessionManager] Session expired for ${managerPhone} (Expired at: ${sessionRecord.expiresAt.toISOString()})`
			);
			// We pass managerId which is now unique
			await this.deleteSession(sessionRecord.managerId);
			return undefined;
		}

		// Parse session data
		return sessionRecord.sessionData as unknown as ManagerSession;
	}

	/**
	 * Update session by managerId
	 */
	async updateSession(managerId: string, updates: Partial<ManagerSession>): Promise<void> {
		try {
			// We need to fetch current session data first to merge (Prisma Json update behavior)
			// Or if we trust the caller passed valid updates.
			// But for Json field, we usually want to merge.
			// Prisma json update: if we just pass object, it OVERWRITES the json.
			// So we need to fetch first or use complex Prisma JSON set operations (which are tricky).
			// Let's fetch first by managerId, it's safe.

			const sessionRecord = await prisma.whatsAppSession.findUnique({
				where: { managerId }
			});

			if (sessionRecord) {
				const existingSessionData = sessionRecord.sessionData as unknown as ManagerSession;
				const updatedSessionData = {
					...existingSessionData,
					...updates
				};

				await prisma.whatsAppSession.update({
					where: { managerId },
					data: {
						sessionData: updatedSessionData as any
					}
				});

				console.log(`[SessionManager] Updated session data for manager ${managerId}`);
			}
		} catch (error) {
			console.error(
				`[SessionManager] Error updating session for manager ${managerId}:`,
				error
			);
		}
	}

	/**
	 * Delete session by managerId
	 */
	async deleteSession(managerId: string): Promise<void> {
		try {
			await prisma.whatsAppSession.delete({
				where: { managerId }
			});
			console.log(`[SessionManager] Deleted session for manager ${managerId}`);
		} catch (error) {
			// Ignore if not found (Prisma throws if record not found in delete)
			console.log(
				`[SessionManager] Session already deleted or not found for manager ${managerId}`
			);
		}
	}
}

export const sessionManager = new SessionManager();
