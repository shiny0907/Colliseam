"use client";

import { useState, useEffect } from "react";
import PostItem from "@/app/(main)/community/components/post/PostItem";
import { useRouter } from "next/navigation";

export default function ProfileActivity({ userInfo }) {
  const router = useRouter();
  const [viewingPosts, setViewingPosts] = useState(true);
  const [viewingUpvoted, setViewingUpvoted] = useState(false);
  const [viewingSaved, setViewingSaved] = useState(false);
  const [viewingProjects, setViewingProjects] = useState(false);

  const [whichPosts, setWhichPosts] = useState("Posted");
  const [posts, setPosts] = useState([]);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    switch (whichPosts) {
      case "Posted":
        setPosts(userInfo.postsPosted);
        setViewingProjects(false);
        break;
      case "Upvoted":
        setPosts(userInfo.postsUpvoted);
        setViewingUpvoted(true);
        setViewingProjects(false);
        break;
      case "Saved":
        setPosts(userInfo.postsSaved);
        setViewingSaved(true);
        setViewingProjects(false);
        break;
      case "Projects":
        setViewingProjects(true);
        setProjects(userInfo.projects);
        break;
      default:
        setPosts(userInfo.postIDs);
        setViewingProjects(false);
        break;
    }
  }, [whichPosts, userInfo, viewingProjects]);

  const postTypes = ["Posted", "Upvoted", "Saved"];

  useEffect(() => {
    if (whichPosts === "Projects") {
      setViewingProjects(true);
      setViewingPosts(false);
      setViewingUpvoted(false);
      setViewingSaved(false);
    }
  }, [whichPosts]);

  useEffect(() => {
    if (whichPosts !== "Projects") {
      setViewingProjects(false);
    }
  }, [whichPosts]);

  function handleSwitch(type) {
    if (type === "Posted") {
      setViewingPosts(true);
      setViewingUpvoted(false);
      setViewingSaved(false);
      setViewingProjects(false);
    } else if (type === "Upvoted") {
      setViewingUpvoted(true);
      setViewingPosts(false);
      setViewingSaved(false);
      setViewingProjects(false);
    } else if (type === "Saved") {
      setViewingSaved(true);
      setViewingPosts(false);
      setViewingUpvoted(false);
      setViewingProjects(false);
    }
    setWhichPosts(type);
  }

  return (
    <div className="mb-auto flex w-[750px] flex-col overflow-hidden rounded-2xl border border-blackLighter bg-black">
      <nav className="flex items-center justify-evenly border-b border-blackLighter py-5">
        <button className={`h-full w-1/2 text-2xl font-bold ${viewingPosts ? "text-white" : "text-white/50"}`} onClick={() => handleSwitch("Posted")}>
          Feed
        </button>
        <button
          className={`h-full w-1/2 text-2xl font-bold ${!viewingPosts ? "text-white" : "text-white/50"}`}
          onClick={() => handleSwitch("Projects")}
        >
          Projects
        </button>
      </nav>
      {viewingPosts ? (
        <>
          <nav className="flex items-center justify-around border-b border-blackLighter">
            {postTypes.map((type) => (
              <button
                key={type}
                className={`h-full items-center py-3 font-semibold ${whichPosts === type ? "border-b-[3px] text-white" : "text-white/50"}`}
                onClick={() => handleSwitch(type)}
              >
                {type}
              </button>
            ))}
          </nav>
          <div className="scrollbar-thin flex h-[calc(100vh-200px)] shrink-0 flex-col space-y-4 overflow-y-auto p-4">
            {posts.length > 0 ? (
              posts.map((post) => <PostItem key={post.id} post={post} />)
            ) : (
              <div className="flex justify-center py-5 text-white">No posts found</div>
            )}
          </div>
        </>
      ) : (
        <></>
      )}
      {viewingUpvoted ? (
        <>
          <nav className="flex items-center justify-around border-b border-blackLighter">
            {postTypes.map((type) => (
              <button
                key={type}
                className={`h-full items-center py-3 font-semibold ${whichPosts === type ? "border-b-[3px] text-white" : "text-white/50"}`}
                onClick={() => handleSwitch(type)}
              >
                {type}
              </button>
            ))}
          </nav>
          <div className="scrollbar-thin flex h-[calc(100vh-200px)] shrink-0 flex-col space-y-4 overflow-y-auto p-4">
            {posts.length > 0 ? (
              posts.map((post) => <PostItem key={post.id} post={post} />)
            ) : (
              <div className="flex justify-center py-5 text-white">No posts found</div>
            )}
          </div>
        </>
      ) : (
        <></>
      )}
      {viewingSaved ? (
        <>
          <nav className="flex items-center justify-around border-b border-blackLighter">
            {postTypes.map((type) => (
              <button
                key={type}
                className={`h-full items-center py-3 font-semibold ${whichPosts === type ? "border-b-[3px] text-white" : "text-white/50"}`}
                onClick={() => handleSwitch(type)}
              >
                {type}
              </button>
            ))}
          </nav>
          <div className="scrollbar-thin flex h-[calc(100vh-200px)] shrink-0 flex-col space-y-4 overflow-y-auto p-4">
            {posts.length > 0 ? (
              posts.map((post) => <PostItem key={post.id} post={post} />)
            ) : (
              <div className="flex justify-center py-5 text-white">No posts found</div>
            )}
          </div>
        </>
      ) : (
        <></>
      )}
      {viewingProjects ? (
        <>
          <div className="scrollbar-thin flex h-[calc(100vh-200px)] shrink-0 flex-col space-y-4 overflow-y-auto p-4">
            {projects.length > 0 ? (
              projects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => router.push(`/project/${project.name}`)}
                  className="rounded-xl border border-blackLighter bg-blackLight/50 p-5 hover:cursor-pointer hover:bg-blackLight"
                >
                  <h3 className="text-2xl font-bold text-white">{project.name}</h3>
                  <p className="text-white/50">{project.description}</p>
                </div>
              ))
            ) : (
              <div className="flex justify-center py-5 text-white">No projects found</div>
            )}
          </div>
        </>
      ) : (
        <></>
      )}
    </div>
  );
}
