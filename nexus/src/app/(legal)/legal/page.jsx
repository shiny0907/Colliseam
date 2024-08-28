import Link from "next/link";

export default function Legal() {
  let legalInfo = [
    {
      name: "Privacy Policy",
      path: `/legal/privacy`,
    },
    {
      name: "Terms of Service",
      path: `/legal/terms`,
    },
    {
      name: "Terms of Use",
      path: `/legal/use`,
    },
  ];
  return (
    <div className="h-screen w-full">
      <div className="h-full w-full font-bold text-white">
        <h1 className="text-xl font-bold">Legal</h1>
        {legalInfo.map((info, index) => {
          return (
            <Link href={info.path} key={index}>
              <div className="flex cursor-pointer items-center space-x-2">
                <h1 className="text-lg font-bold">{info.name}</h1>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
