'use client'
import { useState } from "react";
import { signup } from "@/app/login/action"; // Ensure this import is correct
import Link from "next/link";
import Image from 'next/image';
import { AlergiaWideBold } from '@/utils/fonts/font';
import ContractSigning from '../../../../public/accounts-images/contract_signing_1x.webp';
import NexusLogoWebp from '../../../../public/nexusbrand/nexuslogowebp.webp';
import { accountExists } from '@/utils/supabase/checks/functs'


export default function SignUpPage() {
  const [error, setError] = useState({
    email: '',
    password: '',
    username: '',
    name: '',
    all: ''
  });


  function containsNumbersAndUppercase(str) {
    let containsNumber = false;
    let containsUppercase = false;

    for (let i = 0; i < str.length; i++) {
      if (!isNaN(str[i]) && str[i] !== ' ') {
        containsNumber = true;
      }
      if (str[i] === str[i].toUpperCase() && isNaN(str[i])) {
        containsUppercase = true;
      }
      if (containsNumber && containsUppercase) {
        return true;
      }
    }
    return false;
  }
  

  function isValidUsername(str) {
    const usernamePattern = /^[a-zA-Z0-9]{1,12}$/; // Only letters and numbers, no spaces, max 12 characters
    return usernamePattern.test(str);
  }

  const handleSubmitStep1 = async (event) => {
    event.preventDefault();

    const formData = new FormData(event.target);
    const email = formData.get('email');
    const password = formData.get('password');
    // const username = formData.get('username');
    // const name = formData.get('name');

    let validationErrors = {
      email: '',
      password: '',
      // username: '',
      // name: '',
      all: ''
    };

    // if (username === '') {
    //   validationErrors.username = 'Please fill in this field.';
    // } else if (!isValidUsername(username)) {
    //   validationErrors.username = 'Username must be 1-12 characters long and contain no symbols or spaces.';
    // } else if (username.length < 5) {
    //   validationErrors.username = 'Username must be at least 5 characters long.';
    // }

    const accExists = async () => {
      const exists = await accountExists(email);
      if (exists === true) {
        return true;
      } else {
        return false;
      }
    }
    

    if (email === '') {
      validationErrors.email = 'Please fill in this field.';
    } else if (!email.includes('@')) {
      validationErrors.email = 'Please enter a valid email.';
    } else if (await accExists() === true) {
      validationErrors.email = 'Account with this email already exists.';
    }

    if (password === '') {
      validationErrors.password = 'Please fill in this field.';
    } else if (password.length < 6) {
      validationErrors.password = 'Password must be at least 6 characters long.';
    } else if (!containsNumbersAndUppercase(password)) {
      validationErrors.password = 'Password must contain at least 1 number and 1 uppercase letter.';
    }

    setError(validationErrors);

    if (
      validationErrors.email === '' &&
      validationErrors.password === '' &&
      // validationErrors.username === '' &&
      // validationErrors.name === '' &&
      validationErrors.all === ''
    ) {
      // If no errors, proceed with signup
      await signup(formData);
    }
  };

  return (
    <>
      <div className="bg-[#12315B] min-h-screen flex items-center space-x-12 dark:bg-gray-950">
        <div className={`${AlergiaWideBold.className} w-1/2 h-screen rounded-r-3xl text-[#E2E7EB] p-4 relative`}>
          <h1 className="text-6xl font-bold mb-4">Sign Up and Get Started!</h1>
          <div className="w-max flex self-end justify-end rounded-xl ml-auto -mr-40 ">
            <Image
              src={ContractSigning}
              width={500}
              height='auto'
              className=""
              alt=""
            />
          </div>
        </div>
        <div className="h-screen bg-[#e1eaf2] w-3/5 rounded-l-3xl p-12 flex flex-col items-center">
          <div className="ml-auto">
            <Image
            src={NexusLogoWebp}
            width={100}
            height={'auto'}
            alt=''
            />
          </div>
          <div className={`${AlergiaWideBold.className} w-full px-28 text-[#1E1E1E] mb-8`}>
            <h1 className="font-medium mb-2 text-5xl">Join Us</h1>
            <p>Already have an account? <Link href="/accounts/login" className=" text-[#1736A6]">Login</Link></p>
          </div>
          <form className="w-full px-28" onSubmit={handleSubmitStep1}>
            <div className="mb-4">

              {/* <label htmlFor="name" className="block text-gray-700 text-sm font-bold">
                Name
              </label>
              <input type="text" name="name" placeholder="John Doe"
                className="appearance-none border rounded-full w-full py-3 px-3 text-gray-700 leading-tight outline-none shadow-outline focus:border-slate-500"/>
              <label className="block text-red-500 text-sm font-medium ml-4"> {error.name} </label>

              <label htmlFor="username" className="block text-gray-700 text-sm font-bold ">
                Username
              </label>
              <input type="text" name="username" placeholder="johnny_codes"
                className="mb-2 appearance-none border rounded-full w-full py-3 px-3 text-gray-700 leading-tight outline-none shadow-outline focus:border-slate-500"/>
              <label className="block text-red-500 text-sm font-medium ml-4"> {error.username} </label>
               */}
              <label htmlFor="email" className="block text-gray-700 text-sm font-bold ">
                Email
              </label>
              <input type="email" name="email" placeholder="johndoe@example.com"
                className="mb-2 appearance-none border rounded-full w-full py-3 px-3 text-gray-700 leading-tight outline-none shadow-outline focus:border-slate-500"/>
              <label className="block text-red-500 text-sm font-medium ml-4"> {error.email} </label>

              <label htmlFor="password" className="block text-gray-700 text-sm font-bold">
                Password
              </label>
              <input type="password" name="password" placeholder="password123"
                className="appearance-none border rounded-full w-full py-3 px-3 text-gray-700 leading-tight outline-none shadow-outline focus:border-slate-500"/>
              <label className="block text-red-500 text-sm font-medium ml-4"> {error.password} </label>

              <button type="submit"
                className="text-white font-bold mt-4 justify-center w-full rounded-full bg-[#1736B6] transition-colors duration-100 ease-in-out hover:bg-[#1736A6] py-2 px-4 hover:cursor-pointer">
                Sign Up
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
