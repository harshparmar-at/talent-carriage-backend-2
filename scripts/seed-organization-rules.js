const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const organizationRuleData = [
    {
      organizationId: "b3fdfed2-6ad3-4837-a1be-3111be719403",
      ruleId: '0b65c53c-b927-4ca7-8e4d-6b84baeda235',
      value: '15',
    },
    {
      organizationId: "89b63413-3b75-47b9-b53c-148f72e8dbf2",
      ruleId: '0b65c53c-b927-4ca7-8e4d-6b84baeda235',
      value: '15',
    },
]

async function seedOrganizationRules() {
  try {
    console.log('Starting to seed organization rules table...');

    // Clear existing data (optional - comment out if you want to keep existing data)
    // const deleteCount = await prisma.organizationRule.deleteMany({});
    // console.log(`Deleted ${deleteCount.count} existing records`);

    // Insert data from staticData.ts
    let successCount = 0;
    let errorCount = 0;

    for (const record of organizationRuleData) {
      try {
        await prisma.organizationRule.create({
          data: {
              organizationId: record.organizationId,
              ruleId: record.ruleId,
              value: record.value,
          },
        });
        successCount++;
        console.log(`✓ Inserted record for organization rule ${record.ruleId}`);
      } catch (error) {
        errorCount++;
        console.error(`✗ Failed to insert record for organization rule ${record.ruleId}:`, error.message);
      }
    }

    console.log('\n=== Seeding Summary ===');
    console.log(`Total records processed: ${organizationRuleData.length}`);
    console.log(`Successfully inserted: ${successCount}`);
    console.log(`Failed: ${errorCount}`);
    console.log('======================\n');

  } catch (error) {
    console.error('Error seeding organization rules table:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedOrganizationRules()
  .then(() => {
    console.log('Seeding completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });