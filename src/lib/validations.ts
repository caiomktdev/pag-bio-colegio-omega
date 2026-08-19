import { z } from "zod";

const httpUrl = z
  .string()
  .trim()
  .min(1, "Informe a URL")
  .refine((value) => {
    if (value.startsWith("/") && !value.startsWith("//")) return true;
    try {
      const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "URL inválida");

export const loginSchema = z.object({
  email: z.string().trim().email("E-mail inválido"),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres"),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome").max(80),
  description: z.string().trim().max(220).nullable(),
  tagline: z.string().trim().max(120).nullable(),
  image_alt: z.string().trim().max(120).nullable(),
  logo_url: z.string().nullable(),
  avatar_url: z.string().nullable(),
  favicon_url: z.string().nullable(),
  og_image_url: z.string().nullable(),
});

export const linkSchema = z.object({
  title: z.string().trim().min(2, "Informe o título").max(80),
  description: z.string().trim().max(160).nullable(),
  url: httpUrl,
  icon: z.string().min(1),
  image_url: z.string().nullable(),
  type: z.enum(["default", "featured", "whatsapp", "external"]),
  is_active: z.boolean(),
});

export const socialSchema = z.object({
  id: z.string().uuid(),
  url: z.string().trim(),
  is_active: z.boolean(),
  position: z.number().int(),
});

export const settingsSchema = z.object({
  primary_color: z.string().regex(/^#([0-9a-fA-F]{6})$/, "Cor inválida"),
  secondary_color: z.string().regex(/^#([0-9a-fA-F]{6})$/, "Cor inválida"),
  text_color: z.string().regex(/^#([0-9a-fA-F]{6})$/, "Cor inválida"),
  card_radius: z.number().int().min(8).max(40),
  background_intensity: z.number().int().min(0).max(100),
  animation_intensity: z.number().int().min(0).max(100),
  background_animation: z.boolean(),
  animation_speed: z.enum(["slow", "normal", "fast"]),
  particles_enabled: z.boolean(),
  parallax_enabled: z.boolean(),
});

export const clickSchema = z.object({
  linkId: z.string().uuid().optional(),
  socialId: z.string().uuid().optional(),
  device: z.enum(["mobile", "tablet", "desktop"]).optional(),
});
