import { CronJob } from 'cron';
import { workflowOrchestrator } from './workflow-orchestrator';

/**
 * Service to handle scheduled cron jobs for WhatsApp notifications
 */
export class CronService {
	private job: CronJob | null = null;

	// Default schedule: 9:00 AM daily
	private readonly defaultSchedule = '43 16 * * *';

	/**
	 * Initialize the cron service
	 */
	init() {
		const schedule = process.env.WHATSAPP_CRON_SCHEDULE || this.defaultSchedule;
		const timezone = process.env.TIME_ZONE || 'Asia/Kolkata';

		console.log(
			`[CronService] Initializing discrepancy notification job with schedule: ${schedule} (${timezone})`
		);

		try {
			this.job = new CronJob(
				schedule,
				() => {
					this.triggerDailyDiscrepancyCheck();
				},
				null,
				true, // Start the job right now
				timezone
			);

			console.log(
				`[CronService] Job scheduled successfully. Next run: ${this.job.nextDate()}`
			);
		} catch (error) {
			console.error('[CronService] Failed to schedule cron job:', error);
		}
	}

	/**
	 * Trigger the daily discrepancy check workflow
	 */
	private async triggerDailyDiscrepancyCheck() {
		console.log('[CronService] Triggering daily discrepancy check...');

		try {
			// Targeted for yesterday's attendance
			const targetDate = new Date();
			targetDate.setDate(targetDate.getDate() - 1);
			// const targetDate = new Date('2026-01-12');

			console.log(
				`[CronService] Running workflow for date: ${targetDate.toISOString().split('T')[0]}`
			);

			await workflowOrchestrator.startWorkflowForAllManagers(targetDate);

			console.log('[CronService] Daily discrepancy check completed successfully');
		} catch (error) {
			console.error('[CronService] Error running daily discrepancy check:', error);
		}
	}

	/**
	 * Stop the cron job
	 */
	stop() {
		if (this.job) {
			this.job.stop();
			console.log('[CronService] Job stopped');
		}
	}
}

export const cronService = new CronService();
