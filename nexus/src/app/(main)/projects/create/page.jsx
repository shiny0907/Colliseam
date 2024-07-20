'use client'

import { createClient } from '@/utils/supabase/client'

import Image from 'next/image'
import { useState, useEffect, useRef } from "react";
import { useRouter } from 'next/navigation'

import { HiPlusSmall } from "react-icons/hi2";
import { FaXmark } from "react-icons/fa6";
import { RadioGroup, Radio } from "@nextui-org/react";

import availableTagsJson from "@/utils/data/availableTags.json";
import styles from "@/app/ui/styles.module.css";
import CharacterCounter from "@/app/ui/components/CharacterCounter"; // Adjust the import path accordingly

export default function CreateProject() {
    const router = useRouter();
    const supabase = createClient();

    const filesEntry = useRef(null);
    const avatarEntry = useRef(null);
    const [files, setFiles] = useState(null);
    const [avatar, setAvatar] = useState(null);
    const [chosenTags, setChosenTags] = useState(['Github']);
    const [availableTags, setAvailableTags] = useState([]);
    const [maxTagError, setMaxTagError] = useState('');
    const [budgetOrNone, setBudgetOrNone] = useState("none");

    const [projectName, setProjectName] = useState('');
    const [about, setAbout] = useState('');
    const [lookingFor, setLookingFor] = useState('');
    const [budget, setBudget] = useState('');

    const [creatingProject, setCreatingProject] = useState(false);

    // const [projectsInfo, setProjectsInfo] = useState('')

    const [error, setError] = useState({
        projectName: '',
        about: '',
        lookingFor: '',
        budget: '',
        coverPage: '',
        tags: ''
    });

    let validationErrors = {
        projectName: '',
        about: '',
        lookingFor: '',
        budget: '',
        coverPage: '',
        tags: ''
    };

    const [roles, setRoles] = useState([
        { title: 'Back-End Developer', description: '' },
        { title: 'UI/UX Designer', description: '' }
    ]);

    useEffect(() => {
        setAvailableTags(availableTagsJson.tags);
        return () => {
            setFiles(null);
            setAvatar(null);
        };
    }, []);

    function newFileEntry() {
        const selectedFile = filesEntry.current.files[0];
        setFiles(selectedFile);
        console.log(files);
    }

    function newAvatarEntry() {
        const selecteddFile = avatarEntry.current.files[0];
        setAvatar(selecteddFile);
        console.log(avatar);
    }

    function toggleTag(tag) {
        if (chosenTags.includes(tag)) {
            setChosenTags(chosenTags.filter(t => t !== tag));
        } else if (chosenTags.length < 10) {
            setChosenTags([...chosenTags, tag]);
            setMaxTagError('');
        } else {
            setMaxTagError('Max tags reached');
        }
    }

    const [tagsVisibility, setTagsVisibility] = useState(false);
    const displayTags = () => {
        setTagsVisibility(!tagsVisibility);
    };

    const addRole = () => {
        setRoles([...roles, { title: '', description: '' }]);
    };

    const handleRoleChange = (index, field, value) => {
        const newRoles = [...roles];
        newRoles[index][field] = value;
        setRoles(newRoles);
    };

    const createProject = async () => {
        const formData = new FormData();
        formData.append('avatar', avatar);
        formData.append('thumbnail', files);
        formData.append('project_name', projectName);
        formData.append('about', about);
        formData.append('looking_for', JSON.stringify(roles));
        formData.append('tags', JSON.stringify(chosenTags));
        formData.append('budget', budgetOrNone === 'budget' ? budget : '');

        const { data: projectsData, error } = await supabase
            .from('projects')
            .select('*')
        
        projectsData.map((project) => {
            if(project.name === projectName){
                validationErrors.projectName = 'Another project has this name. Please choose another name.'
            }
        })
        

        if (chosenTags.length < 3) {
            validationErrors.tags = 'Please select at least 3 tags';
        }

        if (projectName === '') {
            validationErrors.projectName = 'Please fill in this field';
        } else if(projectName === projectsData.name){
            validationErrors.projectName = 'Another project has this name. Please choose another name.'
        }

        if (about === '') {
            validationErrors.about = 'Please fill in this field';
        } else if (about.length < 100) {
            validationErrors.about = 'Please enter at least 100 characters';
        }

        if (lookingFor === '') {
            validationErrors.lookingFor = 'Please fill in this field';
        } else if(lookingFor.length < 100){
            validationErrors.lookingFor = 'Please enter at least 100 characters';
        }

        if (budgetOrNone === 'budget' && budget === '') {
            validationErrors.budget = 'Please fill in this field';
        } else if (budgetOrNone === 'budget' && (budget < 5 || budget > 5000)) {
            validationErrors.budget = 'Please enter a valid budget between $5 and $5000';
        }

        if (files === null) {
            validationErrors.coverPage = 'Please upload a cover page';
        }

        setError(validationErrors);

        if (budgetOrNone === 'none') {
            setBudget('0')
        }

        if (Object.values(validationErrors).every(error => error === '')) {
            createProjectFinal();
        }
    };

    const createProjectFinal = async () => {
        setCreatingProject(true);

        
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        try {
            const { data: createProjectData, error: createProjectError } = await supabase
                .from('projects')
                .insert([{
                    name: projectName,
                    description: about,
                    tags: chosenTags,
                    looking_for: roles,
                    budget: budgetOrNone === 'budget' ? budget : '0',
                    thumbnail_url: 'thumbnail.png',
                    owner: user?.id,
                    list_members: [user?.id],
                    created_at: new Date(),
                }])
                .select();
            
            if(createProjectError){
                console.log(createProjectError)
                setCreatingProject(false)
                throw createProjectError
            }
                // createFolder(projectName)
                
                let filePath = `${projectName}/thumbnail.png`

                const { data, error } = await supabase.storage.from('projects').upload(filePath, files)
                
                if(error){
                    setCreatingProject(false)
                    throw error
                }
        } catch (error) {
            console.error(error);
        }
        router.push(`/project/${projectName}`);
    }

    return (
        <div className="w-full p-8">
            <div className="w-full flex flex-col justify-center items-center">
                <h1 className="text-white font-bold text-2xl">Create Your Project</h1>

                {/* File upload section */}
                <div className="flex flex-col space-y-4 text-white mt-32">

                <div className="flex flex-col space-y-4">
                        <h1 className="text-xl font-bold">Add Project Avatar</h1>
                        <div className="relative p-1 w-24 h-24">
                            {/* Plus sign and avatar input */}
                            <label className="group cursor-pointer absolute inset-0 flex justify-center items-center p-2 rounded-full border-2 border-blackLight">
                                <div className="p-1 rounded-full flex items-center justify-center bg-primary z-50 hover:bg-gray2 transition-colors duration-300 ease-in-out">
                                    <HiPlusSmall className="text-white text-3xl" />
                                </div>
                                <input
                                    name="avatar"
                                    type="file"
                                    ref={avatarEntry}
                                    className="hidden"
                                    onChange={newAvatarEntry}
                                />
                            </label>

                            {/* Uploaded image */}
                            {avatar && typeof avatar === 'object' && (
                                <img
                                    src={URL.createObjectURL(avatar)}
                                    alt="Uploaded Cover Page"
                                    className="absolute inset-0 w-full h-full object-cover rounded-full z-10 blur-[2px] hover:blur-none transition-all duration-150 ease-in-out"
                                    onLoad={() => URL.revokeObjectURL(URL.createObjectURL(avatar))}
                                />
                            )}
                        </div>
                
                        {error.coverPage && (
                            <label className="ml-2 text-sm font-medium text-red-500">
                                {error.coverPage}
                            </label>
                        )}
                    </div>
                    
                    <div className="flex flex-col space-y-4">
                        <h1 className="text-xl font-bold">Add Thumbnail/Banner</h1>
                        <div className="relative w-[26rem] h-[16rem]">
                            {/* Plus sign and file input */}
                            <label className="group cursor-pointer absolute inset-0 flex justify-center items-center p-2 rounded-3xl border-2 border-blackLight">
                                <div className="p-1 rounded-full flex items-center justify-center bg-primary z-50 hover:bg-gray2 transition-colors duration-300 ease-in-out">
                                    <HiPlusSmall className="text-white text-3xl" />
                                </div>
                                <input
                                    name="thumbnail"
                                    type="file"
                                    ref={filesEntry}
                                    className="hidden"
                                    onChange={newFileEntry}
                                />
                            </label>

                            {/* Uploaded image */}
                            {files && typeof files === 'object' && (
                                <img
                                    src={URL.createObjectURL(files)}
                                    alt="Uploaded Cover Page"
                                    className="absolute inset-0 w-full h-full object-cover rounded-3xl z-10 blur-[2px] hover:blur-none transition-all duration-150 ease-in-out"
                                    onLoad={() => URL.revokeObjectURL(URL.createObjectURL(files))}
                                />
                            )}
                        </div>
                
                        {error.coverPage && (
                            <label className="ml-2 text-sm font-medium text-red-500">
                                {error.coverPage}
                            </label>
                        )}
                    </div>

                    {/* Project details section */}
                    <div className="flex flex-col space-y-4">
                        <div className="flex flex-col space-y-1">
                            <label className="text-xl font-bold">Project Name</label>
                            <CharacterCounter value={projectName} maxLength={20} />
                            <input
                                name="project_name"
                                type="text"
                                placeholder="Type Here"
                                required
                                className="w-[30rem] h-10 rounded-3xl bg-blackLight p-4 focus:outline-none"
                                onChange={(e) => {
                                    setProjectName(e.target.value);
                                    setError({ ...error, projectName: '' });
                                }}
                                maxLength={100}
                            />
                            {error.projectName && (
                                <label className="ml-2 text-sm font-medium text-red-500">
                                    {error.projectName}
                                </label>
                            )}
                        </div>
                        <div className="flex flex-col space-y-1">
                            <label className="text-xl font-bold">About</label>
                            <CharacterCounter value={about} maxLength={500} />
                            <textarea
                                name="about"
                                cols="30"
                                rows="5"
                                placeholder="Type Here"
                                className="scrollbar-none h-full w-full resize-none rounded-3xl bg-blackLight p-4 font-normal text-white focus:border-none focus:outline-none focus:ring-primary focus:ring-opacity-50"
                                onChange={(e) => {
                                    setAbout(e.target.value)
                                    setError({ ...error, about: '' })
                                }}
                                maxLength={500}
                            />
                            {error.about && (
                                <label className="ml-2 text-sm font-medium text-red-500">
                                    {error.about}
                                </label>
                            )}
                        </div>
                        <div className="flex flex-col space-y-4">
                            <h1 className="text-xl font-bold">Roles That You Are Looking For</h1>

                            {roles.map((role, index) => (
                                <div key={index} className="flex flex-col space-y-2">
                                    <input
                                        type="text"
                                        placeholder={`Role ${index + 1} Title`}
                                        value={role.title}
                                        onChange={(e) => handleRoleChange(index, 'title', e.target.value)}
                                        className="w-[30rem] h-10 rounded-3xl bg-transparent p-4 focus:outline-none font-bold text-base -ml-2"
                                    />
                                    <textarea
                                        placeholder={`${role.title === 'Back-End Developer' ? 'Eg. we are looking for someone proficient in backend, like superbase and SQL' : ''} ${role.title === 'UI/UX Designer' ? 'Eg. we are looking for someone proficient in Designing and organizing' : ''}
                                        `}
                                        value={role.description}
                                        onChange={(e) => handleRoleChange(index, 'description', e.target.value)}
                                        className="scrollbar-none h-full w-full resize-none rounded-3xl bg-blackLight p-4 font-normal text-white focus:border-none focus:outline-none focus:ring-primary focus:ring-opacity-50"
                                    />
                                </div>
                            ))}
                            <button onClick={addRole}
                                className="w-max rounded-full p-2 px-4 flex items-center space-x-2 border-gray2 border"
                            >
                                <HiPlusSmall className="text-2xl" />
                                <h1 className="text-lg font-bold">Add Another Role</h1>
                            </button>


                            {error.lookingFor && (
                                <label className="ml-2 text-sm font-medium text-red-500">
                                    {error.lookingFor}
                                </label>
                            )}
                        </div>
                    </div>

                    {/* Tag selection section */}
                    <div className="mt-4 space-y-4">
                        <button onClick={displayTags} className="rounded-full p-2 px-4 flex items-center space-x-2 border-gray2 border">
                            <HiPlusSmall className="text-white text-2xl font-bold" /> 
                            <h1 className="text-lg font-bold">Add Tags</h1>
                        </button>
                        <div className="flex flex-col">
                            <p className="text-gray">3 minimum</p>
                            <p className="text-gray">{chosenTags.length}/10 tags selected</p>
                        </div>
                        <div className="grid grid-cols-5 grid-flow-row space-x-2">
                            {chosenTags.map((tag, tagIndex) => (
                                <div key={tagIndex} className="w-max space-x-2 flex flex-row rounded-full bg-blackLight bg-opacity-80 border-blackLighter px-2 py-1">
                                    <p className="text-sm font-medium">{tag}</p>
                                    <button onClick={() => toggleTag(tag)} className="ml-auto">
                                        <FaXmark className="text-lg text-white hover:text-gray2" />
                                    </button>
                                </div>
                            ))}
                        </div>
                        {error.tags && (
                            <label className="ml-2 text-sm font-medium text-red-500">
                                {error.tags}
                            </label>
                        )}
                    </div>

                    {/* Tags selection modal */}
                    <div className={`${tagsVisibility ? 'opacity-100 backdrop-blur-sm ' : 'opacity-0 backdrop-blur-none pointer-events-none'} rounded-xl transition-all duration-700 fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-[#00000050]`}>
                        <div className={`bg-blackLight w-1/2 h-3/4 p-6 rounded-3xl overflow-y-scroll ${styles.scroll}`}>
                            <div className="fixed flex items-center w-[48%] bg-blackLighter/80 rounded-full px-4 py-2 backdrop-blur-lg shadow-lg">
                                <div className="w-full flex items-center">
                                    <div className="">
                                        <h1 className="text-2xl font-bold">Choose Tags</h1>
                                    </div>
                                    <div className="">
                                        <h1 className="text-xl text-red-500 font-bold ml-20">{maxTagError}</h1>
                                    </div>
                                    <div className="p-2 rounded-full ml-auto">
                                        <FaXmark onClick={displayTags} className="text-3xl hover:cursor-pointer hover:text-gray2" />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-[5.1rem] grid grid-cols-4 grid-flow-row gap-4">
                                {availableTags.map((tag, tagIndex) => (
                                    <button
                                        key={tagIndex}
                                        onClick={() => toggleTag(tag)}
                                        className={`rounded-full px-4 py-2 text-sm ${chosenTags.includes(tag) ? 'bg-primary text-white' : 'bg-gray2 text-black'}`}
                                    >
                                        {tag}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Budget section */}
                    <div className="mt-4">
                        <h1 className="text-xl font-bold">Budget</h1>
                        <div className="flex flex-col -translate-x-4">
                            <div className="flex items-center space-x-4">
                                <div className="translate-x-8 absolute">$</div>
                                <input
                                    type="number"
                                    min={5}
                                    max={5000}
                                    name="budget"
                                    placeholder="0"
                                    disabled={budgetOrNone !== 'budget'}
                                    className="w-1/3 h-10 rounded-3xl bg-blackLight pl-8 p-3 focus:outline-none"
                                    required
                                    value={budgetOrNone === 'budget' ? budget : ''}
                                    onChange={(e) => {
                                        setBudget(e.target.value)
                                        setError({ ...error, budget: ''})    
                                    }}
                                />
                                <RadioGroup
                                    className="ml-4 w-max h-full bg-blackLight px-4 p-3 rounded-3xl flex "
                                    color="primary"
                                    orientation="horizontal"
                                    required
                                    value={budgetOrNone}
                                    onValueChange={setBudgetOrNone}
                                >
                                    <Radio name="none" value="none">None</Radio>
                                    <Radio name="budget" value="budget">Budget</Radio>
                                </RadioGroup>
                            </div>
                            {error.budget && (
                            <label className="ml-2 text-sm font-medium text-red-500">
                                {error.budget}
                            </label>
                            )}
                        </div>
                    </div>

                    {/* Submit button */}
                    <div className="flex justify-center w-full mt-16">
                        <button onClick={createProject} className="h-10 button bg-primary hover:bg-[#314bca] transition-all duration-100 ease-in-out font-bold text-white text-lg w-1/2">Submit</button>
                    </div>
                </div>

                <div className={`${creatingProject ? 'opacity-100 backdrop-blur-sm ' : 'opacity-0 backdrop-blur-none pointer-events-none'} rounded-xl transition-all duration-700 fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-[#00000050]`}>
                    <div className="w-full flex items-center justify-center">
                        <h1 className="text-5xl font-bold text-white">{projectName} is being created!</h1>
                    </div>
                </div>
            </div>
        </div>
    );
}
