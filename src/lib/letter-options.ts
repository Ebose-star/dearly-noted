import { z } from "zod";

export const PAPERS = [
  { id: "parchment", label: "Aged Parchment", className: "paper-parchment" },
  { id: "lined", label: "Lined Notebook", className: "paper-lined" },
  { id: "floral", label: "Pressed Floral", className: "paper-floral" },
  { id: "charcoal", label: "Dark Charcoal", className: "paper-charcoal" },
] as const;

export const FONTS = [
  { id: "typewriter", label: "Vintage Typewriter", className: "letter-typewriter" },
  { id: "cursive", label: "Romantic Cursive", className: "letter-cursive" },
  { id: "serif", label: "Classic Serif", className: "letter-serif" },
] as const;

export const SEALS = [
  { id: "crimson", label: "Crimson Red", className: "seal-crimson" },
  { id: "gold", label: "Antique Gold", className: "seal-gold" },
  { id: "forest", label: "Forest Green", className: "seal-forest" },
  { id: "rose", label: "Dusty Rose", className: "seal-rose" },
] as const;

export type PaperId = (typeof PAPERS)[number]["id"];
export type FontId = (typeof FONTS)[number]["id"];
export type SealId = (typeof SEALS)[number]["id"];

const PAPER_IDS = PAPERS.map((p) => p.id) as [PaperId, ...PaperId[]];
const FONT_IDS = FONTS.map((f) => f.id) as [FontId, ...FontId[]];
const SEAL_IDS = SEALS.map((s) => s.id) as [SealId, ...SealId[]];

export const LIMITS = { name: 80, message: 4000, secret: 300 } as const;

export const letterInputSchema = z.object({
  recipient: z.string().trim().min(1).max(LIMITS.name),
  message: z.string().trim().min(1).max(LIMITS.message),
  sender: z.string().trim().min(1).max(LIMITS.name),
  paper: z.enum(PAPER_IDS),
  font: z.enum(FONT_IDS),
  seal: z.enum(SEAL_IDS),
  secret: z.string().trim().max(LIMITS.secret).optional(),
});

export type LetterInput = z.infer<typeof letterInputSchema>;

export type Letter = {
  id: string;
  recipient: string;
  message: string;
  sender: string;
  paper: PaperId;
  font: FontId;
  seal: SealId;
  secret: string | null;
  createdAt: string;
};

export const paperClass = (id: PaperId) =>
  PAPERS.find((p) => p.id === id)?.className ?? "paper-parchment";
export const fontClass = (id: FontId) =>
  FONTS.find((f) => f.id === id)?.className ?? "letter-typewriter";
export const sealClass = (id: SealId) =>
  SEALS.find((s) => s.id === id)?.className ?? "seal-crimson";

export const asPaper = (v: string): PaperId =>
  (PAPER_IDS as readonly string[]).includes(v) ? (v as PaperId) : "parchment";
export const asFont = (v: string): FontId =>
  (FONT_IDS as readonly string[]).includes(v) ? (v as FontId) : "typewriter";
export const asSeal = (v: string): SealId =>
  (SEAL_IDS as readonly string[]).includes(v) ? (v as SealId) : "crimson";
