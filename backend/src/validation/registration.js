import { z } from 'zod';
import { AppError } from '../utils/AppError.js';

const registration = z.object({
  username: z
    .string()
    .min(3, 'Use at least 3 characters')
    .max(30, 'Use at most 30 characters')
    .regex(/^[A-Za-z0-9_-]+$/, 'Use only A-Z, a-z, digits, underscores and hyphens'),
  password: z
    .string()
    .refine((value) => value.isWellFormed(), 'Invalid password encoding')
    .refine((value) => {
      const length = [...value].length;
      return length >= 8 && length <= 128;
    }, 'Use 8 to 128 characters')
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
