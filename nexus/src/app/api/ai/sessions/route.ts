import { createClient } from "@/utils/supabase/server";
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title } = await request.json();

    const { data: newSession, error } = await supabase.schema('ai')
      .from('ai_sessions')
      .insert({
        user_id: session.user.id,
        title: title || 'New Chat',
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({ session: newSession });
  } catch (error) {
    console.error('Error creating chat session:', error);
    return NextResponse.json(
      { error: 'Failed to create chat session' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    // Delete messages first due to foreign key constraint
    await supabase.schema('ai')
      .from('ai_interactions')
      .delete()
      .eq('session_id', sessionId);

    // Then delete the session
    const { error } = await supabase.schema('ai')
      .from('ai_sessions')
      .delete()
      .eq('id', sessionId)
      .eq('user_id', session.user.id);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting chat session:', error);
    return NextResponse.json(
      { error: 'Failed to delete chat session' },
      { status: 500 }
    );
  }
}
