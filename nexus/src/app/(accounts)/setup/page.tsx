"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Select, SelectItem } from "@heroui/react";
import { createClient } from "@/utils/supabase/client";

import Default from "public/images/default-jobs.jpg";
import ConnectedNodes from "public/icons/profile-connected_nodes.svg";
import AngledBrackets from "public/icons/profile-angled_brackets.svg";
import ProfilePlus from "public/icons/profile-plus_w_circle.svg";
import { availableTags } from "@/utils/data/tags";
import { availableSkills } from "@/utils/data/skills";
import { IoIosSearch } from "react-icons/io";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { BlueLoadingSpinner } from "@/app/ui/components/Loading";

export default function SetupProfile() {
  /*
        Question 1: Username, Displayname, Avatar
        Question 2: What's your Role
            - Question 3 (2.1): What describes you best?
        Question 4: What are you here for? (Create Project, Join Existing)
            - Question 5 (4.1): Select Projects
        
        Question 6: What are your skills + years of experience? 
        Question 7: Select tags you might be interested in.
        Question 8: Everything is set
    */

  const [questionNumber, setQuestionNumber] = useState(1);
  const [username, setUsername] = useState("");
  const [displayname, setDisplayname] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);

  const [role, setRole] = useState("");
  const [roleType, setRoleType] = useState("");
  const [developerYears, setDeveloperYears] = useState(0);
  const [designerYears, setDesignerYears] = useState(0);

  const [projectPurpose, setProjectPurpose] = useState("");

  const [projects, setProjects] = useState<any>([]);
  const [availableProjects, setAvailableProjects] = useState<any>([]);

  const [skills, setSkills] = useState<string[]>([]);

  const [tags, setTags] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);

  const [created, setCreated] = useState(false);

  async function validateQuestion() {
    switch (questionNumber) {
      case 1:
        if (username.trim() === "" && displayname.trim() === "") {
          toast.error("Please enter your Username and Display name");
          return false;
        }
        if (username.trim() === "") {
          toast.error("Please enter your Username");
          return false;
        } else if (displayname.trim() === "") {
          toast.error("Please enter your Display name");
          return false;
        }

        if (username.length < 4) {
          toast.error("Username must be at least 4 characters long");
          return false;
        }

        if (displayname.length < 4) {
          toast.error("Display name must be at least 4 characters long");
          return false;
        }

        // if (avatar === null) {
        //   toast.error("Please upload an avatar");
        //   return false;
        // }
        return true;
      case 2:
        if (role === "") {
          toast.error("Please select your role");
          return false;
        }
        if (role === "Developer" && developerYears === 0) {
          toast.error("Please select your years of experience");
          return false;
        }
        if (role === "Designer" && designerYears === 0) {
          toast.error("Please select your years of experience");
          return false;
        }
        return true;
      case 3:
        // what describes you best?
        if (roleType === "") {
          toast.error("Please select your role specialty.");
          return false;
        }
        return true;
      case 4:
        // What are you here for?
        if (projectPurpose === "") {
          toast.error("Please select what you are here for.");
          return false;
        }
        return true;
      case 5:
        // Select Projects
        if (projects.length === 0) {
          toast.error("Please select at least one project you may be interested in.");
          return false;
        }
        return true;
      case 6:
        // Select Skills
        if (skills.length < 5) {
          toast.error("Please select at least 5 skills you have or want to build.");
          return false;
        }

        return true;
      case 7:
        // Select Tags
        if (tags.length < 5) {
          toast.error("Please select at least 5 tags you might be interested in.");
          return false;
        }

        if (tags.length > 10) {
          toast.error("Please select at most 10 tags you might be interested in.");
          return false;
        }
        return true;
      case 8:
        return true;
    }
  }

  async function back() {
    if (questionNumber === 1) return;
    if (!(await validateQuestion())) return;
    setQuestionNumber((prev) => prev - 1);
  }
  async function next() {
    if (questionNumber === 8) return;
    if (!(await validateQuestion())) return;
    setQuestionNumber((prev) => prev + 1);
  }
  async function submit() {
    if (!(await validateQuestion())) return;

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!user) throw userError;

      let fileExtension = avatar?.name.split(".").pop();

      let filePath = `${user?.id}-${Math.random()}.${fileExtension}`;
      const { error: storageError } = await supabase.storage.from("avatars").upload(filePath, avatar!);
      if (storageError) {
        console.log("Error uploading avatar: ", storageError.message);
        throw storageError;
      }

      const { error: profileError } = await supabase.from("profiles").update({
        display_name: displayname,
        avatar_url: filePath,
        skills: skills,
        tags: tags,
        setup: true,
      });

      if (profileError) throw profileError;

      const { error: dataPointsError } = await supabase.from("user_data_points").insert([
        {
          id: user?.id,
          role: role,
          skills: skills,
          tags: tags,
          interests: projects,
          user_role: roleType,
          years_experience: role === "Developer" ? developerYears : designerYears,
          purpose: projectPurpose,
          project_interests: projects.map((project: any) => project.name),
        },
      ]);

      if (dataPointsError) throw dataPointsError;
    } catch (error) {
      console.error("Error creating user profile and data points.", error);
    }

    toast.success("Profile setup completed");
  }

  useEffect(() => {
    return () => {
      setAvatar(null);
    };
  }, []);

  useEffect(() => {
    const fetchProjects = async () => {
      const supabase = createClient();
      const { data, error } = await supabase.from("projects").select("*");
      if (error) throw error;
      setAvailableProjects(data);
    };
    fetchProjects();
  }, [roleType === "Join Existing"]);

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <SetupModal
        className=""
        questionNumber={questionNumber}
        back={back}
        next={next}
        submit={submit}
        width={
          questionNumber === 1
            ? "30%"
            : questionNumber === 2
              ? "40%"
              : questionNumber === 3
                ? "30%"
                : questionNumber === 4
                  ? "40%"
                  : questionNumber === 5
                    ? "30%"
                    : questionNumber === 6
                      ? "30%"
                      : "50%"
        }
        height={
          questionNumber === 1
            ? "75%"
            : questionNumber === 2
              ? "75%"
              : questionNumber === 3
                ? "55%"
                : questionNumber === 4
                  ? "75%"
                  : questionNumber === 5
                    ? "75%"
                    : questionNumber === 6
                      ? "75%"
                      : "75%"
        }
        loading={loading}
        created={created}
      >
        {questionNumber === 1 && (
          <SetupNames
            username={username}
            displayname={displayname}
            setUsername={setUsername}
            setDisplayname={setDisplayname}
            avatar={avatar}
            setAvatar={setAvatar}
          />
        )}
        {questionNumber === 2 && (
          <SetupRoles
            role={role}
            roleType={roleType}
            setRole={setRole}
            setRoleType={setRoleType}
            developerYears={developerYears}
            setDeveloperYears={setDeveloperYears}
            designerYears={designerYears}
            setDesignerYears={setDesignerYears}
          />
        )}
        {questionNumber === 3 && <SetupRoleType role={role} roleType={roleType} setRoleType={setRoleType} />}
        {questionNumber === 4 && <SetupProjects projectPurpose={projectPurpose} setProjectPurpose={setProjectPurpose} />}
        {questionNumber === 5 && <SetupChooseProjects availableProjects={availableProjects} projects={projects} setProjects={setProjects} />}
        {questionNumber === 6 && <SetupSkills skills={skills} setSkills={setSkills} />}
        {questionNumber === 7 && <SetupTags tags={tags} setTags={setTags} />}
        {questionNumber === 8 && <SetupComplete created={created} loading={loading} username={username} />}
      </SetupModal>
    </div>
  );
}

