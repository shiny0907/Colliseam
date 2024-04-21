'use client'
import CommunityCard from "./components/commCard";
import './CommunityAnimations.css';
import {motion} from 'framer-motion';

export default function Community(){
    let numCommunities = 10;

    return(
        <div className=" h-screen w-full flex flex-col p-4 space-y-4">
            <div className="flex flex-row space-x-10 ">
                <div>
                    <h1 className="community font-bold text-4xl">Communities</h1>
                    <p className="font-medium text-lg">Plenty of communities to join. Pick your poison.</p>
                </div>
                <motion.div
                initial={{ rotate: '0deg', translateX: '30rem'}}
                animate={{ rotate: '-180deg', translateX: '0rem'}}
                transition={{
                    duration: 1,
                    ease: 'backInOut'
                }}
                className="bg-blue-300 w-[4rem] h-[4rem] rounded-lg "
                // style={{
                //     width: '4rem',
                //     height: '4rem',
                //     backgroundColor: 'blue'
                // }}
                >
                    <div></div>
                </motion.div>
            </div>

            <div className="p-4 overflow-x-auto w-full h-1/3 flex flex-row space-x-10 justify-center items-center bg-neutral-50 border-2 border-gray-200 rounded-lg">
                {Array(numCommunities).fill().map((_, i) => {
                    return (
                        <CommunityCard
                            key={i}
                            name="Nexus Creators"
                            numMembers="200"
                            link="/community/nexuscreators"
                            image="https://source.unsplash.com/random"
                            className={"h-32 w-48 bg-blue-300 flex-grow-0 flex-shrink-0"}
                        />
                    )
                })}
            </div>
            
        </div>
    )
}