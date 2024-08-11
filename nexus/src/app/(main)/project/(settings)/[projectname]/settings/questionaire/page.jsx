'use client'
import { createClient } from '@/utils/supabase/client'

import {useState, useEffect} from 'react'
import { usePathname } from 'next/navigation'

export default async function Questionaire() {
    const supabase = createClient()
    let pathname = usePathname()
    let path = pathname.split('/')
    pathname = path[2]
    

    let projectId = ''
    let project = []
    let questions = []

    const getProject = async () => {
        try{
            const { data: projectData, error: projectError } = await supabase
            .from('projects')
            .select('*')
            .eq('name', pathname)
            project = projectData
            projectId = projectData.id

            if(projectError) throw projectError
        } catch (projectError){
            console.log(projectError)
        }
    }

    const getQuestions = async () => {
        try {
            const { data, error: questionsError } = await supabase
                .from('project_questionaire')
                .select('*')
                .eq('project_id', projectId)
            
            questions = data

            if(questionsError) throw questionsError
        } catch (questionsError) {
            console.log(questionsError)
        }
    }

    useEffect(() => {
        getProject()
        getQuestions()
    })



    return(
        <div className='h-full w-full '>
            <div className='w-full text-white p-5 flex flex-col items-center justify-center'>
                <div className='w-full flex items-center justify-center'>
                    <h1 className='text-2xl font-bold'>Questionaire</h1>
                </div>
                <div>
                    <h1 className='text-lg'>Question 1:</h1>
                    <textarea
                        // value={answers[questionNumber - 1]}
                        // onChange={handleAnswerChange}
                        className='no-scrollbar w-full h-full p-4 border-0 rounded-xl bg-blackLight text-white outline-none resize-none'
                        rows={5}
                    />

                    <h1 className='text-lg'>Question 2: </h1>
                    <textarea
                        // value={answers[questionNumber - 1]}
                        // onChange={handleAnswerChange}
                        className='no-scrollbar w-full h-full p-4 border-0 rounded-xl bg-blackLight text-white outline-none resize-none'
                        rows={5}
                    />

                    <h1 className='text-lg'>Question 3</h1>
                    <textarea
                        // value={answers[questionNumber - 1]}
                        // onChange={handleAnswerChange}
                        className='no-scrollbar w-full h-full p-4 border-0 rounded-xl bg-blackLight text-white outline-none resize-none'
                        rows={5}
                    />
                </div>
            </div>

        </div>
    )
}