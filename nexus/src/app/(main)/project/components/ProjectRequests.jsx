"use client";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import ConvertUserInfo from "@/app/(main)/project/[projectname]/[tabname]/components/convertUserInfo";
import { FaArrowLeft } from "react-icons/fa6";
import ReactTimeago from "react-timeago";
import { declineRequest } from "@/utils/processes/projectFunctions";
import RequestPanelDemo from "@/app/(main)/project/components/RequestPanelDemo";
import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";

export default function ProjectRequests({ back }) {
    const pathname = usePathname();
    const supabase = createClient();
    const [projectsInfo, setProjectsInfo] = useState([]);
    const [requests, setRequests] = useState([]);
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState([]);
    const [tags, setTags] = useState([]);
    const [msgFromOwner, setMsgOwner] = useState("");
    const [projectOwner, setProjectOwner] = useState([]);
    const [userID, setUserID] = useState("");

    let projectName = pathname.split("/")[2];
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const handleOnOpen = async (answers, userid) => {
        try {
            // setQuestions(question);
            setAnswers(answers);
            setUserID(userid);
            onOpen();
        } catch (error) {
            console.log("Error getting profile data (getRequests):", error.message);
        }
    };

    const getProjectsInfo = async () => {
        try {
            const { data, error } = await supabase.from("projects").select("*").eq("project_id", projectName).single();
            if (error) throw error;

            const { data: profileData, error: profileError } = await supabase.from("profiles").select("username").eq("id", data.owner).single();
            if (profileError) throw profileError;

            setProjectsInfo(data);
            setTags(data?.tags);
            setProjectOwner(profileData?.username);
        } catch (error) {
            console.log("Error getting project info (getProjectsInfo):", error.message);
        }
    };

    const getRequests = async () => {
        try {
            const { data, error } = await supabase.from("project_questionaire").select("*").eq("project_name", projectName);

            if (error) {
                console.log("Error getting project requests (getRequests):", error.message);
                throw error;
            }
            setRequests(data[0].responses);
            setMsgOwner(data[0].msg_from_owner);
            setQuestions(data[0].questions);
        } catch (error) {
            console.log("Error getting project requests (getRequests):", error.message);
        }
    };

    const handleDecline = async (userid) => {
        try {
            const { error } = await declineRequest(projectName, userid);
            if (error) {
                console.log("Error declining request (handleDecline):", error.message);
                throw error;
            }
            console.log("Request declined successfully");
        } catch (error) {
            console.log("Error declining request (handleDecline):", error.message);
        }
    };

    useEffect(() => {
        getRequests();
        getProjectsInfo();
    }, []);

    return (
        <>
            <div className={`h-full w-full text-white`}>
                <div className="flex w-full flex-col">
                    <div className="flex w-full items-center border-b border-blackLighter p-5">
                        <button onClick={back} className="flex items-center space-x-4">
                            <FaArrowLeft className="text-2xl" />
                            <h1 className="text-3xl font-bold">Back to Feed</h1>
                        </button>
                    </div>
                    <div className="flex w-full flex-col space-y-4 p-5">
                        {Object.entries(requests).map(([userid, requestData]) => {
                            // const userid = Object.keys(request)[0];
                            return (
                                <div key={userid} className="flex w-full flex-col items-center space-x-4 border-b border-x-blackLighter p-5">
                                    <div className="flex justify-between">
                                        <div className="flex items-center space-x-2">
                                            <ConvertUserInfo user_id={userid} getNameOnly={false} className="text-base" />
                                            <div className="flex items-center space-y-1">
                                                <ConvertUserInfo user_id={userid} getNameOnly={true} className="text-base" />
                                                <ReactTimeago date={requestData.created_at} locale="en-US" className="text-base" />
                                            </div>
                                        </div>
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleDecline(userid)}
                                                className="rounded-full bg-blackLighter px-3 py-2 text-white"
                                            >
                                                Decline
                                            </button>
                                            <button
                                                onClick={() => handleOnOpen(requestData.answers, userid)}
                                                className="rounded-full bg-primary px-3 py-2 text-white"
                                            >
                                                View
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex w-full flex-col items-center space-y-2">
                                        <p className="text-lg text-white">{requestData.answers[0]}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
            <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
                <ModalContent>
                    {(onClose) => (
                        <RequestPanelDemo
                            prjName={projectsInfo.name}
                            prjOwner={projectOwner}
                            tags={tags}
                            msgFromOwner={msgFromOwner}
                            answerss={answers}
                            questions={questions}
                            uuid={userID}
                            onClose={onClose}
                        />
                    )}
                </ModalContent>
            </Modal>
        </>
    );
}
