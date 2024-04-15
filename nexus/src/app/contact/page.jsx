'use client'
import { useState } from 'react'
export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ''
    })

    async function handleOnSubmit(e) {
        e.preventDefault();
        const formData = {}
        Array.from(e.currentTarget.elements).forEach(field => {
            if (!field.name) return
            formData[field.name] = field.value;
        });
        fetch('/api/email', {
            method: 'post',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        console.log(formData)
    }
    return (
        <div className="h-svh flex flex-col justify-center items-center">
            <div>
                <h1 className="font-bold text-3xl mb-12">Contact Us</h1>
            </div>

            <div className="flex flex-col justify-center items-center">
                <form onSubmit={handleOnSubmit}>
                    <div className="bg-white dark:bg-gray-900 shadow-md rounded-lg px-8 py-6 max-w-md overflow-y-hidden">
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Name
                        </label>
                        <input 
                            type="text" 
                            name="name" 
                            className="mb-2 shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-slate-500"
                        />

                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Email
                        </label>
                        <input 
                            type="text"
                            name="email"
                            className="mb-2 shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-slate-500"
                        />

                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Subject
                        </label>
                        <input 
                            type="text"
                            name="subject"
                            className="mb-2 shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-slate-500"
                        />

                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Message
                        </label>
                        <textarea type="text" name="message" 
                        className=" resize-none w-full h-32 mb-2 shadow appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-slate-500">

                        </textarea>
                        <button type="submit" className="mt-4 justify-center w-full bg-slate-500 transition-colors duration-100 ease-in-out hover:bg-slate-700 text-white font-bold py-2 px-4 rounded hover:cursor-pointer">
                            Submit
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}