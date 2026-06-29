const { PrismaClient } = require("@prisma/client");
const sampleData = require("../seeds/sampleData");

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seeding...");

  const user = await prisma.user.upsert({
    where: { email: "lawyer@courtrules.in" },
    update: {
      name: "Default Lawyer",
      role: "LAWYER",
    },
    create: {
      name: "Default Lawyer",
      email: "lawyer@courtrules.in",
      password: "default-password",
      role: "LAWYER",
    },
  });

  console.log(`Default bookmark user ready: ${user.id}`);

  for (const act of sampleData.acts) {
    const { sections, ...actData } = act;

    const createdAct = await prisma.legalAct.upsert({
      where: { shortName: actData.shortName },
      update: {
        ...actData,
        sections: {
          deleteMany: {},
          create: sections,
        },
      },
      create: {
        ...actData,
        sections: {
          create: sections,
        },
      },
    });

    console.log(`Seeded: ${createdAct.name} (${sections.length} entries)`);
  }

  console.log("Database seeding completed!");
}

main()
  .catch((error) => {
    console.error("Error during seeding:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
