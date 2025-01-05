"use client";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { useState, useEffect } from "react";
import RefreshCache from "@/app/ui/refresh-cache";
import RequestPanel from "@/app/(main)/project/components/RequestPanel";
import QuestionaireDNE from "@/app/(main)/project/components/QuestionaireDNE";
import { HiDotsHorizontal } from "react-icons/hi";
import { Share, Report, Settings } from "@/app/(main)/ui/components/postIcons";
import { Modal, ModalContent, useDisclosure, Dropdown, DropdownMenu, DropdownTrigger, DropdownItem } from "@nextui-org/react";
import { useVisibility } from "@/app/(main)/ui/statemanagement/VisibilityContext";

export default function Panel1Client({ isMember, prjName, owner, tags = { tags } }) {
    const supabase = createClient();
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [isOwner, setIsOwner] = useState(false);
    const [projectOwner, setProjectOwner] = useState("");
    const [questionaireExists, setQuestionaireExists] = useState(true); // Boolean for if questionaire exists
    const [submitted, setSubmitted] = useState(false); // Boolean for if user has submitted a request to join
    const [numRequests, setNumRequests] = useState(0);
    const { toggleVisibility } = useVisibility();

    const [isOpen2, setOpen2] = useState();

    const changeVisibility = () => {
        setOpen2(!isOpen2);
    };

    const getProjectOwner = async () => {
        const { data, error } = await supabase.from("profiles").select("username").eq("id", owner);
        setProjectOwner(data[0].username);

        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();
        setIsOwner(owner.toString() === user?.id);
    };

    const checkQuestionaire = async () => {
        try {
            const {
                data: { user },
                error: userError,
            } = await supabase.auth.getUser();

            const { data, error } = await supabase.from("project_questionaire").select("*").eq("project_name", prjName).single();

            if (error) {
                console.log("Error finding if user submitted questionaire:", error.message);
                return false;
            }

            if (data) {
                setQuestionaireExists(data.questions[0] !== "");
                let submissions = Object.keys(data.responses);
                setSubmitted(submissions.find((id) => id === user?.id) !== undefined);
                console.log("Submitted:", submitted);
            }
        } catch (error) {
            console.error("Error finding if questionaire exists:", error.message);
        }
    };

    const checkActiveQuestionaire = async () => {
        try {
            let activeQuestions = false;
            let count = 0;
            const { data, error } = await supabase.from("project_questionaire").select("responses, statuses").eq("project_name", prjName).single();
            if (error) throw error;
            console.log("Statuses", data.statuses, "Responses", data.responses);
            if (data) {
                let userIDS = Object.keys(data.statuses);
                let statuses = data.statuses;
                userIDS.forEach((id) => {
                    if (statuses[id].status === "pending") {
                        activeQuestions = true;
                        count++;
                    }
                });
                if (activeQuestions) {
                    console.log("There are", count, "requests");
                    setNumRequests(count);
                    return true;
                }
            }
            return false;
        } catch (error) {
            console.log("Error getting project quesitonaires (checkActiveQuestionaire)", error);
        }
    };

    useEffect(() => {
        getProjectOwner();
        checkQuestionaire();
        checkActiveQuestionaire();
    });

    return (
        <>
            <div className="flex items-center gap-3">
                <RefreshCache check={checkQuestionaire} />
                {!isMember && !submitted && questionaireExists && (
                    <>
                        <button
                            onClick={onOpen}
                            className="hover:bg-gray2 w-full rounded-full border border-white/50 px-4 py-2 transition-colors duration-300 ease-in-out"
                        >
                            <h1 className="text-sm font-bold">Request to Join</h1>
                        </button>
                    </>
                )}
                {!submitted && !questionaireExists && !isMember && !isOwner && (
                    <button
                        onClick={changeVisibility}
                        className="w-full rounded-full border border-white/50 px-4 py-2 hover:bg-white hover:text-black"
                    >
                        <h1 className="text-sm font-bold">Requests Unavailable</h1>
                    </button>
                )}
                {submitted && !isMember && (
                    <button
                        // onClick={changeVisibility}
                        className="disabled hover:text-blackhover:bg-white w-full rounded-full border border-white/50 px-4 py-2 hover:cursor-default hover:bg-white hover:text-black"
                        title="Your application has been submitted. Please wait for the owner to accept or reject your request."
                    >
                        <h1 className="text-sm font-bold">Application Submitted</h1>
                    </button>
                )}
                {isMember && (
                    <Link
                        href={`/project/${prjName}/dashboard`}
                        className="flex w-full items-center justify-center rounded-full border border-white/50 px-4 py-2 hover:bg-white hover:text-black"
                    >
                        <h1 className="text-sm font-bold">Enter Project</h1>
                    </Link>
                )}
                <Dropdown
                    placement="bottom-end"
                    shouldBlockScroll={false}
                    classNames={{
                        content: "p-0",
                    }}
                    offset={0}
                >
                    <DropdownTrigger>
                        <button className="flex items-center justify-center rounded-full border border-white/50 p-2 font-semibold text-white hover:bg-white hover:text-black">
                            <HiDotsHorizontal className="text-2xl hover:text-black" />
                        </button>
                    </DropdownTrigger>
                    <DropdownMenu
                        itemClasses={{
                            base: "rounded-lg hover:bg-blackLight text-white",
                            title: "text-sm font-semibold flex gap-1.5 items-center",
                        }}
                        classNames={{
                            base: "p-0",
                            list: "bg-black border border-blackLight rounded-xl overflow-hidden p-2",
                        }}
                    >
                        {!isOwner && (
                            <DropdownItem className="text-white" textValue="Contact Owner">
                                <Link href={`/messages/u/${projectOwner}`} className="flex w-full items-center space-x-2">
                                    <p className="mr-4">Contact Owner</p>
                                </Link>
                            </DropdownItem>
                        )}
                        {isOwner && (
                            <DropdownItem className="text-white" textValue="Settings">
                                <Link href={`/project/${prjName}/settings`} className="flex w-full items-center space-x-2">
                                    <Settings />
                                    <p className="mr-4">Settings</p>
                                </Link>
                            </DropdownItem>
                        )}
                        {!isMember && (
                            <DropdownItem className="text-danger" textValue="Report">
                                <Report />
                                Report Project
                            </DropdownItem>
                        )}
                    </DropdownMenu>
                </Dropdown>
            </div>
            <div className={`${numRequests > 0 ? "" : "hidden"}`}>
                {numRequests > 0 && (
                    <>
                        <br />
                        <button
                            // href={`/project/${prjName}/requests`}
                            onClick={toggleVisibility}
                            className="flex w-full items-center justify-center border border-white/50 px-4 py-2 hover:bg-white hover:text-black"
                        >
                            <h1 className="text-sm font-bold">{numRequests} New Request</h1>
                        </button>
                    </>
                )}
            </div>
            {questionaireExists && (
                <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
                    <ModalContent>
                        {(onClose) => (
                            <RequestPanel
                                prjName={prjName}
                                prjOwner={projectOwner}
                                ownerID={owner}
                                tags={tags}
                                submited={submitted}
                                onClose={onClose}
                            />
                        )}
                    </ModalContent>
                </Modal>
            )}
            {!questionaireExists && (
                <Modal isOpen={isOpen2} onOpenChange={changeVisibility} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
                    <ModalContent>{(onClose) => <QuestionaireDNE onClose={changeVisibility} />}</ModalContent>
                </Modal>
            )}
        </>
    );
}
