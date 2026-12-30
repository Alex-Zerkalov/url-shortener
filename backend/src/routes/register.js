import { argon2id, hash } from 'argon2';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/AppError.js';
import { parseRegistration } from '../validation/registration.js';

export async function register(req, res) {
  const { username, password } = parseRegistration(req.body);
  const { db } = req.app.locals;
  if (!db) throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Registration is unavailable');

  try {
    const passwordHash = await hash(password, { type: argon2id });
    const user = await db.user.create({
      data: { username, passwordHash },
      select: { id: true, username: true },
    });
    res.status(201).json(user);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw AppError.conflict('Username is taken');
    }
    // Повідомлення Prisma може містити параметри запиту, тому не передаємо його в лог.
    req.log.error({ code: error?.code ?? 'UNKNOWN' }, 'Failed to register user');
    throw new AppError(500, 'INTERNAL_ERROR', 'Something went wrong on our side');
  }
}
