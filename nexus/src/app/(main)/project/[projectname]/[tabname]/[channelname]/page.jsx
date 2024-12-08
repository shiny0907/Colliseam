import { headers } from "next/headers";

// channel type components
import Kanban from '@/app//(main)/project/[projectname]/[tabname]/channelTypes/Kanban'
import Chat from '@/app//(main)/project/[projectname]/[tabname]/channelTypes/Chat'
import Voice from '@/app//(main)/project/[projectname]/[tabname]/channelTypes/Voicechat'
import Discussion from '@/app//(main)/project/[projectname]/[tabname]/channelTypes/Discussion'


export default function InternalPage({ params }) {

    // const [channelType, setChannelType] = useState(null);
    // const [channelName, setChannelName] = useState(null);
    const headerList = headers();
    const pathname = headerList.get("x-current-path");
    const searchParams = headerList.get("x-current-searchparams");
    
    const projectName = pathname.split("/")[2];
    const categoryName = pathname.split("/")[3];

    const channelName = pathname.split("/")[4].replace(/%20/g, " ");
    const channelType = searchParams.toString().search("type") !== -1 ? searchParams.toString().split("=")[1].replace(/\+/g, " ") : null;

    console.log('Pathname',pathname);
    console.log('Search Params',searchParams);

    // used variables
    console.log('Channel Type',channelType);
    console.log('Channel Name',channelName);
    console.log('Project Name',projectName);
    console.log('Category Name',categoryName);



    let channelTypes = [
        "Kanban Board",
        "Chat",
        "Discussion",
        "Voice Chat"
    ]
    
    //   const specialTabs = ["Dashboard", "Announcement", "Feed", "Calendar", "Chat"];

  return (
    <>
        {channelType === "Chat" && <Chat prjName={projectName} category={categoryName} chName={channelName}  />}
        {channelType === "Kanban Board" && <Kanban prjName={projectName} category={categoryName} chName={channelName}  />}
        {channelType === "Discussion" && <Discussion prjName={projectName} category={categoryName} chName={channelName}  />}
    </>
  );
}
