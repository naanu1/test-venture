import { NextResponse } from 'next/server';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clerkClient();
    const clerkUser = await client.users.getUser(userId);
    const email = clerkUser.emailAddresses[0]?.emailAddress || '';
    const fullName = `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim();

    const { error } = await supabase
      .from('users')
      .upsert({
        clerk_id: userId,
        email: email,
        full_name: fullName,
        role: 'admin',
        approval_status: 'approved'
      }, { onConflict: 'clerk_id' });

    if (error) {
      console.error('Error upserting admin role:', error);
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Admin setup API error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
