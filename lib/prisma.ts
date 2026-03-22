import { PrismaClient } from '@prisma/client'
import path from 'path'

declare global {
    var prisma: PrismaClient | undefined
  }
  
  const databaseUrl = process.env.DATABASE_URL?.replace(
    'file:./prisma/database.db',
    `file:${path.join(process.cwd(), 'prisma/database.db')}`
  )
  
  export const prisma =
    global.prisma ||
    new PrismaClient({
      log: ['query'],
      datasources: {
        db: {
          url: databaseUrl,
        },
      },
    })
  
  if (process.env.NODE_ENV !== 'production') global.prisma = prisma