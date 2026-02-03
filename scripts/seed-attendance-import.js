const { PrismaClient } = require('@prisma/client');
const { attendanceData } = require('../src/attendance/application/use-case/process-attendance/staticData.ts');

const prisma = new PrismaClient();

async function seedAttendanceImport() {
  try {
    console.log('Starting to seed attendance_import table...');

    // Clear existing data (optional - comment out if you want to keep existing data)
    const deleteCount = await prisma.attendanceImport.deleteMany({});
    console.log(`Deleted ${deleteCount.count} existing records`);

    // Insert data from staticData.ts
    let successCount = 0;
    let errorCount = 0;

    for (const record of attendanceData) {
      try {
        await prisma.attendanceImport.create({
          data: {
            employeeId: record.employeeId,
            employeeName: record.employeeName,
            organizationId: record.organizationId,
            organizationName: record.organizationName,
            managerId: record.managerId,
            managerName: record.managerName,
            managerEmail: record.managerEmail,
            workDate: record.workDate,
            shiftType: record.shiftType,
            shiftStartTime: record.shiftStartTime,
            shiftEndTime: record.shiftEndTime,
            lateArrivalGraceMinutes: record.lateArrivalGraceMinutes,
            earlyDepartureGraceMinutes: record.earlyDepartureGraceMinutes,
            leaveRequestStatus: record.leaveRequestStatus,
            clockInTime: record.clockInTime,
            clockOutTime: record.clockOutTime,
            status: record.status,
            isAttendanceProcessed: false,
          },
        });
        successCount++;
        console.log(`✓ Inserted record for employee ${record.employeeId} - ${record.employeeName}`);
      } catch (error) {
        errorCount++;
        console.error(`✗ Failed to insert record for employee ${record.employeeId}:`, error.message);
      }
    }

    console.log('\n=== Seeding Summary ===');
    console.log(`Total records processed: ${attendanceData.length}`);
    console.log(`Successfully inserted: ${successCount}`);
    console.log(`Failed: ${errorCount}`);
    console.log('======================\n');

  } catch (error) {
    console.error('Error seeding attendance_import table:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedAttendanceImport()
  .then(() => {
    console.log('Seeding completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });
