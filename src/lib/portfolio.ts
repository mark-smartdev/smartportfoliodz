import { z } from "zod";
import portrait from "@/assets/developer.jpg";
import architecture from "@/assets/project-architecture.jpg";
import headphones from "@/assets/project-headphones.jpg";
export const themes = [
  { id: "ember", name: "DevFusion", label: "تقني · داكن" },
  { id: "sage", name: "Evergreen", label: "إبداعي · هادئ" },
  { id: "violet", name: "Neon Studio", label: "جريء · عصري" },
  { id: "mono", name: "Monochrome", label: "بسيط · أنيق" },
  { id: "light", name: "Clean Canvas", label: "مضيء · احترافي" },
] as const;
export const contentSchema = z.object({
  name: z.string().min(1).max(120),
  headline: z.string().max(200),
  bio: z.string().max(2000),
  about: z.string().max(3000),
  avatar: z.string().max(3000),
  email: z.string().max(254),
  location: z.string().max(150),
  github: z.string().max(500),
  linkedin: z.string().max(500),
  available: z.boolean(),
  skills: z.array(z.string().max(80)).max(30),
  years: z.string().max(10),
  projectCount: z.string().max(10),
  clients: z.string().max(10),
  services: z
    .array(
      z.object({
        title: z.string().max(120),
        description: z.string().max(1000),
        url: z.string().max(500),
      }),
    )
    .max(12)
    .default([]),
  testimonials: z
    .array(
      z.object({
        name: z.string().max(120),
        role: z.string().max(150),
        quote: z.string().max(1500),
      }),
    )
    .max(20)
    .default([]),
  sections: z.array(z.string()).max(10),
});
export type PortfolioContent = z.infer<typeof contentSchema>;
export const slugSchema = z
  .string()
  .regex(
    /^[a-z0-9][a-z0-9-]{2,62}$/,
    "الرابط من 3 إلى 63 حرفاً إنجليزياً صغيراً أو رقماً أو شرطة.",
  );
export const projectSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(150),
  summary: z.string().max(2000),
  image_url: z.string().max(3000),
  live_url: z.string().max(500),
  tags: z.array(z.string().max(80)).max(15),
});
export type Project = z.infer<typeof projectSchema>;
export const demoContent: PortfolioContent = {
  name: "Alex Morgan",
  headline: "Full-Stack Developer",
  bio: "I build exceptional digital experiences with modern technologies. Passionate about clean code, scalable solutions, and turning ideas into reality.",
  about:
    "I'm a passionate Full-Stack Developer with 6+ years of experience creating web applications that are fast, scalable, and user-friendly. I specialize in transforming complex problems into elegant solutions.",
  avatar: portrait,
  email: "",
  location: "San Francisco, CA",
  github: "",
  linkedin: "",
  available: true,
  skills: [
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
    "Tailwind CSS",
    "PostgreSQL",
    "Figma",
    "Docker",
  ],
  years: "6+",
  projectCount: "40+",
  clients: "25+",
  services: [
    {
      title: "Web Development",
      description: "Fast, thoughtful web experiences built around your business.",
      url: "",
    },
    {
      title: "Frontend Development",
      description: "Intuitive interfaces with a focus on craft and performance.",
      url: "",
    },
  ],
  testimonials: [],
  sections: ["about", "services", "projects", "skills", "contact"],
};
export const demoProjects: Project[] = [
  {
    id: "7fa0efde-4b42-4fd7-9c42-ea8c8129e400",
    title: "Forma — Architecture Studio",
    summary: "A thoughtful digital home for a modern architecture practice.",
    image_url: architecture,
    live_url: "",
    tags: ["Next.js", "Design", "Webflow"],
  },
  {
    id: "7fa0efde-4b42-4fd7-9c42-ea8c8129e401",
    title: "Aura — E-commerce Experience",
    summary: "An immersive storefront for beautifully designed everyday essentials.",
    image_url: headphones,
    live_url: "",
    tags: ["React", "Commerce", "UI/UX"],
  },
];
export function parseContent(value: unknown): PortfolioContent {
  const result = contentSchema.safeParse(value);
  return result.success ? result.data : demoContent;
}
export function safeLink(value: string): string | undefined {
  try {
    const u = new URL(value);
    return ["https:", "http:"].includes(u.protocol) ? u.href : undefined;
  } catch {
    return undefined;
  }
}
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
