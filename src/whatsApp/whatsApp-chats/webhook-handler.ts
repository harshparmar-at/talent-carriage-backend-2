import { Request, Response } from 'express';
import { whatsappConfig } from './whatsapp.config';
import { sessionManager } from './session-manager';
import { whatsappService } from './whatsapp.service';
import { AttendanceStatus } from '@/attendance/domain/interface/types';
import { attendanceUpdateService } from './attendance-update.service';
import { mapButtonPayloadToStatus } from './status-mapper';
import { formatStatusToHumanReadable } from './status-formatter';
import { EmployeeDiscrepancy } from './types';
import { dataFetcherService } from './data-fetcher.service';
import { normalizePhoneNumber } from './phone.utils';

/**
 * Handles WhatsApp webhook events
 */
export class WebhookHandler {
	/**
	 * Verify webhook (GET request from WhatsApp)
	 */
	verifyWebhook(req: Request, res: Response): void {
		const mode = req.query['hub.mode'];
		const token = req.query['hub.verify_token'];
		const challenge = req.query['hub.challenge'];

		if (mode === 'subscribe' && token === whatsappConfig.verifyToken) {
			console.log('[Webhook] Webhook verified successfully');
			res.status(200).type('text/plain').send(challenge?.toString());
		} else {
			console.error('[Webhook] Webhook verification failed');
			res.sendStatus(403);
		}
	}

	/**
	 * Handle incoming webhook events (POST request from WhatsApp)
	 */
	async handleWebhook(req: Request, res: Response): Promise<void> {
		try {
			const body = req.body;
			console.log('[Webhook] Received webhook body:', JSON.stringify(body, null, 2));

			// Acknowledge receipt immediately
			res.sendStatus(200);

			// Process the webhook asynchronously
			if (body.object === 'whatsapp_business_account') {
				for (const entry of body.entry || []) {
					for (const change of entry.changes || []) {
						if (change.field === 'messages') {
							// Handle messages
							if (change.value.messages) {
								await this.processMessage(change.value);
							}

							// Handle status updates (sent, delivered, read, failed)
							if (change.value.statuses) {
								await this.processStatus(change.value.statuses);
							}
						}
					}
				}
			}
		} catch (error) {
			console.error('[Webhook] Error handling webhook:', error);
			// Don't send error to WhatsApp, already acknowledged
		}
	}

	/**
	 * Process status updates (sent, delivered, read, failed)
	 */
	private async processStatus(statuses: any[]): Promise<void> {
		for (const status of statuses) {
			console.log(`[Webhook] Message status update: ${status.status} for ${status.id}`);

			if (status.status === 'failed') {
				console.error(
					`[Webhook] Message delivery failed for ${status.id}:`,
					JSON.stringify(status.errors, null, 2)
				);
			}
		}
	}

	/**
	 * Process incoming message
	 */
	private async processMessage(value: any): Promise<void> {
		const messages = value.messages || [];

		for (const message of messages) {
			// Mark message as read immediately
			if (message.id) {
				try {
					await whatsappService.markAsRead(message.id);
				} catch (error) {
					console.error(`[Webhook] Failed to mark message ${message.id} as read:`, error);
					// Continue processing even if markAsRead fails
				}
			}

			const from = normalizePhoneNumber(message.from, true); // true = database format for session lookup
			const messageType = message.type;

			console.log(`[Webhook] Received message from ${from}, type: ${messageType}`);

			// Handle interactive messages (list/button replies from interactive messages)
			if (messageType === 'interactive') {
				await this.handleInteractiveMessage(from, message.interactive);
			}
			// Handle template button replies (from approved templates)
			else if (messageType === 'button') {
				console.log(
					`[Webhook] Template button payload:`,
					JSON.stringify(message.button, null, 2)
				);
				await this.handleTemplateButtonReply(from, message.button);
			}
			// Handle text messages (ignore content, auto-reply, and resend previous)
			else if (messageType === 'text') {
				await this.handleTextMessage(from);
			}
		}
	}

