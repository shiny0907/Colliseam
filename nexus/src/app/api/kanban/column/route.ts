import { NextResponse } from 'next/server';
import { createKanbanColumn } from '@/lib/api/kanban';
import { createClient } from '@/utils/supabase/server';

// POST /api/kanban/column
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { title, boardId, position, color } = await request.json();
    
    if (!title || !boardId) {
      return NextResponse.json({ error: 'Title and board ID are required' }, { status: 400 });
    }
    
    const result = await createKanbanColumn({
      title,
      boardId,
      position: position || 0,
    });
    
    if (result.error) {
      return NextResponse.json({ error: result.error.message }, { status: 500 });
    }
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error creating Kanban column:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unknown error occurred' },
      { status: 500 }
    );
  }
}
