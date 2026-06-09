import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function main() {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  console.log("Users:", users.length);
  for (const u of users) {
    console.log(`- ${u.email} (${u.name}) id=${u.id}`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
