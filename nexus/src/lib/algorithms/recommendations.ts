/**
 * GitHub repository recommendation functions
 * These functions help provide personalized repository recommendations based on user preferences
 */

// import { ProfileType } from "@/types/user";

/**
 * Generates a search query based on user skills
 * @param skills User's skills from their profile
 * @returns A search query string optimized for GitHub repository search
 */
export function generateSkillBasedQuery(skills: string[]): string {
  if (!skills || skills.length === 0) {
    // Default popular topics if no skills are defined
    return "javascript OR python OR web";
  }

  // Use top 3 skills to avoid overly complex queries
  return skills.slice(0, 3).join(" OR ");
}

/**
 * Sorts repositories based on relevance to user skills
 * @param repos Array of GitHub repositories
 * @param skills User's skills from their profile
 * @returns Sorted array of repositories
 */
export function sortRepositoriesByRelevance(repos: any[], skills: string[]): any[] {
  if (!skills || skills.length === 0) {
    // If no skills, sort by stars
    return repos.sort((a, b) => b.stargazers_count - a.stargazers_count);
  }

  // Sort repos by how well they match user skills
  return repos.sort((a, b) => {
    const aLanguage = a.language?.toLowerCase() || "";
    const bLanguage = b.language?.toLowerCase() || "";
    const aTopics = a.topics || [];
    const bTopics = b.topics || [];

    // Calculate match scores
    const aMatches = [
      ...skills.filter((skill) => skill.toLowerCase() === aLanguage),
      ...skills.filter((skill) => aTopics.some((topic: string) => topic?.toLowerCase()?.includes(skill.toLowerCase()))),
    ].length;

    const bMatches = [
      ...skills.filter((skill) => skill.toLowerCase() === bLanguage),
      ...skills.filter((skill) => bTopics.some((topic: string) => topic?.toLowerCase()?.includes(skill.toLowerCase()))),
    ].length;

    // Sort by matches (descending) and then by stars (descending)
    return bMatches - aMatches || b.stargazers_count - a.stargazers_count;
  });
}

/**
 * Fetches recommended repositories based on user profile
 * @param userId User ID
 * @param installationId GitHub installation ID
 * @param profile User profile containing skills
 * @param forceRefresh Whether to force a refresh of cached data
 * @returns Promise resolving to sorted repositories
 */
export async function fetchRecommendedRepositories(
  userId: string, 
  installationId: string, 
  profile?: any | null,
  forceRefresh: boolean = false
): Promise<any[]> {
  try {
    // Get user's skills from profile
    const userSkills = profile?.skills || [];

    // Generate search query based on skills
    const searchTerms = generateSkillBasedQuery(userSkills);

    // Ensure we're using the www subdomain to avoid redirects
    let baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://www.colliseam.com";
    // Make sure the URL uses the www subdomain
    if (baseUrl.includes("colliseam.com") && !baseUrl.includes("www.colliseam.com")) {
      baseUrl = baseUrl.replace("colliseam.com", "www.colliseam.com");
    }

    // Call the search-repos API with optional force_refresh parameter
    const url = `${baseUrl}/api/github/search-repos?query=${encodeURIComponent(searchTerms)}&user_id=${userId}&installation_id=${installationId}${forceRefresh ? '&force_refresh=true' : ''}`;
    
    const response = await fetch(url, {
      credentials: "include", // Include cookies and credentials
      headers: {
        "Content-Type": "application/json",
      },
      // Add cache: 'no-store' when fetchGitHubUserDataforcing refresh to bypass browser cache
      cache: forceRefresh ? 'no-store' : 'default',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch repositories: ${response.statusText}`);
    }

    const repos = await response.json();

    // Sort repositories by relevance to user skills
    return sortRepositoriesByRelevance(repos, userSkills);
  } catch (error) {
    console.error("Error fetching recommended repositories:", error);
    return [];
  }
}
