import { NextResponse } from 'next/server';
import { createKanbanTask } from '@/lib/api/kanban';
import { createClient } from '@/utils/supabase/server';

// POST /api/kanban/task
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const {
      title,
      description,
      columnId,
      boardId,
      position,
      priority,
      status,
      dueDate,
      tags,
      assignees,
      images,
      checklist
    } = await request.json();
    
    if (!title || !columnId || !boardId) {
      return NextResponse.json({ error: 'Title, column ID, and board ID are required' }, { status: 400 });
    }
    
    const result = await createKanbanTask({
      title,
      description,
      columnId,
      boardId,
      priority,
      status,
      dueDate,
      userId: user.id,
      tags,
      assignees,
      images,
      checklist,
    });
    
    if (result.error) {
      return NextResponse.json({ error: result.error.message }, { status: 500 });
    }
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error creating Kanban task:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unknown error occurred' },
      { status: 500 }
    );
  }
}
