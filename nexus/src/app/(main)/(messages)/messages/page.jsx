export default function Messages() {
  return (
    <div className="grid h-full grid-cols-4">
      <div className="p-5">
        <div className="col-span-1 flex flex-col">{/* insert profiles */}</div>
        <div className="flex w-full flex-col items-center justify-center">
          <div className="text-2xl font-bold text-white">Your Messages</div>
        </div>
      </div>
    </div>
  );
}
