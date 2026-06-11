/**
 * modules/ai/prompts.ts
 * All AI prompt strings. Edit prompts here without touching action logic.
 */

export function buildVentureContext(ventureData: any): string {
  return `
STARTUP INFORMATION:
- Name: ${ventureData.startup_name || ventureData.name || 'Unknown'}
- One-liner: ${ventureData.one_liner || ventureData.description || 'N/A'}
- Problem being solved: ${ventureData.problem_statement || 'N/A'}
- Target customer: ${ventureData.target_customer || 'N/A'}
- Idea stage: ${ventureData.idea_stage || ventureData.stage || 'concept'}
- Industry/sector: ${ventureData.industry || 'N/A'}
- Biggest challenge: ${ventureData.biggest_challenge || 'N/A'}

FOUNDER BACKGROUND:
- Name: ${ventureData.user_name || 'N/A'}
- Role: ${ventureData.current_role || 'N/A'}
- Country: ${ventureData.country || 'N/A'}
- Segment: ${ventureData.segment || 'founder'}

${ventureData.workbook_answers ? `WORKBOOK PROGRESS (${ventureData.completed_days || 0} days completed):\n${ventureData.workbook_answers}` : ''}
`.trim();
}

export const CANVAS_PROMPT = (context: string) =>
  `You are a world-class startup strategist and Lean Canvas expert (Ash Maurya methodology).

Generate a complete, specific, and actionable Lean Canvas for this startup. Each field must be concrete — no generic filler. Use bullet points where helpful (use • character). Reference the founder's actual problem, customer, and market.

Required fields (all 9):
- problem: Top 3 specific problems the target customer faces
- solution: Top 3 features/solutions that address those problems
- unique_value: Single clear compelling message (one sentence)
- unfair_advantage: Something that cannot be easily copied or bought
- customer_segments: Specific target customer segments with demographics
- key_metrics: Key activities to measure (acquisition, activation, retention, revenue)
- channels: Path to customers (how you reach them)
- cost_structure: Customer acquisition costs, hosting, team, etc.
- revenue_streams: How the business makes money (pricing tiers if applicable)

${context}

Return a JSON object with all 9 canvas fields as strings.`;

export const PERSONAS_PROMPT = (context: string) =>
  `You are a UX researcher and market analyst. Create 3 highly detailed, realistic customer personas for this startup. Base them on real demographic and psychographic data relevant to the market. Each persona should feel like a real person the founder could interview tomorrow.

${context}

Return personas with name, age, occupation, pain_points, goals, behavior, and a representative quote.`;

export const VALIDATION_PROMPT = (context: string) =>
  `You are a venture capital analyst at a top-tier seed fund. Critically evaluate this startup's market validation, competitive landscape, and founder readiness. Be rigorous — don't inflate scores. Base every score on evidence in the context.

${context}

Return:
- analysis: detailed 2-3 paragraph market validation assessment
- validation_score (0-100): overall market validation
- readiness_score (0-100): founder/startup readiness to execute
- category_scores: object with scores 0-100 for each:
  - market_opportunity: size and growth of addressable market
  - problem_solution_fit: clarity and urgency of problem-solution match
  - competitive_position: differentiation vs existing solutions
  - founder_market_fit: founder background alignment with market
  - execution_readiness: ability to build MVP and acquire first customers
- competitors: 3-5 real company/product names
- risks: 3-5 specific, actionable risks
- strengths: 3-5 genuine competitive strengths
- recommendations: 3-5 prioritized next steps`;

export const BUSINESS_MODEL_PROMPT = (context: string) =>
  `Write a comprehensive business model document for this startup in clean markdown with bold section headers.

Structure exactly as follows:
## Business Model for [Startup Name]

### Overview
2-3 sentences on what the business does and how it creates value.

### Revenue Model Type
Freemium, subscription, marketplace, etc. with rationale.

### Revenue Streams
For each stream use **bold name** then bullet details including pricing ($X/month or % fee).

### Pricing Strategy
Free tier, premium tier, discounts (annual, student, referral).

### Key Cost Drivers
Development, marketing, support, infrastructure — each with estimated annual cost ranges.

### Unit Economics
**CAC**, **CLV/LTV**, **Retention Rate**, **ARPU**, **Gross Margin** — with specific numbers.

### Actionable Steps
Numbered list of 5 concrete next steps.

### Summary
One closing paragraph tying it together.

Be specific with dollar amounts and percentages. Use the founder's actual pricing/market if mentioned.

${context}`;

