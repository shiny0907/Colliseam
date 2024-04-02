import React, { useState } from 'react';

const ExpandingTextInput = ({ maxLength }) => {
  const [text, setText] = useState('');

  const handleChange = (event) => {
    const { value } = event.target;
    if (value.length <= maxLength) {
      setText(value);
    }
  };

  return (
    <textarea
      value={text}
      onChange={handleChange}
      maxLength={maxLength}
      className="resize-none min-h-20 border border-gray-300 rounded p-2 // text-sm shadow appearance-none w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
    />
  );
};

export default ExpandingTextInput;
