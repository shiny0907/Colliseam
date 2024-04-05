export default function NotFound({user}) {
    return (
        <div className="flex flex-col justify-center items-center h-svh">
            <h1 className="text-4xl font-bold">404 Not Found</h1>
            { user ? <p className="text-lg font-semibold">The profile you're looking for, <span className="underline">{user}</span> does not exist.</p> : 
            <p className="text-lg font-semibold">The page you are looking for does not exist.</p>
            }
            
        </div>
    )
}