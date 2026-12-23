"use client";
import Image from "next/image";
import Link from "next/link";
import Tag from "@/ui/components/Tag";
import { useState } from "react";
import { acceptRequest } from "@/utils/processes/projectFunctions";

export default function RequestPanelDemo({ prjName, prjOwner, tags, msgFromOwner, questions, answerss, uuid, onClose }) {
    const [questionNumber, setQuestionNumber] = useState(1);
    const [questionsDemo, setQuestionsDemo] = useState(questions);
    const [answers, setAnswers] = useState(answerss);
    // console.log('Questions: ', questionsDemo);

    // const handleAnswerChange = (e) => {
    //     const newAnswers = [...answers];
    //     newAnswers[questionNumber - 1] = e.target.value;
    //     setAnswers(newAnswers);
    // };

    const incrementQuestions = () => {
        if (questionNumber === 3) {
            handleAccept();
            return;
        }
        setQuestionNumber(questionNumber + 1);
    };

    const decrementQuestions = () => {
        if (questionNumber === 1) return;
        setQuestionNumber(questionNumber - 1);
    };

    const handleAccept = async () => {
        await acceptRequest(prjName, uuid);
        console.log("Request accepted");
        onClose();
    };

    return (
        <>
            <div className={`no-scrollbar top-0 h-full w-full overflow-hidden`}>
                <div className="grid h-[30rem] w-full grid-cols-2 overflow-hidden rounded-3xl border border-blackLight bg-black">
                    <div className="flex flex-col border-r border-r-blackLight p-5">
                        <div className="flex items-center">
                            <Image
                                alt=""
                                width={80}
                                height={80}
                                className="rounded-full border-4 border-black"
                                src={`http://localhost:54321/storage/v1/object/public/projects/${prjName}/avatar.png`}
                            />
                            <div>
                                <h1 className="ml-2 mt-2 text-lg font-bold text-white">{prjName}</h1>
                                <p className="ml-2 text-sm font-medium text-white">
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
                                <p className="text-sm font-medium text-white">{msgFromOwner}</p>
                            </div>
                            <div className="flex flex-col">
                                <h1 className="mb-2 text-sm font-semibold text-white">Tags</h1>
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
                            <h1 className="pb-4 text-base font-bold text-white">Question {questionNumber} of 3</h1>
                            <div className="w-full border-t border-t-blackLight pb-4" />
                            <p className="mb-4 text-white">{questionsDemo[questionNumber - 1]}</p>
                            <textarea
                                value={answers[questionNumber - 1]}
                                className="w-full resize-none rounded-xl border-blackLighter bg-blackLight p-2 text-white outline-none"
                                readOnly
                                rows={5}
                            />
                        </div>
                        <div className="w-full border-t border-t-blackLight pb-4" />
                        <div className="mt-auto flex p-4">
                            {questionNumber > 1 && (
                                <button
                                    onClick={decrementQuestions}
                                    className="h-max w-max rounded-full bg-primary px-3 py-2 font-semibold text-white"
                                >
                                    Back
                                </button>
                            )}
                            <button
                                onClick={incrementQuestions}
                                className={`${questionNumber < 3 ? "bg-primary" : "bg-blackLighter"} ml-auto h-max w-max rounded-full px-3 py-2 font-semibold text-white transition-all duration-100 ease-in-out`}
                            >
                                {questionNumber < 3 ? "Next" : "Accept"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
