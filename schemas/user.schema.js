
import z from 'zod'

const UserSchema = z.object({
  username: z.string().min(3).max(30),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Must contain at least one number')
})

export const validateUser = (data) => {
  return UserSchema.safeParse(data)
}