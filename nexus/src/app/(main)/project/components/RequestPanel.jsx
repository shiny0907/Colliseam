'use client'
import Image from 'next/image'
import Link from 'next/link'    
import Tag from "@/app/ui/components/Tag";
import { useState } from 'react';

export default function RequestPanel({ prjName, prjOwner, tags, onClose }) {
    const [questionNumber, setQuestionNumber] = useState(1);
    const [questions, setQuestions] = useState([
        { id: 1, question: 'Describe the capital of France.' },
        { id: 2, question: 'Explain how you calculate 2 + 2.' },
        { id: 3, question: 'What is the process to find the square root of a number?' }
    ]);
    const [answers, setAnswers] = useState(['', '', '']);

    const handleAnswerChange = (e) => {
        const newAnswers = [...answers];
        newAnswers[questionNumber - 1] = e.target.value;
        setAnswers(newAnswers);
    };

    const incrementQuestions = () => {
        if (questionNumber === 3) return;
        setQuestionNumber(questionNumber + 1);
    };

    const decrementQuestions = () => {
        if (questionNumber === 1) return;
        setQuestionNumber(questionNumber - 1);
    };

    const getQuestions = async () => {
        const {data: questionData, error: questionError} = await supabase
            .from("project_questionaire")
            .select("*")
            .eq("project_name", prjName)
        if (questionError) {
            throw questionError
        }
        setQuestions(questionData)
        
        let counter = 0;

        for (let i = 0; i < questionData.length; i++) {
            if (questionData[i].question !== "") {
                counter++;
            }
        }
        setQuestionNumber(counter)
    }

    return (
        <>
            <div className={`no-scrollbar w-full h-full top-0 overflow-hidden`}>
                <div className="bg-black border border-blackLight overflow-hidden grid grid-cols-2 rounded-3xl w-full h-[30rem]">
                    <div className='flex flex-col border-r border-r-blackLight p-5'>
                        <div className="flex items-center">
                            <Image
                                width={80}
                                height={80}
                                className="rounded-full border-4 border-black"
                                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${prjName}/avatar.png`}
                            />
                            <div>
                                <h1 className="ml-2 mt-2 text-lg font-bold text-white">{prjName}</h1>
                                <p className="ml-2 text-sm font-medium text-gray2">Created by <Link href={`/profile/${prjOwner}`} target='_blank' className='text-white hover:underline'>{prjOwner}</Link></p>
                            </div>
                        </div>
                        <div className="flex flex-col w-full h-full text-white mt-4 space-y-2">
                            <div className="flex flex-col w-full h-full space-y-1">
                                <h1 className="text-sm font-semibold text-white">Message from Owner</h1>
                                <p className='text-sm font-medium text-gray2'>Lorem ipsum dolor sit amet consectetur. Cras nullam elit at viverra semper nisi sed amet eget. Mauris sit ut morbi praesent feugiat.</p>
                            </div>
                            <div className='flex flex-col'>
                                <h1 className='text-sm font-semibold mb-2'>Tags</h1>
                                <div className='flex flex-wrap gap-2'>
                                    {tags.map((tag, index) => (
                                        <Tag key={index} name={tag} backgroundColor="blackLight" textColor="white" className={`font-medium`} />
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col w-full h-full text-white">
                            {/* Additional content can go here */}
                        </div>
                        <div className='flex flex-col text-white'>
                            <button onClick={() => onClose()} className='bg-blackLighter px-3 py-2 rounded-full w-max font-semibold hover:bg-blackLight'>Cancel</button>
                        </div>
                    </div>
                    <div className='flex flex-col h-full'>
                        <div className='p-4'>
                            <h1 className='text-gray2 font-bold text-base pb-4'>
                                Question {questionNumber} of 3
                            </h1>
                            <div className="w-full border-t border-t-blackLight pb-4" />
                            <p className="text-white mb-4">{questions[questionNumber - 1]}</p>
                            <textarea
                                value={answers[questionNumber - 1]}
                                onChange={handleAnswerChange}
                                className='no-scrollbar w-full p-2 border-blackLighter rounded-xl bg-blackLight outline-none text-white resize-none'
                                rows={5}
                            />
                        </div>
                        
                        <div className='flex mt-auto p-4'>
                            {questionNumber > 1 && (
                                <button onClick={decrementQuestions} className='bg-primary px-3 py-2 rounded-full h-max w-max font-semibold text-white'>
                                    Back
                                </button>
                            )}
                            {
                                questionNumber < 3 && (
                                    <button onClick={incrementQuestions} className='bg-primary px-3 py-2 rounded-full h-max w-max font-semibold text-white'>
                                        Next
                                    </button>
                                )
                            }
                            {questionNumber === 3 && (
                                <button onClick={incrementQuestions} className={`${questionNumber < 3 ? 'bg-primary' : 'bg-blackLighter'} 
                                    transition-all ease-in-out duration-100 ml-auto h-max w-max px-3 py-2 rounded-full font-semibold text-white`}>
                                    Submit
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
