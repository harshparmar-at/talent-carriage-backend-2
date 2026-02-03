import 'dotenv/config';
import dns from 'node:dns';

// Force IPv4 ordering to prevent fetch timeouts with undici/IPv6
if (dns.setDefaultResultOrder) {
	dns.setDefaultResultOrder('ipv4first');
}

import { App } from './app';
import { ProcessAttendanceUseCaseFactory } from '@/attendance/application/use-case/process-attendance/process-attendance.use-case.factory';
import { GetDiscrepancyUseCaseFactory } from '@/attendance/application/use-case/get-discrepancy/get-discrepancy.use-case.factory';
import { GetOrganizationsUseCaseFactory } from '@/organization/application/use-case/get-organizations/get-organizations.use-case.factory';
import { GetManagersUseCaseFactory } from '@/employee/application/use-case/get-managers/get-managers.use-case.factory';
import { cronService } from '@/whatsApp/whatsApp-chats/cron.service';

const PORT = process.env.PORT || 3001;

async function startServer() {
	try {
		const app = new App({
			processAttendanceUseCaseFactory: new ProcessAttendanceUseCaseFactory(),
			getDiscrepancyUseCaseFactory: new GetDiscrepancyUseCaseFactory(),
			getOrganizationsUseCaseFactory: new GetOrganizationsUseCaseFactory(),
			getManagersUseCaseFactory: new GetManagersUseCaseFactory()
		});

		// Initialize Cron Service
		cronService.init();

		app.getApp().listen(PORT, () => {
			console.log(`Server running on port ${PORT} 🚀`);
		});
	} catch (error) {
		console.error('Failed to start server:', error);
		process.exit(1);
	}
}

startServer();
