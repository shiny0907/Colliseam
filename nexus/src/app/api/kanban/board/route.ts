import { NextResponse } from 'next/server';
import { createKanbanBoard } from '@/lib/api/kanban';
import { createClient } from '@/utils/supabase/server';

// POST /api/kanban/board
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { channelId, name } = await request.json();
    
    if (!channelId) {
      return NextResponse.json({ error: 'Channel ID is required' }, { status: 400 });
    }
    
    const result = await createKanbanBoard({
      name: name || 'Kanban Board',
      channelId,
      userId: user.id,
    });
    
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error creating Kanban board:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unknown error occurred' },
      { status: 500 }
    );
  }
}