	/**
	 * Handle interactive button/list response
	 */
	private async handleInteractiveMessage(managerPhone: string, interactive: any): Promise<void> {
		const type = interactive.type; // 'button_reply' or 'list_reply'
		const reply = type === 'button_reply' ? interactive.button_reply : interactive.list_reply;
		const replyId = reply.id;

		console.log(`[Webhook] Interactive message: ${replyId} from ${managerPhone}`);

		// Parse the reply ID to determine action
		// Handle new discrepancy_ format (Attendance ID based)
		if (replyId.startsWith('discrepancy_')) {
			await this.handleEmployeeSelection(managerPhone, replyId);
		}
		// Handle legacy employee_ format (Backward compatibility or if missed)
		else if (replyId.startsWith('employee_')) {
			await this.handleEmployeeSelection(managerPhone, replyId);
		} else if (replyId.startsWith('change_employee_')) {
			await this.handleIgnoreAction(managerPhone, replyId);
		} else if (replyId.startsWith('ignore_')) {
			await this.handleIgnoreAction(managerPhone, replyId);
		} else if (replyId.startsWith('resolve_')) {
			await this.handleResolveAction(managerPhone, replyId);
		} else if (replyId.startsWith('status_')) {
			await this.handleStatusSelection(managerPhone, replyId);
		} else if (replyId.startsWith('more_statuses_')) {
			await this.handleMoreStatuses(managerPhone, replyId);
		} else if (replyId.startsWith('back_to_main_')) {
			await this.handleBackToMain(managerPhone, replyId);
		}
	}

	/**
	 * Handle template button reply (from approved templates)
	 */
	private async handleTemplateButtonReply(managerPhone: string, button: any): Promise<void> {
		// Template buttons have a different structure than interactive buttons
		// They contain: { payload: "button_id", text: "Button Text" }
		const payload = button.payload;
		const text = button.text;

		console.log(
			`[Webhook] Template button clicked: ${text} (payload: ${payload}) from ${managerPhone}`
		);

		if (payload === 'view_discrepancies' || text === 'View Discrepancies') {
			const session = await sessionManager.getSession(managerPhone);
			if (!session) {
				console.log(
					`[Webhook] No session found for ${managerPhone}, sending expiry notification`
				);
				await whatsappService.sendSessionExpiredMessage(normalizePhoneNumber(managerPhone));
				return;
			}

			console.log(`[Webhook] Manager clicked "View Discrepancies", sending employee list...`);
			await whatsappService.sendEmployeeListInteractive(
				managerPhone,
				session.managerName,
				session.employees
			);
			return;
		}

		// For other template buttons, we need a session with current employee
		const session = await sessionManager.getSession(managerPhone);
		if (!session) {
			console.log(
				`[Webhook] No session found for ${managerPhone}, sending expiry notification`
			);
			await whatsappService.sendSessionExpiredMessage(normalizePhoneNumber(managerPhone));
			return;
		}

		// Get current employee from session
		const currentEmployee = session.employees[session.currentEmployeeIndex];
		if (!currentEmployee) {
			console.error(`[Webhook] No current employee in session for ${managerPhone}`);
			return;
		}

		// Handle based on payload (simple string match since template doesn't include employee ID)
		if (payload === 'Ignore' || payload.toLowerCase() === 'ignore') {
			// Construct the expected format for the handler
			await this.handleIgnoreAction(managerPhone, `ignore_${currentEmployee.employeeId}`);
		} else if (payload === 'Resolve' || payload.toLowerCase() === 'resolve') {
			// Construct the expected format for the handler
			await this.handleResolveAction(managerPhone, `resolve_${currentEmployee.employeeId}`);
		} else {
			// Try to map the payload to a status (for status selection buttons from tcdemotemplate2)
			const mappedStatus = mapButtonPayloadToStatus(payload);
			if (mappedStatus) {
				// This is a status selection button
				await this.handleStatusSelectionFromTemplate(
					managerPhone,
					currentEmployee.employeeId, // Use session employeeId since template doesn't provide one
					mappedStatus,
					text
				);
			} else {
				console.warn(`[Webhook] Unknown template button payload: ${payload}`);
			}
		}
	}

