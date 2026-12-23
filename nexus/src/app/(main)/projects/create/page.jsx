"use client";

import { createClient } from "@/utils/supabase/client";


import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { ImagePlus, Minus, Plus, Search, Trash2, UsersRound, X } from "lucide-react";

import availableTagsJson from "@/utils/data/availableTags.json";
import styles from "@/ui/styles.module.css";

import CharacterCounter from "@/ui/components/CharacterCounter"; // Adjust the import path accordingly
import { replaceSpaces } from "@/utils/importantfunctions2";
import { toast } from "sonner";
import Select from "@/ui/ds/Select";

// import { createProjectMessageTable } from "@/utils/processes/messageFunctions";
import { addProjectMember } from "@/utils/processes/projectFunctions";
import { sendProjectAlerts } from "@/lib/social";

// Force dynamic rendering to prevent build-time Supabase errors
export const dynamic = "force-dynamic";

export default function CreateProject() {
  const router = useRouter();
  let supabase;

  try {
    supabase = createClient();
  } catch (error) {
    console.error("Error initializing Supabase client:", error);
  }

  const filesEntry = useRef(null);
  const avatarEntry = useRef(null);
  const [files, setFiles] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [chosenTags, setChosenTags] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  const [maxTagError, setMaxTagError] = useState("");
  const [isPayNone, setIsPayNone] = useState(false);

  const [projectName, setProjectName] = useState("");
  const [about, setAbout] = useState("");
  const [lookingFor, setLookingFor] = useState("");
  const [budget, setBudget] = useState("");
  const [budgetOrNone, setBudgetOrNone] = useState("budget");

  const [selectedPayType, setSelectedPayType] = useState("Hr");

  const [creatingProject, setCreatingProject] = useState(false);

  // const [projectsInfo, setProjectsInfo] = useState('')

  const [error, setError] = useState({
    projectName: "",
    about: "",
    lookingFor: "",
    budget: "",
    coverPage: "",
    tags: "",
  });

  let validationErrors = {
    projectName: "",
    about: "",
    lookingFor: "",
    budget: "",
    coverPage: "",
    tags: "",
  };

  const [roles, setRoles] = useState([]);

  useEffect(() => {
    setAvailableTags(availableTagsJson.tags);
    return () => {
      setFiles(null);
      setAvatar(null);
    };
  }, []);

  function newFileEntry() {
    const selectedFile = filesEntry.current.files[0];
    setFiles(selectedFile);
    // console.log(files);
  }

  function newAvatarEntry() {
    const selecteddFile = avatarEntry.current.files[0];
    setAvatar(selecteddFile);
    // console.log(avatar);
  }

  function toggleTag(tag) {
    if (chosenTags.includes(tag)) {
      setChosenTags(chosenTags.filter((t) => t !== tag));
    } else if (chosenTags.length < 10) {
      setChosenTags([...chosenTags, tag]);
      setMaxTagError("");
    } else {
      setMaxTagError("Max tags reached");
    }
  }

  const [tagsVisibility, setTagsVisibility] = useState(false);
  const displayTags = () => {
    setTagsVisibility(!tagsVisibility);
  };

  const addRole = () => {
    if (roles.length < 8) setRoles([...roles, { role: "", count: 1 }]);
  };

  const handleRoleChange = (index, field, value) => {
    const newRoles = [...roles];
    newRoles[index][field] = value;
    setRoles(newRoles);
  };

  const createProject = async () => {
    const formData = new FormData();
    formData.append("avatar", avatar);
    formData.append("thumbnail", files);
    formData.append("project_name", projectName);
    formData.append("about", about);
    formData.append("looking_for", JSON.stringify(roles));
    formData.append("tags", JSON.stringify(chosenTags));
    formData.append("budget", budgetOrNone === "budget" ? budget : "0");
    const hasConsecutiveCharacters = (text) => /(.)\1{5,}/.test(text); // checks for consecutive characters.

    // Check if Supabase client is available
    if (!supabase) {
      toast.error("Unable to connect to database. Please try again later.");
      return;
    }

    try {
      // Validate project name uniqueness
      let projectsData = [];
      try {
        const { data, error } = await supabase.from("projects").select("name");
        if (error) {
          console.error("Error fetching projects:", error);
          toast.error("Error checking project names. Please try again.");
          return;
        }
        if (data) {
          projectsData = data;
        }
      } catch (err) {
        console.error("Error fetching projects:", err);
        toast.error("Error checking project names. Please try again.");
        return;
      }

      // Check for duplicate project names
      const duplicateName = projectsData.some((project) => project.name === projectName);
      if (duplicateName) {
        validationErrors.projectName = "Another project has this name. Please choose another name.";
        toast.error("Another project has this name. Please choose another name.");
      }
    } catch (err) {
      console.error("Error in project validation:", err);
      toast.error("Error validating project. Please try again.");
      return;
    }

    if (chosenTags.length < 3) {
      validationErrors.tags = "Please select at least 3 tags";
      toast.error("Please select at least 3 tags");
    }

    if (projectName === "") {
      validationErrors.projectName = "Please fill in this field";
      toast.error("Please enter a project name.");
    } else if (projectName.length < 5) {
      validationErrors.projectName = "Please enter at least 5 characters";
      toast.error("Your project name must be at least 5 characters long.");
    } else if (hasConsecutiveCharacters(projectName)) {
      validationErrors.projectName = "Please avoid consecutive characters";
      toast.error("Your project name cannot have consecutive characters.");
    }

    if (about === "") {
      validationErrors.about = "Please fill in this field";
      toast.error("Please enter a project description.");
    } else if (about.length < 100) {
      validationErrors.about = "Please enter at least 100 characters";
      toast.error("Your project description must be at least 100 characters long.");
    }

    // if (lookingFor === "") {
    //   validationErrors.lookingFor = "Please fill in this field";
    // } else if (lookingFor.length < 100) {
    //   validationErrors.lookingFor = "Please enter at least 100 characters";
    // }

    // open roles are { role, count }, the same as Project settings > Open roles
    const roleNames = roles.map((r) => r.role.trim().toLowerCase());
    if (roleNames.some((n) => !n)) validationErrors.lookingFor = "Name each role, or remove it.";
    else if (roleNames.some((n, i) => roleNames.indexOf(n) !== i)) validationErrors.lookingFor = "Each role can only be on the list once.";

    if (budgetOrNone === "budget" && budget === "") {
      validationErrors.budget = "Please fill in this field";
      toast.error("Please enter a budget for your project.");
    } else if (budgetOrNone === "budget" && (budget < 5 || budget > 5000)) {
      validationErrors.budget = "Please enter a valid budget between $5 and $5000";
      toast.error("Please enter a valid budget for your project.");
    }

    if (files === null) {
      validationErrors.coverPage = "Please upload a cover page";
      toast.error("Please upload a cover image for your project.");
    }

    setError(validationErrors);

    if (Object.values(validationErrors).every((error) => error === "")) {
      createProjectFinal();
    }
  };

  const createProjectErrorRef = useRef(null);
  const createProjectFinal = async () => {
    createProjectErrorRef.current = null;
    setCreatingProject(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    const { data: myProfile } = await supabase.from("profiles").select("username, avatar_url").eq("id", user?.id).maybeSingle();
    let madeRow = null;
    try {
      const { data: made, error: createProjectError } = await supabase
        .from("projects")
        .insert([
          {
            name: replaceSpaces(projectName),
            description: about,
            tags: chosenTags,
            looking_for: roles.map((r) => ({ role: r.role.trim(), count: r.count || 1 })),
            owner_username: myProfile?.username || null,
            budget: budgetOrNone === "budget" ? budget : "0",
            thumbnail_url: "thumbnail.png",
            avatar_url: "avatar.png",
            owner: user?.id,
            created_at: new Date(),
          },
        ])
        .select();

      if (createProjectError) {
        createProjectErrorRef.current = createProjectError;
        throw createProjectError;
      }
      madeRow = made?.[0] || null;
      console.log("Create Questionaire reached");
      await createQuestionaire(made?.[0]?.id);

      let filePath = `${projectName}/thumbnail.png`;
      let filePath2 = `${projectName}/avatar.png`;

      const { error } = await supabase.storage.from("projects").upload(filePath, files);
      const { error: error2 } = await supabase.storage.from("projects").upload(filePath2, avatar);

      if (error) {
        setCreatingProject(false);
        throw error;
      }

      if (error2) {
        setCreatingProject(false);
        throw error2;
      }
    } catch (error) {
      console.error(error);
      // the project itself wasn't made: stay here so nothing is lost
      if (error === createProjectErrorRef.current) {
        setCreatingProject(false);
        return toast.error("Couldn't create the project. Try again.");
      }
    }
    await addProjectMember(projectName, null, user?.id, "owner");
    // people watching for these roles hear about the new project
    if (madeRow && user?.id)
      await sendProjectAlerts(madeRow, roles.map((r) => r.role), { id: user.id, username: myProfile?.username || "", avatar_url: myProfile?.avatar_url }).catch(() => 0);

    router.push(`/project/${projectName}`);
    // await createProjectMessageTable(projectName + "_project_groupchat", projectName);
  };

  // starts the join form with one question; the owner changes it in Project settings > Joining
  const createQuestionaire = async (projectId) => {
    console.log("Create Questionaire Function called.");
    try {
      const { error: createProjectQuestionaireError } = await supabase
        .from("project_questionaire")
        .insert([
          {
            created_at: new Date(),
            questions: ["What would you like to work on here?"],
            msg_from_owner: "",
            project_name: replaceSpaces(projectName),
            project_id: projectId ?? null,
          },
        ])
        .select();

      if (createProjectQuestionaireError) {
        console.log("Project Questionaire not created.");
        setCreatingProject(false);
        console.log("Error in createProjectQuestionaire:", createProjectQuestionaireError.message);
        throw createProjectQuestionaireError;
      } else {
        console.log("Project Questionaire created.");
      }
      console.log("Project Questionaire outline created.");
    } catch (error) {
      console.error("Error in createQuestionaire:", error);
    }
  };

  const [tagFilter, setTagFilter] = useState("");
  const avatarPreview = avatar && typeof avatar === "object" ? URL.createObjectURL(avatar) : null;
  const thumbPreview = files && typeof files === "object" ? URL.createObjectURL(files) : null;
  // Hundreds of topics exist: show the first 40 until you search
  const visibleTags = (tagFilter ? availableTags.filter((t) => t.toLowerCase().includes(tagFilter.toLowerCase())) : availableTags).slice(0, 40);
  const Err = ({ msg }) => (msg ? <p className="text-sm text-[#FF8080]">{msg}</p> : null);

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-6 text-white md:px-8 md:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="ds-h1">Create a project</h1>
        <p className="ds-meta">Tell people what you are building and who you need. You can change all of this later.</p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-6">
          {/* Basics */}
          <section className="ds-card ds-card-pad flex flex-col gap-5">
            <h2 className="ds-h3">Basics</h2>
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="flex flex-col gap-2">
                <span className="ds-field-label">Icon</span>
                <label className="group relative flex size-24 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/20 bg-blackLight transition-colors hover:border-white/40">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="" className="size-full object-cover" />
                  ) : (
                    <ImagePlus size={22} strokeWidth={1.75} className="text-white/50 group-hover:text-white" />
                  )}
                  <input name="avatar" type="file" accept="image/*" ref={avatarEntry} className="hidden" onChange={newAvatarEntry} />
                </label>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="ds-field-label">Cover picture</span>
                <label className="group relative flex h-24 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/20 bg-blackLight transition-colors hover:border-white/40">
                  {thumbPreview ? (
                    <img src={thumbPreview} alt="" className="size-full object-cover" />
                  ) : (
                    <span className="flex items-center gap-2 text-sm text-white/50 group-hover:text-white">
                      <ImagePlus size={18} strokeWidth={1.75} /> Add a wide picture
                    </span>
                  )}
                  <input name="thumbnail" type="file" accept="image/*" ref={filesEntry} className="hidden" onChange={newFileEntry} />
                </label>
              </div>
            </div>
            <Err msg={error.coverPage} />

            <label className="flex flex-col gap-2">
              <span className="flex items-baseline justify-between">
                <span className="ds-field-label">Name</span>
                <span className="ds-caption">{projectName.length}/20</span>
              </span>
              <input
                name="project_name"
                className="ds-input"
                placeholder="StudySync"
                maxLength={20}
                onChange={(e) => {
                  setProjectName(e.target.value);
                  setError({ ...error, projectName: "" });
                }}
              />
              <Err msg={error.projectName} />
            </label>

            <label className="flex flex-col gap-2">
              <span className="flex items-baseline justify-between">
                <span className="ds-field-label">What is it?</span>
                <span className="ds-caption">{about.length}/150</span>
              </span>
              <textarea
                name="about"
                rows={3}
                className="ds-textarea"
                placeholder="One or two sentences on what you are building and for whom."
                maxLength={150}
                onChange={(e) => {
                  setAbout(e.target.value);
                  setError({ ...error, about: "" });
                }}
              />
              <Err msg={error.about} />
            </label>
          </section>

          {/* Topics */}
          <section className="ds-card ds-card-pad flex flex-col gap-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="ds-h3">Topics</h2>
              <span className={`text-xs font-medium ${chosenTags.length >= 3 ? "text-[#6EE7A0]" : "text-white/50"}`}>
                {chosenTags.length}/10 · at least 3
              </span>
            </div>
            {chosenTags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {chosenTags.map((tag) => (
                  <span key={tag} className="ds-tag pr-1">
                    {tag}
                    <button onClick={() => toggleTag(tag)} className="rounded-full p-0.5 hover:bg-primary/30" aria-label={`Remove ${tag}`}>
                      <X size={12} strokeWidth={2.5} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <label className="ds-search">
              <Search size={16} strokeWidth={1.75} />
              <input value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} placeholder="Find a topic" />
            </label>
            <div className="custom-scrollbar flex max-h-48 flex-wrap gap-2 overflow-y-auto">
              {visibleTags.map((tag) => (
                <button key={tag} onClick={() => toggleTag(tag)} className={`ds-chip ${chosenTags.includes(tag) ? "ds-chip-active" : ""}`}>
                  {tag}
                </button>
              ))}
            </div>
            <Err msg={maxTagError || error.tags} />
          </section>

          {/* Roles */}
          <section className="ds-card ds-card-pad flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="ds-h3">Who do you need?</h2>
              <p className="text-sm text-white/60">Add the roles you are looking for. They show up as chips in Discover.</p>
            </div>
            {roles.map((role, index) => (
              <div key={index}>
                <div className="flex items-center gap-2">
                  <input
                    aria-label="Role name"
                    value={role.role}
                    onChange={(e) => handleRoleChange(index, "role", e.target.value)}
                    className="ds-input min-w-0 flex-1 bg-black"
                    placeholder="Frontend Developer"
                    maxLength={30}
                  />
                  <div className="flex h-10 shrink-0 items-center rounded-full bg-black px-1" role="group" aria-label="Spots">
                    <button type="button" onClick={() => handleRoleChange(index, "count", Math.max(1, (role.count || 1) - 1))} disabled={(role.count || 1) <= 1} className="ds-icon-btn size-8 disabled:opacity-30" aria-label="One spot fewer">
                      <Minus size={14} />
                    </button>
                    <span className="w-14 text-center text-sm font-medium tabular-nums">
                      {role.count || 1} {(role.count || 1) === 1 ? "spot" : "spots"}
                    </span>
                    <button type="button" onClick={() => handleRoleChange(index, "count", Math.min(9, (role.count || 1) + 1))} disabled={(role.count || 1) >= 9} className="ds-icon-btn size-8 disabled:opacity-30" aria-label="One more spot">
                      <Plus size={14} />
                    </button>
                  </div>
                  <button type="button" onClick={() => setRoles(roles.filter((_, i) => i !== index))} className="ds-icon-btn shrink-0" aria-label="Remove role">
                    <Trash2 size={16} strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            ))}
            <button type="button" onClick={addRole} disabled={roles.length >= 8} className="ds-btn ds-btn-tertiary self-start disabled:opacity-40">
              <Plus size={16} strokeWidth={2.25} /> Add a role
            </button>
            <Err msg={error.lookingFor} />
          </section>

          {/* Pay */}
          <section className="ds-card ds-card-pad flex flex-col gap-4">
            <h2 className="ds-h3">Pay</h2>
            <div className="ds-tabs">
              <button
                onClick={() => {
                  setBudgetOrNone("none");
                  setBudget("");
                }}
                className={`ds-tab ${budgetOrNone === "none" ? "ds-tab-active" : ""}`}
              >
                Unpaid
              </button>
              <button onClick={() => setBudgetOrNone("budget")} className={`ds-tab ${budgetOrNone === "budget" ? "ds-tab-active" : ""}`}>
                Paid
              </button>
            </div>
            {budgetOrNone === "budget" && (
              <div className="flex flex-wrap items-center gap-3">
                <label className="ds-search w-48">
                  <span className="text-white/60">$</span>
                  <input
                    id="budget"
                    type="number"
                    min={5}
                    max={5000}
                    placeholder="25"
                    value={budget}
                    onChange={(e) => {
                      setBudget(e.target.value);
                      setError({ ...error, budget: "" });
                    }}
                  />
                </label>
                <Select
                  value={selectedPayType}
                  onChange={setSelectedPayType}
                  label="Pay period"
                  className="w-40"
                  options={[
                    { value: "Hr", label: "per hour" },
                    { value: "We", label: "per week" },
                    { value: "Mo", label: "per month" },
                  ]}
                />
              </div>
            )}
            <Err msg={error.budget} />
          </section>
        </div>

        {/* Live preview */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
          <h2 className="ds-overline">Preview in Discover</h2>
          <div className="ds-card overflow-hidden">
            <div className="h-28 bg-blackLight">
              {thumbPreview ? <img src={thumbPreview} alt="" className="size-full object-cover" /> : <div className="size-full bg-gradient-to-br from-primary/40 via-[#8FB4FF]/10 to-transparent" />}
            </div>
            <div className="-mt-8 flex flex-col gap-3 p-5">
              <div className="size-14 overflow-hidden rounded-xl border-4 border-[#151515] bg-blackLight">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="" className="size-full object-cover" />
                ) : (
                  <span className="flex size-full items-center justify-center text-lg font-bold">{projectName?.[0]?.toUpperCase() || "?"}</span>
                )}
              </div>
              <div>
                <p className="text-base font-semibold">{projectName || "Your project"}</p>
                <p className="text-sm text-white/50">
                  {budgetOrNone === "budget" ? (budget ? `$${budget} ${{ Hr: "per hour", We: "per week", Mo: "per month" }[selectedPayType]}` : "Paid") : "Unpaid"}
                </p>
              </div>
              <p className="text-sm leading-6 text-white/70">{about || "What it is will show here."}</p>
              {roles.some((r) => r.role) && (
                <div className="flex flex-wrap gap-1.5">
                  {roles
                    .filter((r) => r.role)
                    .map((r, i) => (
                      <span key={i} className="ds-chip">
                        <UsersRound size={12} strokeWidth={2} /> {r.role}
                      </span>
                    ))}
                </div>
              )}
              {chosenTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {chosenTags.map((t) => (
                    <span key={t} className="ds-tag">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <button onClick={createProject} disabled={creatingProject} className="ds-btn ds-btn-primary ds-btn-lg ds-btn-block">
            {creatingProject ? "Creating..." : "Create project"}
          </button>
        </aside>
      </div>

      {creatingProject && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="size-10 animate-spin rounded-full border-2 border-white/15 border-t-primary" />
            <p className="ds-h2">Setting up {projectName}...</p>
          </div>
        </div>
      )}
    </div>
  );
}
