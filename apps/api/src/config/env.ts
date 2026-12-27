import { z } from 'zod'
export const environment = z.object({
  DATABASE_URL: z
    .url({ protocol: /^postgres(ql)?$/ })
    .refine((value) => Boolean(new URL(value).hostname)),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
})
