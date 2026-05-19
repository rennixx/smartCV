import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const templates = [
  {
    slug: "fresh-graduate",
    name: "Fresh Graduate",
    description: "Education-focused template for students and new graduates.",
  },
  {
    slug: "professional",
    name: "Professional",
    description: "Balanced template for experienced office and technical roles.",
  },
  {
    slug: "skilled-worker",
    name: "Skilled Worker",
    description: "Practical template for frontline and operational roles.",
  },
];

async function main() {
  for (const template of templates) {
    await prisma.template.upsert({
      where: { slug: template.slug },
      update: {
        name: template.name,
        description: template.description,
        isActive: true,
      },
      create: {
        slug: template.slug,
        name: template.name,
        description: template.description,
        isActive: true,
      },
    });
  }

  console.log(`Seeded ${templates.length} CV templates.`);
}

main()
  .catch((error) => {
    console.error("Template seeding failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
