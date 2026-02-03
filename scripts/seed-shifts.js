const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const shiftData = [
	{
		organizationId: 'b3fdfed2-6ad3-4837-a1be-3111be719403',
		name: 'flexible',
		sessionOneStartTime: '00:00:00',
		sessionOneEndTime: '12:00:00',
		sessionTwoStartTime: '12:00:01',
		sessionTwoEndTime: '23:59:59',
		halfDayHours: 4,
		fullDayHours: 8,
		isLateRuleApplicable: false,
		isEarlyRuleApplicable: false
	},
	{
		organizationId: '89b63413-3b75-47b9-b53c-148f72e8dbf2',
		name: 'G',
		sessionOneStartTime: '10:00:00',
		sessionOneEndTime: '13:30:00',
		sessionTwoStartTime: '14:30:00',
		sessionTwoEndTime: '19:00:00',
		halfDayHours: 4.5,
		fullDayHours: 8.45,
		isLateRuleApplicable: true,
		isEarlyRuleApplicable: false
	}
];

// Helper to convert time string (HH:mm:ss) from IST to UTC Date object
const parseTime = (timeStr) => {
	// We treat the input timeStr as being in IST (+05:30).
	// This helps us create a Date object that represents the equivalent UTC time.
	return new Date(`1970-01-01T${timeStr}+05:30`);
};

async function seedShifts() {
	try {
		console.log('Starting to seed shifts table...');

		// Clear existing data (optional - comment out if you want to keep existing data)
		const deleteCount = await prisma.shift.deleteMany({});
		console.log(`Deleted ${deleteCount.count} existing records`);

		// Insert data from staticData.ts
		let successCount = 0;
		let errorCount = 0;

		for (const record of shiftData) {
			try {
				await prisma.shift.create({
					data: {
						organizationId: record.organizationId,
						name: record.name,
						sessionOneStartTime: parseTime(record.sessionOneStartTime),
						sessionOneEndTime: parseTime(record.sessionOneEndTime),
						sessionTwoStartTime: parseTime(record.sessionTwoStartTime),
						sessionTwoEndTime: parseTime(record.sessionTwoEndTime),
						halfDayHours: record.halfDayHours,
						fullDayHours: record.fullDayHours,
						isLateRuleApplicable: record.isLateRuleApplicable,
						isEarlyRuleApplicable: record.isEarlyRuleApplicable
					}
				});
				successCount++;
				console.log(`✓ Inserted record for shift ${record.name}`);
			} catch (error) {
				errorCount++;
				console.error(`✗ Failed to insert record for shift ${record.name}:`, error.message);
			}
		}

		console.log('\n=== Seeding Summary ===');
		console.log(`Total records processed: ${shiftData.length}`);
		console.log(`Successfully inserted: ${successCount}`);
		console.log(`Failed: ${errorCount}`);
		console.log('======================\n');
	} catch (error) {
		console.error('Error seeding shifts table:', error);
		throw error;
	} finally {
		await prisma.$disconnect();
	}
}

// Run the seed function
seedShifts()
	.then(() => {
		console.log('Seeding completed successfully!');
		process.exit(0);
	})
	.catch((error) => {
		console.error('Seeding failed:', error);
		process.exit(1);
	});
