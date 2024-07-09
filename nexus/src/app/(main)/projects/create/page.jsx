'use client'

import { useState, useEffect, useRef } from "react";
import { redirect } from "next/navigation";
import { useRouter } from 'next/navigation'

import { HiPlusSmall } from "react-icons/hi2";
import { FaXmark } from "react-icons/fa6";
import { RadioGroup, Radio } from "@nextui-org/react";
import {Spinner} from "@nextui-org/react";


import availableTagsJson from "@/utils/data/availableTags.json";
import styles from "@/app/ui/styles.module.css";

export default function CreateProject() {
    const router = useRouter()


    const filesEntry = useRef(null);
    const [files, setFiles] = useState([]);
    const [chosenTags, setChosenTags] = useState(['HTML', 'CSS', 'JavaScript']);
    const [availableTags, setAvailableTags] = useState([]);
    const [maxTagError, setMaxTagError] = useState('');
    const [budgetOrNone, setBudgetOrNone] = useState("none");

    const [projectName, setProjectName] = useState('');
    const [about, setAbout] = useState('');
    const [lookingFor, setLookingFor] = useState('');
    const [budget, setBudget] = useState('');

    const [creatingProject, setCreatingProject] = useState(false);

    let errors = {
        projectName: '',
        about: '',
        lookingFor: '',
        budget: '',
        clear: false
    }

    useEffect(() => {
        setAvailableTags(availableTagsJson.tags);
        return () => {
            setFiles([]);
        };
    }, []);

    function newFileEntry() {
        const newFilesList = [...files, ...filesEntry.current.files];
        setFiles(newFilesList);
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

    const createProject = async () => {
        setCreatingProject(true)
        const { data: { user }, error: userError } = await supabase.auth.user();

        const formData = new FormData();
        formData.append('thumbnail', files[0]);
        formData.append('project_name', projectName);
        formData.append('about', about);
        formData.append('looking_for', lookingFor);
        formData.append('tags', JSON.stringify(chosenTags));
        formData.append('budget', budgetOrNone === 'budget' ? budget : '');

        formData.forEach( (e) => {
            console.log(e)
        })

        if(errors.projectName === '' && errors.about === '' && errors.budget === '' && errors.lookingFor === '') {
            
            try{
                const { data: createProjectData, error: createProjectError } = await supabase
                .from('projects')
                .insert([{ 
                    name: formData.get('project_name'), 
                    description: formData.get('about'),
                    tags: formData.get('tags'),
                    looking_for: formData.get('looking_for'),
                    budget: formData.get('budget'),
                    thumbnail: formData.get('thumbnail'),
                    owner: user?.id,
                    list_members: [user?.id],
                    created_at: new Date(),
                },
                ])
                .select()
    
                if(createProjectError) {
                    console.error(createProjectError);
                    throw(createProjectError)
                }
    
            } catch (error) {
                console.error(error);
            }

        }
        
        router.push(`/projects/${formData.get('project_name')}`)
    }

    return (
        <div className="w-full p-8">
            <div className="w-full flex flex-col justify-center items-center">
                <h1 className="text-white font-bold text-2xl">Create Your Project</h1>

                {/* File upload section */}
                <div className="flex flex-col space-y-4 text-white mt-32">
                    <div className="flex flex-col space-y-4">
                        <h1 className="text-xl font-bold">Add Cover Page</h1>
                        <div className="flex w-[26rem] h-[16rem] justify-center items-center p-2 rounded-3xl border-2 border-blackLight">
                            <label className="group cursor-pointer">
                                <div className="p-1 rounded-full flex items-center justify-center bg-primary">
                                    <HiPlusSmall className="text-white text-3xl" />
                                </div>
                                <input name="thumbnail" type="file" multiple ref={filesEntry} className="hidden" onChange={newFileEntry} />
                            </label>
                        </div>
                    </div>

                    {/* Project details section */}
                    <div className="flex flex-col space-y-4">
                        <div className="flex flex-col space-y-1">
                            <label className="text-xl font-bold">Project Name</label>
                            <input name="project_name" type="text" placeholder="Type Here" required className="w-[30rem] h-10 rounded-3xl bg-blackLight p-4 focus:outline-none" onChange={(e) => setProjectName(e.target.value)} />
                        </div>
                        <div className="flex flex-col space-y-1">
                            <label className="text-xl font-bold">About</label>
                            <textarea
                                name="about"
                                cols="30"
                                rows="5"
                                placeholder="Type Here"
                                className="scrollbar-none h-full w-full resize-none rounded-3xl bg-blackLight p-4 font-normal text-white focus:border-none focus:outline-none focus:ring-primary focus:ring-opacity-50"
                                onChange={(e) => setAbout(e.target.value)}
                            />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">Roles/Things That You Are Looking For</h1>
                        </div>
                        <div className="flex flex-col space-y-1">
                            <textarea
                                name="looking_for"
                                cols="30"
                                rows="10"
                                placeholder="Type Here"
                                className="scrollbar-none h-full w-full resize-none rounded-3xl bg-blackLight p-4 font-normal text-white focus:border-none focus:outline-none focus:ring-primary focus:ring-opacity-50"
                                onChange={(e) => setLookingFor(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Tag selection section */}
                    <div className="mt-4 space-y-4">
                        <button onClick={displayTags} className="rounded-full p-2 px-4 flex items-center space-x-2 border-gray2 border ">
                            <HiPlusSmall className="text-white text-2xl font-bold" />
                            <h1 className="text-lg font-bold">Add Tags</h1>
                        </button>
                        <div className="grid grid-cols-5 grid-flow-row gap-2">
                            {chosenTags.map((tag, tagIndex) => (
                                <div key={tagIndex} className="w-max gap-2 flex flex-row rounded-full bg-blackLight bg-opacity-80 border-blackLighter px-2 py-1">
                                    <p className="text-sm font-medium">{tag}</p>
                                    <button onClick={() => toggleTag(tag)} className="ml-auto">
                                        <FaXmark className="text-lg text-white hover:text-gray2" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Tags selection modal */}
                    <div className={`${tagsVisibility ? 'opacity-100 backdrop-blur-sm ' : 'opacity-0 backdrop-blur-none pointer-events-none'
                        } rounded-xl transition-all duration-700 fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-[#00000050]
                            
                        `}>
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
                            <div className=" mt-[5.1rem] grid grid-cols-4 grid-flow-row gap-4">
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
                        <div className="flex items-center">
                            <div className="translate-x-4 absolute">$</div>
                            <input
                                type="number"
                                min={5}
                                max={500}
                                name="budget"
                                placeholder="0"
                                disabled={budgetOrNone !== 'budget'}
                                className="w-1/3 h-10 rounded-3xl bg-blackLight pl-8 p-3 focus:outline-none"
                                required
                                value={budgetOrNone === 'budget' ? budget : ''}
                                onChange={(e) => setBudget(e.target.value)}
                            />
                            <RadioGroup
                                className="ml-4 w-1/3 h-full bg-blackLight pl-4 p-3 rounded-3xl flex items-center"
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
                    </div>

                    {/* Submit button */}
                    <div className="flex justify-center w-full mt-16">
                        <button onClick={createProject} className="h-10 button bg-primary hover:bg-[#314bca] transition-all duration-100 ease-in-out font-bold text-white text-lg w-1/2">Submit</button>
                    </div>
                </div>

                <div className={`${!creatingProject ? 'opacity-100 backdrop-blur-sm ' : 'opacity-0 backdrop-blur-none pointer-events-none'
                        } rounded-xl transition-all duration-700 fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-[#00000050]
                `}>
                    <div className="w-full flex items-center justify-center">
                        <h1 className="text-5xl font-bold text-white ">{projectName} is being created!</h1>
                    </div>
                </div>

            </div>
        </div>
    );
}
