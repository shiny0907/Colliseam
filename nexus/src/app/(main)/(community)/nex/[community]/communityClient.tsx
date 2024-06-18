"use client";

import { useEffect, useState } from "react";
import AboutCard from "./components/aboutCard";
import BannerBackground from "./components/bannerBackground";
import Feed from "./functionality/feed";

export default function CommmunityClient({
  id,
  owner,
  name,
  description,
  iconUrl,
  bannerUrl,
  memberIDs,
  postIDs,
  website,
  connections,
  dateCreated,
  moderators,
}: {
  id: string;
  owner: string;
  name: string;
  description: string;
  iconUrl: string;
  bannerUrl: string;
  memberIDs: string[];
  postIDs: string[];
  website: string;
  connections: {};
  dateCreated: string;
  moderators: Array<{ username: string | null; avatarUrl: string }>;
}) {
  const [sortBy, setSortBy] = useState("Newest");
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [feedKey, setFeedKey] = useState(0);

  useEffect(() => {
    setFeedKey((prevKey) => prevKey + 1);
  }, [searchQuery, sortBy]);

  const sortByClicked = (sortBy: string) => {
    setSortBy(sortBy);
    setIsOpen(false);
  };

  return (
    <>
      <section className="w-full rounded-2xl h-72 flex flex-col">
        <BannerBackground avatarUrl={iconUrl} bannerUrl={bannerUrl} communityName={name} />
        <div className="bg-blackLight w-full h-[22.5%] px-4 py-2 flex items-center rounded-b-2xl">
          <div className="w-2/3 h-full flex items-center gap-4 pr-4">
            <details className="dropdown w-max" open={isOpen}>
              <summary className="text-white font-semibold text-lg m-1 list-none leading-none cursor-pointer">
                {sortBy + " "}
                <svg className="inline" width="15" height="8" viewBox="0 0 15 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1L7.50106 6.954L14 1" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </summary>
              <ul className="dropdown-menu text-white bg-blackLight rounded-2xl absolute w-full border border-borderColor overflow-hidden">
                <li className="dropdown-item cursor-pointer hover:bg-gray p-2" onClick={() => sortByClicked("Newest")}>
                  Newest
                </li>
                <li className="dropdown-item cursor-pointer hover:bg-gray p-2" onClick={() => sortByClicked("Popular")}>
                  Popular
                </li>
                <li className="dropdown-item cursor-pointer hover:bg-gray p-2" onClick={() => sortByClicked("Oldest")}>
                  Oldest
                </li>
              </ul>
            </details>
            <input
              type="text"
              placeholder="Search"
              className="flex-grow h-8 bg-blackLight text-white border border-borderColor rounded-full px-4 ml-2"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="text-white font-semibold leading-0 text-lg">
              <svg className="inline mr-1" height="12" viewBox="0 0 18 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3.4 5.8H14.2M1 1H16.6M7 10.6H10.6" stroke="#fff" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Filter
            </button>
          </div>
          <div className="flex ml-auto">
            <button className="text-white font-bold text-sm rounded-full px-4 py-2 mr-2 border-white border">Create Post</button>
            <button className="text-white font-bold text-sm rounded-full px-4 py-2 border-white border">Joined</button>
          </div>
        </div>
      </section>
      <section className="flex gap-4">
        <div className="w-2/3 bg-blackLight rounded-2xl overflow-hidden p-4">
          <Feed key={feedKey} postIDs={postIDs} sortBy={sortBy} searchQuery={searchQuery} />
        </div>
        <AboutCard
          avatarUrl={iconUrl}
          name={name}
          description={description}
          numMembers={memberIDs ? memberIDs.length : 0}
          numOnlineMembers={3}
          website={website}
          connections={connections}
          dateCreated={dateCreated}
          moderators={moderators}
        />
      </section>
    </>
  );
}
