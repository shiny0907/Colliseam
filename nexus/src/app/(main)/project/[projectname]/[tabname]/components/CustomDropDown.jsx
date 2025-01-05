const CustomDropDown = ({ item, method, onClose }) => {
  return (
    <button
      key={item.key}
      className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-sm font-semibold text-white hover:bg-blackLight"
      style={{ color: item.color }}
      onClick={() => {
        console.log(`Clicked: ${item.label}`);
        method();
        onClose();
      }}
    >
      <img src={`/icons/CustomMenu/${item.key}.svg`} alt={item.label} className="size-5" />
      <span>{item.label}</span>
    </button>
  );
};

export default CustomDropDown;
