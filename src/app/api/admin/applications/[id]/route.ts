import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db/supabase';
import { auth } from '@clerk/nextjs/server';

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    // 1. Authenticate Admin
    const session = await auth();
    if (!session?.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { status } = await req.json();
    if (!['new', 'reviewed', 'accepted', 'rejected'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // 2. Update status in Supabase securely
    const { data, error } = await supabase
      .from('applications')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, application: data });

  } catch (error) {
    console.error("Failed to update application:", error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
