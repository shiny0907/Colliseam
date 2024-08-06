import { openNotifications } from '@/utils/importantfunctions2.ts'

export default function Notifications() {

  const open = openNotifications()
  console.log('Notifications are ' + open)
  return (
    <div className={`${open === true ? `translate-x-72 visible ` : `hidden` } transition-all ease-in-out duration-200 sticky top-0 z-[800] w-[15rem] h-screen  text-white`}>
      <h1 className="text-xl font-bold">Notifications</h1>

    </div>
  );
}