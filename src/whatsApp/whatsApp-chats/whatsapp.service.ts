import { whatsappConfig } from './whatsapp.config';
import { AttendanceStatus } from '@/attendance/domain/interface/types';
import { WhatsAppInteractiveMessage, EmployeeDiscrepancy } from './types';
import { formatStatusToHumanReadable, capitalizeWords } from './status-formatter';

/**
 * Service to interact with WhatsApp Business API
 */
export class WhatsAppService {
	private readonly baseUrl: string;

	constructor() {
		this.baseUrl = `${whatsappConfig.apiUrl}/${whatsappConfig.apiVersion}/${whatsappConfig.phoneNumberId}/messages`;
	}

	/**
	 * Send greeting template to manager
	 * Manager must click "View Discrepancies" button to see employee list
	 */
	async sendEmployeeList(
		managerPhone: string,
		managerName: string,
		employees: EmployeeDiscrepancy[]
	) {
		console.log(`[WhatsApp] Sending greeting template to ${managerName}...`);

		// Send the greeting template (required for new conversations)
		// Manager must click the button to trigger the employee list
		const templateMessage = {
			messaging_product: 'whatsapp',
			to: managerPhone,
			type: 'template',
			template: {
				name: process.env.WHATSAPP_GREET_TEMPLATE_NAME,
				language: { code: 'en' },
				components: [
					{
						type: 'body',
						parameters: [
							{
								type: 'text',
								text: managerName
							}
						]
					}
				]
			}
		};

		await this.sendMessage(templateMessage);
		console.log(
			`[WhatsApp] Template sent. Waiting for manager to click "View Discrepancies"...`
		);
	}

	/**
	 * Send interactive employee list (triggered by template button click)
	 * Also sends a CTA URL button for dashboard access
	 */
	async sendEmployeeListInteractive(
		managerPhone: string,
		managerName: string,
		employees: EmployeeDiscrepancy[]
	) {
		console.log(`[WhatsApp] Sending employee list to ${managerName}...`);

		const interactiveMessage =
			employees.length > 3
				? this.createEmployeeListMessage(managerPhone, managerName, employees)
				: this.createEmployeeButtonMessage(managerPhone, managerName, employees);

		await this.sendMessage(interactiveMessage);

		// Send CTA URL button for dashboard access
		// console.log(`[WhatsApp] Sending dashboard CTA URL to ${managerName}...`);
		// await this.sendInteractiveCTAUrl(
		// 	managerPhone,
		// 	'📊 Quick Access',
		// 	`Hi ${managerName}! You have ${employees.length} employee${employees.length > 1 ? 's' : ''} with discrepancies.\n\nYou can also view and manage all discrepancies on the dashboard.`,
		// 	'Talent Carriage',
		// 	'View Dashboard',
		// 	process.env.DASHBOARD_URL || 'https://your-app.com/dashboard'
		// );
	}

	/**
	 * Send employee detail with Ignore/Resolve buttons (Message 2)
	 * Uses approved template: tcdemoemplate1
	 */
	async sendEmployeeDetail(
		managerPhone: string,
		managerName: string,
		employee: EmployeeDiscrepancy
	): Promise<void> {
		console.log(
			`[WhatsApp] Sending employee detail to ${managerName} for ${employee.employeeName}`
		);

		// Use approved template message with employee details
		const message = {
			messaging_product: 'whatsapp',
			to: managerPhone,
			type: 'template',
			template: {
				name: 'tcdemotemplate1utility',
				language: {
					code: 'en'
				},
				components: [
					{
						type: 'body',
						parameters: [
							// {
							// 	type: 'text',
							// 	text: managerName
							// },
							{
								type: 'text',
								text: employee.employeeName
							},
							{
								type: 'text',
								text: employee.shiftType
							},
							{
								type: 'text',
								text: employee.shiftStart
							},
							{
								type: 'text',
								text: employee.shiftEnd
							},
							{
								type: 'text',
								text: employee.inTime || 'N/A'
							},
							{
								type: 'text',
								text: employee.outTime || 'N/A'
							},
							{
								type: 'text',
								text: String(employee.lateGrace || 0)
							},
							{
								type: 'text',
								text: String(employee.earlyGrace || 0)
							},
							{
								type: 'text',
								text: formatStatusToHumanReadable(employee.importStatus)
							},
							{
								type: 'text',
								text: formatStatusToHumanReadable(employee.expectedStatus)
							}
						]
					}
				]
			}
		};

		await this.sendMessage(message);
	}

