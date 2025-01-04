"use client";

import React, { useState } from "react";

const SearchBar = () => {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);

    const handleSearch = async () => {
        try {
            const response = await fetch(`/api/students?query=${query}`);
            const data = await response.json();
            // console.log("Data:", data);
            setResults(data);
        } catch (error) {
            console.error("Error fetching search results:", error);
        }
    };

    return (
        <div>
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search opportunities..."
                className="rounded border px-4 py-2"
            />
            <button onClick={handleSearch} className="ml-2 rounded bg-blue-500 px-4 py-2 text-white">
                Search
            </button>
            <div className="mt-4">
                {results.map((result, index) => (
                    <div key={index} className="mb-2 rounded border p-4 shadow">
                        <h3 className="text-lg font-bold">{result.university}</h3>
                        <p>
                            <strong>Professor:</strong> {result.professor.name} ({result.professor.email})
                        </p>
                        <p>
                            <strong>Mentorship Status:</strong> {result.professor.isMentoring ? "Available" : "Not Available"}
                        </p>
                        <p>
                            <strong>Availability:</strong> {result.professor.availability}
                        </p>
                        <a href={result.link} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">
                            Learn More
                        </a>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SearchBar;
