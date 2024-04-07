'use client';
import { FormEvent } from "react";
import { handleSave } from "@/global/functionality/storing";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

// import { useRouter } from 'next/router';

export default function Form() {
    const router = useRouter()
    const [inputFields, setInputFields] = useState({
        username: "",
        email: "",
        password: "",
    });

    const [errors, setErrors] = useState({});

    // const router = useRouter();

    const validateValues = (inputValues) => {
        let errors = {};
        if (inputValues.username.length <= 4) {
            errors.username = "Username is too short";
        }
        if (inputValues.email.length < 15) {
            errors.email = "Email is too short";
        }
        if (inputValues.password.length < 6) {
            errors.password = "Password is too short";
        }
        return errors;
    };

    const handleChange = (e) => {
        setInputFields({ ...inputFields, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validateValues(inputFields);
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length === 0) {
            handleSave(inputFields.email, inputFields.username);
            await fetch('/api/email', {
                method: 'POST',
                body: JSON.stringify({
                    username: inputFields.username,
                    email: inputFields.email,
                }),
            })
            handleFormSubmission();
        }
    };

    const handleFormSubmission = async () => {
        try {
            const response = await fetch(`/api/auth/register`, {
                method: "POST",
                body: JSON.stringify({
                    username: inputFields.username,
                    email: inputFields.email,
                    password: inputFields.password,
                }),
                headers: {
                    "Content-Type": "application/json",
                },
            });
            const responses = await signIn('credentials', {
                email: inputFields.email,
                password: inputFields.password,
                redirect: false,
              });


            if (responses.ok) {
                router.push("/accounts/get-started");
                router.refresh();
            } else {
                const errorData = await responses.json();
                throw new Error(errorData.error);
            }
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <>
            <div className="min-h-screen flex items-center justify-center w-full dark:bg-gray-950">
                <div className="bg-white dark:bg-gray-900 shadow-md rounded-lg px-8 py-6 max-w-md">
                    <h1 className="text-2xl font-bold mb-4">Register</h1>
                    <form onSubmit={handleSubmit}>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-bold mb-2">
                                Username
                            </label>
                            <input
                                name="username"
                                type="text"
                                value={inputFields.username}
                                onChange={handleChange}
                                placeholder="RegentNight2907"
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                required
                            />
                            {errors.username && (
                                <p className="error text-red-500">
                                    {errors.username}
                                </p>
                            )}
                            <label className="block text-gray-700 text-sm font-bold mb-2">
                                Email
                            </label>
                            <input
                                name="email"
                                type="email"
                                value={inputFields.email}
                                onChange={handleChange}
                                placeholder="john@example.com"
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                required
                            />
                            {errors.email && (
                                <p className="error text-red-500">
                                    {errors.email}
                                </p>
                            )}
                            <label className="block text-gray-700 text-sm font-bold mb-2">
                                Password
                            </label>
                            <input
                                name="password"
                                placeholder="password123"
                                type="password"
                                value={inputFields.password}
                                onChange={handleChange}
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                required
                            />
                            {errors.password && (
                                <p className="error text-red-500">
                                    {errors.password}
                                </p>
                            )}

                            <a
                                href="/accounts/login"
                                className="text-blue-500 hover:underline"
                            >
                                Already a member?
                            </a>
                            <button
                                type="submit"
                                className="mt-4 justify-center w-full bg-slate-500 transition-colors duration-150 ease-in-out hover:bg-slate-700 text-white font-bold py-2 px-4 rounded hover:cursor-pointer"
                            >
                                Register
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
