'use client'

import { useState } from 'react';

const CharacterCounter = ({ value, maxLength }) => {
    return (
        <div className="text-right text-gray-400">
            {value.length}/{maxLength}
        </div>
    );
};

export default CharacterCounter;
