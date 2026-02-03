const { PrismaClient } = require('@prisma/client');
const { employeeShifts } = require('./employee_shifts');

const prisma = new PrismaClient();
const ORGANIZATION_ID = 'b3fdfed2-6ad3-4837-a1be-3111be719403';

async function seedEmployeeShifts() {
	try {
		console.log('Starting to seed EmployeeShift table...');

		// 2. Fetch Employees and Shifts from DB
		const employees = await prisma.employee.findMany({
			where: { organizationId: ORGANIZATION_ID },
			select: { id: true, code: true }
		});
		const shifts = await prisma.shift.findMany({
			where: { organizationId: ORGANIZATION_ID },
			select: { id: true, name: true }
		});

		const employeeMap = new Map(); // Code -> UUID
		employees.forEach((emp) => {
			employeeMap.set(emp.code, emp.id);
		});

		const shiftMap = new Map(); // Name -> UUID
		shifts.forEach((s) => {
			shiftMap.set(s.name.trim().toLowerCase(), s.id);
		});

		console.log(`Found ${employees.length} employees and ${shifts.length} shifts in database.`);

		let successCount = 0;
		let errors = [];

		// 3. Process Static Data
		for (const row of employeeShifts) {
			const empCode = row.employeeCode;
			const shiftNameRaw = row.shiftName;

			if (!empCode || !shiftNameRaw) continue;

			// Normalize shift name for lookup
			const shiftName = shiftNameRaw.toLowerCase();

			const employeeId = employeeMap.get(empCode);
			const shiftId = shiftMap.get(shiftName);

			if (!employeeId) continue;
			if (!shiftId) {
				// console.warn(`Skipping: Shift '${shiftNameRaw}' not found in DB for employee ${empCode}.`);
				// errors.push({ empCode, error: `Shift '${shiftNameRaw}' not found` });
				continue;
			}

			try {
				await prisma.employeeShift.upsert({
					where: {
						employeeId: employeeId
					},
					update: {
						shiftId: shiftId,
						organizationId: ORGANIZATION_ID
					},
					create: {
						employeeId: employeeId,
						shiftId: shiftId,
						organizationId: ORGANIZATION_ID
					}
				});
				successCount++;
			} catch (error) {
				errors.push({ empCode, error: error.message });
			}
		}

		console.log('\n=== Seeding Employee Shifts Summary ===');
		console.log(`Total rows processed: ${employeeShifts.length}`);
		console.log(`Successfully upserted: ${successCount}`);
		console.log(`Failed: ${errors.length}`);
		if (errors.length > 0) {
			console.log('First 5 errors:', errors.slice(0, 5));
		}
		console.log('=========================================\n');
	} catch (error) {
		console.error('Error seeding EmployeeShift table:', error);
		process.exit(1);
	} finally {
		await prisma.$disconnect();
	}
}

seedEmployeeShifts();
