'use client'

const CharacterCounter = ({ value, maxLength, size, textColor }) => {
    return (
        <div className={`${size && `text-${size}` } text-right text-${textColor ? `${textColor}` : `gray-400`}`}>
            {value.length}/{maxLength}
        </div>
    );
};

export default CharacterCounter;
