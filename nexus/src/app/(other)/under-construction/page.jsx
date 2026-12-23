import React from 'react';
import { Wrench } from "lucide-react";

const MobileExperience = () => {
  return (
    <div className="flex flex-col justify-center items-center h-screen text-center p-5">
        <div>
        <img
        className="absolute top-10 left-1/2 transform -translate-x-1/2"
        src="/nexusbrand/newlogo.png"
        alt=""
        />
        </div>
        <Wrench className="mx-auto mb-4 h-10 w-10 text-gray-400" strokeWidth={1.75} aria-hidden />
      <h1 className="text-2xl font-bold mb-4 text-primary">Mobile Experience Under Development</h1>
      <h2 className="text-gray-200 italic">
        We're working hard to bring you the best mobile experience. 
      </h2>
      <br /><br /><br /><br />
      <p className="text-xl text-blue-200 underline decoration-wavy">
        Please visit us on a desktop device for now.
      </p>
    </div>
  );
};

export default MobileExperience;