import { z } from 'zod';

// Lean Canvas schema — 9 required fields
export const canvasSchema = z.object({
  problem: z.string(),
  solution: z.string(),
  unique_value: z.string(),
  unfair_advantage: z.string(),
  customer_segments: z.string(),
  key_metrics: z.string(),
  channels: z.string(),
  cost_structure: z.string(),
  revenue_streams: z.string(),
});

// Customer Personas schema — array of 3 personas
export const personasSchema = z.object({
  personas: z.array(z.object({
    name: z.string(),
    age: z.number(),
    occupation: z.string(),
    pain_points: z.string(),
    goals: z.string(),
    behavior: z.string(),
    quote: z.string().optional(),
  }))
});

// Validation & Market Readiness schema
export const validationSchema = z.object({
  analysis: z.string(),
  validation_score: z.number().min(0).max(100),
  readiness_score: z.number().min(0).max(100),
  competitors: z.array(z.string()),
  risks: z.array(z.string()),
  strengths: z.array(z.string()),
  recommendations: z.array(z.string()),
  category_scores: z.object({
    market_opportunity: z.number().min(0).max(100),
    problem_solution_fit: z.number().min(0).max(100),
    competitive_position: z.number().min(0).max(100),
    founder_market_fit: z.number().min(0).max(100),
    execution_readiness: z.number().min(0).max(100),
  }).optional(),
});

// 5V Framework schema
export const fiveVSchema = z.object({
  v1_vision: z.object({ content: z.string(), score: z.number().min(0).max(100) }),
  v2_value: z.object({ content: z.string(), score: z.number().min(0).max(100) }),
  v3_viability: z.object({ content: z.string(), score: z.number().min(0).max(100) }),
  v4_velocity: z.object({ content: z.string(), score: z.number().min(0).max(100) }),
  v5_victory: z.object({ content: z.string(), score: z.number().min(0).max(100) }),
  overall_score: z.number().min(0).max(100),
  overall_label: z.string(),
  summary: z.string(),
});

// Pitch deck slides schema
export const pitchDeckSchema = z.object({
  slides: z.array(z.object({
    title: z.string(),
    content: z.string(),
  })),
});

export type CanvasData = z.infer<typeof canvasSchema>;
export type PersonasData = z.infer<typeof personasSchema>;
export type ValidationData = z.infer<typeof validationSchema>;
export type FiveVData = z.infer<typeof fiveVSchema>;
export type PitchDeckData = z.infer<typeof pitchDeckSchema>;