function SetupModal({
  children,
  className,
  questionNumber,
  back,
  next,
  submit,
  width = "30%",
  height = "75%",
  loading,
  created,
}: {
  children: React.ReactNode;
  className?: string;
  questionNumber: number;
  back?: () => void;
  next?: () => void;
  submit?: () => void;
  width?: string;
  height?: string;
  loading?: boolean;
  created?: boolean;
}) {
  return (
    <div
      className={`mx-auto rounded-xl border-blackLighter bg-blackLight/50 transition-all duration-300 ease-in-out ${className}`}
      style={{ width, height }}
    >
      <div className="flex h-full flex-col px-4 py-5">
        <div className="flex-grow">{children}</div>
        <div className="flex justify-between">
          <button className="rounded-full bg-blackLight px-3 py-2 text-white" onClick={back}>
            Back
          </button>
          <button
            className={loading ? "disabled rounded-full bg-blackLighter px-4 py-2 text-white" : "rounded-full bg-primary px-4 py-2 text-white"}
            onClick={questionNumber === 8 ? submit : next}
          >
            {questionNumber === 8 ? "Submit" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}

function SetupNames({
  username,
  displayname,
  avatar,
  setUsername,
  setDisplayname,
  setAvatar,
}: {
  username: string;
  displayname: string;
  avatar: File | null;
  setUsername: (username: string) => void;
  setDisplayname: (displayname: string) => void;
  setAvatar: (avatar: File | null) => void;
}) {
  const avatarEntry = useRef<HTMLInputElement | null>(null);

  function newAvatarEntry() {
    const selectedFile = avatarEntry.current?.files?.[0];
    setAvatar(selectedFile || null);
    console.log(selectedFile);
  }

  return (
    <div className="h-full w-full text-2xl font-bold text-white transition-all duration-300 ease-in-out">
      <div className="flex w-full flex-col space-y-4">
        <div className="w-full">
          <h1>Welcome, Setup your profile</h1>
        </div>
        <div className="flex w-full justify-center">
          <label className="group relative size-32 cursor-pointer rounded-full bg-blackLight">
            <svg
              className="absolute left-0 top-0 z-20 size-32 rounded-full bg-black/50 stroke-white p-12 opacity-0 duration-200 group-hover:opacity-100"
              width="26"
              height="26"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20.173 10.4274L25.573 15.8274M6.6731 29.3274L13.2221 28.0078C13.5697 27.9378 13.889 27.7666 14.1397 27.5157L28.8002 12.8472C29.5031 12.1439 29.5026 11.0039 28.7991 10.3012L25.6935 7.1991C24.9903 6.49669 23.8509 6.49717 23.1483 7.20016L8.48624 21.8702C8.23602 22.1206 8.06517 22.4392 7.99505 22.7861L6.6731 29.3274Z"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {avatar && typeof avatar === "object" && (
              <Image
                src={URL.createObjectURL(avatar)}
                width={100}
                height={100}
                alt="Uploaded Cover Page"
                className="absolute left-0 top-0 z-10 size-32 rounded-full object-cover"
                onLoad={() => URL.revokeObjectURL(URL.createObjectURL(avatar))}
              />
            )}
            {!avatar && (
              <Image
                src={Default}
                width={100}
                height={100}
                alt="Avatar"
                className="absolute left-0 top-0 z-10 size-32 rounded-full border-[3px] border-black"
              />
            )}

            <input name="avatar" type="file" ref={avatarEntry} className="hidden" onChange={newAvatarEntry} />
          </label>
        </div>
        <div className="w-full space-y-4">
          <div>
            <label htmlFor="username" className="mb-2 flex items-center text-xl font-bold">
              Username <span className="text-xs text-gray-400">*Cannot be changed</span>
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => {
                const value = e.target.value.replace(/[^a-zA-Z0-9_]/g, "");

                setUsername(e.target.value);
              }}
              className="w-full rounded-full border border-transparent bg-blackLight px-4 py-2 text-sm font-semibold text-white outline-none duration-300 focus:border-white/50 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="displayname" className="mb-2 flex items-center text-xl font-bold">
              Display name
            </label>
            <input
              type="text"
              id="displayname"
              value={displayname}
              onChange={(e) => setDisplayname(e.target.value)}
              className="w-full rounded-full border border-transparent bg-blackLight px-4 py-2 text-sm font-semibold text-white outline-none duration-300 focus:border-white/50 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SetupRoles({
  role,
  roleType,
  setRole,
  setRoleType,
  developerYears,
  setDeveloperYears,
  designerYears,
  setDesignerYears,
}: {
  role: string;
  roleType: string;
  setRole: (role: string) => void;
  setRoleType: (roleType: string) => void;
  developerYears: number;
  setDeveloperYears: (developerYears: number) => void;
  designerYears: number;
  setDesignerYears: (designerYears: number) => void;
}) {
  const availableYears = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

  const selectRole = (role: string) => {
    setRole(role);
  };

  return (
    <div className="h-full w-full text-2xl font-bold text-white transition-all duration-300 ease-in-out">
      <div className="flex h-full w-full flex-col">
        <div className="w-full">
          <h1>What's your role?</h1>
        </div>
        <div className="flex h-full w-full items-center justify-center space-x-4">
          <div
            className={`flex h-2/3 w-1/2 flex-col items-center justify-center space-y-4 rounded-xl border bg-blackLight transition-all duration-300 ease-in-out ${role === "Developer" ? "border-primary" : "border-transparent"}`}
          >
            <button onClick={() => selectRole("Developer")} className="flex w-full flex-1 flex-col items-center justify-center space-y-4">
              <Image src={AngledBrackets} width={100} height={100} alt="Developer" />
              <h2 className="text-lg font-medium">Developer</h2>
            </button>

            <div className="mb-4 w-3/4">
              <Select
                placeholder="Select years of experience"
                selectedKeys={developerYears ? [developerYears.toString()] : []}
                className="w-full"
                onChange={(e) => setDeveloperYears(parseInt(e.target.value))}
                renderValue={(items) => {
                  return items.length > 0 ? (
                    <div className="flex items-center gap-2">
                      <div>
                        {developerYears} {developerYears === 1 ? "year" : "years"} experience
                      </div>
                    </div>
                  ) : null;
                }}
                classNames={{
                  base: "w-full",
                  trigger: "bg-blackLight/50 rounded-full py-1 min-h-0 h-auto data-[hover=true]:bg-blackLight/80",
                  value: "text-white text-sm font-medium text-center",
                  listbox: "bg-blackLight rounded-xl text-white",
                  popoverContent: "bg-blackLight rounded-xl text-white",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (role !== "Developer") selectRole("Developer");
                }}
              >
                {availableYears.map((year) => (
                  // @ts-expect-error
                  <SelectItem key={year.toString()} value={year.toString()} className="text-white hover:bg-blackLight/50">
                    {year} {year === 1 ? "year" : "years"}
                  </SelectItem>
                ))}
              </Select>
            </div>
          </div>

          <div
            className={`flex h-2/3 w-1/2 flex-col items-center justify-center space-y-4 rounded-xl border bg-blackLight transition-all duration-300 ease-in-out ${role === "Designer" ? "border-primary" : "border-transparent"}`}
          >
            <button onClick={() => selectRole("Designer")} className="flex w-full flex-1 flex-col items-center justify-center space-y-4">
              <Image src={ConnectedNodes} width={100} height={100} alt="Designer" />
              <h2 className="text-lg font-medium">Designer</h2>
            </button>

            <div className="mb-4 w-3/4">
              <Select
                placeholder="Select years of experience"
                selectedKeys={designerYears ? [designerYears.toString()] : []}
                className="w-full"
                onChange={(e) => setDesignerYears(parseInt(e.target.value))}
                renderValue={(items) => {
                  return items.length > 0 ? (
                    <div className="flex items-center gap-2">
                      <div>
                        {designerYears} {designerYears === 1 ? "year" : "years"} experience
                      </div>
                    </div>
                  ) : null;
                }}
                classNames={{
                  base: "w-full",
                  trigger: "bg-blackLight/50 rounded-full py-1 min-h-0 h-auto data-[hover=true]:bg-blackLight/80",
                  value: "text-white text-sm font-medium text-center",
                  listbox: "bg-blackLight rounded-xl text-white",
                  popoverContent: "bg-blackLight rounded-xl text-white",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (role !== "Designer") selectRole("Designer");
                }}
              >
                {availableYears.map((year) => (
                  // @ts-expect-error
                  <SelectItem key={year.toString()} value={year.toString()} className="text-white hover:bg-blackLight/50">
                    {year} {year === 1 ? "year" : "years"}
                  </SelectItem>
                ))}
              </Select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SetupRoleType({ role, roleType, setRoleType }: { role: string; roleType: string; setRoleType: (roleType: string) => void }) {
  // Define role types based on selected role
  const roleTypes =
    role === "Developer"
      ? ["Web Developer", "Frontend Developer", "Backend Developer", "Full Stack Developer", "Mobile Developer", "Game Developer", "DevOps Developer"]
      : ["UI Designer", "UX Designer", "Graphic Designer", "Motion Designer", "3D Designer", "Product Designer"];

  return (
    <div className="h-full w-full text-2xl font-bold text-white transition-all duration-300 ease-in-out">
      <div className="flex h-full w-full flex-col">
        <div className="w-full">
          <h1>What describes you best?</h1>
        </div>
        <div className="flex h-full w-full flex-col items-center justify-center space-y-4 py-4">
          <div className="w-full rounded-full bg-blackLight py-2 text-center text-lg font-medium">{role}</div>

          <Select
            label=""
            placeholder="Select your specialty"
            selectedKeys={roleType ? [roleType] : []}
            className="w-full"
            onChange={(e) => setRoleType(e.target.value)}
            classNames={{
              base: "w-full",
              trigger: "bg-blackLight rounded-full py-2 min-h-0 h-auto data-[hover=true]:bg-blackLight/80",
              value: "text-white text-lg font-medium text-center hover:bg-blackLight/50",
              listbox: "bg-blackLight rounded-xl text-white ",
              popoverContent: "bg-blackLight rounded-xl ",
            }}
          >
            {roleTypes.map((type: any) => (
              // @ts-expect-error
              <SelectItem key={type} value={type} className="text-white hover:bg-blackLight/50">
                {type}
              </SelectItem>
            ))}
          </Select>
        </div>
      </div>
    </div>
  );
}

function SetupProjects({ projectPurpose, setProjectPurpose }: { projectPurpose: string; setProjectPurpose: (projectPurpose: string) => void }) {
  const selectChoice = (role: string) => {
    setProjectPurpose(role);
  };
  return (
    <div className="h-full w-full text-2xl font-bold text-white transition-all duration-300 ease-in-out">
      <div className="flex h-full w-full flex-col">
        <div className="w-full">
          <h1>What are you here for?</h1>
        </div>
        <div className="flex h-full w-full items-center justify-center space-x-4">
          <button
            onClick={() => selectChoice("Create Projects")}
            className={`flex h-2/3 w-1/2 flex-col items-center justify-center space-y-4 rounded-xl border bg-blackLight transition-all duration-300 ease-in-out ${projectPurpose === "Create Projects" ? "border-primary" : "border-transparent"}`}
          >
            <Image src={ProfilePlus} width={100} height={100} alt="Developer" />
            <h2 className="text-lg font-medium">Create Projects</h2>
          </button>
          <button
            onClick={() => selectChoice("Join Projects")}
            className={`flex h-2/3 w-1/2 flex-col items-center justify-center space-y-4 rounded-xl border bg-blackLight transition-all duration-300 ease-in-out ${projectPurpose === "Join Projects" ? "border-primary" : "border-transparent"}`}
          >
            <Image src={ConnectedNodes} width={100} height={100} alt="Designer" />
            <h2 className="text-lg font-medium">Join Existing Projects</h2>
          </button>
        </div>
      </div>
    </div>
  );
}

function SetupChooseProjects({
  availableProjects,
  projects,
  setProjects,
}: {
  availableProjects: any[];
  projects: any[];
  setProjects: (projects: any[]) => void;
}) {
  const toggleProject = (project: any) => {
    // Check if project is already selected
    const isSelected = projects.some((p) => p.id === project.id);

    if (isSelected) {
      // Remove project if already selected
      setProjects(projects.filter((p) => p.id !== project.id));
    } else {
      // Add project if not selected
      setProjects([...projects, project]);
    }
  };

  const isProjectSelected = (project: any) => {
    return projects.some((p) => p.id === project.id);
  };

  return (
    <div className="h-full w-full text-2xl font-bold text-white transition-all duration-300 ease-in-out">
      <div className="flex h-full w-full flex-col">
        <div className="flex w-full space-x-8">
          <h1>
            Select Projects <span className="text-sm text-white/50">{projects.length ? `(${projects.length})` : 0} projects selected.</span>
          </h1>
        </div>
        <div className="grid h-[75%] w-full grid-flow-row grid-cols-4 items-center justify-center overflow-y-auto py-2">
          {availableProjects.map((project) => (
            <button
              key={project.id}
              onClick={() => toggleProject(project)}
              className={`flex h-20 w-20 flex-col items-center justify-center rounded-xl border bg-blackLight p-1 transition-all duration-300 ease-in-out ${isProjectSelected(project) ? "border-primary" : "border-transparent"}`}
            >
              <Image
                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${project.name}/avatar.png`}
                width={40}
                height={40}
                alt={project.name}
                className="size-10 rounded-full"
              />
              <h2 className="mt-1 text-xs font-medium">{project.name}</h2>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SetupSkills({ skills, setSkills }: { skills: string[]; setSkills: (skills: string[]) => void }) {
  const [listSkills, setListSkills] = useState<string[]>(availableSkills);
  const [query, setQuery] = useState("");

  const toggleSkill = (skill: string) => {
    // Check if skill is already selected
    const isSelected = skills.includes(skill);

    if (isSelected) {
      // Remove skill if already selected
      setSkills(skills.filter((s) => s !== skill));
    } else {
      // Add skill if not selected
      setSkills([...skills, skill]);
    }
  };

  const isSkillSelected = (skill: string) => {
    return skills.includes(skill);
  };

  const updateSearchQuery = (newQuery: string) => {
    setQuery(newQuery);

    if (newQuery.trim() === "") {
      setListSkills(availableSkills);
      return;
    }

    const filteredSkills = availableSkills.filter((skill) => skill.toLowerCase().includes(newQuery.toLowerCase()));

    setListSkills(filteredSkills);
  };

  return (
    <div className="h-full w-full text-2xl font-bold text-white transition-all duration-300 ease-in-out">
      <div className="flex h-full w-full flex-col space-y-4">
        <div className="flex w-full items-center justify-between space-x-4">
          <h1>
            Skills <span className="text-sm text-white/50">{skills.length ? `(${skills.length})` : 0} skills selected.</span>
          </h1>
          <div className="w-1/2">
            <nav className="flex items-center justify-between gap-5">
              <div className="flex flex-1 items-center gap-1.5 rounded-full bg-blackLight">
                <label className="cursor-pointer" htmlFor="searchInput">
                  <IoIosSearch className="ml-3 text-2xl text-white opacity-75" />
                </label>
                <input
                  id="searchInput"
                  placeholder="Search"
                  value={query}
                  onChange={(e) => {
                    updateSearchQuery(e.target.value);
                  }}
                  type="text"
                  className="w-full flex-1 border-none bg-transparent py-2 text-sm text-white outline-none"
                  // className="w-full rounded-full border border-transparent bg-blackLight px-4 py-2 text-sm font-semibold text-white outline-none duration-300 focus:border-white/50 focus:outline-none"
                />
              </div>
            </nav>
          </div>
        </div>
        <div className="scrollbar-thin flex h-[23rem] w-full flex-col items-center overflow-y-auto">
          <div className="flex h-full w-full flex-wrap gap-2">
            {listSkills.map((skill) => (
              <button
                key={skill}
                className={`rounded-full border bg-blackLight px-4 py-2 text-sm transition-all duration-300 ease-in-out hover:bg-blackLight/50 ${isSkillSelected(skill) ? "border-primary" : "border-transparent"}`}
                onClick={() => toggleSkill(skill)}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SetupTags({ tags, setTags }: { tags: string[]; setTags: (tags: string[]) => void }) {
  const [listTags, setListTags] = useState<string[]>(availableTags);
  const [query, setQuery] = useState("");

  const toggleTag = (tag: string) => {
    // Check if tag is already selected
    const isSelected = tags.includes(tag);

    if (isSelected) {
      // Remove tag if already selected
      setTags(tags.filter((s) => s !== tag));
    } else {
      // Add tag if not selected
      setTags([...tags, tag]);
    }
  };

  const isTagSelected = (tag: string) => {
    return tags.includes(tag);
  };

  const updateSearchQuery = (newQuery: string) => {
    setQuery(newQuery);

    if (newQuery.trim() === "") {
      setListTags(availableTags);
      return;
    }

    const filteredTags = availableTags.filter((tag) => tag.toLowerCase().includes(newQuery.toLowerCase()));

    setListTags(filteredTags);
  };

  return (
    <div className="h-full w-full text-2xl font-bold text-white transition-all duration-300 ease-in-out">
      <div className="flex h-full w-full flex-col space-y-4">
        <div className="flex w-full items-center justify-between space-x-4">
          <h1>
            Tags <span className="text-sm text-white/50">{tags.length ? `(${tags.length}/10)` : "0/10"} tags selected.</span>
          </h1>
          <div className="w-1/2">
            <nav className="flex items-center justify-between gap-5">
              <div className="flex flex-1 items-center gap-1.5 rounded-full bg-blackLight">
                <label className="cursor-pointer" htmlFor="searchInput">
                  <IoIosSearch className="ml-3 text-2xl text-white opacity-75" />
                </label>
                <input
                  id="searchInput"
                  placeholder="Search"
                  value={query}
                  onChange={(e) => {
                    updateSearchQuery(e.target.value);
                  }}
                  type="text"
                  className="w-full flex-1 border-none bg-transparent py-2 text-sm text-white outline-none"
                  // className="w-full rounded-full border border-transparent bg-blackLight px-4 py-2 text-sm font-semibold text-white outline-none duration-300 focus:border-white/50 focus:outline-none"
                />
              </div>
            </nav>
          </div>
        </div>
        <div className="scrollbar-thin flex h-[23rem] w-full flex-col items-center overflow-y-auto">
          <div className="flex h-full w-full flex-wrap gap-2">
            {listTags.map((tag) => (
              <button
                key={tag}
                className={`rounded-full border bg-blackLight px-4 py-2 text-sm transition-all duration-300 ease-in-out hover:bg-blackLight/50 ${isTagSelected(tag) ? "border-primary" : "border-transparent"}`}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SetupComplete({ created, loading, username }: { created: boolean; loading: boolean; username: string }) {
  const router = useRouter();
  if (created) {
    toast.success("Profile created successfully!");
    router.push(`/profile/${username}`);
  }
  return (
    <div className="h-full w-full text-2xl font-bold text-white transition-all duration-300 ease-in-out">
      <div className="flex h-full w-full flex-col space-y-4">
        <div className="flex w-full items-center justify-between space-x-4">
          <h1>Setup Complete!</h1>
        </div>
        <div className="flex h-full w-full items-center justify-center">
          {/* Check animation */}{" "}
          {loading ? (
            <div className="flex h-full w-full flex-col items-center justify-center space-y-2">
              <BlueLoadingSpinner /> <p>Building your profile...</p>
            </div>
          ) : (
            <p className="text-4xl">✅</p>
          )}
        </div>
      </div>
    </div>
  );
}