	/**
	 * Send status selection options (Message 3)
	 * Uses approved template: tcdemotemplate2
	 */
	async sendStatusSelection(
		managerPhone: string,
		managerName: string,
		employeeId: string
	): Promise<void> {
		console.log(`[WhatsApp] Sending status selection to ${managerName}`);

		// Use approved template message
		const message = {
			messaging_product: 'whatsapp',
			to: managerPhone,
			type: 'template',
			template: {
				name: 'tcdemotemplate2utility',
				language: {
					code: 'en'
				},
				components: [
					{
						type: 'body',
						parameters: [
							{
								type: 'text',
								text: managerName
							}
						]
					}
				]
			}
		};

		await this.sendMessage(message);
	}

	/**
	 * Send status selection options using Dynamic Interactive List (Message 3)
	 * Replaces the static template to avoid redundancy
	 */
	async sendStatusSelectionList(
		managerPhone: string,
		managerName: string,
		employeeId: string,
		employeeName: string
	): Promise<void> {
		console.log(`[WhatsApp] Sending dynamic status selection list to ${managerName}`);

		const message: WhatsAppInteractiveMessage = {
			messaging_product: 'whatsapp',
			recipient_type: 'individual',
			to: managerPhone,
			type: 'interactive',
			interactive: {
				type: 'list',
				body: {
					text: `Please select the correct status for *${employeeName}*:`
				},
				action: {
					button: 'Select Status',
					sections: [
						{
							title: 'Status Options',
							rows: [
								{ id: `status_${employeeId}_Present`, title: 'Present' },
								{ id: `status_${employeeId}_Absent`, title: 'Absent' },
								{ id: `status_${employeeId}_Late_Coming`, title: 'Late Coming' },
								{
									id: `status_${employeeId}_Early_Leaving`,
									title: 'Early Leaving'
								},
								{
									id: `status_${employeeId}_Weekly_Off_Holiday`,
									title: 'Weekly Off / Holiday'
								},
								{
									id: `status_${employeeId}_Unscheduled_Work`,
									title: 'Unscheduled Work'
								},
								{
									id: `status_${employeeId}_Incomplete_Hours`,
									title: 'Incomplete Hours'
								},
								{
									id: `status_${employeeId}_On_Approved_Leave`,
									title: 'On Approved Leave'
								},
								{
									id: `status_${employeeId}_Present_Overtime`,
									title: 'Present (Overtime)'
								},
								{
									id: `status_${employeeId}_Unauthorized_Work`,
									title: 'Unauthorized Work'
								}
							]
						}
					]
				}
			}
		};

		await this.sendMessage(message);
	}

