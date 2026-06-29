const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function createDefaultUser() {
  try {
    // Check if user exists
    let user = await prisma.user.findUnique({
      where: { email: "lawyer@courtrules.in" },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: "Default Lawyer",
          email: "lawyer@courtrules.in",
          password: "default-password",
          role: "LAWYER",
        },
      });
      console.log("✅ Created default user:", user.id);
    } else {
      console.log("✅ Default user already exists:", user.id);
    }

    return user.id;
  } catch (error) {
    console.error("❌ Error creating default user:", error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createDefaultUser().then(userId => {
  console.log("Default user ID:", userId);
  process.exit(0);
});
