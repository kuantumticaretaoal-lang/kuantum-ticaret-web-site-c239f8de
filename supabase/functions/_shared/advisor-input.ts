import { z } from "npm:zod@4.6.6";

// Client conversation turns cannot replace server instructions or invoke tools.
export const advisorInput = z.object({
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().min(1).max(4000),
  }).strict()).min(1).max(30),
  context: z.string().max(4000).optional(),
}).strict().refine((input) => input.messages.at(-1)?.role === "user", {
  message: "Son mesaj kullanıcı mesajı olmalı",
});