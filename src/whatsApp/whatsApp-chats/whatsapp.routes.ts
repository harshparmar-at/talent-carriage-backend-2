import { Router } from 'express';
import { whatsappController } from './whatsapp.controller';

const router = Router();

/**
 * WhatsApp webhook verification (GET)
 * This is called by WhatsApp when you configure the webhook
 */
router.get('/webhook', (req, res) => {
	whatsappController.verifyWebhook(req, res);
});

/**
 * WhatsApp webhook handler (POST)
 * This receives all incoming messages and button clicks from WhatsApp
 */
router.post('/webhook', async (req, res) => {
	await whatsappController.handleWebhook(req, res);
});

/**
 * Manually trigger workflow for a specific manager
 * POST /api/whatsapp/trigger
 * Body: { managerId, managerName, managerPhone, date? }
 */
router.post('/trigger', async (req, res) => {
	await whatsappController.triggerWorkflow(req, res);
});

/**
 * Manually trigger workflow for all managers with discrepancies
 * POST /api/whatsapp/trigger-all
 * Body: { date? }
 */
router.post('/trigger-all', async (req, res) => {
	await whatsappController.triggerWorkflowForAll(req, res);
});

export default router;
