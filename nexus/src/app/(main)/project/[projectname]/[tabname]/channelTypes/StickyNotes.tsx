import { createClient } from "@/utils/supabase/server";
import StickyNoteCanvas from "./stickynotes/StickyNoteCanvas";
import InitStickyNotes from "@/lib/store/initialize/InitStickyNotes";
import { StickyNote } from "@/lib/store/zustand/stickynotes";
export default async function StickyNotes({ channelID }: { channelID: number }) {
  const supabase = await createClient();

  console.log("channelID:", channelID);
  const { data: StickyNotes, error: StickyNotesError } = await supabase.from("project_stickynotes").select("*").eq("channel_parent", channelID);
  if (StickyNotesError) {
    console.log(StickyNotesError);
    return (
      <div className="flex h-full w-full flex-col items-center justify-center overflow-hidden text-white">
        <h1 className="text-2xl font-bold">Can't load or find Sticky Notes</h1>
        <p className="font-medium text-white/50">Error: {StickyNotesError.message}</p>
      </div>
    );
  }

  // console.log("Sticky Notes:", StickyNotes);
  return (
    <div className="flex h-full w-full flex-col text-white">
      <div className="flex h-full flex-col">
        <div className="border-b border-blackLight px-5 py-[1.14rem]">
          <h1 className="text-2xl font-bold">Sticky Notes</h1>
        </div>
        <div className="w-full flex-1">
          <StickyNoteCanvas channelID={channelID} />
        </div>
      </div>
      <InitStickyNotes StickyNotes={StickyNotes as StickyNote[]} />
    </div>
  );
}
