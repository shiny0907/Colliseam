import Welcome from "@/markdown/welcome.mdx";

function CustomH1({ children }) {
  return <h1 className="text-3xl font-bold text-[#396BB7] ">{children}</h1>;
}

const overrideComponents = {
  h1: CustomH1,
};

export default function Page() {
  return <Welcome components={overrideComponents} />;
}