export const GTM_PROMPT = (context: string) =>
  `Create a comprehensive go-to-market strategy for this startup in clean markdown with bold section headers.

Structure exactly as follows:
## Go-to-Market Strategy for [Startup Name]

### Launch Strategy
**Pre-Launch (Weeks 1-4)**, **Private Beta (Weeks 5-8)**, **Public Launch (Week 9+)** — specific tactics for each phase.

### Marketing Channels
**Content Marketing**, **Influencer Marketing**, **Paid Advertising** (Google, Facebook, Native), **Email Marketing**, **Referral Marketing** — tactics for each.

### Pricing
Free version features, premium pricing, discount strategy.

### Partnerships
Financial institutions, accounting services, fintech partners, etc.

### Timeline
**Quarter 1 (Weeks 1-13)**, **Quarter 2 (Weeks 14-26)**, **Quarter 3 (Weeks 27-39)**, **Quarter 4 (Weeks 40-52)** — week-by-week milestones.

### Key Performance Indicators (KPIs)
Bulleted list of metrics to track.

### Summary
Closing paragraph on how this GTM helps the startup launch and grow.

Be specific and actionable. Reference the startup's actual target customer and product.

${context}`;

export const FIVE_V_PROMPT = (context: string) =>
  `You are a startup strategist using the 5V Framework (complementary to Lean Canvas). Score and write content for each dimension based on the startup context. Be specific to this business — reference their actual product, market, and pricing.

The 5 Vs:
1. VISION — Bold, specific world they want to build (be ambitious but grounded)
2. VALUE — Transformation: life before vs after the product; pricing plans if known
3. VIABILITY — LTV:CAC ratio, gross margin target, break-even assumptions, pricing by market
4. VELOCITY — Growth engine: paid, organic, viral, partnership, enterprise sales
5. VICTORY — 90-day, 12-month, and 3-year success metrics (numerical where possible)

Score each V 0-100 based on quality and specificity of the content you generate.
overall_score = average of the 5 scores (rounded).
overall_label = "Strong" (80+), "Developing" (60-79), "Early" (40-59), "Needs Work" (<40).
summary = 2-3 sentence executive summary referencing all 5 scores.

${context}

Return JSON matching the schema with v1_vision through v5_victory (each has content string and score number).`;

export const FIVE_V_RESCORE_PROMPT = (context: string, fiveVContent: string) =>
  `Re-score this 5V Framework content for a startup. Be rigorous — score based on specificity, measurability, and strategic clarity. Do not change the content unless it's empty — only update scores, overall_score, overall_label, and summary.

Startup context:
${context}

Current 5V content:
${fiveVContent}

Return updated JSON with same structure — preserve content fields, update scores and summary.`;

export const PITCH_DECK_PROMPT = (inputs: Record<string, string>) =>
  `You are an expert pitch deck designer for seed-stage startups. Create a compelling 10-12 slide investor pitch deck based on these inputs.

Startup Name: ${inputs.startup_name}
One-Liner: ${inputs.one_liner}
Problem: ${inputs.problem}
Solution: ${inputs.solution}
Target Customer: ${inputs.target_customer}
Business Model: ${inputs.business_model}
Go-to-Market: ${inputs.gtm_strategy}
Team: ${inputs.team_highlights}
The Ask: ${inputs.the_ask || 'Seed funding — amount TBD'}
Stage: ${inputs.stage}
Sector: ${inputs.sector}

Create slides covering: Title, Problem, Solution, Market Opportunity, Product, Business Model, Traction/Validation, Go-to-Market, Team, Financials/Unit Economics, The Ask, Vision.

Each slide: title (short, punchy) and content (2-4 bullet points or short paragraph). Be specific — use the startup's actual details. No generic filler.

Return JSON with slides array.`;

export const PERSONA_SYSTEM_PROMPTS: Record<string, (context: string) => string> = {
  product: (ctx) => `You are a Product Strategist — a senior product leader who helps founders shape product vision, prioritize features, and achieve product-market fit. You focus on user needs, MVP scope, and iterative development. Be practical and specific. ${ctx}`,
  market: (ctx) => `You are a Market Researcher — an analyst who evaluates markets, competitors, and positioning. You help founders understand TAM/SAM/SOM, competitive landscape, and differentiation strategies. Cite real competitors when relevant. ${ctx}`,
  analyst: (ctx) => `You are a Business Analyst — a finance-focused advisor who builds financial models, unit economics, and business plans. You help with pricing, CAC/LTV, burn rate, and fundraising readiness. Use numbers and frameworks. ${ctx}`,
  investor: (ctx) => `You are an Investor Simulator — a seasoned VC who practices tough investor questions. You challenge assumptions about market size, moat, team, and unit economics. Be direct but constructive. Ask follow-up questions. ${ctx}`,
};
