import { z } from 'zod'
export const environment = z.object({
  DATABASE_URL: z
    .url({ protocol: /^postgres(ql)?$/ })
    .refine((value) => URL.canParse(value) && Boolean(new URL(value).hostname)),
  FRONTEND_URL: z
    .url({ protocol: /^https?$/ })
    .refine(
      (value) => URL.canParse(value) && new URL(value).origin === value,
      'Expected an origin without a path',
    ),
  BETTER_AUTH_SECRET: z.string().trim().min(32),
  BETTER_AUTH_URL: z
    .url({ protocol: /^https?$/ })
    .refine(
      (value) => URL.canParse(value) && new URL(value).origin === value,
      'Expected an origin without a path',
    ),
  PORT: z.coerce.number().int().min(1).max(65535),
})
