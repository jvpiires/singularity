import {z} from "zod";

export const createPostSchema = z.object({
  body: z.object({
    title: z.string({
      error: "O título é obrigatório"
    }).min(3, "O título deve ter pelo menos 3 caracteres"),
    content: z.string({
      error: "O conteúdo é obrigatório"
    }).min(10, "O conteúdo deve ter pelo menos 10 caracteres"),
  }),
});

export const updatePostSchema = z.object({
  body: z.object({
    title: z.string().min(3, "O título deve ter pelo menos 3 caracteres").optional(),
    content: z.string().min(10, "O conteúdo deve ter pelo menos 10 caracteres").optional(),
  }),
  params: z.object({
    id: z.string().regex(/^\d+$/, "O ID do post deve ser um número."),
  }),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
