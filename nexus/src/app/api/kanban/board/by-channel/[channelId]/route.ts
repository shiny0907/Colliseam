import { NextResponse } from 'next/server';
import { getKanbanBoardByChannelId } from '@/lib/api/kanban';

type Props = {
  params: Promise<{ channelId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// GET /api/kanban/board/by-channel/:channelId
export async function GET(
  request: Request,
  { params }: Props
) {
  try {
    const { channelId } = await params;
    console.log("Fetching Kanban board by channel ID:", channelId);
    
    const result = await getKanbanBoardByChannelId(channelId);
    
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
    
    return NextResponse.json({ board: result.board });
  } catch (error) {
    console.error('Error fetching Kanban board by channel ID:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unknown error occurred' },
      { status: 500 }
    );
  }
}
