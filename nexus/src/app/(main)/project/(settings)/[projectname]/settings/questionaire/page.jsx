'use client'
import { createClient } from '@/utils/supabase/client'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'

import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";
import CharacterCounter from '@/app/ui/components/CharacterCounter'
import RequestPanelDemo from '@/app/(main)/project/components/RequestPanelDemo'
import Confirmation from '@/app/(main)/project/components/Confirmation'

export default function Questionaire() {
    const supabase = createClient()
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const [isOpen2, setOpen2] = useState();

    const changeVisibility = () => {
        setOpen2(!isOpen2);
    }
    // const { isOpen2, onOpen2, onOpenChange2 } = useDisclosure();

    let pathname = usePathname()
    let path = pathname.split('/')
    pathname = path[2]


    const [projectId, setProjectId] = useState('')
    const [project, setProject] = useState([])
    const [questions, setQuestions] = useState(['', '', ''])
    const [messageFromOwner, setMessageFromOwner] = useState('')
    const [projectOwner, setProjectOwner] = useState('')
    const [tags, setTags] = useState([])
    const [error, setError] = useState({
        messageFromOwner: '',
        questions: ['', '', ''],
    })

    const getProjectOwner = async () => {
        const supabase = createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        const {data, error} = await supabase
        .from('profiles')
        .select('username')
        .eq('id', user.id)

        if( userError || error) {
            console.log(userError || error)
        }
        setProjectOwner(data[0].username)
    }

    const validate = () => {
        let isValid = true
        let validationErrors = {
            messageFromOwner: '',
            questions: ['', '', ''],
        }

        if (messageFromOwner === '') {
            validationErrors.messageFromOwner = 'Message from owner is required'
            isValid = false
        } else if (messageFromOwner.length < 50) {
            validationErrors.messageFromOwner = 'Message from owner should be at least 50 characters.'
            isValid = false
        }

        for (let i = 0; i < questions.length; i++) {
            if (questions[i] === '') {
                validationErrors.questions[i] = 'Question is required'
                isValid = false
            } else if (questions[i].length < 10) {
                validationErrors.questions[i] = 'Question must be at least 10 characters'
                isValid = false
            }
        }

        setError(validationErrors)
        return isValid
    }

    const getProject = async () => {
        try {
            const { data: projectData, error: projectError } = await supabase
                .from('projects')
                .select('*')
                .eq('name', pathname)

            if (projectError) throw projectError
            setProject(projectData)
            setTags(projectData[0]?.tags || [])
            setProjectId(projectData[0]?.id)

        } catch (projectError) {
            console.log(projectError)
        }
    }

    const getQuestions = async () => {
        try {
            const { data: questionData, error: questionsError } = await supabase
                .from('project_questionaire')
                .select('*')
                .eq('project_id', projectId)

            if (questionsError) throw questionsError

            if (questionData.length === 0) {
                setQuestions(['', '', ''])
            } else {
                setQuestions(questionData[0].questions || ['', '', ''])
                setMessageFromOwner(questionData[0].msg_from_owner || '')
            }

        } catch (questionsError) {
            console.log(questionsError)
        }
    }

    const submitQuestionaire = async () => {
        if (!validate()) {
            return
        }
        changeVisibility()

        try {
            const { data, error: questionaireError } = await supabase
                .from('project_questionaire')
                .update({
                    created_at: new Date(),
                    project_id: projectId,
                    questions: questions,
                    msg_from_owner: messageFromOwner
                }).eq('project_name', pathname)

            if (questionaireError) throw questionaireError

        } catch (questionaireError) {
            console.log('Submission Error:', questionaireError)
        }
    }

    useEffect(() => {
        getProject()
        getProjectOwner()
    }, [pathname])

    useEffect(() => {
        if (projectId) {
            getQuestions()
        }
    }, [projectId])

    return (<>
        <div className="w-full h-full flex items-center ">
            <div className="w-8/12 max-w-7xl bg-black p-5 rounded-lg">
                <h1 className="text-2xl font-bold text-white mb-5">Project Questionnaire</h1>
                
                {/* Question 1 */}
                <div className="mb-4">
                <h2 className="text-lg text-white">Question 1:</h2>
                <CharacterCounter value={questions[0]} limit={56} maxLength={56} textColor={`white`} />
                <input
                    type="text"
                    placeholder="Question 1 Title"
                    className="w-full h-10 p-4 border-0 rounded-3xl bg-blackLight text-white outline-none mb-2"
                    value={questions[0]}
                    onChange={(e) =>{
                        setQuestions([e.target.value, questions[1], questions[2]]);
                        setError({ ...error, questions: ['', error.questions[1], error.questions[2]] });
                    }}
                    maxLength={56}
                />
                <p className="text-red-500">{error.questions[0]}</p>
                </div>
        
                {/* Question 2 */}
                <div className="mb-4">
                <h2 className="text-lg text-white">Question 2:</h2>
                <CharacterCounter value={questions[1]} limit={56} maxLength={56} textColor={`white`} />
                <input
                    type="text"
                    placeholder="Question 2 Title"
                    className="w-full h-10 p-4 border-0 rounded-3xl bg-blackLight text-white outline-none mb-2"
                    value={questions[1]}
                    onChange={(e) => {
                        setQuestions([questions[0], e.target.value, questions[2]]);
                        setError({ ...error, questions: [error.questions[0], '', error.questions[2]] });
                    }}
                    maxLength={56}
                />
                <p className="text-red-500">{error.questions[1]}</p>
                </div>
        
                {/* Question 3 */}
                <div className="mb-4">
                <h2 className="text-lg text-white">Question 3:</h2>
                <CharacterCounter value={questions[2]} limit={56} maxLength={56} textColor={`white`} />
                <input
                    type="text"
                    placeholder="Question 3 Title"
                    className="w-full h-10 p-4 border-0 rounded-3xl bg-blackLight text-white outline-none mb-2"
                    value={questions[2]}
                    onChange={(e) =>{
                        setQuestions([questions[0], questions[1], e.target.value]);
                        setError({ ...error, questions: [error.questions[0], error.questions[1], ''] });
                    }}
                    maxLength={56}
                />
                <p className="text-red-500">{error.questions[2]}</p>
                </div>
        
                {/* Message From Owner */}
                <div className="mb-4">
                <h2 className="text-lg text-white">Message From Owner:</h2>
                <CharacterCounter value={messageFromOwner} maxLength={168} textColor={`white`} />
                <textarea
                    value={messageFromOwner}
                    onChange={(e) => {
                        setMessageFromOwner(e.target.value);
                        setError({ ...error, messageFromOwner: '' });
                    }}
                    maxLength={168}
                    className="w-full h-40 p-4 border-0 rounded-xl bg-blackLight text-white outline-none resize-none"
                    rows={5}
                />
                <p className="text-red-500">{error.messageFromOwner}</p>
                </div>
        
                <div className='flex space-x-4'>
                    <button onClick={submitQuestionaire} 
                        className="bg-primary text-white px-3 py-2 rounded-full w-max font-semibold hover:bg-blackLight"
                    >
                        Create/Update
                    </button>
                    <button onClick={onOpen} 
                        className="bg-gray2 text-white px-3 py-2 rounded-full w-max font-semibold hover:bg-blackLight"
                    >
                        Preview
                    </button>
                </div>
            </div>
        </div>
        
        <Modal isOpen={isOpen2} onOpenChange={changeVisibility} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
            <ModalContent>{(onClose) => <Confirmation onClose={changeVisibility} />}
            </ModalContent>
        </Modal>
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
            <ModalContent>{(onClose) => <RequestPanelDemo prjName={pathname} prjOwner={projectOwner} tags={tags} msgFromOwner={messageFromOwner} 
                questions={questions}
                onClose={onClose} />}
            </ModalContent>
        </Modal>
    
    
    </>);
}