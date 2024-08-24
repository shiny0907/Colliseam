import Link from "next/link";

const CTASec = () => {
  return (
    <section className="mx-auto flex h-screen flex-col items-center justify-center gap-16">
      <h1 className="font-fira whitespace-nowrap text-center text-5xl font-extrabold leading-tight">
        Why Wait? Join Nexus <span className="gra-blueToCyan">Today!</span>
      </h1>

      <p className="text-pretty text-center text-3xl text-white/75">
        Nexus isn’t just another platform—it’s the key to unlocking your creative <br />
        potential and turning ideas into reality.
      </p>

      <div className="flex justify-center gap-4 font-bold">
        <Link href="/accounts/login" className="button bg-white text-black">
          Join Now
        </Link>
        <button className="button bg-blackLight text-white">Back to top</button>
      </div>
    </section>
  );
};

export default CTASec;
