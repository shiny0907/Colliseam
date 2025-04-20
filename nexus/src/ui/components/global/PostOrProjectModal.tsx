"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { BlueLoadingSpinner } from "@/ui/Loading";
import ProjectIcon from "public/icons/icon-folder_code.svg";
import PostIcon from "public/icons/icon-flex_align_top_01.svg";
import AvatarChange from "@/ui/components/profile/AvatarChange";
import { IoCheckmarkSharp } from "react-icons/io5";
import TagInput from "@/ui/components/global/TagInput";
import { BlackLightInput, PostInput, ContentBlock, BlackLightTextArea } from "@/ui/standards/Inputs";
import { PrimaryButton, CancelButton } from "@/ui/standards/Buttons";
import { createPost } from "@/lib/api/posts/post";
import { useUser, useProfile } from "@/lib/store/zustand/user";

export default function CreatePostOrProjectModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [questionNumber, setQuestionNumber] = useState(1);
  const [choice, setChoice] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectAvatar, setProjectAvatar] = useState<File | null>(null);
  const [projectStatus, setProjectStatus] = useState("Public");
  const [paid, setPaid] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [questionaire, setQuestionaire] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);

  // Prevent modal from closing when ESC key is pressed
  useEffect(() => {
    const preventEscClose = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    // Add event listener
    document.addEventListener("keydown", preventEscClose, true);

    // Clean up
    return () => {
      document.removeEventListener("keydown", preventEscClose, true);
    };
  }, []);

  async function validateQuestions() {
    if (projectName.trim() === "") return false;
    if (projectDescription.trim() === "") return false;
    if (projectAvatar === null) return false;
    if (tags.length === 0) return false;
    if (questionaire.length === 0) return false;
    return true;
  }

  async function back() {
    if (questionNumber === 1 || questionNumber === 2) return;
    setQuestionNumber((prev) => prev - 1);
  }
  async function next() {
    setQuestionNumber((prev) => prev + 1);
  }
  async function submit() {
    if (!(await validateQuestions())) return;
    handleCreateProject();
  }
  async function handleCreateProject() {
    setLoading(true);
    try {
      // TODO: Implement create project logic
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError) {
        throw userError;
      }
      const { data: profileData, error: profileError } = await supabase.from("profiles").select("username").eq("id", user?.id!).single();
      if (profileError) {
        throw profileError;
      }

      // Ensure all fields match the expected types in the database schema
      const { error } = await supabase.from("projects").insert({
        name: projectName.replace(/\s+/g, "_"),
        description: projectDescription,
        owner: user?.id,
        tags: tags,
        avatar_url: "avatar.png", // Ensure this is never null
        looking_for: [], // Ensure this is a valid array
        on_github: false,
        private: projectStatus === "Private",
        owner_username: profileData?.username || "", // Provide default empty string to avoid null
      });

      if (error) {
        console.error("Error creating project:", error);
        setCreated(false);
        throw error;
      }

      toast.success("Project created successfully");
      setCreated(true);
      router.push(`/project/${projectName.replace(/\s+/g, "_")}`);
    } catch (error) {
      console.error("Failed to create project:", error);
      toast.error("Failed to create project");
      setCreated(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="no-scrollbar flex h-screen w-full flex-col overflow-x-hidden rounded-2xl border border-blackLighter bg-black text-white">
      <TransitionModal onClose={onClose} questionNumber={questionNumber} back={back} next={next} submit={submit}>
        {questionNumber === 1 && <PostOrProjectModal choice={choice} setChoice={setChoice} />}
        {questionNumber === 2 && choice === "Post" && <PostModal onClose={onClose} />}
        {questionNumber === 2 && choice === "Project" && (
          <ProjectModal
            projectName={projectName}
            projectDescription={projectDescription}
            projectAvatar={projectAvatar}
            projectStatus={projectStatus}
            paid={paid}
            tags={tags}
            questionaire={questionaire}
            setProjectName={setProjectName}
            setProjectDescription={setProjectDescription}
            setProjectAvatar={setProjectAvatar}
            setProjectStatus={setProjectStatus}
            setPaid={setPaid}
            setTags={setTags}
            setQuestionaire={setQuestionaire}
            loading={loading}
            created={created}
            onClose={onClose}
            createProject={submit}
          />
        )}
      </TransitionModal>
    </div>
  );
}

