'use client'

import { createClient } from "@/utils/supabase/client";
import { useState, useEffect, useRef } from 'react';

export default function ProjectAnnouncements() {
    return (
        <div className="flex w-full items-center space-x-4 p-5 font-bold text-white">
          <h1 className="text-2xl">Announcements</h1>
        </div>
    );
}