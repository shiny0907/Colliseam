import { createClient } from "@/utils/supabase/server";
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('num_prompts')
      .eq('id', data.user.id)
      .single();

    if (error) throw error;

    return NextResponse.json({ credits: user.num_prompts });
  } catch (error) {
    console.error('Error checking credits:', error);
    return NextResponse.json(
      { error: 'Failed to check credits' },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get current credits
    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('num_prompts')
      .eq('id', data.user.id)
      .single();

    if (fetchError) throw fetchError;


    if (user?.num_prompts === null || user.num_prompts <= 0) {
      return NextResponse.json(
        { error: 'No credits remaining' },
        { status: 403 }
      );
    }
    console.log('Current credits:', user.num_prompts);

    // Decrement credits
    const { error: updateError } = await supabase
      .from('users')
      .update({ num_prompts: user.num_prompts - 1 })
      .eq('id', data.user.id);

    if (updateError) throw updateError;

    // Get updated credits count
    const { data: updatedUser, error: fetchError2 } = await supabase
      .from('users')
      .select('num_prompts')
      .eq('id', data.user.id)
      .single();

    if (fetchError2) throw fetchError2;

    console.log('Credits remaining:', updatedUser.num_prompts);

    return NextResponse.json({ 
      creditsRemaining: updatedUser.num_prompts 
    });
  } catch (error) {
    console.error('Error updating credits:', error);
    return NextResponse.json(
      { error: 'Failed to update credits' },
      { status: 500 }
    );
  }
}
