import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db/supabase';
import { auth, clerkClient } from '@clerk/nextjs/server';

export async function GET() {
  try {
    // 1. Authenticate the Admin via Clerk
    const session = await auth();
    const userId = session?.userId;
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Optional: Verify the user has the 'admin' role in Clerk or Supabase
    // const user = await clerkClient.users.getUser(userId);
    // if (user.publicMetadata.role !== 'admin') throw new Error('Forbidden');

    // 2. Fetch applications securely via Service Role
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .order('submitted_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ success: true, applications: data });

  } catch (error) {
    console.error("Failed to fetch applications:", error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
