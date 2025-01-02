"use client";
import Image from "next/image";
import Link from "next/link";
import Tag from "@/app/ui/components/Tag";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { submitQuestionaire } from "@/utils/processes/questionaireFunctions";
import CharacterCounter from "@/app/ui/components/CharacterCounter";

export default function RequestPanel({ prjName, prjOwner, ownerID, projectID, tags, submited = true, onClose }) {
    const router = useRouter();
    const [creatorInfo, setCreatorInfo] = useState({
        username: "",
        id: "",
        avatar_url: "",
    });
    const [questionNumber, setQuestionNumber] = useState(1);
    const [numQuestions, setNumQuestions] = useState(1);
    const [questions, setQuestions] = useState(["", "", ""]);
    const [answers, setAnswers] = useState(["", "", ""]);
    const [messageFrmOwner, setMessageFrmOwner] = useState("");
    const [error, setError] = useState({
        question: ["", "", ""],
    });
    const [disable, setDisable] = useState(false);

    const disableButton = () => {
        setDisable(true);
    };

    const validate = () => {
        let isValid = true;
        let validationErrors = {
            question: ["", "", ""],
        };

        if (answers[0] === "") {
            validationErrors.question[0] = "Please answer this question";
            isValid = false;
        }
        if (answers[0].length < 50 && answers[0] !== "") {
            validationErrors.question[0] = "Answer is too short";
            isValid = false;
        }

        if (answers[1] === "") {
            validationErrors.question[1] = "Please answer this question";
            isValid = false;
        }
        if (answers[1].length < 50 && answers[1] !== "") {
            validationErrors.question[1] = "Answer is too short";
            isValid = false;
        }

        if (answers[2] === "") {
            validationErrors.question[2] = "Please answer this question";
            isValid = false;
        }
        if (answers[2].length < 50 && answers[2] !== "") {
            validationErrors.question[2] = "Answer is too short";
            isValid = false;
        }
        if (questionNumber === numQuestions && isValid === false) {
            validationErrors.question[2] = "Please answer this question, or go back to previous questions";
        }

        setError(validationErrors);
        // console.log(validationErrors);  // Logs the current validation errors
        return isValid;
    };

    const handleAnswerChange = (e) => {
        const newAnswers = [...answers];
        newAnswers[questionNumber - 1] = e.target.value;
        setAnswers(newAnswers);
    };

    const incrementQuestions = () => {
        if (questionNumber === 3) return;

        // if(!validateCurrentQuestion()) return;
        // console.log(validateCurrentQuestion());
        setQuestionNumber(questionNumber + 1);
    };

    const decrementQuestions = () => {
        if (questionNumber === 1) return;
        setQuestionNumber(questionNumber - 1);
    };

    const getUserInfo = async () => {
        const supabase = createClient();
        let personInfo = {
            username: "",
            id: "",
            avatar_url: "",
        };
        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();
        if (userError) {
            throw userError;
        }
        personInfo.id = user.id;

        const { data: userData, error: userDataError } = await supabase.from("profiles").select("username, avatar_url").eq("id", user.id);
        if (userDataError) {
            throw userDataError;
        }
        personInfo.username = userData[0].username;
        personInfo.avatar_url = userData[0].avatar_url;
        setCreatorInfo(personInfo);
    };

    const getQuestions = async () => {
        const supabase = createClient();
        const { data: questionData, error: questionError } = await supabase.from("project_questionaire").select("*").eq("project_name", prjName);
        if (questionError) {
            throw questionError;
        }
        setQuestions(questionData[0].questions);
        setMessageFrmOwner(questionData[0].msg_from_owner);

        let counter = 0;

        for (let i = 0; i < questionData.length; i++) {
            if (questionData[i].question !== "") {
                counter++;
            }
        }
        setNumQuestions(counter);
        console.log("Number of questions:", counter);
    };

    const createNotification = async () => {
        const supabase = createClient();
        try {
            const { error: notificationError } = await supabase.from("notifications").insert([
                {
                    created_at: new Date(),
                    name: `${creatorInfo.username} requested to join ${prjName}`,
                    link: `/project/${prjName}/requests`,
                    image: `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${creatorInfo.avatar_url}`,
                    // ad
                    creator_id: creatorInfo.id,
                    receiver_id: ownerID,
                    follow: false,
                    reply: false,
                    like: false,
                    prj_join_request: true,
                    read: false,
                    // post_id
                    // post_reply
                    project_id: projectID,
                },
            ]);
            if (notificationError) {
                throw notificationError;
            }
            console.log("Notification created");
        } catch (error) {
            console.log(error);
        }
    };

    const submitAnswers = async () => {
        if (!validate()) return;
        const supabase = createClient();

        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;

        // if(checkUserSubmittedQuestionaire(user.id, prjName)) return;

        try {
            let responses = {
                [user.id]: {
                    answers: answers,
                    created_at: new Date(),
                },
            };
            let submit = await submitQuestionaire(projectID, prjName, responses);

            if (submit) {
                disableButton();
                console.log("Submitted");
                submited = true;
                onClose();
                router.refresh();
                location.reload();
            }
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        getQuestions();
        getUserInfo();
    }, []);

    return (
        <>
            <div className={`no-scrollbar top-0 h-full w-full overflow-hidden`}>
                <div className="grid h-[30rem] w-full grid-cols-2 overflow-hidden rounded-3xl border border-blackLight bg-black">
                    <div className="flex flex-col border-r border-r-blackLight p-5">
                        <div className="flex items-center">
                            <Image
                                width={80}
                                height={80}
                                className="rounded-full border-4 border-black"
                                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${prjName}/avatar.png`}
                                alt={`Project Avatar for ${prjName}`}
                            />
                            <div>
                                <h1 className="ml-2 mt-2 text-lg font-bold text-white">{prjName}</h1>
                                <p className="text-gray2 ml-2 text-sm font-medium">
                                    Created by{" "}
                                    <Link href={`/profile/${prjOwner}`} target="_blank" className="text-white hover:underline">
                                        {prjOwner}
                                    </Link>
                                </p>
                            </div>
                        </div>
                        <div className="mt-4 flex h-full w-full flex-col space-y-2 text-white">
                            <div className="flex h-full w-full flex-col space-y-1">
                                <h1 className="text-sm font-semibold text-white">Message from Owner</h1>
                                <p className="text-gray2 text-sm font-medium">{messageFrmOwner}</p>
                            </div>
                            <div className="flex flex-col">
                                <h1 className="mb-2 text-sm font-semibold">Tags</h1>
                                <div className="flex flex-wrap gap-2">
                                    {tags.map((tag, index) => (
                                        <Tag key={index} name={tag} backgroundColor="blackLight" textColor="white" className={`font-medium`} />
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="flex h-full w-full flex-col text-white">{/* Additional content can go here */}</div>
                        <div className="flex flex-col text-white">
                            <button
                                onClick={() => onClose()}
                                className="w-max rounded-full bg-blackLighter px-3 py-2 font-semibold hover:bg-blackLight"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                    <div className="flex h-full flex-col">
                        <div className="p-4">
                            {submited ? (
                                <div className="flex h-full w-full flex-col">
                                    <h1 className="text-lg font-bold text-white">Request Submitted</h1>
                                    <p className="text-gray2 text-sm">
                                        Your request has been submitted to the project owner. You will be notified when they respond.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <h1 className="text-gray2 pb-4 text-base font-bold">Question {questionNumber} of 3</h1>
                                    <div className="w-full border-t border-t-blackLight pb-4" />
                                    <p className="mb-4 text-white">{questions[questionNumber - 1]}</p>
                                    <textarea
                                        value={answers[questionNumber - 1]}
                                        onChange={(e) => {
                                            handleAnswerChange(e);
                                            // validateCurrentQuestion();
                                            setError({ question: ["", "", ""] });
                                        }}
                                        className="no-scrollbar w-full resize-none rounded-xl border-blackLighter bg-blackLight p-2 text-white outline-none"
                                        rows={5}
                                        maxLength={200}
                                        // onChange={ () => setError(questionNumber)}
                                    />
                                    <div className="flex w-full">
                                        <p className="text-sm text-red-500">{error.question[questionNumber - 1]}</p>

                                        <CharacterCounter
                                            value={answers[questionNumber - 1]}
                                            maxLength={200}
                                            textColor={"white"}
                                            size={"sm"}
                                            className={`ml-auto`}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                        {submited ? (
                            <div>.</div>
                        ) : (
                            <>
                                <div className="mt-auto flex w-full p-4">
                                    {questionNumber > 1 && (
                                        <button
                                            onClick={decrementQuestions}
                                            className="h-max w-max rounded-full bg-primary px-3 py-2 font-semibold text-white"
                                        >
                                            Back
                                        </button>
                                    )}
                                    {questionNumber < 3 && (
                                        <button
                                            onClick={incrementQuestions}
                                            className="ml-auto h-max w-max rounded-full bg-primary px-3 py-2 font-semibold text-white"
                                        >
                                            Next
                                        </button>
                                    )}
                                    {questionNumber === 3 && (
                                        <button
                                            onClick={submitAnswers}
                                            className={`${questionNumber < 3 ? "bg-primary" : "bg-blackLighter"} ${disable ? "cursor-not-allowed" : ""} ml-auto h-max w-max rounded-full px-3 py-2 font-semibold text-white transition-all duration-100 ease-in-out`}
                                        >
                                            Submit
                                        </button>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