	/**
	 * Handle employee selection from list
	 */
	private async handleEmployeeSelection(managerPhone: string, replyId: string): Promise<void> {
		const session = await sessionManager.getSession(managerPhone);
		if (!session) {
			console.log(
				`[Webhook] No session found for ${managerPhone}, sending expiry notification`
			);
			await whatsappService.sendSessionExpiredMessage(normalizePhoneNumber(managerPhone));
			return;
		}

		let employee: EmployeeDiscrepancy | undefined;
		let identifier: string;

		if (replyId.startsWith('discrepancy_')) {
			// Extract Attendance ID: "discrepancy_{id}"
			identifier = replyId.replace('discrepancy_', '');
			// Find by Attendance ID (Guarantee unique match)
			employee = session.employees.find((emp) => emp.id === identifier);
		} else {
			// Legacy: Extract employee ID: "employee_{employeeId}"
			identifier = replyId.replace('employee_', '');
			// Find by Employee ID
			employee = session.employees.find((emp) => emp.employeeId === identifier);
		}

		if (!employee) {
			console.warn(
				`[EMPLOYEE_SELECTION] Stale interaction: ID ${identifier} not found in session`
			);
			await whatsappService.sendStaleInteractionMessage(managerPhone);
			// Resend current employee list if there are remaining employees
			if (session.employees.length > 0) {
				await whatsappService.sendEmployeeListInteractive(
					managerPhone,
					session.managerName,
					session.employees
				);
			}
			return;
		}

		// Update session to point to this employee
		// Use the same finding logic to get the index
		const employeeIndex = session.employees.findIndex((emp) => {
			if (replyId.startsWith('discrepancy_')) {
				return emp.id === identifier;
			} else {
				return emp.employeeId === identifier;
			}
		});

		await sessionManager.updateSession(session.managerId, {
			currentEmployeeIndex: employeeIndex,
			currentStep: 'employee_detail'
		});

		console.log(
			`[Webhook] Manager selected employee: ${employee.employeeName} (${identifier})`
		);

		// Send employee detail with actions (Single Step)
		await whatsappService.sendEmployeeDetailWithActions(
			managerPhone,
			session.managerName,
			employee
		);
	}

	/**
	 * Handle ignore/change employee action
	 * Fetches FRESH data from database and shows updated employee list
	 */
	private async handleIgnoreAction(managerPhone: string, replyId: string): Promise<void> {
		const session = await sessionManager.getSession(managerPhone);
		if (!session) {
			console.log(
				`[Webhook] No session found for ${managerPhone}, sending expiry notification`
			);
			await whatsappService.sendSessionExpiredMessage(normalizePhoneNumber(managerPhone));
			return;
		}

		console.log(
			`[CHANGE_EMPLOYEE] Manager ${session.managerName} (${session.managerId}) clicked CHANGE EMPLOYEE`
		);
		console.log(`[CHANGE_EMPLOYEE] Fetching fresh discrepancy data from database...`);

		// Fetch FRESH employee discrepancies from database
		// Get the work date from the first employee in the session
		const workDate = session.employees[0]?.workDate || new Date().toISOString().split('T')[0];
		const dateObj = new Date(workDate);

		try {
			const freshEmployees = await dataFetcherService.getEmployeeDiscrepancies(
				session.managerId,
				dateObj
			);

			console.log(
				`[CHANGE_EMPLOYEE] Fetched ${freshEmployees.length} current discrepancies from database`
			);

			if (freshEmployees.length === 0) {
				// No more discrepancies - send completion message
				console.log(
					`[CHANGE_EMPLOYEE] No discrepancies found for manager ${session.managerId}`
				);
				await whatsappService.sendCompletionMessage(managerPhone, session.managerName);
				await sessionManager.deleteSession(session.managerId);
				return;
			}

			// Update session with fresh employee list
			await sessionManager.updateSession(session.managerId, {
				employees: freshEmployees,
				currentEmployeeIndex: 0,
				currentStep: 'employee_list'
			});

			// Send the updated employee list
			await whatsappService.sendEmployeeListInteractive(
				managerPhone,
				session.managerName,
				freshEmployees
			);
		} catch (error) {
			console.error(`[CHANGE_EMPLOYEE] Error fetching fresh data:`, error);
			// Fallback to showing current session data
			await whatsappService.sendEmployeeListInteractive(
				managerPhone,
				session.managerName,
				session.employees
			);
		}
	}

	/**
	 * Handle resolve action - DEPRECATED in Single Step Flow
	 * Kept for backward compatibility if needed, or can be removed.
	 */
	private async handleResolveAction(managerPhone: string, replyId: string): Promise<void> {
		console.log('[Webhook] handleResolveAction called (Deprecated flow)');
		// This step is skipped in the new flow
	}

