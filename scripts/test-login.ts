import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { hashPassword, verifyPassword } from "../src/lib/auth/password";

async function main() {
  const email = process.argv[2];
  const password = process.argv[3];

  if (!email || !password) {
    console.log("Usage: npx tsx scripts/test-login.ts <email> <password>");
    process.exit(1);
  }

  const normalized = email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email: normalized } });

  if (!user) {
    console.log("FAIL: User not found for email:", normalized);
    console.log("Registered emails:");
    const all = await prisma.user.findMany({ select: { email: true } });
    all.forEach((u) => console.log(" -", u.email));
    return;
  }

  const valid = await verifyPassword(password, user.passwordHash);
  console.log("User found:", user.id, user.name);
  console.log("Password valid:", valid);

  if (!valid) {
    // Test if hash is malformed
    console.log("Hash prefix:", user.passwordHash.slice(0, 7));
    console.log("Hash length:", user.passwordHash.length);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
