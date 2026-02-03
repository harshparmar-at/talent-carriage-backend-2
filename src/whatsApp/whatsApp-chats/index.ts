/**
 * WhatsApp Discrepancy Notification System
 * 
 * This module provides WhatsApp-based interactive workflow for managers
 * to review and resolve employee attendance discrepancies.
 */

export { whatsappConfig, validateWhatsAppConfig } from './whatsapp.config';
export { whatsappService } from './whatsapp.service';
export { sessionManager } from './session-manager';
export { dataFetcherService } from './data-fetcher.service';
export { webhookHandler } from './webhook-handler';
export { workflowOrchestrator } from './workflow-orchestrator';
export { whatsappController } from './whatsapp.controller';
export { attendanceUpdateService } from './attendance-update.service';
export { mapButtonPayloadToStatus } from './status-mapper';
export { formatStatusToHumanReadable } from './status-formatter';
export * from './types';
