export default function QuickFindHelp() {
  return (
    <div className="flex h-screen w-full flex-col p-4 px-12 text-white">
      <div className="flex w-full justify-center">
        <h1 className="text-3xl font-bold">QuickFind Help Page</h1>
      </div>
      <div className="mt-12 flex flex-col space-y-4">
        <div className="flex flex-col">
          <h1 className="text-xl font-bold">How to use QuickFind</h1>
          <p>QuickFind is a tool that allows you find collaborators through Github Integration. </p>
          <p>
            Using QuickFind, you'll be able to filter through the millions of Github repositories to help you find a project or person quickly and
            easily.{" "}
          </p>
        </div>
      </div>
    </div>
  );
}
