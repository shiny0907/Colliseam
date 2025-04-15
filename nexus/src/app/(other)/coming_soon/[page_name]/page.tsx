export default async function ComingSoon({ params }: { params: Promise<{ page_name: string }> }) {
  const { page_name } = await params;

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center p-5">
      <div className="flex w-4/6 flex-col items-center text-center">
        <h1 className="text-3xl font-bold text-white">Coming Soon</h1>
        <p className="text-lg font-semibold text-white/75">
          We are working hard to bring you the {page_name.charAt(0).toUpperCase() + page_name.slice(1)}'s feature.
        </p>
        <p className="text-lg font-semibold text-white/75">We will inform you of it's completion via one of our social media platforms below.</p>
      </div>
    </div>
  );
}
