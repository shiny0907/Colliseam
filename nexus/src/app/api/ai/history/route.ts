import { createClient } from "@/utils/supabase/server";
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data: history, error } = await supabase
      .from('ai_usage_history')
      .select(`
        id,
        created_at,
        prompt,
        model,
        provider,
        tokens_used,
        cost,
        response
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);


    if (error) throw error;

    return NextResponse.json({ history });
  } catch (error) {
    console.error('Error fetching history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch history' },
      { status: 500 }
    );
  }
}
