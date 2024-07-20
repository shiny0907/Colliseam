'use client'

const CharacterCounter = ({ value, maxLength, size }) => {
    return (
        <div className={`${size && `text-${size}` } text-right text-gray-400`}>
            {value.length}/{maxLength}
        </div>
    );
};

export default CharacterCounter;
