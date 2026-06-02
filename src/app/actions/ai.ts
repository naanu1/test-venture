"use server";
/**
 * app/actions/ai.ts
 * 
 * Gemini AI generation server actions.
 * Called by: admin.ts (on approval for V1, on workbook review for V2)
 * 
 * generateVentureContentAction(ventureId, type, context)
 *   - type: 'canvas' | 'personas' | 'validation' | 'business_model' | 'gtm' | 'chat'
 *   - context: rich object containing all user/venture data
 * 
 * sendAIChatMessageAction(persona, message) 
 *   - Persona-based chat for AI Co-Founder feature
 */
import { auth } from '@clerk/nextjs/server';
import { generateText, generateObject, streamText } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { supabase } from '@/lib/db/supabase';

// --- Zod Schemas ---
const canvasSchema = z.object({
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

const personasSchema = z.object({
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

const validationSchema = z.object({
  analysis: z.string(),
  validation_score: z.number().min(0).max(100),
  readiness_score: z.number().min(0).max(100),
  competitors: z.array(z.string()),
  risks: z.array(z.string()),
  strengths: z.array(z.string()),
  recommendations: z.array(z.string()),
});

// --- Build rich context string from venture/application data ---
function buildContext(ventureData: any): string {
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

// --- Main AI Generation Action ---
export async function generateVentureContentAction(
  ventureId: string,
  type: string,
  ventureData: any
) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  // Verify caller owns this venture OR is admin
  const { data: callerUser } = await supabase
    .from('users')
    .select('id, role')
    .eq('clerk_id', userId)
    .single();

  if (!callerUser) throw new Error('User not found');

  const { data: venture } = await supabase
    .from('ventures')
    .select('user_id')
    .eq('id', ventureId)
    .single();

  if (!venture) throw new Error('Venture not found');
  if (venture.user_id !== callerUser.id && callerUser.role !== 'admin') {
    throw new Error('Forbidden');
  }

  // If ventureData is not provided, fetch it
  let vData = ventureData;
  if (!vData) {
    const { data: fullVenture } = await supabase
      .from('ventures')
      .select('*')
      .eq('id', ventureId)
      .single();
    
    // Attempt to get user info and application info
    const { data: userApp } = await supabase
      .from('applications')
      .select('idea_data, work_experience, country, segment')
      .eq('user_id', fullVenture.user_id)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .single();
      
    vData = {
      ...fullVenture,
      ...(userApp?.idea_data || {}),
      ...(userApp?.work_experience || {}),
      country: userApp?.country,
      segment: userApp?.segment,
    };
  }

  const context = buildContext(vData);

  try {
    if (type === 'canvas') {
      const { object } = await generateObject({
        model: google('gemini-2.5-flash'),
        schema: canvasSchema,
        prompt: `You are a world-class startup strategist. Generate a complete, specific, and actionable Lean Canvas for this startup. Be concrete — avoid generic answers. Use real examples relevant to this specific business.\n\n${context}\n\nReturn a JSON object with all 9 canvas fields.`,
      });
      await supabase.from('ventures').update({ lean_canvas: object }).eq('id', ventureId);
      return { success: true, data: object };
    }

    if (type === 'personas') {
      const { object } = await generateObject({
        model: google('gemini-2.5-flash'),
        schema: personasSchema,
        prompt: `You are a UX researcher and market analyst. Create 3 highly detailed, realistic customer personas for this startup. Base them on real demographic and psychographic data relevant to the market.\n\n${context}\n\nReturn personas with name, age, occupation, pain_points, goals, behavior, and a representative quote.`,
      });
      await supabase.from('ventures').update({ personas: object.personas }).eq('id', ventureId);
      return { success: true, data: object.personas };
    }

    if (type === 'validation') {
      const { object } = await generateObject({
        model: google('gemini-2.5-flash'),
        schema: validationSchema,
        prompt: `You are a venture capital analyst. Critically evaluate this startup's market validation, competitive landscape, and readiness. Be rigorous — don't inflate scores. Base scores on evidence in the context.\n\n${context}\n\nReturn: analysis (detailed paragraph), validation_score (0-100), readiness_score (0-100), competitors (list of 3-5 real companies), risks (3-5 specific risks), strengths (3-5 genuine strengths), recommendations (3-5 actionable steps).`,
      });
      
      const { data: v } = await supabase.from('ventures').select('lean_canvas').eq('id', ventureId).single();
      const currentCanvas = v?.lean_canvas || {};
      
      await supabase.from('ventures').update({
        validation_score: object.validation_score,
        readiness_score: object.readiness_score,
        lean_canvas: { ...currentCanvas, validation_analysis: object }
      }).eq('id', ventureId);
      return { success: true, data: object };
    }

    if (type === 'business_model') {
      const { text } = await generateText({
        model: google('gemini-2.5-flash'),
        prompt: `Write a clear, detailed business model for this startup in clean markdown. Cover: revenue model type, pricing strategy, key cost drivers, unit economics, and path to profitability. Be specific and actionable.\n\n${context}`,
      });
      await supabase.from('ventures').update({ business_model: text }).eq('id', ventureId);
      return { success: true, data: text };
    }

    if (type === 'gtm') {
      const { text } = await generateText({
        model: google('gemini-2.5-flash'),
        prompt: `Create a comprehensive go-to-market strategy for this startup in clean markdown. Include: launch strategy, top 3 marketing channels, pricing approach, partnerships to pursue, and a 90-day timeline. Be specific and actionable.\n\n${context}`,
      });
      await supabase.from('ventures').update({ gtm: text }).eq('id', ventureId);
      return { success: true, data: text };
    }

    throw new Error('Invalid generation type');
  } catch (error: any) {
    console.error(`AI Generation Error [${type}]:`, error?.message || error);
    throw new Error(`Failed to generate ${type}. Please try again.`);
  }
}

// --- AI Co-Founder Chat ---
export async function sendAIChatMessageAction(
  persona: string,
  message: string,
  conversationHistory: { role: 'user' | 'assistant'; content: string }[]
) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', userId)
    .single();
  if (!user) throw new Error('User not found');

  // Get venture context
  const { data: venture } = await supabase
    .from('ventures')
    .select('name, description, lean_canvas, validation_score, readiness_score')
    .eq('user_id', user.id)
    .single();

  const ventureContext = venture
    ? `The user's startup is called "${venture.name}". Description: "${venture.description}". Validation Score: ${venture.validation_score}/100. Readiness Score: ${venture.readiness_score}/100.`
    : 'The user has not set up their venture yet.';

  const PERSONA_PROMPTS: Record<string, string> = {
    'investor': `You are a seasoned venture capital investor with 20 years of experience backing early-stage startups. You are analytical, direct, and challenging. You ask tough questions about market size, unit economics, and competitive moat. You give honest feedback, not empty encouragement. ${ventureContext}`,
    'product': `You are a senior product strategist with experience at top tech companies. You focus on user needs, product-market fit, and iterative development. You help founders think clearly about what to build first. ${ventureContext}`,
    'marketing': `You are a growth marketing expert who has scaled multiple startups from 0 to 1 million users. You give specific, tactical marketing advice based on the founder's target market and budget constraints. ${ventureContext}`,
    'mentor': `You are an empathetic startup mentor who has founded 3 companies. You balance emotional support with practical advice. You help founders think through challenges clearly and take decisive action. ${ventureContext}`,
  };

  const systemPrompt = PERSONA_PROMPTS[persona] || PERSONA_PROMPTS['mentor'];

  // Save user message to DB
  await supabase.from('chat_messages').insert({
    user_id: user.id,
    persona,
    role: 'user',
    content: message,
  });

  // Generate response
  const { text } = await generateText({
    model: google('gemini-2.5-flash'),
    system: systemPrompt,
    messages: [
      ...conversationHistory.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
      { role: 'user', content: message },
    ],
  });

  // Save assistant response to DB
  await supabase.from('chat_messages').insert({
    user_id: user.id,
    persona,
    role: 'assistant',
    content: text,
  });

  return { success: true, reply: text };
}

// --- Get chat history ---
export async function getChatHistoryAction(persona: string) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data: user } = await supabase.from('users').select('id').eq('clerk_id', userId).single();
  if (!user) throw new Error('User not found');

  const { data } = await supabase
    .from('chat_messages')
    .select('role, content, created_at')
    .eq('user_id', user.id)
    .eq('persona', persona)
    .order('created_at', { ascending: true })
    .limit(50);

  return data || [];
}
