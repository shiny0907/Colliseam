"use client";

import { useEffect, useState } from "react";
import AboutCard from "./components/aboutCard";
import BannerBackground from "./components/bannerBackground";
import Feed from "../../../profile/functionality/feed";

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
      <section className="flex h-72 w-full flex-col rounded-2xl">
        <BannerBackground avatarUrl={iconUrl} bannerUrl={bannerUrl} communityName={name} />
        <div className="flex h-[22.5%] w-full items-center rounded-b-2xl bg-blackLight px-4 py-2">
          <div className="flex h-full w-2/3 items-center gap-4 pr-4">
            <details className="dropdown w-max" open={isOpen}>
              <summary className="m-1 cursor-pointer list-none text-lg font-semibold leading-none text-white">
                {sortBy + " "}
                <svg className="inline" width="15" height="8" viewBox="0 0 15 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1L7.50106 6.954L14 1" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </summary>
              <ul className="dropdown-menu absolute w-full overflow-hidden rounded-2xl border border-gray bg-blackLight text-white">
                <li className="dropdown-item cursor-pointer p-2 hover:bg-gray" onClick={() => sortByClicked("Newest")}>
                  Newest
                </li>
                <li className="dropdown-item cursor-pointer p-2 hover:bg-gray" onClick={() => sortByClicked("Popular")}>
                  Popular
                </li>
                <li className="dropdown-item cursor-pointer p-2 hover:bg-gray" onClick={() => sortByClicked("Oldest")}>
                  Oldest
                </li>
              </ul>
            </details>
            <input
              type="text"
              placeholder="Search"
              className="ml-2 h-8 flex-grow rounded-full border border-gray bg-blackLight px-4 text-white"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="leading-0 text-lg font-semibold text-white">
              <svg className="mr-1 inline" height="12" viewBox="0 0 18 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3.4 5.8H14.2M1 1H16.6M7 10.6H10.6" stroke="#fff" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Filter
            </button>
          </div>
          <div className="ml-auto flex">
            <button className="mr-2 rounded-full border border-white px-4 py-2 text-sm font-bold text-white">Create Post</button>
            <button className="rounded-full border border-white px-4 py-2 text-sm font-bold text-white">Joined</button>
          </div>
        </div>
      </section>
      <section className="flex gap-4">
        <div className="w-2/3 overflow-hidden rounded-2xl bg-blackLight p-4">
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
