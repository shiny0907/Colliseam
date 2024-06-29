export default function Tag(backgroundColor, textColor, name) {
  return (
    <div className="w-max px-2 py-1">
      <p className={`${backgroundColor ? `bg-${backgroundColor}` : `bg-gray`} ${textColor ? `text-${textColor} ` : `text-white`} rounded-full p-1`}>
        {name}
      </p>
    </div>
  );
}
