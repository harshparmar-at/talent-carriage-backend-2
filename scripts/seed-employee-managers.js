const { PrismaClient } = require('@prisma/client');
const { employeeManagers } = require('./employee_managers');

const prisma = new PrismaClient();
const ORGANIZATION_ID = 'b3fdfed2-6ad3-4837-a1be-3111be719403';

async function seedEmployeeManagers() {
	try {
		console.log('Starting to seed EmployeeManager table...');

		// 2. Fetch all employees to create a Map: Code -> ID
		const employees = await prisma.employee.findMany({
			where: { organizationId: ORGANIZATION_ID },
			select: { id: true, code: true }
		});

		const employeeMap = new Map(); // Code -> UUID
		employees.forEach((emp) => {
			employeeMap.set(emp.code, emp.id);
		});

		console.log(`Found ${employees.length} employees in database.`);

		let successCount = 0;
		let errors = [];

		// 3. Process Static Data
		for (const row of employeeManagers) {
			const empCode = row.employeeCode;
			const mgrCode = row.managerCode;

			if (!empCode || !mgrCode) continue;

			const employeeId = employeeMap.get(empCode);
			const managerId = employeeMap.get(mgrCode);

			if (!employeeId) {
				console.warn(`Skipping: Employee with code ${empCode} not found in DB.`);
				continue;
			}
			if (!managerId) {
				console.warn(
					`Skipping: Manager with code ${mgrCode} not found in DB for employee ${empCode}.`
				);
				continue;
			}

			try {
				await prisma.employeeManager.upsert({
					where: {
						employeeId: employeeId
					},
					update: {
						managerId: managerId,
						organizationId: ORGANIZATION_ID
					},
					create: {
						employeeId: employeeId,
						managerId: managerId,
						organizationId: ORGANIZATION_ID
					}
				});
				successCount++;
			} catch (error) {
				errors.push({ empCode, error: error.message });
			}
		}

		console.log('\n=== Seeding Employee Managers Summary ===');
		console.log(`Total rows processed: ${employeeManagers.length}`);
		console.log(`Successfully upserted: ${successCount}`);
		console.log(`Failed: ${errors.length}`);
		if (errors.length > 0) {
			console.log('First 5 errors:', errors.slice(0, 5));
		}
		console.log('=========================================\n');
	} catch (error) {
		console.error('Error seeding EmployeeManager table:', error);
		process.exit(1);
	} finally {
		await prisma.$disconnect();
	}
}

seedEmployeeManagers();
