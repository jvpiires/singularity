// =================================================================
// Schemas de Validação para Usuário 
// Criterios de validação para criação e login de usuários.
// Caso precise alterar as regras de validação, faça aqui!
// =================================================================

import { profile } from "console";
import { z } from "zod";

export const createUserSchema = z.object({
  body: z.object({
    name: z.string({ error: "O nome é obrigatório" }).min(3, "O nome deve ter pelo menos 3 caracteres"),
    email: z.email({ error: "O email é obrigatório" }),
    password: z.string({ error: "A senha é obrigatória" }).min(6, "A senha deve ter pelo menos 6 caracteres"),
    passwordConfirmation: z.string({ error: "A confirmação de senha é obrigatória" }),
  }).refine((data) => data.password === data.passwordConfirmation, {
    error: "As senhas não coincidem",
  }),
});

export const loginUserSchema = z.object({
  body: z.object({
    email: z.email({ error: "O email é obrigatório" }),
    password: z.string({ error: "A senha é obrigatória" }).min(5, "A senha deve ter pelo menos 5 caracteres"),
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    name: z.string().min(3, 'O nome deve ter no mínimo 3 caracteres').optional(),
    password: z.string().min(6, 'A nova senha deve ter no mínimo 6 caracteres').optional(),
    passwordConfirmation: z.string().optional(),
  })
  .refine(data => {
    if (data.password && !data.passwordConfirmation) {
      return false;
    }
    return true;
  }, {
    message: 'A confirmação de senha é obrigatória ao alterar a senha',
    path: ['passwordConfirmation'],
  })
  .refine(data => data.password === data.passwordConfirmation, {
    message: 'As senhas não correspondem',
    path: ['passwordConfirmation'],
  }),
});

// =================================================================
// TIPOS INFERIDOS (Tipagem Automática)
// =================================================================
// Usamos z.infer para criar tipos TypeScript a partir dos nossos schemas.
// Isso garante que nossos tipos e nossas regras de validação estejam sempre em sincronia!

export type CreateUserInput = z.infer<typeof createUserSchema>['body'];
export type LoginUserInput = z.infer<typeof loginUserSchema>['body'];
export type UpdateUserInput = z.infer<typeof updateUserSchema>['body'];