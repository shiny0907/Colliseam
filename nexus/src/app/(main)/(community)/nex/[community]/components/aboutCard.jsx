export default function AboutCard({ avatarUrl, name, numMembers, numOnlineMembers, description, website, connections, dateCreated, moderators }) {
  return (
    <div className="w-1/3 bg-componentBackground rounded-2xl flex flex-col gap-4 p-4 text-textColor">
      <div className="flex flex-col items-center">
        <img src={avatarUrl} alt="avatar" className="rounded-full w-24 h-24" />
        <h1 className="text-2xl font-bold">{name}</h1>
        <div className="flex items-center gap-2">
          <p className="font-semibold">{numMembers} members</p>
          <p className="font-semibold">{numOnlineMembers} online</p>
        </div>
      </div>
      <div>
        <h2 className="font-semibold">About</h2>
        <p className="text-xs font-medium">{description}</p>
      </div>
      <a
        href={website}
        className="w-full font-semibold border-2 border-borderColor rounded-full flex justify-center items-center px-2 py-1"
        target="_blank"
        rel="noopener noreferrer"
      >
        Visit Website
      </a>
      <div>
        <p className="font-semibold">Connections</p>
        <div className="flex flex-col gap-2">
          {connections.map((connection, index) => (
            <a
              key={index}
              href={connection.url}
              className="flex items-center gap-2 rounded-2xl border-borderColor border w-full px-4 py-2 text-xs"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={`https://s2.googleusercontent.com/s2/favicons?domain_url=${connection.url}`}
                alt={connection.name}
                className="w-6 rounded-full"
              />
              <p className="font-semibold">{connection.name}</p>
            </a>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="font-semibold">Moderators</h2>
        <div className="border border-borderColor rounded-2xl p-2 flex flex-col gap-2">
          {moderators.map((moderator, index) => (
            <div key={index} className="flex items-center gap-2">
              <img src={moderator.avatarUrl} alt="avatar" className="rounded-full w-6 h-6" />
              <p>{moderator.username}</p>
            </div>
          ))}
        </div>
      </div>
      <h3 className="text-sm font-medium w-full text-center text-stone-400">Created {new Date(dateCreated).toDateString()}</h3>
    </div>
  );
}
