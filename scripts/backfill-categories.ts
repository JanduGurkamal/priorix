import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { ensureDefaultCategory } from "../src/lib/db/workspace";

async function main() {
  const users = await prisma.user.findMany({ select: { id: true, email: true } });
  for (const user of users) {
    const count = await prisma.category.count({ where: { userId: user.id } });
    if (count === 0) {
      const id = await ensureDefaultCategory(user.id);
      console.log(`Created default category for ${user.email}: ${id}`);
    }
  }
  console.log("Done.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
