'use client'
import Image from 'next/image'
import Link from 'next/link'    
import Tag from "@/app/ui/components/Tag";
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import CharacterCounter from '@/app/ui/components/CharacterCounter'

export default function RequestPanel({ prjName, prjOwner, ownerID, projectID, tags, submited = true, onClose }) {
    const router = useRouter();
    const [creatorInfo, setCreatorInfo] = useState({
        username: '',
        id: '',
        avatar_url: ''
    });
    const [questionNumber, setQuestionNumber] = useState(1);
    const [numQuestions, setNumQuestions] = useState(1);
    const [questions, setQuestions] = useState(["", "", ""]);
    const [answers, setAnswers] = useState(['', '', '']);
    const [messageFrmOwner, setMessageFrmOwner] = useState('');
    const [error, setError] = useState({
        question: ['', '', ''],
    });

    const validate = () => {
        let isValid = true;
        let validationErrors = {
            question: ['', '', ''],
        };
    
        if (answers[0] === '') {
            validationErrors.question[0] = 'Please answer this question';
            isValid = false;
        }
        if (answers[0].length < 50 && answers[0] !== '') {
            validationErrors.question[0] = 'Answer is too short';
            isValid = false;
        }
    
        if (answers[1] === '') {
            validationErrors.question[1] = 'Please answer this question';
            isValid = false;
        }
        if (answers[1].length < 50 && answers[1] !== '') {
            validationErrors.question[1] = 'Answer is too short';
            isValid = false;
        }
    
        if (answers[2] === '') {
            validationErrors.question[2] = 'Please answer this question';
            isValid = false;
        }
        if (answers[2].length < 50 && answers[2] !== '') {
            validationErrors.question[2] = 'Answer is too short';
            isValid = false;
        }
        if (questionNumber === numQuestions && isValid === false) {
            validationErrors.question[2] = 'Please answer this question, or go back to previous questions';
        }
    
        setError(validationErrors);
        // console.log(validationErrors);  // Logs the current validation errors
        return isValid;
    }
    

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
        const supabase = createClient()
        let personInfo = {
            username: '',
            id: '',
            avatar_url: ''
        }
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (userError) {
            throw userError
        }
        personInfo.id = user.id

        const { data: userData, error: userDataError } = await supabase
            .from('profiles')
            .select('username, avatar_url')
            .eq('id', user.id)
        if (userDataError) {
            throw userDataError
        }
        personInfo.username = userData[0].username
        personInfo.avatar_url = userData[0].avatar_url
        setCreatorInfo(personInfo)
    }

    const getQuestions = async () => {
        const supabase = createClient()
        const {data: questionData, error: questionError} = await supabase
            .from("project_questionaire")
            .select("*")
            .eq("project_name", prjName)
        if (questionError) {
            throw questionError
        }
        setQuestions(questionData[0].questions)
        setMessageFrmOwner(questionData[0].msg_from_owner)
        
        let counter = 0;

        for (let i = 0; i < questionData.length; i++) {
            if (questionData[i].question !== "") {
                counter++;
            }
        }
        setNumQuestions(counter)
        console.log('Number of questions:', counter)
    }

    const createNotification = async () => {
        const supabase = createClient()
        try{
            const {error: notificationError} = await supabase
            .from("notifications")
            .insert([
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
                    project_id: projectID   
                }
            ])
            if (notificationError) {
                throw notificationError
            }
            console.log('Notification created')
        } catch(error){
            console.log(error)
        }
    }

    const submitAnswers = async () => {
        if(!validate()) return;
        const supabase = createClient()

        try{
            const { data: {user}, error: userError } = await supabase.auth.getUser()

            if (userError) {
                throw userError
            }
            const {data: questionData, error: questionError} = await supabase
            .from("project_questionaire")
            .select('*')
            .eq('project_name', prjName)
            if (questionError) {
                throw questionError
            }

            questionData.map( (data) => {
                if(data.requestor_id === "") {
                    const {error: updateError} = supabase
                    .from("project_questionaire")
                    .update({
                        answers: answers,
                        requestor_id: user.id
                    }).eq('id', data.id)
                    if (updateError) {
                        throw updateError
                    }
                    createNotification() 
                } else if (data.requestor_id !== "") {
                    const {error: insertError} = supabase
                    .from("project_questionaire")
                    .insert([{
                        created_at: new Date(),
                        requestor_id: user.id,
                        questions: questions,
                        answers: answers,
                        msg_from_owner: messageFrmOwner,
                        project_name: prjName,
                        project_id: projectID,
                        updated_at: new Date(),
                        status: 'pending',
                    }])
                    if (insertError) {
                        throw insertError
                    }
                    createNotification() 
                } else if (data.requestor_id === user.id) {
                    console.log('Request already submitted')
                    alert('You have already submitted a request to join this project!')
                    return
                }
            })
            
            // const {data: questionData, error: questionError} = await supabase
            // .from("project_questionaire")
            // .update({
            //     answers: answers,
            //     requestor_id: user.id
            // }).eq('project_name', prjName)
            if (questionError) {
                throw questionError
            }
        } catch (error) {
            console.log(error)
        }
        router.refresh()
        location.reload()
    }

    useEffect(() => {
        getQuestions()
        getUserInfo()
    }, [])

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
                                alt={`Project Avatar for ${prjName}`}
                            />
                            <div>
                                <h1 className="ml-2 mt-2 text-lg font-bold text-white">{prjName}</h1>
                                <p className="ml-2 text-sm font-medium text-gray2">Created by <Link href={`/profile/${prjOwner}`} target='_blank' className='text-white hover:underline'>{prjOwner}</Link></p>
                            </div>
                        </div>
                        <div className="flex flex-col w-full h-full text-white mt-4 space-y-2">
                            <div className="flex flex-col w-full h-full space-y-1">
                                <h1 className="text-sm font-semibold text-white">Message from Owner</h1>
                                <p className='text-sm font-medium text-gray2'>{messageFrmOwner}</p>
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
                            {submited ? (
                                <div className='flex flex-col w-full h-full'>
                                    <h1 className='text-white font-bold text-lg'>Request Submitted</h1>
                                    <p className='text-gray2 text-sm'>Your request has been submitted to the project owner. You will be notified when they respond.</p>
                                </div>
                            ) : (
                                <>
                                    <h1 className='text-gray2 font-bold text-base pb-4'>Question {questionNumber} of 3</h1>
                                    <div className="w-full border-t border-t-blackLight pb-4" />
                                    <p className="text-white mb-4">{questions[questionNumber - 1]}</p>
                                    <textarea
                                        value={answers[questionNumber - 1]}
                                        onChange={ (e) => {
                                            handleAnswerChange(e);
                                            // validateCurrentQuestion();
                                            setError({question: ['', '', '']})
                                        }}
                                        className='no-scrollbar w-full p-2 border-blackLighter rounded-xl bg-blackLight outline-none text-white resize-none'
                                        rows={5}
                                        maxLength={200}
                                        // onChange={ () => setError(questionNumber)}
                                    />
                                    <div className='flex w-full'>
                                        <p className="text-red-500 text-sm">{error.question[questionNumber - 1]}</p>

                                        <CharacterCounter value={answers[questionNumber - 1]} maxLength={200} textColor={'white'} size={'sm'} className={`ml-auto`} />
                                    </div>
                                </>
                            )}
                        </div>
                        {submited ? (
                            <div>
                                .
                            </div>
                        ):(
                            <>
                                <div className='flex mt-auto p-4 w-full'>
                                    {questionNumber > 1 && (
                                        <button onClick={decrementQuestions} className='bg-primary px-3 py-2 rounded-full h-max w-max font-semibold text-white'>
                                            Back
                                        </button>
                                    )}
                                    {
                                        questionNumber < 3 && (
                                            <button onClick={incrementQuestions} className='ml-auto bg-primary px-3 py-2 rounded-full h-max w-max font-semibold text-white'>
                                                Next
                                            </button>
                                        )
                                    }
                                    {questionNumber === 3 && (
                                        <button onClick={submitAnswers} className={`${questionNumber < 3 ? 'bg-primary' : 'bg-blackLighter'} 
                                            transition-all ease-in-out duration-100 ml-auto h-max w-max px-3 py-2 rounded-full font-semibold text-white`}>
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
