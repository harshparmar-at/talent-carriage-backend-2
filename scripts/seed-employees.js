const { PrismaClient } = require('@prisma/client');
const { employeeData } = require('./employees');

const prisma = new PrismaClient();

const parseDate = (dateStr) => {
	if (!dateStr) return null;

	const months = {
		Jan: 0,
		Feb: 1,
		Mar: 2,
		Apr: 3,
		May: 4,
		Jun: 5,
		Jul: 6,
		Aug: 7,
		Sep: 8,
		Oct: 9,
		Nov: 10,
		Dec: 11
	};

	const parts = dateStr.split('-');
	if (parts.length !== 3) return new Date(dateStr); // Fallback for standard formats

	const day = parseInt(parts[0], 10);
	const monthStr = parts[1];
	const year = parseInt(parts[2], 10);
	const month = months[monthStr];

	if (isNaN(day) || month === undefined || isNaN(year)) {
		return new Date(dateStr); // Fallback
	}

	// Create date in UTC to avoid timezone shifts if desired, or local.
	// For "Date" types usually local date at 00:00 is fine.
	return new Date(year, month, day);
};

async function seedEmployees() {
	try {
		console.log('Starting to seed employee table...');

		// Clear existing data (optional - comment out if you want to keep existing data)
		// const deleteCount = await prisma.employee.deleteMany({});
		// console.log(`Deleted ${deleteCount.count} existing records`);

		// Insert data from staticData.ts
		let successCount = 0;
		let errorCount = 0;

		for (const record of employeeData) {
			try {
				await prisma.employee.create({
					data: {
						organizationId: record.organizationId,
						code: record.code,
						name: record.name,
						department: record.department,
						phoneNumber: record.phoneNumber,
						dateOfJoining: parseDate(record.dateOfJoining),
						dateOfLeaving: parseDate(record.dateOfLeaving)
					}
				});
				successCount++;
				console.log(`✓ Inserted record for employee ${record.code} - ${record.name}`);
			} catch (error) {
				errorCount++;
				console.error(
					`✗ Failed to insert record for employee ${record.code}:`,
					error.message
				);
			}
		}

		console.log('\n=== Seeding Summary ===');
		console.log(`Total records processed: ${employeeData.length}`);
		console.log(`Successfully inserted: ${successCount}`);
		console.log(`Failed: ${errorCount}`);
		console.log('======================\n');
	} catch (error) {
		console.error('Error seeding employee table:', error);
		throw error;
	} finally {
		await prisma.$disconnect();
	}
}

// Run the seed function
seedEmployees()
	.then(() => {
		console.log('Seeding completed successfully!');
		process.exit(0);
	})
	.catch((error) => {
		console.error('Seeding failed:', error);
		process.exit(1);
	});
