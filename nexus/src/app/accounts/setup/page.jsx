"use client";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import CharacterCounter from "@/app/ui/components/CharacterCounter";
import { HiPlusSmall } from "react-icons/hi2";

// Profile example
const Profile = {
  username: "",
  fullname: "",
  id: "",
  aboutme: "",
  website: "",
  avatarUrl: "",
  bannerUrl: "",
  points: 0,
  connections: [],
  postIDs: [],
  postsUpvoted: [],
  postsDownvoted: [],
  postsSaved: [],
  skills: [],
  availability: "",
  usersFollowing: [],
  followedBy: [],
  hours: 0,
  dateCreated: "",
};

export default function SetupProfile() {
  const router = useRouter();
  const supabase = createClient();

  const avatarEntry = useRef(null);
  const [avatar, setAvatar] = useState(null);

  const [user, setUser] = useState({
    id: "",
    username: "",
    full_name: "",
    avatar_url: "",
    website: "",
    aboutme: {
      bio: "Hi! I'm an alt account, and currently testing the accounts setup to see how well it works.",
      title: "Alt Account",
      subtitle: "",
    },
    skills: [],
    uemail: "",
    banner_url: "",
    connections: [],
    availability: "",
    dateCreated: new Date(),
  });
  const [questionNumber, setQuestionNumber] = useState(1);
  const [error, setError] = useState(null);

  const validateQuestion = () => {
    setError(null);
    console.log("Validating question number:", questionNumber);

    switch (questionNumber) {
      case 0:
        return true;
        break;
      case 1:
        if (user.username === "") {
          setError("Username cannot be empty");
          console.log("Validation failed: Username cannot be empty");
          return false;
        } else if (user.username.length < 5) {
          setError("Username must be at least 5 characters long");
          console.log("Validation failed: Username must be at least 3 characters long");
          return false;
        } else if (user.username.length > 15) {
          setError("Username must be at most 15 characters long");
          console.log("Validation failed: Username must be at most 15 characters long");
          return false;
        } else if (!/^[a-zA-Z0-9_]*$/.test(user.username)) {
          setError("Username must only contain letters, numbers, and underscores");
          console.log("Validation failed: Username must only contain letters, numbers, and underscores. No spaces.");
          return false;
        } else if (checkUsername() === false) {
          console.log("Validation failed: Username already exists");
          return false;
        }
        break;
      case 2:
        if (error !== null) {
          setError("Please go back and enter a valid username");
          gobackQuestion();
          return false;
        }
        if (user.full_name === "") {
          setError("Full name cannot be empty");
          console.log("Validation failed: Full name cannot be empty");
          return false;
        } else if (user.full_name.length < 5) {
          setError("Full name must be at least 5 characters long");
          console.log("Validation failed: Full name must be at least 5 characters long");
          return false;
        } else if (user.full_name.length > 50) {
          setError("Full name must be at most 50 characters long");
          console.log("Validation failed: Full name must be at most 50 characters long");
          return false;
        }
        break;
      case 3:
        if (avatar === null) {
          setError("Please upload an avatar");
          console.log("Validation failed: Please upload an avatar");
          return false;
        }
        break;
      case 4:
        if (user.website === "") {
          setError("It's fine to not have a website.");
          // console.log("Validation failed: Website cannot be empty");
          // return false;
          return true;
        }
        break;
      case 5:
        if (user.aboutme.title === "") {
          setError("Title cannot be empty");
          console.log("Validation failed: Title cannot be empty");
          return false;
        } else if (user.aboutme.title.length < 5) {
          setError("Title must be at least 5 characters long");
          console.log("Validation failed: Title must be at least 5 characters long");
          return false;
        }
        break;
      case 6:
        if (user.aboutme.bio === "") {
          setError("About me cannot be empty");
          console.log("Validation failed: About me cannot be empty");
          return false;
        } else if (user.aboutme.bio.length < 50) {
          setError("About me must be at least 50 characters long");
          console.log("Validation failed: About me must be at least 50 characters long");
          return false;
        } else if (user.aboutme.bio.length > 200) {
          setError("About me must be at most 200 characters long");
          console.log("Validation failed: About me must be at most 200 characters long");
          return false;
        }
        break;
      case 7:
        return true;
      // break;
      default:
        // Handle unexpected question numbers
        console.log("Unexpected question number: ", questionNumber);
        return false;
    }
    return true;
  };

  const checkUsername = async () => {
    const { data, error } = await supabase.from("profiles").select("username").eq("username", user.username);
    if (error) {
      console.log("Error checking username: ", error.message);
      return true;
    }
    if (data.length > 0) {
      setError("Username already exists");
      console.log("Username already exists");
      return false;
    }
  };

  const advanceQuestion = () => {
    if (questionNumber === 1) {
      if (validateQuestion() === false) {
        console.log("Validation failed. Not advancing.");
        return;
      } else {
        console.log("Validation passed. Advancing.");
        setTimeout(() => {
          setQuestionNumber((prev) => prev + 1);
        }, 300);
      }
    } else {
      if (!validateQuestion()) {
        console.log("Validation failed. Not advancing.");
        return;
      }
      setQuestionNumber((prev) => prev + 1);
    }
  };

  const gobackQuestion = () => {
    setQuestionNumber((prev) => prev - 1);
  };

  function newAvatarEntry() {
    const selectedFile = avatarEntry.current.files[0];
    setAvatar(selectedFile);
    console.log(selectedFile);
  }

  const createProfile = async () => {
    if (!validateQuestion()) {
      console.log("Validation failed. Not creating profile.");
      setError("Please go back and fix the errors.");
      return;
    }
    const { data, error: userError } = await supabase.auth.getUser();
    if (userError) {
      console.log("Error getting user: ", userError.message);
      return;
    }
    let fileExtension = avatar.name.split(".").pop();
    let filePath = `${data.user.id}-${Math.random()}.${fileExtension}`;
    try {
      const { error: storageError } = await supabase.storage.from("avatars").upload(filePath, avatar);
      if (storageError) {
        console.log("Error uploading avatar: ", storageError.message);
        throw storageError;
      }

      const { error } = await supabase
        .from("profiles")
        .update([
          {
            username: user.username,
            full_name: user.full_name,
            avatar_url: filePath,
            website: user.website,
            aboutme: user.aboutme,
            skills: user.skills,
            uemail: user.uemail,
            banner_url: user.banner_url,
            connections: user.connections,
            availability: user.availability,
          },
        ])
        .eq("id", data.user.id);
      if (error) {
        console.log("Error creating profile: ", error.message);
      }
      console.log("Profile created: ", data);
      alert("Profile created!");
      router.push(`/profile/${user.username}`);
    } catch (error) {
      console.log("Error creating profile: ", error.message);
    }
  };

  useEffect(() => {
    return () => {
      setAvatar(null);
    };
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden">
      <div className="grid h-full grid-cols-3 pt-12">
        <div className={`col-span-2 flex h-full w-full flex-col items-center justify-center p-5 text-white`}>
          <div className={`${questionNumber === 0 ? `visible` : `hidden`} flex h-full flex-col items-center justify-center text-center`}>
            <h1 className="text-3xl font-bold">Welcome!</h1>
            <h2 className="text-base font-medium">Let's get you set up.</h2>
            <button onClick={advanceQuestion} className="mt-2 w-max rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
              Get Started
            </button>
          </div>

          {/* Question 1 */}
          <div className="mb-2 w-1/2 text-white">
            {user.username && questionNumber !== 0 && <h1 className="text-4xl font-bold">Welcome, {user.username}!</h1>}
          </div>
          <div
            className={`${questionNumber === 1 ? `visible` : `hidden`} flex h-2/3 w-1/2 flex-col items-center justify-center rounded-3xl border border-blackLighter`}
          >
            <div className="w-1/2 text-center">
              <h1 className="text-3xl font-bold">Set your username!</h1>
            </div>
            {/* <h2 className='text-sm text-gray2 font-medium'>If you can't pick, we have some options.</h2> */}
            <input
              type="text"
              className="mt-2 w-1/2 rounded-full bg-blackLighter px-4 py-2 text-sm font-semibold text-white focus:outline-none"
              placeholder="e.g. realSynced"
              onChange={(e) => {
                setUser({ ...user, username: e.target.value });
                // checkUsername();
              }}
              maxLength={15}
            />
            <CharacterCounter value={user.username} maxLength={15} textColor={"white"} size={"sm"} className={`ml-52`} />
            <div className="w-2/3 text-center">
              <p className="text-sm text-red-500">{error}</p>
            </div>
            <div className="flex space-x-2">
              <button onClick={gobackQuestion} className="mt-2 w-max rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
                Go back
              </button>
              <button onClick={advanceQuestion} className="mt-2 w-max rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
                Continue
              </button>
            </div>
          </div>

          {/* Question 2 */}
          <div
            className={`${questionNumber === 2 ? `visible` : `hidden`} flex h-2/3 w-1/2 flex-col items-center justify-center rounded-3xl border border-blackLighter`}
          >
            <div className="w-1/2 text-center">
              <h1 className="text-3xl font-bold">Now tell us your Full Name.</h1>
            </div>
            <p className="text-sm font-medium text-gray2">Don't worry, your information is not sold to other companies!</p>
            <input
              type="text"
              className="mt-2 w-1/2 rounded-full bg-blackLighter px-4 py-2 text-sm font-semibold text-white focus:outline-none"
              placeholder="e.g. John Doe"
              onChange={(e) => setUser({ ...user, full_name: e.target.value })}
            />
            <div className="w-2/3 text-center">
              <p className="text-sm text-red-500">{error}</p>
            </div>
            <div className="flex space-x-2">
              <button onClick={gobackQuestion} className="mt-2 w-max rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
                Go back
              </button>
              <button onClick={advanceQuestion} className="mt-2 w-max rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
                Continue
              </button>
            </div>
          </div>

          {/* Question 3 */}
          <div
            className={`${questionNumber === 3 ? `visible` : `hidden`} flex h-2/3 w-1/2 flex-col items-center justify-center rounded-3xl border border-blackLighter`}
          >
            <div className="w-1/2 text-center">
              <h1 className="text-3xl font-bold">Now let's get a profile picture</h1>
              <p className="text-sm font-medium text-gray2">
                Choose something that represents <span className="font-bold underline">you!</span>
              </p>
            </div>
            <div className="flex flex-col">
              <label className="group inset-0 flex h-24 w-32 cursor-pointer items-center justify-center p-2">
                <div className="z-50 flex items-center justify-center rounded-full bg-primary p-1 transition-colors duration-300 ease-in-out hover:bg-gray2">
                  <HiPlusSmall className="text-3xl text-white" />
                </div>
                <input name="avatar" type="file" ref={avatarEntry} className="hidden" onChange={newAvatarEntry} />
              </label>
              <div className="w-2/3 text-center">
                <p className="text-sm text-red-500">{error}</p>
              </div>
            </div>
            <div className="mb-6 h-20 w-20 rounded-full">
              {avatar && typeof avatar === "object" && (
                <img
                  src={URL.createObjectURL(avatar)}
                  alt="Uploaded Cover Page"
                  className="inset-0 z-10 h-20 w-20 rounded-full object-cover"
                  onLoad={() => URL.revokeObjectURL(URL.createObjectURL(avatar))}
                />
              )}
            </div>
            <div className="flex w-full justify-center space-x-2">
              <button onClick={gobackQuestion} className="mt-2 w-max rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
                Go back
              </button>
              <button onClick={advanceQuestion} className="mt-2 w-max rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
                Continue
              </button>
            </div>
          </div>

          {/* Question 4 */}
          <div
            className={`${questionNumber === 4 ? `visible` : `hidden`} flex h-2/3 w-1/2 flex-col items-center justify-center rounded-3xl border border-blackLighter`}
          >
            <div className="w-1/2 text-center">
              <h1 className="text-3xl font-bold">Do you have a Website? </h1>
            </div>
            <p className="text-sm font-medium text-gray2">It's fine if you don't have one. We'll make one for you :)</p>
            <input
              type="text"
              className="mt-2 w-1/2 rounded-full bg-blackLighter px-4 py-2 text-sm font-semibold text-white focus:outline-none"
              placeholder="e.g. nexdev.org"
              onChange={(e) => setUser({ ...user, website: e.target.value })}
            />
            <div className="w-2/3 text-center">
              <p className="text-sm text-red-500">{error}</p>
            </div>
            <div className="flex space-x-2">
              <button onClick={gobackQuestion} className="mt-2 w-max rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
                Go back
              </button>
              <button onClick={advanceQuestion} className="mt-2 w-max rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
                Continue
              </button>
            </div>
          </div>

          <div
            className={`${questionNumber === 5 ? `visible` : `hidden`} flex h-2/3 w-1/2 flex-col items-center justify-center rounded-3xl border border-blackLighter`}
          >
            <div className="w-1/2 text-center">
              <h1 className="text-3xl font-bold">What do you want to be known as? </h1>
            </div>
            <p className="text-sm font-medium text-gray2">This will be your title (e.g. Full-stack Developer, Frontend Developer)</p>
            <input
              type="text"
              className="mt-2 w-1/2 rounded-full bg-blackLighter px-4 py-2 text-sm font-semibold text-white focus:outline-none"
              placeholder="e.g. nexdev.org"
              onChange={(e) =>
                setUser((prevUser) => ({
                  ...prevUser,
                  aboutme: {
                    ...prevUser.aboutme,
                    title: e.target.value,
                  },
                }))
              }
            />
            <div className="w-2/3 text-center">
              <p className="text-sm text-red-500">{error}</p>
            </div>
            <div className="flex space-x-2">
              <button onClick={gobackQuestion} className="mt-2 w-max rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
                Go back
              </button>
              <button onClick={advanceQuestion} className="mt-2 w-max rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
                Continue
              </button>
            </div>
          </div>

          {/* Question 5 */}
          <div
            className={`${questionNumber === 6 ? `visible` : `hidden`} flex h-2/3 w-1/2 flex-col items-center justify-center rounded-3xl border border-blackLighter`}
          >
            <div className="w-1/2 text-center">
              <h1 className="text-3xl font-bold">Help us get to know you better.</h1>
            </div>
            <p className="text-sm font-medium text-gray2">Who are you? What are your hobbies?</p>
            <textarea
              type="text"
              className="no-scrollbar mt-2 w-2/3 resize-none rounded-xl border-blackLighter bg-blackLight px-4 py-2 text-white outline-none"
              rows={5}
              placeholder="e.g. I am a software developer who loves to code and build things. By night I am a musician who plays the guitar and sings. I also enjoy watching cat videos while eating pizza."
              onChange={(e) =>
                setUser((prevUser) => ({
                  ...prevUser,
                  aboutme: {
                    ...prevUser.aboutme,
                    bio: e.target.value,
                  },
                }))
              }
              maxLength={200}
            />
            <CharacterCounter value={user.aboutme} maxLength={200} textColor={"white"} size={"sm"} className={`ml-[17rem]`} />
            <div className="w-2/3 text-center">
              <p className="text-sm text-red-500">{error}</p>
            </div>
            <div className="flex space-x-2">
              <button onClick={gobackQuestion} className="mt-2 w-max rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
                Go back
              </button>
              <button onClick={advanceQuestion} className="mt-2 w-max rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
                Continue
              </button>
            </div>
          </div>

          {/* Confirmation */}
          <div
            className={`${questionNumber === 7 ? `visible` : `hidden`} flex h-2/3 w-1/2 flex-col items-center justify-center rounded-3xl border border-blackLighter`}
          >
            <div className="w-1/2 text-center">
              <h1 className="text-3xl font-bold">Happy with your responses?</h1>
            </div>
            <p className="text-sm font-medium text-gray2">Submit so we can begin creating your profile!</p>
            <div className="w-2/3 text-center">
              <p className="text-sm text-red-500">{error}</p>
            </div>
            <div className="flex space-x-2">
              <button onClick={gobackQuestion} className="mt-2 w-max rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
                Go back
              </button>
              <button onClick={createProfile} className="mt-2 w-max rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
                Submit
              </button>
            </div>
          </div>
        </div>
        <div className="col-span-1 h-full rounded-l-3xl bg-neutral-400">{/* Placeholder for additional content */}</div>
      </div>
    </div>
  );
}