	/**
	 * Send employee detail with all actions in a single list message
	 * Combines recommended action, ignore, and other statuses in one unified interface
	 */
	async sendEmployeeDetailWithActions(
		managerPhone: string,
		managerName: string,
		employee: EmployeeDiscrepancy
	): Promise<void> {
		console.log(`[WhatsApp] Sending employee detail with unified list to ${managerName}`);

		const bodyText = `*${employee.employeeName}'s Discrepancy Details*

Shift: ${capitalizeWords(employee.shiftType)}
Shift Time: ${employee.shiftStart} - ${employee.shiftEnd}
Check In: *${employee.inTime || 'N/A'}*
Check Out: *${employee.outTime || 'N/A'}*
Late Grace: ${employee.lateGrace || 0} min
Early Grace: ${employee.earlyGrace || 0} min
Current Status: ${formatStatusToHumanReadable(employee.importStatus)}
Expected Status: *${formatStatusToHumanReadable(employee.expectedStatus)}*
Time Spent: *${employee.timeSpent || 'N/A'}*
`;

		const allStatuses = this.getAllStatuses();

		// Smart title generation with fallback for length constraints (max 24 chars)
		const fullStatusName = formatStatusToHumanReadable(employee.expectedStatus);
		let recommendedTitle = `Mark as ${fullStatusName}`;

		if (recommendedTitle.length > 24) {
			// Remove "as" to save 3 characters
			recommendedTitle = `Mark ${fullStatusName}`;

			if (recommendedTitle.length > 24) {
				// Use shortened version as final fallback
				recommendedTitle = `Mark ${this.formatStatusForButton(employee.expectedStatus)}`;
			}
		}

		// OVERRIDE: For "Pending L" status, we want to recommend "Mark as On Approved Leave"
		// instead of "Mark as Pending Approval" (which is the default expected status for pending_l)
		let recommendedActionStatus = employee.expectedStatus;
		if (employee.importStatus === AttendanceStatus.PENDING_L) {
			recommendedTitle = 'Mark On Approved Leave';
			recommendedActionStatus = AttendanceStatus.ON_APPROVED_LEAVE;
		}

		// We can show max 10 rows total:
		// 1 for Mark Expected + 1 for Ignore + 8 for Other Statuses
		// Filter out the recommended status (whether original or overridden) to avoid duplication
		const otherStatuses = allStatuses.filter((s) => s.id !== recommendedActionStatus);
		const maxOtherStatuses = 8;
		const displayedOtherStatuses = otherStatuses.slice(0, maxOtherStatuses);

		const message: WhatsAppInteractiveMessage = {
			messaging_product: 'whatsapp',
			recipient_type: 'individual',
			to: managerPhone,
			type: 'interactive',
			interactive: {
				type: 'list',
				body: {
					text: bodyText
				},
				action: {
					button: 'Select Action',
					sections: [
						{
							title: 'Recommended',
							rows: [
								{
									id: `status_${employee.id}_${recommendedActionStatus}`, // Use Attendance ID
									title: recommendedTitle
								}
							]
						},
						{
							title: 'Other Statuses',
							rows: displayedOtherStatuses.map((s) => ({
								id: `status_${employee.id}_${s.id}`, // Use Attendance ID
								title: s.title
							}))
						},
						{
							title: 'Actions',
							rows: [
								{
									id: `change_employee_${employee.employeeId}`, // Keep employeeId for general actions (or switch to attendanceId? sticking to current logic for change)
									title: 'Change Employee'
								}
							]
						}
					]
				}
			}
		};

		await this.sendMessage(message);
	}

	private formatStatusForButton(status: string): string {
		const map: Record<string, string> = {
			present: 'Present',
			absent: 'Absent',
			late_coming: 'Late',
			early_leaving: 'Early',
			weekly_off: 'Weekly Off',
			unscheduled_work: 'Unscheduled',
			incomplete_hours: 'Incomplete',
			on_approved_leave: 'Leave',
			present_overtime: 'Overtime',
			unauthorized_work: 'Unauthorized'
		};
		return map[status] || 'Status';
	}

	/**
	 * Send secondary list of status options (Pagination View 2)
	 */
	async sendMoreStatusOptions(
		managerPhone: string,
		managerName: string,
		employee: EmployeeDiscrepancy
	): Promise<void> {
		console.log(`[WhatsApp] Sending more status options to ${managerName}`);

		const allStatuses = this.getAllStatuses();
		const otherStatuses = allStatuses.filter((s) => s.id !== employee.expectedStatus);
		const maxOtherStatuses = 7;
		const remainingStatuses = otherStatuses.slice(maxOtherStatuses);

		const message: WhatsAppInteractiveMessage = {
			messaging_product: 'whatsapp',
			recipient_type: 'individual',
			to: managerPhone,
			type: 'interactive',
			interactive: {
				type: 'list',
				body: {
					text: `Select additional status for ${employee.employeeName}:`
				},
				action: {
					button: 'More Options',
					sections: [
						{
							title: 'Additional Statuses',
							rows: remainingStatuses.map((s) => ({
								id: `status_${employee.id}_${s.id}`, // Use Attendance ID
								title: s.title
							}))
						},
						{
							title: 'Navigation',
							rows: [
								{
									id: `back_to_main_${employee.employeeId}`,
									title: 'Back to Main Menu'
								}
							]
						}
					]
				}
			}
		};

		await this.sendMessage(message);
	}

	private getAllStatuses() {
		return [
			{ id: 'present', title: 'Present' },
			{ id: 'absent', title: 'Absent' },
			{ id: 'late_coming', title: 'Late Coming' },
			{ id: 'early_leaving', title: 'Early Leaving' },
			{ id: 'weekly_off', title: 'Weekly Off / Holiday' },
			{ id: 'unscheduled_work', title: 'Unscheduled Work' },
			{ id: 'incomplete_hours', title: 'Incomplete Hours' },
			{ id: 'on_approved_leave', title: 'On Approved Leave' },
			{ id: 'present_overtime', title: 'Present (Overtime)' }
			// { id: 'unauthorized_work', title: 'Unauthorized Work' }
		];
	}

