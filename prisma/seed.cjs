/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("demo1234", 12);
  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      email: "demo@example.com",
      name: "Demo User",
      passwordHash,
    },
  });

  await prisma.personalInfo.upsert({
    where: { userId: user.id },
    update: {
      rawSummary: "Product-minded engineer focused on shipping reliable software.",
      locationCity: "Remote",
    },
    create: {
      userId: user.id,
      rawSummary: "Product-minded engineer focused on shipping reliable software.",
      locationCity: "Remote",
      linkedinUrl: "https://linkedin.com",
    },
  });

  const existingJobs = await prisma.workExperience.count({ where: { userId: user.id } });
  if (existingJobs === 0) {
    await prisma.workExperience.create({
      data: {
        userId: user.id,
        jobTitle: "Software Engineer",
        company: "Example Corp",
        location: "Remote",
        employmentType: "full-time",
        isCurrent: true,
        bullets: [
          "Shipped features used by 10k+ users; reduced error rate by 15%.",
          "Partnered with design on accessible UI patterns.",
        ],
        displayOrder: 0,
      },
    });
  }

  const skillCount = await prisma.skill.count({ where: { userId: user.id } });
  if (skillCount === 0) {
    await prisma.skill.createMany({
      data: [
        { userId: user.id, name: "TypeScript", category: "languages" },
        { userId: user.id, name: "React", category: "frameworks" },
        { userId: user.id, name: "PostgreSQL", category: "databases" },
      ],
    });
  }

  console.log("Seed OK — demo@example.com / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
