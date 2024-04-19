import Navlinks from "./navlinks"
export default function Sidenav() {
    return (
        <div className="md:h-max md:ml-24 md:mt-20 md:absolute md:p-4">
            <div className="flex grow justify-between space-x-2 md:space-x-0 md:space-y-2">
                <Navlinks/>
            </div>
        </div>
    )
}