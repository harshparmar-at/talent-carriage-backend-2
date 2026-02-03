const { PrismaClient } = require('@prisma/client');
const { clientData } = require('./client-testing-data.ts');
const readline = require('readline');

const prisma = new PrismaClient();

// Get exact employee IDs from test data - this ensures we ONLY delete test employees
const TEST_EMPLOYEE_IDS = clientData.map((emp) => emp.id);

console.log('🧹 Cleanup Script for Test Data\n');
console.log('This script will delete data for the following test employees:');
console.log('━'.repeat(60));
clientData.forEach((emp, index) => {
	console.log(`${index + 1}. ${emp.name} (${emp.code}) - ID: ${emp.id}`);
});
console.log('━'.repeat(60));
console.log(`\n📊 Total: ${TEST_EMPLOYEE_IDS.length} test employees\n`);

async function cleanup(dryRun = true) {
	try {
		const mode = dryRun ? '🔍 DRY RUN MODE' : '🗑️  DELETE MODE';
		console.log(`\n${mode} - ${dryRun ? 'No data will be deleted' : 'Data WILL be deleted'}\n`);

		// Step 1: Count what will be deleted
		console.log('📋 Analyzing data to be deleted...\n');

		const attendanceLogCount = await prisma.attendanceLog.count({
			where: { employeeId: { in: TEST_EMPLOYEE_IDS } }
		});

		const attendanceMappingCount = await prisma.attendanceMapping.count({
			where: {
				attendance: { employeeId: { in: TEST_EMPLOYEE_IDS } }
			}
		});

		const attendanceCount = await prisma.attendance.count({
			where: { employeeId: { in: TEST_EMPLOYEE_IDS } }
		});

		const swipeReportCount = await prisma.swipeReport.count({
			where: { employeeId: { in: TEST_EMPLOYEE_IDS } }
		});

		const employeeShiftCount = await prisma.employeeShift.count({
			where: { employeeId: { in: TEST_EMPLOYEE_IDS } }
		});

		const employeeManagerCount = await prisma.employeeManager.count({
			where: { employeeId: { in: TEST_EMPLOYEE_IDS } }
		});

		const employeeCount = await prisma.employee.count({
			where: { id: { in: TEST_EMPLOYEE_IDS } }
		});

		// Display summary
		console.log('📊 Records to be deleted:');
		console.log('━'.repeat(60));
		console.log(`   AttendanceLogs:      ${attendanceLogCount}`);
		console.log(`   AttendanceMappings:  ${attendanceMappingCount}`);
		console.log(`   Attendances:         ${attendanceCount}`);
		console.log(`   SwipeReports:        ${swipeReportCount}`);
		console.log(`   EmployeeShifts:      ${employeeShiftCount}`);
		console.log(`   EmployeeManagers:    ${employeeManagerCount}`);
		console.log(`   Employees:           ${employeeCount}`);
		console.log('━'.repeat(60));
		console.log(
			`   TOTAL RECORDS:       ${attendanceLogCount + attendanceMappingCount + attendanceCount + swipeReportCount + employeeShiftCount + employeeManagerCount + employeeCount}\n`
		);

		if (dryRun) {
			console.log('✅ Dry run complete. No data was deleted.');
			console.log('💡 Run with --delete flag to actually delete the data.\n');
			return;
		}

		// Step 2: Delete in correct order (respecting foreign keys)
		console.log('🗑️  Starting deletion...\n');

		console.log('1️⃣  Deleting AttendanceLogs...');
		const deletedLogs = await prisma.attendanceLog.deleteMany({
			where: { employeeId: { in: TEST_EMPLOYEE_IDS } }
		});
		console.log(`   ✓ Deleted ${deletedLogs.count} attendance logs\n`);

		console.log('2️⃣  Deleting AttendanceMappings...');
		const deletedMappings = await prisma.attendanceMapping.deleteMany({
			where: {
				attendance: { employeeId: { in: TEST_EMPLOYEE_IDS } }
			}
		});
		console.log(`   ✓ Deleted ${deletedMappings.count} attendance mappings\n`);

		console.log('3️⃣  Deleting Attendances...');
		const deletedAttendances = await prisma.attendance.deleteMany({
			where: { employeeId: { in: TEST_EMPLOYEE_IDS } }
		});
		console.log(`   ✓ Deleted ${deletedAttendances.count} attendance records\n`);

		console.log('4️⃣  Deleting SwipeReports...');
		const deletedSwipes = await prisma.swipeReport.deleteMany({
			where: { employeeId: { in: TEST_EMPLOYEE_IDS } }
		});
		console.log(`   ✓ Deleted ${deletedSwipes.count} swipe reports\n`);

		console.log('5️⃣  Deleting EmployeeShifts...');
		const deletedShifts = await prisma.employeeShift.deleteMany({
			where: { employeeId: { in: TEST_EMPLOYEE_IDS } }
		});
		console.log(`   ✓ Deleted ${deletedShifts.count} employee shifts\n`);

		console.log('6️⃣  Deleting EmployeeManagers...');
		const deletedManagers = await prisma.employeeManager.deleteMany({
			where: { employeeId: { in: TEST_EMPLOYEE_IDS } }
		});
		console.log(`   ✓ Deleted ${deletedManagers.count} employee-manager relationships\n`);

		console.log('7️⃣  Deleting Employees...');
		const deletedEmployees = await prisma.employee.deleteMany({
			where: { id: { in: TEST_EMPLOYEE_IDS } }
		});
		console.log(`   ✓ Deleted ${deletedEmployees.count} employees\n`);

		console.log('✅ Cleanup completed successfully!\n');
		console.log('📊 Summary:');
		console.log(
			`   Total records deleted: ${deletedLogs.count + deletedMappings.count + deletedAttendances.count + deletedSwipes.count + deletedShifts.count + deletedManagers.count + deletedEmployees.count}\n`
		);
	} catch (error) {
		console.error('❌ Error during cleanup:', error);
		process.exit(1);
	} finally {
		await prisma.$disconnect();
	}
}

async function promptConfirmation() {
	const rl = readline.createInterface({
		input: process.stdin,
		output: process.stdout
	});

	return new Promise((resolve) => {
		rl.question('\n⚠️  Are you sure you want to DELETE this data? (yes/no): ', (answer) => {
			rl.close();
			resolve(answer.toLowerCase() === 'yes');
		});
	});
}

async function main() {
	const args = process.argv.slice(2);
	const isDryRun = !args.includes('--delete');
	const isForce = args.includes('--force');

	if (isDryRun) {
		// Dry run - just show what would be deleted
		await cleanup(true);
	} else {
		// Delete mode - ask for confirmation unless --force
		if (isForce) {
			console.log('⚠️  FORCE MODE - Skipping confirmation\n');
			await cleanup(false);
		} else {
			const confirmed = await promptConfirmation();
			if (confirmed) {
				await cleanup(false);
			} else {
				console.log('\n❌ Cleanup cancelled by user.\n');
			}
		}
	}
}

main();