	/**
	 * Send completion message when all employees are processed
	 */
	async sendCompletionMessage(managerPhone: string, managerName: string): Promise<void> {
		console.log(`[WhatsApp] Sending completion message to ${managerName}`);

		const message = {
			messaging_product: 'whatsapp',
			recipient_type: 'individual',
			to: managerPhone,
			type: 'text',
			text: {
				body: `Hello ${managerName}, All employee discrepancies have been reviewed. Thank you!`
			}
		};

		await this.sendMessage(message);
	}

	/**
	 * Create list message for employee selection
	 */
	private createEmployeeListMessage(
		managerPhone: string,
		managerName: string,
		employees: EmployeeDiscrepancy[]
	): WhatsAppInteractiveMessage {
		return {
			messaging_product: 'whatsapp',
			recipient_type: 'individual',
			to: managerPhone,
			type: 'interactive',
			interactive: {
				type: 'list',
				body: {
					text: `Please select an employee from the list below.`
				},
				action: {
					button: 'Select Employee',
					sections: [
						{
							rows: employees.slice(0, 10).map((emp) => ({
								id: `discrepancy_${emp.id}`, // Use Attendance ID for uniqueness
								title: emp.employeeName.substring(0, 24), // WhatsApp limit
								description: `Date: ${emp.workDate}`
							}))
						}
					]
				}
			}
		};
	}

	/**
	 * Create button message for employee selection (when 3 or fewer employees)
	 */
	private createEmployeeButtonMessage(
		managerPhone: string,
		managerName: string,
		employees: EmployeeDiscrepancy[]
	): WhatsAppInteractiveMessage {
		return {
			messaging_product: 'whatsapp',
			recipient_type: 'individual',
			to: managerPhone,
			type: 'interactive',
			interactive: {
				type: 'button',
				body: {
					text: `Please select an employee from the list below.`
				},
				action: {
					buttons: employees.slice(0, 3).map((emp) => ({
						type: 'reply' as const,
						reply: {
							id: `discrepancy_${emp.id}`, // Use Attendance ID for uniqueness
							title: emp.employeeName.substring(0, 20) // WhatsApp limit
						}
					}))
				}
			}
		};
	}

	/**
	 * Send message to WhatsApp API
	 */
	private async sendMessage(message: any): Promise<void> {
		try {
			const response = await fetch(this.baseUrl, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${whatsappConfig.accessToken}`,
					'Content-Type': 'application/json'
				},
				body: JSON.stringify(message)
			});

			const data = await response.json();

			if (!response.ok) {
				console.error('[WhatsApp] Failed to send message:', data);
				throw new Error(`WhatsApp API error: ${JSON.stringify(data)}`);
			}

			console.log('[WhatsApp] Message sent successfully:', data);
		} catch (error) {
			console.error('[WhatsApp] Error sending message:', error);
			throw error;
		}
	}

	/**
	 * Send auto-reply for text messages
	 */
	async sendAutoReply(to: string): Promise<void> {
		const message = {
			messaging_product: 'whatsapp',
			recipient_type: 'individual',
			to: to,
			type: 'text',
			text: {
				body: 'Please select an option from the menu below.'
			}
		};

		await this.sendMessage(message);
	}

	/**
	 * Send acknowledgement message after successful status update
	 */
	async sendAcknowledgement(
		managerPhone: string,
		employeeName: string,
		status: string
	): Promise<void> {
		console.log(`[WhatsApp] Sending acknowledgement to ${managerPhone}`);

		const message = {
			messaging_product: 'whatsapp',
			recipient_type: 'individual',
			to: managerPhone,
			type: 'text',
			text: {
				body: `Successfully updated status for *${employeeName}* to *${status}*.`
			}
		};

		await this.sendMessage(message);
	}

	/**
	 * Send stale interaction message when user interacts with already processed employee
	 */
	async sendStaleInteractionMessage(managerPhone: string): Promise<void> {
		console.log(`[WhatsApp] Sending stale interaction message to ${managerPhone}`);

		const message = {
			messaging_product: 'whatsapp',
			to: managerPhone,
			type: 'text',
			text: {
				body: `⚠️ This employee has already been processed.\n\nPlease use the *latest message* to continue with the remaining employees.`
			}
		};

		await this.sendMessage(message);
	}

	/**
	 * Send out of order interaction message when user selects status for wrong employee
	 */
	async sendOutOfOrderMessage(managerPhone: string, currentEmployeeName: string): Promise<void> {
		console.log(
			`[WhatsApp] Sending out of order message to ${managerPhone} (current: ${currentEmployeeName})`
		);

		const message = {
			messaging_product: 'whatsapp',
			to: managerPhone,
			type: 'text',
			text: {
				body: `⚠️ Please complete *${currentEmployeeName}* first.\n\nYou're trying to select a status from an earlier message. Please use the latest message to continue.`
			}
		};

		await this.sendMessage(message);
	}

