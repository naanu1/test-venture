/**
 * app/api/user/venture/route.ts
 * 
 * GET /api/user/venture
 * Returns the current user's venture data (used by client components that can't call server actions).
 */
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json(null, { status: 401 });

  const { data: user } = await supabase.from('users').select('id').eq('clerk_id', userId).single();
  if (!user) return NextResponse.json(null, { status: 404 });

  const { data: venture } = await supabase
    .from('ventures')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  return NextResponse.json(venture || null);
}
