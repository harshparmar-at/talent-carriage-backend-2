const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const rulesData = [
    {
        name: 'earlyGraceMinutes',
        defaultValue: "15",
    },
    {
        name: 'lateGraceMinutes',
        defaultValue: "15",
    },
]

async function seedRules() {
  try {
    console.log('Starting to seed rules table...');

    // Clear existing data (optional - comment out if you want to keep existing data)
    // const deleteCount = await prisma.rule.deleteMany({});
    // console.log(`Deleted ${deleteCount.count} existing records`);

    // Insert data from staticData.ts
    let successCount = 0;
    let errorCount = 0;

    for (const record of rulesData) {
      try {
        await prisma.rule.create({
          data: {
              name: record.name,
              defaultValue: record.defaultValue,
          },
        });
        successCount++;
        console.log(`✓ Inserted record for rule ${record.name}`);
      } catch (error) {
        errorCount++;
        console.error(`✗ Failed to insert record for rule ${record.name}:`, error.message);
      }
    }

    console.log('\n=== Seeding Summary ===');
    console.log(`Total records processed: ${rulesData.length}`);
    console.log(`Successfully inserted: ${successCount}`);
    console.log(`Failed: ${errorCount}`);
    console.log('======================\n');

  } catch (error) {
    console.error('Error seeding rules table:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedRules()
  .then(() => {
    console.log('Seeding completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });