import { dataFetcherService } from './data-fetcher.service';
import { whatsappService } from './whatsapp.service';
import { sessionManager } from './session-manager';
import { ManagerSession } from './types';
import { normalizePhoneNumber } from './phone.utils';

/**
 * Orchestrates the WhatsApp workflow for discrepancy notifications
 */
export class WorkflowOrchestrator {
	/**
	 * Start workflow for a specific manager
	 */
	async startWorkflowForManager(
		managerId: string,
		managerName: string,
		managerPhone: string,
		date: Date
	): Promise<void> {
		const normalizedPhone = normalizePhoneNumber(managerPhone);

		console.log(
			`[Workflow] Starting workflow for manager: ${managerName} (DB phone: ${managerPhone}, normalized: ${normalizedPhone})`
		);

		// Fetch employee discrepancies
		const employees = await dataFetcherService.getEmployeeDiscrepancies(managerId, date);

		if (employees.length === 0) {
			console.log(`[Workflow] No discrepancies found for manager ${managerId}`);
			// Send to normalized phone
			await whatsappService.sendNoDiscrepancyMessage(normalizedPhone, managerName);
			// await whatsappService.sendNoDiscrepancyTemplate(managerPhone, managerName);
			return;
		}

		console.log(`[Workflow] Found ${employees.length} employee discrepancies`);

		// Create session
		const session: ManagerSession = {
			managerId,
			managerName,
			currentEmployeeIndex: 0,
			employees,
			currentStep: 'employee_list'
		};

		await sessionManager.createSession(session);

		// Send initial employee list to normalized phone
		await whatsappService.sendEmployeeList(normalizedPhone, managerName, employees);

		console.log(`[Workflow] Sent employee list to ${managerName} (${normalizedPhone})`);
	}

	/**
	 * Start workflow for all managers with discrepancies
	 */
	async startWorkflowForAllManagers(date: Date): Promise<void> {
		console.log(
			`[Workflow] Starting workflow for all managers with discrepancies on ${date.toISOString()}`
		);

		const managers = await dataFetcherService.getManagersWithDiscrepancies(date);

		if (managers.length === 0) {
			console.log('[Workflow] No managers with discrepancies found');
			return;
		}

		console.log(`[Workflow] Found ${managers.length} managers with discrepancies`);

		// Start workflow for each manager
		for (const manager of managers) {
			if (!manager.managerPhone) {
				console.warn(
					`[Workflow] Manager ${manager.managerName} has no phone number, skipping`
				);
				continue;
			}

			try {
				await this.startWorkflowForManager(
					manager.managerId,
					manager.managerName,
					manager.managerPhone,
					date
				);
			} catch (error) {
				console.error(
					`[Workflow] Error starting workflow for manager ${manager.managerId}:`,
					error
				);
			}
		}

		console.log('[Workflow] Workflow started for all managers');
	}
}

export const workflowOrchestrator = new WorkflowOrchestrator();
