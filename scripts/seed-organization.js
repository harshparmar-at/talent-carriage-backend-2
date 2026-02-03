const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const organizationData = [
    {
        code: '001',
        name: 'KVG',
    },
    {
        code: '002',
        name: 'Kich',
    },
]

async function seedOrganization() {
  try {
    console.log('Starting to seed organization table...');

    // Clear existing data (optional - comment out if you want to keep existing data)
    // const deleteCount = await prisma.organization.deleteMany({});
    // console.log(`Deleted ${deleteCount.count} existing records`);

    // Insert data from staticData.ts
    let successCount = 0;
    let errorCount = 0;

    for (const record of organizationData) {
      try {
        await prisma.organization.create({
          data: {
            code: record.code,
            name: record.name,
          },
        });
        successCount++;
        console.log(`✓ Inserted record for organization ${record.code} - ${record.name}`);
      } catch (error) {
        errorCount++;
        console.error(`✗ Failed to insert record for organization ${record.code}:`, error.message);
      }
    }

    console.log('\n=== Seeding Summary ===');
    console.log(`Total records processed: ${organizationData.length}`);
    console.log(`Successfully inserted: ${successCount}`);
    console.log(`Failed: ${errorCount}`);
    console.log('======================\n');

  } catch (error) {
    console.error('Error seeding organization table:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedOrganization()
  .then(() => {
    console.log('Seeding completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });