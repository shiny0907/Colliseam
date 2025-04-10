import { NextResponse } from 'next/server';
import { moveKanbanTask } from '@/lib/api/kanban';
import { createClient } from '@/utils/supabase/server';

// PATCH /api/kanban/task/:id/move
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const taskId = params.id;
    const { columnId, position } = await request.json();
    
    if (!columnId) {
      return NextResponse.json({ error: 'Column ID is required' }, { status: 400 });
    }
    
    const result = await moveKanbanTask({
      taskId,
      columnId,
      position: position || 0,
    });
    
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error moving Kanban task:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unknown error occurred' },
      { status: 500 }
    );
  }
}
