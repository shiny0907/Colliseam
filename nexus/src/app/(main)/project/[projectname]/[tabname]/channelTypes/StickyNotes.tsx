import { createClient } from "@/utils/supabase/server";

export default function StickyNotes() {
  const supabase = createClient();
  return (
    <div className="flex flex-col">
      <div className="">
        <div>
          <p>Sticky Notes</p>
        </div>
        <div></div>
      </div>
    </div>
  );
}
