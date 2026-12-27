import { z } from 'zod'

export const updateUserSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
})
export type UpdateUserDto = z.infer<typeof updateUserSchema>
