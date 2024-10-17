import Dashboard from "../components/Dashboard";

export default function InternalPage({ params }) {
  let capitalTabname = params.tabname.charAt(0).toUpperCase() + params.tabname.slice(1);

  const specialTabs = ["Dashboard", "Accouncement", "Feed", "Calendar"];

  return (
    <>
      {!specialTabs.includes(capitalTabname) && (
        <div className="flex w-full items-center space-x-4 p-5 font-bold text-white">
          <h1 className="text-2xl">Wrong Route</h1>
        </div>
      )}
      {specialTabs.includes(capitalTabname) && specialTabs[0] === capitalTabname && <Dashboard />}
      {specialTabs.includes(capitalTabname) && specialTabs[1] === capitalTabname && (
        <div className="flex w-full items-center space-x-4 p-5 font-bold text-white">
          <h1 className="text-2xl">{capitalTabname}</h1>
        </div>
      )}
      {specialTabs.includes(capitalTabname) && specialTabs[2] === capitalTabname && (
        <div className="flex w-full items-center space-x-4 p-5 font-bold text-white">
          <h1 className="text-2xl">{capitalTabname}</h1>
        </div>
      )}
    </>
  );
}
