import { Request, Response } from 'express';
import { webhookHandler } from './webhook-handler';
import { workflowOrchestrator } from './workflow-orchestrator';
import { validateWhatsAppConfig } from './whatsapp.config';

/**
 * Controller for WhatsApp endpoints
 */
export class WhatsAppController {
	/**
	 * GET /whatsapp/webhook - Verify webhook
	 */
	verifyWebhook(req: Request, res: Response): void {
		webhookHandler.verifyWebhook(req, res);
	}

	/**
	 * POST /whatsapp/webhook - Handle incoming messages
	 */
	async handleWebhook(req: Request, res: Response): Promise<void> {
		await webhookHandler.handleWebhook(req, res);
	}

	/**
	 * POST /whatsapp/trigger - Manually trigger workflow for a manager
	 */
	async triggerWorkflow(req: Request, res: Response): Promise<void> {
		try {
			validateWhatsAppConfig();

			const { managerId, managerName, managerPhone, date } = req.body;

			if (!managerId || !managerName || !managerPhone) {
				res.status(400).json({
					success: false,
					message: 'managerId, managerName, and managerPhone are required'
				});
				return;
			}

			// Parse date or use yesterday as default
			let targetDate: Date;
			if (date) {
				targetDate = new Date(date);
				if (isNaN(targetDate.getTime())) {
					res.status(400).json({
						success: false,
						message: 'Invalid date format. Use YYYY-MM-DD'
					});
					return;
				}
			} else {
				targetDate = new Date();
				targetDate.setDate(targetDate.getDate() - 1);
			}

			await workflowOrchestrator.startWorkflowForManager(
				managerId,
				managerName,
				managerPhone,
				targetDate
			);

			res.status(200).json({
				success: true,
				message: `Workflow started for manager ${managerName}`,
				data: {
					managerId,
					managerName,
					date: targetDate.toISOString().split('T')[0]
				}
			});
		} catch (error: any) {
			console.error('[Controller] Error triggering workflow:', error);
			res.status(500).json({
				success: false,
				message: error.message || 'Failed to trigger workflow'
			});
		}
	}

	/**
	 * POST /whatsapp/trigger-all - Trigger workflow for all managers
	 */
	async triggerWorkflowForAll(req: Request, res: Response): Promise<void> {
		try {
			validateWhatsAppConfig();

			const { date } = req.body;

			// Parse date or use yesterday as default
			let targetDate: Date;
			if (date) {
				targetDate = new Date(date);
				if (isNaN(targetDate.getTime())) {
					res.status(400).json({
						success: false,
						message: 'Invalid date format. Use YYYY-MM-DD'
					});
					return;
				}
			} else {
				targetDate = new Date();
				targetDate.setDate(targetDate.getDate() - 1);
			}

			await workflowOrchestrator.startWorkflowForAllManagers(targetDate);

			res.status(200).json({
				success: true,
				message: 'Workflow started for all managers with discrepancies',
				data: {
					date: targetDate.toISOString().split('T')[0]
				}
			});
		} catch (error: any) {
			console.error('[Controller] Error triggering workflow for all:', error);
			res.status(500).json({
				success: false,
				message: error.message || 'Failed to trigger workflow'
			});
		}
	}
}

export const whatsappController = new WhatsAppController();
