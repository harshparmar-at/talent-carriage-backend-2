import { PrismaClient } from '@prisma/client';
import { clientData } from './client-testing-data';
import { attendanceData } from './client-attendance-testing-data';

// Application Logic Imports
import { ProcessAttendanceUseCase } from '../src/attendance/application/use-case/process-attendance/process-attendance.use-case';
import { KvgAttendanceRuleEngineService } from '../src/attendance/domain/services/kvg-attendance-rule-engine.service';
import { PrismaAttendanceRepository } from '../src/attendance/infrastructure/repositories/prisma-attendance.repository';
import { PrismaOrganizationRuleRepository } from '../src/attendance/infrastructure/repositories/prisma-organization-rule.repository';
import { PrismaAttendanceLogRepository } from '../src/attendance/infrastructure/repositories/prisma-attendance-log.repository';
import { PrismaSwipeReportRepository } from '../src/attendance/infrastructure/repositories/prisma-swipe-report.repository';
import { PrismaAttendanceMappingRepository } from '../src/attendance/infrastructure/repositories/prisma-attendance-mapping.repository';

const prisma = new PrismaClient();

const parseDate = (dateStr: string | null) => {
	if (!dateStr) return null;
	return new Date(dateStr);
};

// Force non-null for required dates
const parseRequiredDate = (dateStr: string) => {
	return new Date(dateStr);
};

async function seedClientData() {
	try {
		console.log('Starting to seed client data...');
		console.log(`Total employees to process: ${clientData.length}`);

		// Step 1: Upsert Employees
		console.log('\n--- Processing Employees ---');
		for (const record of clientData) {
			try {
				const existingEmployee = await prisma.employee.findFirst({
					where: {
						organizationId: record.organizationId,
						code: record.code
					}
				});

				const employeeId = existingEmployee ? existingEmployee.id : record.id;

				await prisma.employee.upsert({
					where: { id: employeeId },
					update: {
						name: record.name,
						department: record.department,
						phoneNumber: record.phoneNumber,
						dateOfJoining: parseRequiredDate(record.dateOfJoining),
						code: record.code,
						organizationId: record.organizationId
					},
					create: {
						id: record.id,
						organizationId: record.organizationId,
						code: record.code,
						name: record.name,
						department: record.department,
						phoneNumber: record.phoneNumber,
						dateOfJoining: parseRequiredDate(record.dateOfJoining)
					}
				});

				console.log(
					`✓ Processed employee: ${record.code} - ${record.name} (${existingEmployee ? 'Updated' : 'Created'})`
				);
			} catch (error: any) {
				console.error(`✗ Failed to process employee ${record.code}:`, error.message);
			}
		}

		// Step 2: Upsert Relationships
		console.log('\n--- Processing Managers ---');
		for (const record of clientData) {
			if (!record.managerId) continue;

			try {
				const employee = await prisma.employee.findFirst({
					where: { organizationId: record.organizationId, code: record.code }
				});

				// For manager, we assume the managerId in the file matches the ID in DB because we seeded it.
				// But for safety, we could check if it exists.
				if (!employee) continue;

				// Check if manager exists
				const manager = await prisma.employee.findUnique({
					where: { id: record.managerId }
				});
				if (!manager) {
					console.log(
						`Skipping manager link for ${record.code}: Manager ${record.managerId} not found`
					);
					continue;
				}

				await prisma.employeeManager.upsert({
					where: { employeeId: employee.id },
					update: {
						managerId: record.managerId,
						organizationId: record.organizationId
					},
					create: {
						employeeId: employee.id,
						managerId: record.managerId,
						organizationId: record.organizationId
					}
				});

				console.log(`✓ Linked ${record.code} to Manager`);
			} catch (error: any) {
				console.error(`✗ Failed to link manager for ${record.code}:`, error.message);
			}
		}

		// Step 3: Upsert Employee Shifts
		console.log('\n--- Processing Employee Shifts ---');
		for (const record of clientData) {
			if (!record.shiftId) continue;

			try {
				const employee = await prisma.employee.findFirst({
					where: { organizationId: record.organizationId, code: record.code }
				});

				if (!employee) continue;

				await prisma.employeeShift.upsert({
					where: { employeeId: employee.id },
					update: {
						shiftId: record.shiftId,
						organizationId: record.organizationId
					},
					create: {
						employeeId: employee.id,
						shiftId: record.shiftId,
						organizationId: record.organizationId
					}
				});

				console.log(`✓ Associated ${record.code} with Shift`);
			} catch (error: any) {
				console.error(`✗ Failed to assign shift for ${record.code}:`, error.message);
			}
		}

		// Step 4: Insert Swipe Reports
		console.log('\n--- Processing Swipe Reports ---');
		for (const record of attendanceData) {
			try {
				await prisma.swipeReport.create({
					data: {
						organizationId: record.organizationId,
						employeeId: record.employeeId,
						workDate: parseRequiredDate(record.workDate),
						inTime: parseDate(record.inTime),
						outTime: parseDate(record.outTime),
						status: record.status as any, // Using 'as any' to bypass strict Enum checks if imported types are missing
						isAttendanceProcessed: false
					}
				});
				console.log(
					`✓ Inserted SwipeReport for ${record.employeeId} on ${record.workDate}`
				);
			} catch (error: any) {
				console.error(
					`✗ Failed to insert SwipeReport for ${record.employeeId}:`,
					error.message
				);
			}
		}

		// Step 5: Trigger Rule Engine
		console.log('\n--- Triggering Rule Engine ---');
		const processUseCase = new ProcessAttendanceUseCase(
			new PrismaAttendanceRepository(),
			new PrismaOrganizationRuleRepository(),
			new PrismaAttendanceLogRepository(),
			new PrismaSwipeReportRepository(),
			new PrismaAttendanceMappingRepository(),
			new KvgAttendanceRuleEngineService()
		);

		const result = await processUseCase.execute();

		if (result.isSuccess) {
			console.log(
				`✅ Rule Engine Execution Successful. Processed ${result.getValue().length} records.`
			);
		} else {
			console.error(`❌ Rule Engine Execution Failed:`, result.error);
		}

		console.log('\nSeed completed.');
	} catch (error) {
		console.error('Critical error:', error);
		process.exit(1);
	} finally {
		await prisma.$disconnect();
	}
}

seedClientData();
