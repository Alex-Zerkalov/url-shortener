import { z } from 'zod';
import { AppError } from '../utils/AppError.js';

const registration = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'Username is required')
    .refine((name) => !name.includes('\0') && name.isWellFormed(), 'Invalid username'),
  password: z
    .string()
    .refine((value) => value.isWellFormed(), 'Invalid password encoding')
    .refine((value) => [...value].length >= 8, 'Use at least 8 characters')
    .regex(/\p{Nd}/u, 'Include a digit')
    .regex(/\p{Lu}/u, 'Include an uppercase letter')
    .regex(/\p{Ll}/u, 'Include a lowercase letter'),
});

export function parseRegistration(body) {
  const result = registration.safeParse(body);
  if (!result.success) {
    throw AppError.badRequest(
      'Invalid registration data',
      z.flattenError(result.error).fieldErrors,
    );
  }
  return result.data;
}
