//packages\libs\prisma\index.ts

declare global {
  // Allow global `prismadb` to exist across hot reloads
  var prismadb: PrismaClient | undefined;
}

const prisma = globalThis.prismadb ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalThis.prismadb = prisma;
}

export default prisma;
