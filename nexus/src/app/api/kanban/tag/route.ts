import { NextResponse } from 'next/server';
import { createKanbanTag, getKanbanTags } from '@/lib/api/kanban';
import { createClient } from '@/utils/supabase/server';

// GET /api/kanban/tag
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const boardId = searchParams.get('boardId');
    
    if (!boardId) {
      return NextResponse.json({ error: 'Board ID is required' }, { status: 400 });
    }
    
    const result = await getKanbanTags(boardId);
    
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching Kanban tags:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unknown error occurred' },
      { status: 500 }
    );
  }
}

// POST /api/kanban/tag
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { name, color, boardId } = await request.json();
    
    if (!name || !color || !boardId) {
      return NextResponse.json({ error: 'Name, color, and board ID are required' }, { status: 400 });
    }
    
    const result = await createKanbanTag({
      name,
      color,
      boardId,
    });
    
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error creating Kanban tag:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unknown error occurred' },
      { status: 500 }
    );
  }
}
