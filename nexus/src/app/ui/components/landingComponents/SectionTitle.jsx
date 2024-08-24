const SectionTitle = ({ sectionName, heading, subHeading }) => {
  return (
    <div className="text-center text-2xl font-semibold">
      <h3 className="font-medium text-primary">{sectionName}</h3>
      <h2 className="font-fira my-2 text-5xl">{heading}</h2>
      <h3 className="text-white/75">{subHeading}</h3>
    </div>
  );
};

export default SectionTitle;
