"use server";

import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { revalidatePath } from 'next/cache';

// Update venture fields securely using Server Actions
export async function updateVentureAction(ventureId: string, updates: any) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  // Get user to verify ownership
  const { data: user } = await supabase
    .from('users')
    .select('id, role')
    .eq('clerk_id', userId)
    .single();

  if (!user) throw new Error("User not found in DB");

  // Verify the venture belongs to this user (or user is admin)
  const { data: venture } = await supabase
    .from('ventures')
    .select('user_id')
    .eq('id', ventureId)
    .single();

  if (!venture) throw new Error("Venture not found");
  if (venture.user_id !== user.id && user.role !== 'admin') {
    throw new Error("Forbidden: You do not own this venture");
  }

  // Update
  const { error } = await supabase
    .from('ventures')
    .update(updates)
    .eq('id', ventureId);

  if (error) {
    console.error("Error updating venture:", error);
    throw new Error("Failed to update venture");
  }

  // Revalidate to trigger a fresh UI fetch
  revalidatePath('/user/venture');
  revalidatePath('/user/dashboard');
  revalidatePath('/user/my-progress');
  revalidatePath('/user/idea-analysis');
  
  return { success: true };
}

export async function createBlankVentureAction() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', userId)
    .single();

  if (!user) throw new Error("User not found in DB");

  // Create a blank venture
  const { data: newVenture, error } = await supabase
    .from('ventures')
    .insert({
      user_id: user.id,
      name: 'My New Startup',
      stage: 'idea',
      description: '',
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating venture:", error);
    throw new Error("Failed to create venture");
  }

  revalidatePath('/user/venture');
  revalidatePath('/user/dashboard');
  return newVenture;
}

export async function getStudentVentureAction() {
  const { userId } = await auth();
  if (!userId) return null;

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', userId)
    .single();

  if (!user) return null;

  const { data: venture } = await supabase
    .from('ventures')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  return venture;
}
