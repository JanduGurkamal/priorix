import { prisma } from "../src/lib/prisma";

async function main() {
  const users = await prisma.user.findMany({ select: { id: true, email: true, name: true } });
  const taskCount = await prisma.task.count();
  const categoryCount = await prisma.category.count();
  console.log("DATABASE_URL:", process.env.DATABASE_URL);
  console.log("Users:", users);
  console.log("Tasks:", taskCount, "Categories:", categoryCount);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
