import {AlergiaWideBold} from '@/utils/fonts/font'
export default function ErrorPage() {
    return (
      <div className={`${AlergiaWideBold} h-screen w-full flex flex-col items-center justify-center`}>
        <h1 className="text-5xl font-bold">Sorry, something went wrong</h1>
      </div>
    )
  }