"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import styles from "@/app/ui/styles.module.css";

import RingChart from "../components/RingChart";
import DashboardRightPanel from "../components/DashboardRightPanel";
import TaskTable from "../components/TaskTable";
import { FaChevronDown } from "react-icons/fa6";
import { Skeleton } from "@nextui-org/react";

export default function Dashboard() {
    const supabase = createClient();
    const [username, setUsername] = useState("");
    const [usernameLoaded, setUsernameLoaded] = useState(false);
    const getGreeting = () => {
        const currentHour = new Date().getHours();

        if (currentHour < 12) {
            return "Good Morning";
        } else if (currentHour < 18) {
            return "Good Afternoon";
        } else {
            return "Good Evening";
        }
    };

    const getFormattedDate = () => {
        const date = new Date();
        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const [greeting, setGreeting] = useState("");
    const currentDate = getFormattedDate();

    const getUsername = async () => {
        try {
            const {
                data: { user },
                error: userError,
            } = await supabase.auth.getUser();
            const { data, error } = await supabase.from("profiles").select("username").eq("id", user.id).single();
            if (error) {
                console.error(error);
                throw error;
            }

            setUsername(data.username);
            if (!usernameLoaded) setUsernameLoaded(true);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        const getUser = async () => {
            await getUsername();
        };
        getUser();
        setGreeting(getGreeting());
    }, []);

    const [percentage, setPercentage] = useState(60);

    return (
        <div className="flex text-white">
            <div className={`${styles.scroll} h-screen flex-grow overflow-y-scroll p-5`}>
                <Skeleton isLoaded={usernameLoaded} className="h-9 w-full rounded-full bg-blackLight/75">
                    <div className="flex justify-between">
                        <h1 className="text-2xl font-bold">
                            {greeting}, {username}
                        </h1>
                        <span className="text-sm font-medium text-white/75">{currentDate}</span>
                    </div>
                </Skeleton>
                <h2 className="mt-1 text-sm font-medium text-white/75">Welcome to your dashboard</h2>

                {/* Stats */}
                <div className={`${!usernameLoaded && `mt-8`} mt-5 flex gap-5`}>
                    <Skeleton isLoaded={usernameLoaded} className={`${!usernameLoaded && `animate-pulse`} w-1/3 rounded-lg bg-blackLight`}>
                        <div className="w-full rounded-xl bg-blackLight py-10 text-center font-semibold">
                            <h1 className="mb-2 text-3xl">18</h1>
                            <h2 className="text-lg">Tasks Completed</h2>
                        </div>
                    </Skeleton>
                    <Skeleton isLoaded={usernameLoaded} className={`${!usernameLoaded && `animate-pulse`} w-1/3 rounded-lg bg-blackLight`}>
                        <div className="w-full rounded-xl bg-blackLight py-10 text-center font-semibold">
                            <h1 className="mb-2 text-3xl">2</h1>
                            <h2 className="text-lg">Milestones</h2>
                        </div>
                    </Skeleton>
                    <Skeleton isLoaded={usernameLoaded} className={`${!usernameLoaded && `animate-pulse`} w-1/3 rounded-lg bg-blackLight`}>
                        <div className="w-full rounded-xl bg-blackLight py-10 text-center font-semibold">
                            <h1 className="mb-2 text-3xl">450</h1>
                            <h2 className="text-lg">Nexpoints</h2>
                        </div>
                    </Skeleton>
                </div>

                {/* Progress Charts */}
                {/* <h1 className="my-5 text-2xl font-bold">Progress</h1>
        <div className="flex gap-5">
          <RingChart percentage={percentage} primaryColor="#007BFF">
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center">
              <h1 className="whitespace-nowrap font-bold">Chat System</h1>
              <p>{percentage}%</p>
            </div>
          </RingChart>

          <RingChart percentage={percentage} primaryColor="#007BFF">
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center">
              <h1 className="whitespace-nowrap font-bold">Home UI</h1>
              <p>{percentage}%</p>
            </div>
          </RingChart>
        </div> */}

                {/* Tasks */}
                <nav className="mt-5 flex items-center justify-between">
                    <h1 className="text-2xl font-bold">
                        Your Tasks
                        <span className="ml-3 text-sm font-medium text-white/75">Done 30%</span>
                    </h1>

                    <button className="flex translate-x-2 items-center gap-2 rounded-full px-2 py-1 text-sm hover:bg-blackLight">
                        All
                        <FaChevronDown />
                    </button>
                </nav>

                <Skeleton isLoaded={usernameLoaded} className={`${!usernameLoaded && `mt-4 animate-pulse`} w-full rounded-lg bg-blackLight`}>
                    <div className="mt-5">
                        <TaskTable />
                    </div>
                </Skeleton>
            </div>
            <DashboardRightPanel />
        </div>
    );
}