	/**
	 * Mark a message as read
	 */
	async markAsRead(messageId: string): Promise<void> {
		console.log(`[WhatsApp] Marking message ${messageId} as read...`);

		const message = {
			messaging_product: 'whatsapp',
			status: 'read',
			message_id: messageId
		};

		await this.sendMessage(message);
	}

	/**
	 * Send template message when no discrepancies are found
	 */
	async sendNoDiscrepancyTemplate(managerPhone: string, managerName: string): Promise<void> {
		console.log(`[WhatsApp] Sending no discrepancy template to ${managerName}...`);

		const message = {
			messaging_product: 'whatsapp',
			to: managerPhone,
			type: 'template',
			template: {
				name: 'tc_no_discrepancy_template',
				language: { code: 'en' },
				components: [
					{
						type: 'body',
						parameters: [
							{
								type: 'text',
								text: managerName
							}
						]
					}
				]
			}
		};

		await this.sendMessage(message);
	}

	/**
	 * Send individual message when no discrepancies are found (Unused)
	 */
	async sendNoDiscrepancyMessage(managerPhone: string, managerName: string): Promise<void> {
		console.log(`[WhatsApp] Sending no discrepancy message to ${managerName}...`);

		const message = {
			messaging_product: 'whatsapp',
			recipient_type: 'individual',
			to: managerPhone,
			type: 'text',
			text: {
				body: `Hello ${managerName}, No discrepancies found for your team today. Have a great day! 🎉`
			}
		};

		await this.sendMessage(message);
	}

	/**
	 * Send session expiry notification
	 */
	async sendSessionExpiredMessage(managerPhone: string): Promise<void> {
		console.log(`[WhatsApp] Sending session expired message to ${managerPhone}...`);

		const message = {
			messaging_product: 'whatsapp',
			recipient_type: 'individual',
			to: managerPhone,
			type: 'text',
			text: {
				body: `⏰ Your session has expired.\n\nDon't worry! We'll notify you again when there are new discrepancies to review.\n\nThank you for your patience! 🙏`
			}
		};

		await this.sendMessage(message);
	}

	/**
	 * Send Interactive CTA URL button message
	 * This type of message includes a clickable URL button that opens a webpage
	 * NOTE: Can only be sent within 24-hour customer service window (after user initiates conversation)
	 *
	 * @param managerPhone - Recipient phone number
	 * @param headerText - Header text (optional)
	 * @param bodyText - Main message body
	 * @param footerText - Footer text (optional)
	 * @param buttonText - Text shown on the CTA button
	 * @param url - URL to open when button is clicked
	 */
	async sendInteractiveCTAUrl(
		managerPhone: string,
		headerText: string,
		bodyText: string,
		footerText: string,
		buttonText: string,
		url: string
	): Promise<void> {
		console.log(`[WhatsApp] Sending CTA URL interactive message to ${managerPhone}...`);

		const message = {
			messaging_product: 'whatsapp',
			recipient_type: 'individual',
			to: managerPhone,
			type: 'interactive',
			interactive: {
				type: 'cta_url',
				header: {
					type: 'text',
					text: headerText
				},
				body: {
					text: bodyText
				},
				footer: {
					text: footerText
				},
				action: {
					name: 'cta_url',
					parameters: {
						display_text: buttonText,
						url: url
					}
				}
			}
		};

		await this.sendMessage(message);
	}
}

export const whatsappService = new WhatsAppService();
