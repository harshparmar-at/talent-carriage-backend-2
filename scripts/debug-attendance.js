const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAttendance() {
	console.log("Checking attendance records for Arjun's team on 2023-11-03...\n");

	const arjunId = 'a1b2c3d4-e5f6-4789-8012-34567890abc1';
	const targetDate = new Date('2023-11-03');
	// Use UTC dates to match database storage
	const startOfDay = new Date(
		Date.UTC(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 0, 0, 0, 0)
	);
	const endOfDay = new Date(
		Date.UTC(
			targetDate.getFullYear(),
			targetDate.getMonth(),
			targetDate.getDate(),
			23,
			59,
			59,
			999
		)
	);

	const records = await prisma.attendance.findMany({
		where: {
			employee: {
				manager: {
					managerId: arjunId
				}
			},
			workDate: {
				gte: startOfDay,
				lte: endOfDay
			},
			isDiscrepancy: true,
			isManagerActionTaken: false,
			deletedAt: null
		},
		include: {
			employee: true
		},
		orderBy: {
			employee: {
				name: 'asc'
			}
		}
	});

	console.log(`Found ${records.length} discrepancy records:\n`);
	records.forEach((r, i) => {
		console.log(`${i + 1}. ${r.employee.name} (${r.employee.code})`);
		console.log(`   Work Date: ${r.workDate.toISOString().split('T')[0]}`);
		console.log(`   Expected: ${r.expectedStatus}, Actual: ${r.status}`);
		console.log(`   Discrepancy: ${r.isDiscrepancy}`);
		console.log('');
	});

	await prisma.$disconnect();
}

checkAttendance();
