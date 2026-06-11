"use server";
/**
 * modules/ai/actions.ts
 *
 * Gemini AI generation server actions.
 * Called by: modules/admin/actions.ts (AI V1 on approval, AI V2 on workbook review)
 *            modules/user/components/VentureBuilderClient.tsx (direct AI Generate)
 *            app/(platform)/user/ai-cofounder/page.tsx (chat)
 *
 * Functions:
 *   generateVentureContentAction(ventureId, type, ventureData)
 *   sendAIChatMessageAction(persona, message, history)
 *   getChatHistoryAction(persona)
 */
import { auth } from '@clerk/nextjs/server';
import { generateText, generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { supabase } from '@/lib/db/supabase';
import { canvasSchema, personasSchema, validationSchema, fiveVSchema, pitchDeckSchema } from './schemas';
import {
  buildVentureContext,
  CANVAS_PROMPT,
  PERSONAS_PROMPT,
  VALIDATION_PROMPT,
  BUSINESS_MODEL_PROMPT,
  GTM_PROMPT,
  FIVE_V_PROMPT,
  FIVE_V_RESCORE_PROMPT,
  PITCH_DECK_PROMPT,
  PERSONA_SYSTEM_PROMPTS,
} from './prompts';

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

  // If ventureData is not provided, fetch it from DB
  let vData = ventureData;
  if (!vData) {
    const { data: fullVenture } = await supabase
      .from('ventures')
      .select('*')
      .eq('id', ventureId)
      .single();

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

  const context = buildVentureContext(vData);

  try {
    if (type === 'canvas') {
      const { object } = await generateObject({
        model: google('gemini-2.5-flash'),
        schema: canvasSchema,
        prompt: CANVAS_PROMPT(context),
      });
      const { data: v } = await supabase.from('ventures').select('lean_canvas').eq('id', ventureId).single();
      const currentCanvas = v?.lean_canvas || {};
      const { validation_analysis, five_v, pitch_inputs, pitch_deck, ...rest } = currentCanvas;
      await supabase.from('ventures').update({
        lean_canvas: { ...object, ...(validation_analysis ? { validation_analysis } : {}), ...(five_v ? { five_v } : {}), ...(pitch_inputs ? { pitch_inputs } : {}), ...(pitch_deck ? { pitch_deck } : {}) },
      }).eq('id', ventureId);
      return { success: true, data: object };
    }

    if (type === 'personas') {
      const { object } = await generateObject({
        model: google('gemini-2.5-flash'),
        schema: personasSchema,
        prompt: PERSONAS_PROMPT(context),
      });
      await supabase.from('ventures').update({ personas: object.personas }).eq('id', ventureId);
      return { success: true, data: object.personas };
    }

    if (type === 'validation') {
      const { object } = await generateObject({
        model: google('gemini-2.5-flash'),
        schema: validationSchema,
        prompt: VALIDATION_PROMPT(context),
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
        prompt: BUSINESS_MODEL_PROMPT(context),
      });
      await supabase.from('ventures').update({ business_model: text }).eq('id', ventureId);
      return { success: true, data: text };
    }

    if (type === 'gtm') {
      const { text } = await generateText({
        model: google('gemini-2.5-flash'),
        prompt: GTM_PROMPT(context),
      });
      await supabase.from('ventures').update({ gtm: text }).eq('id', ventureId);
      return { success: true, data: text };
    }

    if (type === 'five_v') {
      const { object } = await generateObject({
        model: google('gemini-2.5-flash'),
        schema: fiveVSchema,
        prompt: FIVE_V_PROMPT(context),
      });
      const { data: v } = await supabase.from('ventures').select('lean_canvas').eq('id', ventureId).single();
      const currentCanvas = v?.lean_canvas || {};
      await supabase.from('ventures').update({
        lean_canvas: { ...currentCanvas, five_v: object },
      }).eq('id', ventureId);
      return { success: true, data: object };
    }

    if (type === 'five_v_rescore') {
      const fiveV = vData?.lean_canvas?.five_v || ventureData?.lean_canvas?.five_v;
      const contentStr = fiveV ? JSON.stringify(fiveV, null, 2) : '';
      const { object } = await generateObject({
        model: google('gemini-2.5-flash'),
        schema: fiveVSchema,
        prompt: FIVE_V_RESCORE_PROMPT(context, contentStr),
      });
      const merged = fiveV ? {
        ...object,
        v1_vision: { ...object.v1_vision, content: fiveV.v1_vision?.content || object.v1_vision.content },
        v2_value: { ...object.v2_value, content: fiveV.v2_value?.content || object.v2_value.content },
        v3_viability: { ...object.v3_viability, content: fiveV.v3_viability?.content || object.v3_viability.content },
        v4_velocity: { ...object.v4_velocity, content: fiveV.v4_velocity?.content || object.v4_velocity.content },
        v5_victory: { ...object.v5_victory, content: fiveV.v5_victory?.content || object.v5_victory.content },
      } : object;
      const { data: v } = await supabase.from('ventures').select('lean_canvas').eq('id', ventureId).single();
      const currentCanvas = v?.lean_canvas || {};
      await supabase.from('ventures').update({
        lean_canvas: { ...currentCanvas, five_v: merged },
      }).eq('id', ventureId);
      return { success: true, data: merged };
    }

    if (type === 'pitch_deck') {
      const inputs = ventureData?.pitch_inputs || {};
      const { object } = await generateObject({
        model: google('gemini-2.5-flash'),
        schema: pitchDeckSchema,
        prompt: PITCH_DECK_PROMPT(inputs),
      });
      const { data: v } = await supabase.from('ventures').select('lean_canvas').eq('id', ventureId).single();
      const currentCanvas = v?.lean_canvas || {};
      await supabase.from('ventures').update({
        lean_canvas: {
          ...currentCanvas,
          pitch_inputs: inputs,
          pitch_deck: object,
        },
      }).eq('id', ventureId);
      return { success: true, data: object };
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

  const systemPromptFn = PERSONA_SYSTEM_PROMPTS[persona] || PERSONA_SYSTEM_PROMPTS['product'];
  const systemPrompt = systemPromptFn(ventureContext);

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