function TransitionModal({
  children,
  className,
  questionNumber,
  back,
  next,
  submit,
  loading,
  created,
  onClose,
}: {
  children: React.ReactNode;
  className?: string;
  questionNumber: number;
  back?: () => void;
  next?: () => void;
  submit?: () => void;
  loading?: boolean;
  created?: boolean;
  onClose?: () => void;
}) {
  return (
    <div
      className={`mx-auto rounded-xl border-blackLighter transition-all duration-300 ease-in-out ${className} h-full w-full`}
      // style={{ width, height }}
    >
      <div className="flex h-full flex-col p-5">
        <div className="flex-grow">{children}</div>
        <div className="flex justify-between">
          {questionNumber !== 2 && (
            <button className="rounded-full bg-blackLight px-4 py-2 text-sm font-bold text-white" onClick={onClose}>
              Cancel
            </button>
          )}
          {questionNumber !== 2 && (
            <button
              className={
                loading
                  ? "disabled rounded-full bg-blackLighter px-4 py-2 text-sm font-bold text-white"
                  : "rounded-full bg-primary px-4 py-2 text-sm font-bold text-white"
              }
              onClick={questionNumber === 2 ? submit : next}
            >
              {questionNumber === 2 ? "Submit" : "Next"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function PostOrProjectModal({ choice, setChoice }: { choice: string; setChoice: (choice: string) => void }) {
  return (
    <div className="h-full w-full text-white transition-all duration-300 ease-in-out">
      <div className="flex h-full w-full flex-col">
        <div className="w-full">
          <h1 className="text-2xl font-bold">What do you want to create?</h1>
        </div>
        <div className="flex h-full w-full items-center justify-center space-x-4">
          <div
            className={`flex h-2/3 w-1/2 flex-col items-center justify-center space-y-4 rounded-xl border bg-[#151515] hover:bg-blackLight ${choice === "Post" ? "border-primary" : "border-blackLighter"}`}
          >
            <button onClick={() => setChoice("Post")} className="flex w-full flex-1 flex-col items-center justify-center space-y-4">
              <Image src={PostIcon} width={100} height={100} alt="Developer" />
              <h2 className="text-lg font-bold">Post</h2>
            </button>
          </div>

          <div
            className={`flex h-2/3 w-1/2 flex-col items-center justify-center space-y-4 rounded-xl border bg-[#151515] hover:bg-blackLight ${choice === "Project" ? "border-primary" : "border-blackLighter"}`}
          >
            <button onClick={() => setChoice("Project")} className="flex w-full flex-1 flex-col items-center justify-center space-y-4">
              <Image src={ProjectIcon} width={100} height={100} alt="Designer" />
              <h2 className="text-lg font-bold">Project</h2>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PostModal({ onClose }: { onClose: () => void }) {
  const { user } = useUser();
  const { profile } = useProfile();
  const [title, setTitle] = useState<string>("");
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState<string>("");
  const [isTagInputVisible, setIsTagInputVisible] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Add a tag to the list
  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  // Remove a tag from the list
  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!user || !profile) {
      setError("You must be logged in to create a post");
      return;
    }

    // Validate form
    if (!title.trim()) {
      setError("Post title is required");
      return;
    }

    if (contentBlocks.length === 0 || !contentBlocks.some((block) => block.type === "text" && block.content.trim())) {
      setError("Post content is required");
      return;
    }

    if (tags.length === 0) {
      setError("At least one tag is required");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Ensure we have properly sorted blocks
      const sortedBlocks = [...contentBlocks].sort((a, b) => a.position - b.position);

      // Create formatted content blocks to save
      const formattedBlocks = sortedBlocks.map((block) => ({
        type: block.type,
        content: block.content,
        position: block.position,
      }));

      const postId = await createPost({
        title: title,
        type: "text",
        userId: user.id,
        tagIds: tags, // Note: This would normally be tag IDs, not names
        contentBlocks: formattedBlocks, // Send the formatted blocks with position
      });

      if (postId) {
        // Reset form & close modal
        onClose();

        // Refresh the feed
        router.refresh();
      } else {
        setError("Failed to create post");
      }
    } catch (err) {
      setError("An error occurred while creating the post");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-4">
        <h2 className="text-xl font-bold text-white">Create Post</h2>

        <div className="mb-4 mt-2 flex items-center space-x-3">
          <div className="relative overflow-hidden rounded-full">
            {profile?.avatar_url ? (
              <Image
                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${profile.avatar_url}`}
                alt={profile?.username || "User"}
                width={40}
                height={40}
                className="size-10 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gray-700">
                <span className="text-sm font-medium text-white">{profile?.username?.[0]?.toUpperCase() || "?"}</span>
              </div>
            )}
          </div>
          <BlackLightInput
            type="text"
            placeholder="Post title..."
            value={title}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
            className="w-full rounded-full border border-blackLighter text-sm font-medium"
          />
        </div>

        {/* Rich Content Editor */}
        <div className="mb-4 w-full">
          <PostInput
            value={contentBlocks}
            onChange={setContentBlocks}
            placeholder="What would you like to share?"
            className="focus:border-1 w-full focus:border-primary"
            maxHeight="300px"
          />
        </div>

        {/* Tags */}
        <div className="mb-4 flex w-full flex-col space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {isTagInputVisible ? (
                <div className="flex items-center space-x-2">
                  <BlackLightInput
                    type="text"
                    placeholder="Add tag"
                    value={tagInput}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTagInput(e.target.value)}
                    onKeyDown={(e: React.KeyboardEvent) => e.key === "Enter" && addTag()}
                    className="w-32 rounded-full border border-blackLighter px-2 py-1 text-sm font-medium"
                  />
                  <button onClick={addTag} className="ml-1 rounded-full bg-primary px-3 py-1 text-sm text-white hover:bg-primary/80">
                    Add
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsTagInputVisible(true)}
                  className="flex items-center space-x-1 rounded-full bg-blackLight px-3 py-1 text-sm text-white hover:bg-blackLighter"
                >
                  <span>+ Add Tags</span>
                </button>
              )}
              <p className="text-xs text-gray-400">Minimum 1 tag required</p>
            </div>
          </div>

          {/* Display tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <div key={tag} className="flex items-center rounded-full bg-gray-800 px-3 py-1 text-sm text-blue-400">
                  {tag}
                  <button onClick={() => removeTag(tag)} className="ml-2 text-gray-400 hover:text-white">
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Error message */}
        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>

      {/* Action buttons - now in a sticky footer */}
      <div className="sticky bottom-0 border-t border-blackLighter bg-black p-4 shadow-lg">
        <div className="flex justify-end space-x-3">
          <CancelButton onClick={onClose} className="rounded-full bg-blackLight px-4 py-2 text-white hover:bg-blackLighter">
            Cancel
          </CancelButton>
          <PrimaryButton
            onClick={handleSubmit}
            disabled={isSubmitting || !title.trim() || contentBlocks.length === 0 || tags.length === 0}
            className={`rounded-full bg-primary px-4 py-2 text-white hover:bg-primary/80 ${
              isSubmitting || !title.trim() || contentBlocks.length === 0 || tags.length === 0 ? "cursor-not-allowed opacity-50" : ""
            }`}
          >
            {isSubmitting ? "Posting..." : "Create Post"}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

function ProjectModal({
  projectName,
  projectDescription,
  projectAvatar,
  projectStatus,
  paid,
  tags,
  questionaire,
  setProjectName,
  setProjectDescription,
  setProjectAvatar,
  setProjectStatus,
  setPaid,
  setTags,
  setQuestionaire,
  loading,
  created,
  createProject,
  onClose,
}: {
  projectName: string;
  projectDescription: string;
  projectAvatar: File | null;
  projectStatus: string;
  paid: boolean;
  tags: string[];
  questionaire: string[];
  setProjectName: (name: string) => void;
  setProjectDescription: (description: string) => void;
  setProjectAvatar: (avatar: File | null) => void;
  setProjectStatus: (status: string) => void;
  setPaid: (paid: boolean) => void;
  setTags: (tags: string[]) => void;
  setQuestionaire: (questionaire: string[]) => void;
  loading: boolean;
  created: boolean;
  createProject: () => void;
  onClose: () => void;
}) {
  const projectAvatarEntry = useRef<HTMLInputElement | null>(null);
  const [questionInput, setQuestionInput] = useState("");
  const [questionInputs, setQuestionInputs] = useState<string[]>([""]);
  const [errors, setErrors] = useState<{
    name: string | null;
    description: string | null;
    avatar: string | null;
    tags: string | null;
    questions: string | null;
  }>({
    name: null,
    description: null,
    avatar: null,
    tags: null,
    questions: null,
  });

  const validateFields = useCallback(() => {
    const newErrors = {
      name: "",
      description: "",
      avatar: "",
      tags: "",
      questions: "",
    };

    let isValid = true;

    if (projectName.trim() === "") {
      newErrors.name = "Project name is required";
      isValid = false;
    }

    if (projectDescription.trim() === "") {
      newErrors.description = "Project description is required";
      isValid = false;
    }

    if (projectAvatar === null) {
      newErrors.avatar = "Project image is required";
      isValid = false;
    }

    if (tags.length === 0) {
      newErrors.tags = "At least one tag is required";
      isValid = false;
    }

    if (questionaire.length === 0) {
      newErrors.questions = "At least one question is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  }, [projectName, projectDescription, projectAvatar, tags, questionaire]);

  const handleQuestionChange = useCallback(
    (value: string, index: number) => {
      const newQuestionInputs = [...questionInputs];
      newQuestionInputs[index] = value;
      setQuestionInputs(newQuestionInputs);

      // Clear question error when typing
      if (errors.questions) {
        setErrors((prev) => ({ ...prev, questions: null }));
      }
    },
    [questionInputs, errors.questions],
  );

  const addQuestionInput = useCallback(() => {
    // Add the current question to the questionaire state if it's not empty
    const lastIndex = questionInputs.length - 1;
    const lastQuestion = questionInputs[lastIndex];

    if (lastQuestion.trim()) {
      setQuestionaire([...questionaire, lastQuestion]);
      // Add a new empty input
      setQuestionInputs([...questionInputs, ""]);

      // Clear question error when adding a question
      if (errors.questions) {
        setErrors((prev) => ({ ...prev, questions: null }));
      }
    }
  }, [questionInputs, questionaire, setQuestionaire, errors.questions]);

  const removeQuestionInput = useCallback(
    (index: number) => {
      // Remove the question from both the inputs and the questionaire
      const newQuestionInputs = [...questionInputs];
      newQuestionInputs.splice(index, 1);

      // Make sure we always have at least one input
      if (newQuestionInputs.length === 0) {
        newQuestionInputs.push("");
      }

      setQuestionInputs(newQuestionInputs);

      // Update the questionaire state to match
      const newQuestionaire = [...questionaire];
      if (index < newQuestionaire.length) {
        newQuestionaire.splice(index, 1);
        setQuestionaire(newQuestionaire);
      }
    },
    [questionInputs, questionaire, setQuestionaire],
  );

  const newProjectAvatarEntry = useCallback(() => {
    const selectedFile = projectAvatarEntry.current?.files?.[0];
    setProjectAvatar(selectedFile || null);

    // Clear avatar error when selecting a file
    if (errors.avatar && selectedFile) {
      setErrors((prev) => ({ ...prev, avatar: null }));
    }
  }, [setProjectAvatar, errors.avatar]);

  const handleCreateProject = useCallback(() => {
    if (validateFields()) {
      // Proceed with project creation
      console.log("Project validated successfully");
      createProject();
      // Add your project creation logic here
    } else {
      console.log("Validation failed");
    }
  }, [validateFields, createProject]);

  return (
    <div className="h-full w-full text-white">
      <div className="flex h-full w-full space-x-8">
        <div className="flex w-1/3 flex-col space-y-4">
          <div className="mr-auto flex flex-col items-center justify-center space-y-2">
            <h1 className="text-lg font-semibold">Project Picture</h1>
            <AvatarChange
              avatar={projectAvatar}
              setAvatar={setProjectAvatar}
              avatarEntry={projectAvatarEntry}
              newAvatarEntry={newProjectAvatarEntry}
              size={20}
              imgSize={20}
              className="w-max"
            />
            {errors.avatar && <div className="text-sm text-red-500">{errors.avatar}</div>}
          </div>
          <div className="flex flex-col justify-center space-y-2">
            <h1 className="text-lg font-semibold">Project Name</h1>
            <BlackLightInput
              type="text"
              placeholder="Type Here"
              value={projectName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setProjectName(e.target.value);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: null }));
                }
              }}
              maxLength={20}
              className={`w-full rounded-xl ${errors.name ? "border border-red-500" : ""} bg-blackLight px-4 py-2 text-white placeholder:text-white/50 focus:outline-none`}
            />
            {errors.name && <div className="text-sm text-red-500">{errors.name}</div>}
          </div>
          <div className="flex flex-col justify-center space-y-2">
            <h1 className="text-lg font-semibold">Project Description</h1>
            <BlackLightTextArea
              placeholder="Type Here"
              value={projectDescription}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                setProjectDescription(e.target.value);
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: null }));
                }
              }}
              maxLength={150}
              rows={4}
              className={`h-24 w-full resize-none rounded-xl ${errors.description ? "border border-red-500" : ""} bg-blackLight px-4 py-2 text-white placeholder:text-white/50 focus:outline-none`}
            />
            {errors.description && <div className="text-sm text-red-500">{errors.description}</div>}
          </div>
          <div className="flex w-full flex-col justify-center space-y-2">
            <h1 className="text-lg font-semibold">Project Status</h1>
            <div className="mr-auto flex w-full flex-col items-center space-y-2">
              <label className="flex w-full cursor-pointer items-center justify-between">
                <span className="text-sm font-semibold text-white">Public</span>
                <input
                  type="radio"
                  name="projectStatus"
                  value="Public"
                  checked={projectStatus === "Public"}
                  onChange={(e) => setProjectStatus(e.target.value)}
                  className="hidden"
                />
                <div
                  className={`flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-${projectStatus === "Public" ? "primary" : "blackLight"}`}
                >
                  {projectStatus === "Public" && <IoCheckmarkSharp className="h-4 w-4 text-white" />}
                </div>
              </label>
              <label className="flex w-full cursor-pointer items-center justify-between">
                <span className="text-sm font-semibold text-white">Private</span>
                <input
                  type="radio"
                  name="projectStatus"
                  value="Private"
                  checked={projectStatus === "Private"}
                  onChange={(e) => setProjectStatus(e.target.value)}
                  className="hidden"
                />
                <div
                  className={`flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-${projectStatus === "Private" ? "primary" : "blackLight"}`}
                >
                  {projectStatus === "Private" && <IoCheckmarkSharp className="h-4 w-4 text-white" />}
                </div>
              </label>
            </div>
          </div>
        </div>
        <div className="flex h-full w-3/5 flex-col space-y-4">
          <div className="flex h-full flex-col space-y-4">
            <div className="flex flex-col justify-center space-y-2">
              <h1 className="text-lg font-semibold">Tags</h1>
              <TagInput
                tags={tags}
                setTags={(newTags) => {
                  setTags(newTags);
                  if (errors.tags && newTags.length > 0) {
                    setErrors((prev) => ({ ...prev, tags: null }));
                  }
                }}
                maxTags={5}
                placeholder="Add up to 5 tags..."
              />
              {errors.tags && <div className="text-sm text-red-500">{errors.tags}</div>}
            </div>
            <div className="flex flex-col justify-center space-y-2">
              <h1 className="text-lg font-semibold">
                Questions <span className="text-sm text-white/50">(Optional)</span>
              </h1>
              {questionInputs.map((question, index) => (
                <div key={index} className="mb-2 flex items-center space-x-2">
                  <input
                    type="text"
                    placeholder={`Question ${index + 1}`}
                    value={question}
                    onChange={(e) => handleQuestionChange(e.target.value, index)}
                    className={`w-full rounded-xl ${errors.questions ? "border border-red-500" : ""} bg-blackLight px-4 py-2 text-white placeholder:text-white/50 focus:outline-none`}
                  />
                  {index > 0 && (
                    <button
                      onClick={() => removeQuestionInput(index)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500/20 text-red-500 hover:bg-red-500/30"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button onClick={addQuestionInput} className="mt-2 w-max rounded-full bg-primary px-4 py-2 text-white">
                Add Question
              </button>
              {errors.questions && <div className="text-sm text-red-500">{errors.questions}</div>}
            </div>
          </div>
          <div className="flex w-full justify-between">
            <PrimaryButton onClick={onClose} className="rounded-full bg-blackLight px-4 py-2 text-white">
              Cancel
            </PrimaryButton>
            <PrimaryButton onClick={handleCreateProject} disabled={loading} className={`rounded-full bg-primary px-4 py-2 text-white`}>
              Create
            </PrimaryButton>
          </div>
        </div>
        {loading && <BlueLoadingSpinner />}
        {created && (
          <div className="flex h-full w-full items-center justify-center">
            <div className="flex flex-col items-center space-y-4">
              <h1 className="text-2xl font-bold">Project Created!</h1>
              <button onClick={onClose} className="rounded-full bg-primary px-4 py-2 text-white">
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
