import { z } from 'zod';

// Ті самі правила, що й на сервері: помилку видно до відправлення форми.
export const registerSchema = z
  .object({
    username: z
      .string()
      .min(1, 'Enter a username')
      .min(3, 'Use at least 3 characters')
      .max(30, 'Use 30 characters or fewer')
      .regex(/^[A-Za-z0-9_-]+$/, 'Use only Latin letters, digits, "-" and "_"'),
    password: z
      .string()
      .min(1, 'Enter a password')
      .min(8, 'Use at least 8 characters')
      .max(128, 'Use 128 characters or fewer')
      .regex(/[a-z]/, 'Add a lowercase letter')
      .regex(/[A-Z]/, 'Add an uppercase letter')
      .regex(/[0-9]/, 'Add a digit'),
    repeatPassword: z.string().min(1, 'Repeat the password'),
  })
  .refine((data) => data.password === data.repeatPassword, {
    path: ['repeatPassword'],
    message: 'The passwords are different',
    // Збіг перевіряємо й тоді, коли в інших полях ще є помилки.
    when: ({ value }) => Boolean(value?.password && value?.repeatPassword),
  });

export const loginSchema = z.object({
  username: z.string().min(1, 'Enter a username'),
  password: z.string().min(1, 'Enter a password'),
});

export const createLinkSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, 'Paste a URL')
    .max(2048, 'This URL is too long')
    .refine(
      (value) => value === '' || (/^https?:\/\//i.test(value) && URL.canParse(value)),
      'Enter a full URL that starts with http:// or https://',
    ),
  expiresInDays: z.coerce.number(),
});
