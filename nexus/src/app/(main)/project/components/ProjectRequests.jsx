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
import RequestSkeleton from "@/app/(main)/project/components/RequestSkeleton";
import RefreshCache from "@/app/ui/refresh-cache";

export default function ProjectRequests({ back, currentState }) {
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
  const [isLoaded, setIsLoaded] = useState(false);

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
      const { data, error } = await supabase.from("projects").select("*").eq("name", projectName).single();
      if (error) throw error;

      const { data: profileData, error: profileError } = await supabase.from("profiles").select("username").eq("id", data.owner).single();
      if (profileError) throw profileError;

      setProjectsInfo(data);
      setTags(data?.tags);
      setProjectOwner(profileData?.username);
      setIsLoaded(true);
    } catch (error) {
      console.log("Error getting project info (getProjectsInfo):", error.message);
    }
  };

  const getRequests = async () => {
    try {
      const { data: questionData, error: questionError } = await supabase
        .from("project_questionaire")
        .select("*")
        .eq("project_name", projectName)
        .single();
      if (questionError) {
        console.log("Error getting project questionaires (getRequests):", questionError.message);
        throw questionError;
      }

      const { data, error } = await supabase.from("project_questionaire_responses").select("*").eq("project_name", projectName);
      if (error) {
        console.log("Error getting project requests (getRequests):", error.message);
        throw error;
      }
      let pendingProjects = data.filter((request) => request.status === "pending");

      setRequests(pendingProjects);
      setMsgOwner(questionData.msg_from_owner);
      setQuestions(questionData.questions);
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
        <RefreshCache check={getRequests} recurr={true} />
        <div className="flex w-full flex-col">
          <div className="flex w-full items-center border-b border-blackLighter p-5">
            <button onClick={() => back(!currentState)} className="flex items-center space-x-4">
              <FaArrowLeft className="text-2xl" />
              <h1 className="text-2xl font-bold">Back to Feed</h1>
            </button>
          </div>
          {!isLoaded && [1, 2, 3, 4].map((index) => <RequestSkeleton key={index} />)}
          <div className={`${!isLoaded && "hidden"} flex w-full flex-col space-y-4 p-5`}>
            {requests.map((request, index) => {
              // const userid = Object.keys(request)[0];
              return (
                <div key={index} className="mr-auto flex w-full flex-col items-center space-x-4 p-5 hover:bg-white/15">
                  <div className="flex w-full items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <ConvertUserInfo user_id={request.user_id} getNameOnly={false} className="text-base" />
                      <div className="flex flex-col items-center space-y-1 text-left">
                        <div className="flex items-center space-x-2 text-left">
                          <ConvertUserInfo user_id={request.user_id} getNameOnly={true} className="semibold text-sm" />
                          <ReactTimeago
                            style={{ fontSize: "0.875rem" }}
                            date={request.created_at}
                            locale="en-US"
                            className="text-sm font-medium text-white/35"
                          />
                        </div>
                        <ConvertUserInfo user_id={request.user_id} getOccupation={true} className="mr-auto -translate-y-2 text-sm text-white/75" />
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleDecline(request.user_id)}
                        className="rounded-full bg-blackLighter px-3 py-2 text-white hover:bg-blackLight"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => handleOnOpen(request.answers, request.user_id)}
                        className="rounded-full bg-primary px-4 py-2 text-white hover:bg-primaryHover"
                      >
                        View
                      </button>
                    </div>
                  </div>
                  <div className="w-full text-left">
                    <p className="mr-auto text-left text-sm text-white">{request.answers[0]}</p>
                  </div>
                  <div className="flex w-full space-x-4 text-left">
                    <div className="flex items-center space-x-1">
                      <ConvertUserInfo user_id={request.user_id} getFollowers={true} className="text-sm font-medium text-white" />
                      <p className="text-xs font-medium text-white/35">followers</p>
                    </div>
                    <div className="flex items-center space-x-1">
                      <ConvertUserInfo user_id={request.user_id} getFollowing={true} className="text-sm font-medium text-white" />
                      <p className="text-xs font-medium text-white/35">following</p>
                    </div>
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
