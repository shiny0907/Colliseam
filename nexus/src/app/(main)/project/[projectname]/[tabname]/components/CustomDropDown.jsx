import React from "react";

const CustomDropDown = ({ item , method , onClose}) => { 
    return (
        <div
            key={item.key}
            className="my-1 px-4 py-1 text-sm text-white font-semibold hover:bg-blackLight cursor-pointer flex items-center gap-2"
            style={{ color: item.color }}
            onClick={() => {
            console.log(`Clicked: ${item.label}`);
            method();
            onClose();
            }}
        >
            <img
            src={`/icons/CustomMenu/${item.key}.svg`}
            alt={item.label}
            className="w-5 h-5"
            />
            <span>{item.label}</span>
        </div>
    );
 }

export default CustomDropDown;