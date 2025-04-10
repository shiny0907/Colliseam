import { NextResponse } from 'next/server';
import { getFullKanbanBoard } from '@/lib/api/kanban';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// GET /api/kanban/board/:id
export async function GET(
  request: Request,
  { params }: Props
) {
  try {
    const { id } = await params;
    console.log("Kanban board ID:", id);
    const result = await getFullKanbanBoard(id);
    
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching Kanban board:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unknown error occurred' },
      { status: 500 }
    );
  }
}