	/**
	 * Handle status selection (from interactive messages - not currently used)
	 */
	private async handleStatusSelection(managerPhone: string, replyId: string): Promise<void> {
		const session = await sessionManager.getSession(managerPhone);
		if (!session) {
			console.log(
				`[Webhook] No session found for ${managerPhone}, sending expiry notification`
			);
			await whatsappService.sendSessionExpiredMessage(normalizePhoneNumber(managerPhone));
			return;
		}

		// Extract employee ID and status from reply: "status_{attendanceId}_{status}"
		const parts = replyId.replace('status_', '').split('_');
		const attendanceId = parts[0];
		const status = parts.slice(1).join('_').toLowerCase() as AttendanceStatus;

		// VALIDATION #1: Check if employee exists in session (not already processed)
		// Find by Attendance ID
		const employee = session.employees.find((emp) => emp.id === attendanceId);

		if (!employee) {
			console.warn(
				`[STATUS] Stale interaction: Attendance ${attendanceId} already processed or not in session`
			);
			await whatsappService.sendStaleInteractionMessage(managerPhone);
			// Resend current employee list if there are remaining employees
			if (session.employees.length > 0) {
				await whatsappService.sendEmployeeListInteractive(
					managerPhone,
					session.managerName,
					session.employees
				);
			}
			return;
		}

		console.log(
			`[STATUS] Manager ${session.managerName} (${session.managerId}) selected status: ${status}`
		);
		console.log(`[STATUS] Employee: ${employee.employeeName} (${employee.employeeId})`);
		console.log(`[STATUS] Attendance ID: ${employee.id}`);

		try {
			// Update the attendance record in the database
			await attendanceUpdateService.updateAttendanceStatus(
				employee.id, // attendance ID
				status, // Prisma AttendanceStatus
				session.managerId // Use ID (schema updated to Uuid)
			);

			console.log(`[STATUS] Successfully updated attendance ${employee.id} to ${status}`);

			// Send acknowledgement
			await whatsappService.sendAcknowledgement(
				managerPhone,
				employee.employeeName,
				formatStatusToHumanReadable(status)
			);

			// Move to next employee or complete
			await this.moveToNextEmployeeOrComplete(managerPhone, session, employee.employeeId);
		} catch (error) {
			console.error(`[STATUS] Error updating attendance:`, error);
			// Still move to next employee even if update fails
			await this.moveToNextEmployeeOrComplete(managerPhone, session, employee.employeeId);
		}
	}

	/**
	 * Handle status selection from template button (tcdemotemplate2)
	 */
	private async handleStatusSelectionFromTemplate(
		managerPhone: string,
		employeeId: string,
		status: string,
		statusText: string
	): Promise<void> {
		const session = await sessionManager.getSession(managerPhone);
		if (!session) {
			console.log(
				`[Webhook] No session found for ${managerPhone}, sending expiry notification`
			);
			await whatsappService.sendSessionExpiredMessage(normalizePhoneNumber(managerPhone));
			return;
		}

		// VALIDATION #1: Check if employee exists in session (not already processed)
		const employee = session.employees.find((emp) => emp.employeeId === employeeId); // Template still uses employeeId? Check template parameters

		// Note: Template buttons might not support dynamic ID injection easily unless using variable parameters.
		// If template sends "status_{employeeId}", we might be stuck with employeeId unless we change template flow.
		// Assuming for now template uses employeeId, we keep this as is OR assume we don't use this method in new flow.

		if (!employee) {
			console.warn(
				`[STATUS_TEMPLATE] Stale interaction: Employee ${employeeId} already processed or not in session`
			);
			await whatsappService.sendStaleInteractionMessage(managerPhone);
			// Resend current employee list if there are remaining employees
			if (session.employees.length > 0) {
				await whatsappService.sendEmployeeListInteractive(
					managerPhone,
					session.managerName,
					session.employees
				);
			}
			return;
		}

		console.log(
			`[STATUS] Manager ${session.managerName} (${session.managerId}) selected status: ${statusText} (${status})`
		);
		console.log(`[STATUS] Employee: ${employee.employeeName} (${employeeId})`);
		console.log(`[STATUS] Attendance ID: ${employee.id}`);

		try {
			// Update the attendance record in the database
			await attendanceUpdateService.updateAttendanceStatus(
				employee.id, // attendance ID
				status as any, // Prisma AttendanceStatus
				session.managerId // Use ID
			);

			console.log(`[STATUS] Successfully updated attendance ${employee.id} to ${status}`);

			// Send acknowledgement
			await whatsappService.sendAcknowledgement(
				managerPhone,
				employee.employeeName,
				statusText // Use the text from the button which is already human readable
			);

			// Move to next employee or complete
			await this.moveToNextEmployeeOrComplete(managerPhone, session, employee.employeeId);
		} catch (error) {
			console.error(`[STATUS] Error updating attendance:`, error);
			// Still move to next employee even if update fails
			await this.moveToNextEmployeeOrComplete(managerPhone, session, employee.employeeId);
		}
	}

