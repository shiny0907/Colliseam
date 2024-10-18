import ProjectChat from '@/app/(main)/project/[projectname]/[tabname]/internal/projectChat';

export default function ProjectTabs({params}){

    if(params.atabname === "chat"){
        return <ProjectChat />
    }
    return (
        <div className="flex w-full items-center space-x-4 p-5 font-bold text-white">
            <h1 className="text-2xl">Wrong Route</h1>
        </div>
    )
}