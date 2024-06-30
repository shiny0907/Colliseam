export default function BioCard({
  name,
  title,
  subtitle,
  bio,
  nexPoints,
  views,
  reached,
  answers,
  questions,
  skills,
  availability,
  hours,
  topCommunities,
  connections,
}) {
  return (
    <div className="w-1/3 bg-black border border-blackLight rounded-2xl flex flex-col gap-4 p-4 text-white">
      <div className="flex flex-col">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm font-semibold opacity-75">{subtitle}</p>
      </div>
      <div>
        <h2 className="font-semibold">Biography</h2>
        <p className="text-xs opacity-75 font-medium">{bio}</p>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between">
          <p className="text-sm font-semibold">NexPoints</p>
          <p className="text-sm font-semibold">{nexPoints}</p>
        </div>
        <div className="flex justify-between">
          <p className="text-sm font-semibold">Profile Views</p>
          <p className="text-sm font-semibold">{views}</p>
        </div>
        <div className="flex justify-between">
          <p className="text-sm font-semibold">Reached</p>
          <p className="text-sm font-semibold">{reached}</p>
        </div>
        <div className="flex justify-between">
          <p className="text-sm font-semibold">Answers</p>
          <p className="text-sm font-semibold">{answers}</p>
        </div>
        <div className="flex justify-between">
          <p className="text-sm font-semibold">Questions</p>
          <p className="text-sm font-semibold">{questions}</p>
        </div>
      </div>
      <div>
        <p className="font-semibold">Skills</p>
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <div key={index} className="bg-blackLight p-2 rounded-lg text-xs font-semibold">
              {skill}
            </div>
          ))}
        </div>
      </div>
      {hours > 0 && (
        <div>
          <p className="font-semibold">Hire {name}</p>
          <div className="flex justify-between rounded-2xl border-[#ffffff50] border w-full pl-4 pr-2 py-2 text-xs">
            <div className="flex flex-col">
              <p className="font-semibold">Open for {availability}</p>
              <p className="font-semibold opacity-75">{hours}h/week</p>
            </div>
            <a href="#" className="bg-blackLight p-2 rounded-xl font-semibold">
              View Portfolio
            </a>
          </div>
        </div>
      )}
      {/* <div>
        <p className="font-semibold">Top Communities</p>
        <div className="flex flex-col gap-2">
          {topCommunities.map((community, index) => (
            <div key={index} className="flex items-center gap-2 rounded-2xl border-gray border w-full px-4 py-2 text-xs">
              <img src={community.icon} alt={community.name} className="w-6 rounded-full" />
              <p className="font-semibold">{community.name}</p>
              <p className="font-semibold text-stone-400 ml-auto">{community.numPosts}</p>
            </div>
          ))}
        </div>
      </div> */}
      <div>
        <p className="font-semibold">Connections</p>
        <div className="flex flex-col gap-2">
          {connections.map((connection, index) => (
            <a
              key={index}
              href={connection.url}
              className="flex items-center gap-2 rounded-2xl border-[#ffffff50] border w-full px-4 py-2 text-xs"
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
    </div>
  );
}
