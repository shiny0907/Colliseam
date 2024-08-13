'use client'
import { createClient } from '@/utils/supabase/client'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'

import CharacterCounter from '@/app/ui/components/CharacterCounter'

export default function Questionaire() {
    const supabase = createClient()
    let pathname = usePathname()
    let path = pathname.split('/')
    pathname = path[2]

    const [projectId, setProjectId] = useState('')
    const [project, setProject] = useState([])
    const [questions, setQuestions] = useState(['', '', ''])
    const [questionTitles, setQuestionTitles] = useState(['', '', ''])
    const [messageFromOwner, setMessageFromOwner] = useState('')
    const [error, setError] = useState({
        messageFromOwner: '',
        questions: ['', '', ''],
        questionTitles: ['', '', '']
    })

    const handleAnswerChange = (questionNumber, e) => {
        const newQuestions = [...questions]
        newQuestions[questionNumber - 1] = e.target.value
        setQuestions(newQuestions)
    }


    const validate = () => {
        let isValid = true
        let validationErrors = {
            messageFromOwner: '',
            questions: ['', '', ''],
            questionTitles: ['', '', '']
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
    
        for (let i = 0; i < questionTitles.length; i++) {
            if (questionTitles[i] === '') {
                validationErrors.questionTitles[i] = 'Question title is required'
                isValid = false
            }
        }
    
        console.log('Validation Errors:', validationErrors) // Log errors to check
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
            console.log('Project Data:', projectData) // Log project data to check
            setProject(projectData)
            setProjectId(projectData[0]?.id) // Added optional chaining to avoid errors
    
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
            console.log('Question Data:', questionData) // Log question data to check
    
            if (questionData.length === 0) {
                setQuestions(['', '', ''])
            } else {
                setQuestions(questionData[0].questions || ['', '', ''])
                setQuestionTitles(questionData[0].question_titles || ['', '', ''])
            }
    
        } catch (questionsError) {
            console.log(questionsError)
        }
    }
    

    const submitQuestionaire = async () => {
        if (!validate()) {
            console.log('Validation failed')
            return
        } else {
            console.log('Validation passed')
        }
    
        try {
            const { data, error: questionaireError } = await supabase
                .from('project_questionaire')
                .upsert({
                    created_at: new Date(),
                    project_id: projectId,
                    questions: questions,
                    question_titles: questionTitles,
                    msg_from_owner: messageFromOwner
                }, { returning: 'minimal' }) // Use `upsert` to insert or update
    
            if (questionaireError) throw questionaireError
            console.log('Submission Successful:', data) // Log success
    
        } catch (questionaireError) {
            console.log('Submission Error:', questionaireError) // Log error
        }
    }
    
    useEffect(() => {
        getProject()
    }, [pathname]) // Runs when pathname changes
    
    useEffect(() => {
        if (projectId) {
            getQuestions()
        }
    }, [projectId]) // Runs when projectId changes
    

    return (
        <div className='h-full w-full justify-center '>
            <div className='w-full text-white p-5 flex flex-col items-center justify-center'>
                <div className='w-full flex items-center justify-center'>
                    <h1 className='text-2xl font-bold'>Questionaire</h1>
                </div>
                <div>

                    {/* Question 1 */}
                    <h1 className='text-lg'>Question 1:</h1>
                    <input
                        type='text'
                        placeholder='Question 1 Title'
                        className='w-full h-5/6 p-4 border-0 rounded-3xl bg-blackLight text-white outline-none mb-2'
                        value={questionTitles[0]}
                        onChange={(e) => setQuestionTitles([e.target.value, questionTitles[1], questionTitles[2]])}
                    />
                    <p className='text-red-500'>{error.questionTitles[0]}</p>
                    <textarea
                        value={questions[0]}
                        onChange={(e) => handleAnswerChange(1, e)}
                        className='no-scrollbar w-full h-full p-4 border-0 rounded-xl bg-blackLight text-white outline-none resize-none'
                        rows={5}
                    />
                    <p className='text-red-500'>{error.questions[0]}</p>

                    {/* Question 2 */}
                    <h1 className='text-lg'>Question 2: </h1>
                    <input
                        type='text'
                        placeholder='Question 2 Title'
                        className='w-full h-5/6 p-4 border-0 rounded-3xl bg-blackLight text-white outline-none mb-2'
                        value={questionTitles[1]}
                        onChange={(e) => setQuestionTitles([questionTitles[0], e.target.value, questionTitles[2]])}
                    />
                    <textarea
                        value={questions[1]}
                        onChange={(e) => handleAnswerChange(2, e)}
                        className='no-scrollbar w-full h-full p-4 border-0 rounded-xl bg-blackLight text-white outline-none resize-none'
                        rows={5}
                    />
                    <p className='text-red-500'>{error.questionTitles[1]}</p>

                    {/* Question 3 */}
                    <h1 className='text-lg'>Question 3:</h1>
                    <input
                        type='text'
                        placeholder='Question 3 Title'
                        className='w-full h-5/6 p-4 border-0 rounded-3xl bg-blackLight text-white outline-none mb-2'
                        value={questionTitles[2]}
                        onChange={(e) => setQuestionTitles([questionTitles[0], questionTitles[1], e.target.value])}
                    />
                    <p className='text-red-500'>{error.questionTitles[2]}</p>
                    <textarea
                        value={questions[2]}
                        onChange={(e) => handleAnswerChange(3, e)}
                        className='no-scrollbar w-full h-full p-4 border-0 rounded-xl bg-blackLight text-white outline-none resize-none'
                        rows={5}
                    />
                    <p className='text-red-500'>{error.questions[2]}</p>

                    {/* Message From Owner */}
                    <h1 className='text-lg'>Message From Owner</h1>
                    <textarea
                        value={messageFromOwner}
                        onChange={(e) => setMessageFromOwner(e.target.value)}
                        className='no-scrollbar w-full h-full p-4 border-0 rounded-xl bg-blackLight text-white outline-none resize-none'
                        rows={5}
                    />
                    <p className='text-red-500'>{error.messageFromOwner}</p>

                    <button onClick={submitQuestionaire} className='bg-blackLighter px-3 py-2 rounded-full w-max font-semibold hover:bg-blackLight'>
                        Create/Update
                    </button>
                </div>
            </div>
        </div>
    )
}
