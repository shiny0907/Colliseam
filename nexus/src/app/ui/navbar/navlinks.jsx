import Link from "next/link"

export default function Navlinks() {
    <div className="flex-1">
        <div className="">
            <Link className="btn btn-ghost btn-md text-lg" href="/community">Learn</Link>
        </div>
        <div className="">
            <Link className="btn btn-ghost btn-md text-lg" href="/marketplace">Communities</Link>
        </div>
        <div className="">
            <Link className="btn btn-ghost btn-md text-lg" href="/jobs">Marketplace</Link>
        </div>
        <div className="">
            <Link className="btn btn-ghost btn-md text-lg" href="/jobs">Jobs</Link>
        </div>
        <div className="">
            <Link className="btn btn-ghost btn-md text-lg" href="/mission">Our Mission</Link>
        </div>
    </div>
}