	/**
	 * Move to next employee or send completion message
	 */
	private async moveToNextEmployeeOrComplete(
		managerPhone: string,
		session: any,
		processedEmployeeId?: string
	): Promise<void> {
		// Optimize: Filter the current session employees instead of re-fetching from DB
		// We want to remove the employee we just processed

		// If processedEmployeeId is provided, use it. Otherwise fallback to current index (legacy behavior)
		const targetId =
			processedEmployeeId || session.employees[session.currentEmployeeIndex]?.employeeId;

		// Filter out the processed employee from the list
		const freshEmployees = session.employees.filter(
			(emp: EmployeeDiscrepancy) => emp.employeeId !== targetId
		);

		console.log(
			`[Webhook] Optimized list update: ${freshEmployees.length} remaining (was ${session.employees.length})`
		);

		// Update session with fresh employee list
		// Reset index to 0 since we removed the previous item
		await sessionManager.updateSession(session.managerId, {
			employees: freshEmployees,
			currentEmployeeIndex: 0
		});

		if (freshEmployees.length > 0) {
			// Send the fresh employee list for next selection
			await whatsappService.sendEmployeeListInteractive(
				managerPhone,
				session.managerName,
				freshEmployees
			);
		} else {
			// All employees processed
			console.log(`[Webhook] No more employees with discrepancies for ${managerPhone}`);
			await whatsappService.sendCompletionMessage(managerPhone, session.managerName);
			await sessionManager.deleteSession(session.managerId);
		}
	}
	/**
	 * Handle "More Statuses..." click
	 */
	private async handleMoreStatuses(managerPhone: string, replyId: string): Promise<void> {
		const session = await sessionManager.getSession(managerPhone);
		if (!session) return;

		const employeeId = replyId.replace('more_statuses_', '');
		const employee = session.employees.find((emp) => emp.employeeId === employeeId);
		if (!employee) return;

		await whatsappService.sendMoreStatusOptions(managerPhone, session.managerName, employee);
	}

	/**
	 * Handle "Back to Main Menu" click
	 */
	private async handleBackToMain(managerPhone: string, replyId: string): Promise<void> {
		const session = await sessionManager.getSession(managerPhone);
		if (!session) return;

		const employeeId = replyId.replace('back_to_main_', '');
		const employee = session.employees.find((emp) => emp.employeeId === employeeId);
		if (!employee) return;

		await whatsappService.sendEmployeeDetailWithActions(
			managerPhone,
			session.managerName,
			employee
		);
	}

	/**
	 * Handle text message
	 * Ignores content, sends auto-reply, and resends previous interactive message
	 */
	private async handleTextMessage(managerPhone: string): Promise<void> {
		const session = await sessionManager.getSession(managerPhone);
		if (!session) {
			console.log(
				`[Webhook] Text message received from ${managerPhone} but no active session. Ignoring.`
			);
			return;
		}

		console.log(
			`[Webhook] Text message received from ${managerPhone}. Sending auto-reply and resending previous message.`
		);

		// 1. Send auto-reply text
		await whatsappService.sendAutoReply(managerPhone);

		// 2. Resend previous interactive message based on current step
		switch (session.currentStep) {
			case 'employee_list':
				await whatsappService.sendEmployeeListInteractive(
					managerPhone,
					session.managerName,
					session.employees
				);
				break;

			case 'employee_detail':
				const currentEmployee = session.employees[session.currentEmployeeIndex];
				if (currentEmployee) {
					await whatsappService.sendEmployeeDetailWithActions(
						managerPhone,
						session.managerName,
						currentEmployee
					);
				} else {
					// Fallback to list if state is inconsistent
					await whatsappService.sendEmployeeListInteractive(
						managerPhone,
						session.managerName,
						session.employees
					);
				}
				break;

			case 'status_selection':
				// If we were in status selection, we might want to resend the list or the detail view
				// For now, let's resend the detail view which contains the status options
				const emp = session.employees[session.currentEmployeeIndex];
				if (emp) {
					await whatsappService.sendEmployeeDetailWithActions(
						managerPhone,
						session.managerName,
						emp
					);
				}
				break;
		}
	}
}

export const webhookHandler = new WebhookHandler();
