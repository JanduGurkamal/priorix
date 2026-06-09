import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function main() {
  const email = process.argv[2] ?? "gurkamal.jandu@outlook.com";
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      tasks: { take: 5 },
      categories: true,
    },
  });
  console.log("DATABASE_URL:", process.env.DATABASE_URL);
  if (!user) {
    console.log("User not found:", email);
    return;
  }
  console.log("User:", user.id, user.name);
  console.log("Categories:", user.categories.length);
  console.log("Tasks:", await prisma.task.count({ where: { userId: user.id } }));
  console.log("Sample tasks:", user.tasks.map((t) => ({ title: t.title, status: t.status })));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
