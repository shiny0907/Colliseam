const SectionTitle = ({ sectionName, heading, subHeading }) => {
  return (
    <div className="text-center text-xl font-semibold 2xl:text-2xl 3xl:text-3xl 4xl:text-4xl">
      <h3 className="font-medium text-primary">{sectionName}</h3>
      <h2 className="font-fira my-2 text-3xl xl:text-4xl 2xl:text-5xl 3xl:text-6xl 4xl:text-7xl">{heading}</h2>
      <h3 className="text-sm text-white/75 2xl:text-base 3xl:text-2xl 4xl:text-3xl">{subHeading}</h3>
    </div>
  );
};

export default SectionTitle;
