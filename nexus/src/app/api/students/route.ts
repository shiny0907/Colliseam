import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

// Define types for API results
interface Professor {
    name: string;
    email: string;
    isMentoring: boolean;
    availability: string;
}

interface SearchResult {
    university: string;
    professor: Professor;
    link: string;
    relevantData: Record<string, unknown>; // Flexible for any extra data
}

export async function GET(request: NextRequest): Promise<NextResponse> {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");

    if (!query) {
        return NextResponse.json({ error: "Query parameter is required" }, { status: 400 });
    }

    const results: SearchResult[] = [];

    try {
        // Fetch data from CORE API
        const coreResponse = await axios.get(`https://api.core.ac.uk/v3/search/works/?q=${query}`, {
            headers: {
                Authorization: `Bearer ${process.env.CORE_API_KEY}`,
            },
        });
        const coreResults: SearchResult[] = coreResponse.data.results.map((item: any) => ({
            university: item.institution || "Unknown",
            professor: {
                name: item.author || "Unknown",
                email: "N/A",
                isMentoring: false,
                availability: "N/A",
            },
            link: item.links?.[0] || "https://core.ac.uk/",
            relevantData: item,
        }));

        // Fetch data from ORCID API
        const orcidResponse = await axios.get(`https://pub.orcid.org/v3.0/search?q=${query}`);
        const orcidResults: SearchResult[] = orcidResponse.data.result.map((item: any) => ({
            university: item.institution || "Unknown",
            professor: {
                name: item.name || "Unknown",
                email: item.email || "N/A",
                isMentoring: true,
                availability: "Available",
            },
            link: `https://orcid.org/${item.orcid}`,
            relevantData: item,
        }));

        // Combine results
        results.push(...coreResults);

        return NextResponse.json(results, { status: 200 });
    } catch (error) {
        console.error("Error fetching data:", error);
        return NextResponse.json({ error: "An error occurred while fetching data." }, { status: 500 });
    }
}
