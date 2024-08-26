import Link from 'next/link'

export default function Legal() {
    let legalInfo = [
        {
            name: 'Privacy Policy', 
            path: `/lega/privacy`
        },
        {
            name: 'Terms of Service', 
            path: `/legal/terms`},
        {
            name: 'Terms of Use', 
            path: `/legal/use`
        }
    ]
    return (
        <div className="h-full w-full ">
            <div className="w-full h-full font-bold">
                <h1 className='font-bold text-xl'>Legal</h1>
                {legalInfo.map( (info, index) => {
                    return (
                        <Link href={info.path} key={index}>
                            <div className='flex items-center space-x-2 cursor-pointer'>
                                <h1 className='text-lg font-bold'>{info.name}</h1>
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    );
}