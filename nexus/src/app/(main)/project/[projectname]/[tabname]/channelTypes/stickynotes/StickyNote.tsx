export default function StickyNote({ content, color, className }: { content: string; color: string; className: string }) {
  return (
    <div className={`flex flex-col text-black bg-${color} ${className}`}>
      <div className="">
        <div>
          <p>{content}</p>
        </div>
      </div>
    </div>
  );
}