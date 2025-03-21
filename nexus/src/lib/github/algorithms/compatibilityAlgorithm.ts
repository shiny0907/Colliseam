// GitHub user data types
export type GitHubUserData = {
  login: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
  repositories?: GitHubRepository[];
  languages?: Record<string, number>; // Language name to bytes of code
  contributions?: number;
  commit_frequency?: number; // Average commits per week
  issues_opened?: number;
  pull_requests?: number;
  avatar_url?: string;
  html_url?: string;
};

// Updated to match the actual repository structure from GitHub API
export type GitHubRepository = {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  created_at: string;
  updated_at: string;
  topics: string[];
  size: number;
  open_issues_count?: number;
  pushed_at?: string;
};

// Compatibility result type
export type CompatibilityResult = {
  overallScore: number; // 0-100 score
  details: {
    languageCompatibility: {
      score: number;
      explanation: string;
      commonLanguages: string[];
      user1Languages: string[];
      user2Languages: string[];
      data: { name: string; value: number }[]; // For graph visualization
    };
    activityCompatibility: {
      score: number;
      explanation: string;
      user1Activity: number;
      user2Activity: number;
      data: { name: string; value: number }[]; // For graph visualization
    };
    experienceCompatibility: {
      score: number;
      explanation: string;
      user1Experience: number;
      user2Experience: number;
      data: { name: string; value: number }[]; // For graph visualization
    };
    interestCompatibility: {
      score: number;
      explanation: string;
      commonInterests: string[];
      data: { name: string; value: number }[]; // For graph visualization
    };
    workStyleCompatibility: {
      score: number;
      explanation: string;
      data: { name: string; value: number }[]; // For graph visualization
    };
    aiInsights?: {
      summary: string;
      detailedAnalysis: string;
      recommendations: string[];
    };
  };
  recommendedProjects: string[];
  collaborationTips: string[];
  isAIEnhanced?: boolean;
};

// Main function to calculate compatibility between two GitHub users
export function calculateUserCompatibility(user1: GitHubUserData, user2: GitHubUserData, userSubscription: string = "basic"): CompatibilityResult {
  // Calculate individual compatibility scores
  const languageCompatibility = calculateLanguageCompatibility(user1, user2);
  const activityCompatibility = calculateActivityCompatibility(user1, user2);
  const experienceCompatibility = calculateExperienceCompatibility(user1, user2);
  const interestCompatibility = calculateInterestCompatibility(user1, user2);
  const workStyleCompatibility = calculateWorkStyleCompatibility(user1, user2);

  // Calculate overall score (weighted average)
  const overallScore = Math.round(
    languageCompatibility.score * 0.25 +
      activityCompatibility.score * 0.2 +
      experienceCompatibility.score * 0.15 +
      interestCompatibility.score * 0.25 +
      workStyleCompatibility.score * 0.15,
  );

  // Generate project recommendations
  const recommendedProjects = recommendProjectTypes(user1, user2, {
    languageCompatibility,
    activityCompatibility,
    experienceCompatibility,
    interestCompatibility,
    workStyleCompatibility,
  });

  // Generate collaboration tips
  const collaborationTips = generateCollaborationTips(user1, user2, {
    languageCompatibility,
    activityCompatibility,
    experienceCompatibility,
    interestCompatibility,
    workStyleCompatibility,
  });

  // Return comprehensive compatibility result
  return {
    overallScore,
    details: {
      languageCompatibility,
      activityCompatibility,
      experienceCompatibility,
      interestCompatibility,
      workStyleCompatibility,
    },
    recommendedProjects,
    collaborationTips,
    isAIEnhanced: false,
  };
}

// Function to enhance compatibility results with AI insights for pro/advanced users
export async function enhanceCompatibilityWithAI(
  user1: GitHubUserData,
  user2: GitHubUserData,
  compatibilityResult: CompatibilityResult,
  userSubscription: string,
): Promise<CompatibilityResult> {
  // Only enhance for pro or advanced users
  if (userSubscription !== "pro" && userSubscription !== "advanced") {
    return compatibilityResult;
  }

  // Extract bullet points from a section
  function extractBulletPoints(text: string | null): string[] {
    if (!text) return [];

    // Look for numbered or bulleted lists
    const bulletPoints = text.match(/(?:^|\n)[•\-*]?\s*\d+\.?\s*([^\n]+)/g) || text.match(/(?:^|\n)[•\-*]\s*([^\n]+)/g);

    if (bulletPoints) {
      return bulletPoints.map((point) => point.replace(/(?:^|\n)[•\-*]?\s*\d+\.?\s*/, "").trim());
    }

    // If no bullet points found, split by newlines and filter empty lines
    return text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.match(/^Recommendations:?/i));
  }

  try {
    // Prepare data for AI analysis
    const prompt = `
      Analyze the compatibility between two GitHub users based on the following data:
      
      User 1 (${user1.login}):
      - Account age: ${new Date(user1.created_at).getFullYear()} (${Math.round((new Date().getTime() - new Date(user1.created_at).getTime()) / (1000 * 60 * 60 * 24 * 365))} years)
      - Repositories: ${user1.public_repos}
      - Main languages: ${user1.languages ? Object.keys(user1.languages).slice(0, 5).join(", ") : "Unknown"}
      - Commit frequency: ${user1.commit_frequency || "Unknown"} commits per week
      
      User 2 (${user2.login}):
      - Account age: ${new Date(user2.created_at).getFullYear()} (${Math.round((new Date().getTime() - new Date(user2.created_at).getTime()) / (1000 * 60 * 60 * 24 * 365))} years)
      - Repositories: ${user2.public_repos}
      - Main languages: ${user2.languages ? Object.keys(user2.languages).slice(0, 5).join(", ") : "Unknown"}
      - Commit frequency: ${user2.commit_frequency || "Unknown"} commits per week
      
      Compatibility Scores:
      - Overall: ${compatibilityResult.overallScore}/100
      - Language Compatibility: ${compatibilityResult.details.languageCompatibility.score}/100
      - Activity Compatibility: ${compatibilityResult.details.activityCompatibility.score}/100
      - Experience Compatibility: ${compatibilityResult.details.experienceCompatibility.score}/100
      - Interest Compatibility: ${compatibilityResult.details.interestCompatibility.score}/100
      - Work Style Compatibility: ${compatibilityResult.details.workStyleCompatibility.score}/100
      
      Common Languages: ${compatibilityResult.details.languageCompatibility.commonLanguages.join(", ")}
      Common Interests: ${compatibilityResult.details.interestCompatibility.commonInterests.join(", ")}
      
      Please provide:
      1. Overall Analysis: A detailed analysis of their compatibility as potential collaborators
      2. Recommendations: 3-5 specific recommendations for how they can collaborate effectively
      
      Format your response with clear section headers.
    `;

    // Call AI API for analysis
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/ai`, {
      method: "POST",
      body: JSON.stringify({
        prompt,
        config: {
          model: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo-128K",
          temperature: 0.7,
          top_p: 0.95,
          frequency_penalty: 0.1,
          presence_penalty: 0.1,
          max_tokens: 1000,
          // stop_sequences: ["Human:", "Assistant:"],
        },
        format: false,
      }),
    });

    // console.log("AI response:", await response.text());

    // if (!response.ok) {
    //   console.error("AI API error:", await response.text());
    //   return compatibilityResult;
    // }

    const data = await response.json();
    const aiResponse = data.result || "";
    // console.log("AI text:", aiResponse);
    console.log("AI Response:", data.result);

    // Extract sections from AI response
    const analysisMatch = aiResponse.match(/Overall Analysis:?[\s\S]*?(?=Recommendations:|$)/i);
    const recommendationsMatch = aiResponse.match(/Recommendations:?[\s\S]*/i);

    // Create enhanced result with AI insights
    const enhancedResult: CompatibilityResult = {
      ...compatibilityResult,
      isAIEnhanced: true,
      details: {
        ...compatibilityResult.details,
        aiInsights: {
          summary: analysisMatch ? analysisMatch[0].replace(/Overall Analysis[:\s]*/i, "").trim() : "Analysis not available",
          detailedAnalysis: analysisMatch ? analysisMatch[0].replace(/Overall Analysis[:\s]*/i, "").trim() : "Analysis not available",
          recommendations: extractBulletPoints(recommendationsMatch ? recommendationsMatch[0] : null),
        },
      },
    };

    // If AI provided good recommendations, use them to enhance the existing ones
    if (enhancedResult.details.aiInsights && enhancedResult.details.aiInsights.recommendations.length > 0) {
      enhancedResult.collaborationTips = [
        ...enhancedResult.collaborationTips.slice(0, 2),
        ...enhancedResult.details.aiInsights.recommendations.slice(0, 4),
      ];
    }

    return enhancedResult;
  } catch (error) {
    console.error("Error enhancing compatibility with AI:", error);
    return compatibilityResult;
  }
}

// Calculate language compatibility between two users
export function calculateLanguageCompatibility(
  user1: GitHubUserData,
  user2: GitHubUserData,
): CompatibilityResult["details"]["languageCompatibility"] {
  // Default empty objects if languages aren't provided
  const user1Languages = user1.languages || {};
  const user2Languages = user2.languages || {};

  // Get all unique languages from both users
  const allLanguagesArray = [...Object.keys(user1Languages), ...Object.keys(user2Languages)];
  const uniqueLanguages = allLanguagesArray.filter((lang, index) => allLanguagesArray.indexOf(lang) === index);

  // Find common languages
  const commonLanguages = Object.keys(user1Languages).filter((lang) => Object.keys(user2Languages).includes(lang));

  // Calculate language overlap percentage
  const overlapPercentage = uniqueLanguages.length > 0 ? (commonLanguages.length / uniqueLanguages.length) * 100 : 0;

  // Text analysis on repository descriptions (simplified)
  // Extract keywords from descriptions
  const user1Keywords = extractKeywords(user1.repositories || []);
  const user2Keywords = extractKeywords(user2.repositories || []);

  // Find common keywords
  const commonKeywords: string[] = [];
  user1Keywords.forEach((keyword) => {
    if (user2Keywords.includes(keyword)) {
      commonKeywords.push(keyword);
    }
  });

  // Calculate keyword overlap percentage
  const allKeywordsArray = [...user1Keywords, ...user2Keywords];
  const uniqueKeywords = allKeywordsArray.filter((keyword, index) => allKeywordsArray.indexOf(keyword) === index);
  const keywordOverlapPercentage = uniqueKeywords.length > 0 ? (commonKeywords.length / uniqueKeywords.length) * 100 : 0;

  // Final language compatibility score (weighted combination)
  const score = Math.round(overlapPercentage * 0.7 + keywordOverlapPercentage * 0.3);

  // Prepare data for visualization
  const data = uniqueLanguages.map((lang) => {
    const inUser1 = Object.keys(user1Languages).includes(lang);
    const inUser2 = Object.keys(user2Languages).includes(lang);

    return {
      name: lang,
      value: inUser1 && inUser2 ? 2 : 1, // 2 for common, 1 for unique to one user
    };
  });

  // Generate explanation
  let explanation = "";
  if (score >= 80) {
    explanation = `Excellent language compatibility with ${commonLanguages.length} shared languages including ${commonLanguages.slice(0, 3).join(", ")}`;
  } else if (score >= 60) {
    explanation = `Good language compatibility with some key shared languages: ${commonLanguages.slice(0, 2).join(", ")}`;
  } else if (score >= 40) {
    explanation = `Moderate language compatibility with ${commonLanguages.length} shared languages`;
  } else if (score >= 20) {
    explanation = `Limited language compatibility with few shared languages`;
  } else {
    explanation = `Very different language preferences with minimal overlap`;
  }

  return {
    score,
    explanation,
    commonLanguages,
    user1Languages: Object.keys(user1Languages),
    user2Languages: Object.keys(user2Languages),
    data,
  };
}

// Calculate activity compatibility between two users
export function calculateActivityCompatibility(
  user1: GitHubUserData,
  user2: GitHubUserData,
): CompatibilityResult["details"]["activityCompatibility"] {
  // Get activity metrics
  const user1Activity = user1.commit_frequency || 0;
  const user2Activity = user2.commit_frequency || 0;

  // Calculate the ratio of the lower activity to the higher one
  const minActivity = Math.min(user1Activity, user2Activity);
  const maxActivity = Math.max(user1Activity, user2Activity);

  // Avoid division by zero
  const activityRatio = maxActivity > 0 ? (minActivity / maxActivity) * 100 : 100;

  // Adjust score based on absolute activity levels
  let absoluteActivityBonus = 0;
  const totalActivity = user1Activity + user2Activity;

  if (totalActivity > 20)
    absoluteActivityBonus = 20; // Very active
  else if (totalActivity > 10)
    absoluteActivityBonus = 15; // Quite active
  else if (totalActivity > 5)
    absoluteActivityBonus = 10; // Moderately active
  else if (totalActivity > 2) absoluteActivityBonus = 5; // Somewhat active

  // Final score is a combination of ratio and absolute activity
  const score = Math.min(100, Math.round(activityRatio * 0.8 + absoluteActivityBonus));

  // Prepare data for visualization
  const data = [
    { name: user1.login, value: user1Activity },
    { name: user2.login, value: user2Activity },
  ];

  // Generate explanation
  let explanation = "";
  if (score >= 80) {
    explanation = "Excellent activity compatibility with similar commit frequencies";
  } else if (score >= 60) {
    explanation = "Good activity compatibility with reasonably matched development paces";
  } else if (score >= 40) {
    explanation = "Moderate activity compatibility with somewhat different development paces";
  } else if (score >= 20) {
    explanation = "Limited activity compatibility with significantly different development paces";
  } else {
    explanation = "Very different activity levels which may cause collaboration challenges";
  }

  return {
    score,
    explanation,
    user1Activity,
    user2Activity,
    data,
  };
}

// Calculate experience compatibility between two users
export function calculateExperienceCompatibility(
  user1: GitHubUserData,
  user2: GitHubUserData,
): CompatibilityResult["details"]["experienceCompatibility"] {
  // Calculate approximate years of experience based on account creation
  const user1Created = new Date(user1.created_at);
  const user2Created = new Date(user2.created_at);
  const currentDate = new Date();

  const user1Years = (currentDate.getTime() - user1Created.getTime()) / (1000 * 60 * 60 * 24 * 365);
  const user2Years = (currentDate.getTime() - user2Created.getTime()) / (1000 * 60 * 60 * 24 * 365);

  // Calculate the ratio of experience (junior to senior)
  const minYears = Math.min(user1Years, user2Years);
  const maxYears = Math.max(user1Years, user2Years);

  // Avoid division by zero
  const experienceRatio = maxYears > 0 ? (minYears / maxYears) * 100 : 100;

  // Adjust based on repository count and contributions
  const user1RepoFactor = Math.min(1, (user1.public_repos || 0) / 20); // Cap at 20 repos
  const user2RepoFactor = Math.min(1, (user2.public_repos || 0) / 20);

  const user1ContribFactor = Math.min(1, (user1.contributions || 0) / 500); // Cap at 500 contributions
  const user2ContribFactor = Math.min(1, (user2.contributions || 0) / 500);

  // Calculate adjusted experience scores
  const user1AdjustedExp = user1Years * (0.5 + 0.25 * user1RepoFactor + 0.25 * user1ContribFactor);
  const user2AdjustedExp = user2Years * (0.5 + 0.25 * user2RepoFactor + 0.25 * user2ContribFactor);

  // Recalculate ratio with adjusted experience
  const minAdjusted = Math.min(user1AdjustedExp, user2AdjustedExp);
  const maxAdjusted = Math.max(user1AdjustedExp, user2AdjustedExp);

  const adjustedRatio = maxAdjusted > 0 ? (minAdjusted / maxAdjusted) * 100 : 100;

  // Final score
  const score = Math.round(adjustedRatio);

  // Prepare data for visualization
  const data = [
    { name: `${user1.login} (Account Age)`, value: Math.round(user1Years * 10) / 10 },
    { name: `${user2.login} (Account Age)`, value: Math.round(user2Years * 10) / 10 },
    { name: `${user1.login} (Adjusted)`, value: Math.round(user1AdjustedExp * 10) / 10 },
    { name: `${user2.login} (Adjusted)`, value: Math.round(user2AdjustedExp * 10) / 10 },
  ];

  // Generate explanation
  let explanation = "";
  if (score >= 80) {
    explanation = "Excellent experience compatibility with similar GitHub tenure and activity patterns";
  } else if (score >= 60) {
    explanation = "Good experience compatibility with reasonably matched GitHub experience levels";
  } else if (score >= 40) {
    explanation = "Moderate experience compatibility with somewhat different experience levels";
  } else if (score >= 20) {
    explanation = "Limited experience compatibility with one user significantly more experienced than the other";
  } else {
    explanation = "Very different experience levels which may require mentorship rather than equal collaboration";
  }

  return {
    score,
    explanation,
    user1Experience: Math.round(user1Years * 10) / 10,
    user2Experience: Math.round(user2Years * 10) / 10,
    data,
  };
}

// Calculate interest compatibility based on repository topics and descriptions
export function calculateInterestCompatibility(
  user1: GitHubUserData,
  user2: GitHubUserData,
): CompatibilityResult["details"]["interestCompatibility"] {
  // Extract topics from repositories
  const user1Repos = user1.repositories || [];
  const user2Repos = user2.repositories || [];

  // Collect all topics from user1
  const user1TopicsArray: string[] = [];
  user1Repos.forEach((repo) => {
    if (repo.topics) {
      repo.topics.forEach((topic) => user1TopicsArray.push(topic.toLowerCase()));
    }
  });
  const user1Topics = new Set(user1TopicsArray);

  // Collect all topics from user2
  const user2TopicsArray: string[] = [];
  user2Repos.forEach((repo) => {
    if (repo.topics) {
      repo.topics.forEach((topic) => user2TopicsArray.push(topic.toLowerCase()));
    }
  });
  const user2Topics = new Set(user2TopicsArray);

  // Find common topics
  const commonTopics: string[] = [];
  user1TopicsArray.forEach((topic) => {
    if (user2Topics.has(topic) && !commonTopics.includes(topic)) {
      commonTopics.push(topic);
    }
  });

  // Calculate overlap percentage
  const allTopicsArray = [...user1TopicsArray, ...user2TopicsArray];
  const uniqueTopics = allTopicsArray.filter((topic, index) => allTopicsArray.indexOf(topic) === index);
  const overlapPercentage = uniqueTopics.length > 0 ? (commonTopics.length / uniqueTopics.length) * 100 : 0;

  // Text analysis on repository descriptions (simplified)
  // Extract keywords from descriptions
  const user1Keywords = extractKeywords(user1.repositories || []);
  const user2Keywords = extractKeywords(user2.repositories || []);

  // Find common keywords
  const commonKeywords: string[] = [];
  user1Keywords.forEach((keyword) => {
    if (user2Keywords.includes(keyword)) {
      commonKeywords.push(keyword);
    }
  });

  // Calculate keyword overlap percentage
  const allKeywordsArray = [...user1Keywords, ...user2Keywords];
  const uniqueKeywords = allKeywordsArray.filter((keyword, index) => allKeywordsArray.indexOf(keyword) === index);
  const keywordOverlapPercentage = uniqueKeywords.length > 0 ? (commonKeywords.length / uniqueKeywords.length) * 100 : 0;

  // Final interest compatibility score (weighted combination)
  const score = Math.round(overlapPercentage * 0.7 + keywordOverlapPercentage * 0.3);

  // Prepare data for visualization
  const data = uniqueTopics.map((topic) => {
    const inUser1 = user1Topics.has(topic);
    const inUser2 = user2Topics.has(topic);

    return {
      name: topic,
      value: inUser1 && inUser2 ? 2 : 1, // 2 for common, 1 for unique to one user
    };
  });

  // Generate explanation
  let explanation = "";
  if (score >= 80) {
    explanation = `Excellent interest compatibility with ${commonTopics.length} shared topics including ${commonTopics.slice(0, 3).join(", ")}`;
  } else if (score >= 60) {
    explanation = `Good interest compatibility with some key shared interests: ${commonTopics.slice(0, 2).join(", ")}`;
  } else if (score >= 40) {
    explanation = `Moderate interest compatibility with ${commonTopics.length} shared topics`;
  } else if (score >= 20) {
    explanation = `Limited interest compatibility with few shared topics`;
  } else {
    explanation = `Very different interests with minimal overlap`;
  }

  return {
    score,
    explanation,
    commonInterests: commonTopics,
    data,
  };
}

// Calculate work style compatibility based on commit patterns, issue handling, etc.
export function calculateWorkStyleCompatibility(
  user1: GitHubUserData,
  user2: GitHubUserData,
): CompatibilityResult["details"]["workStyleCompatibility"] {
  // This is a simplified version that could be expanded with more data

  // Compare issue to PR ratio (indicates fix vs feature orientation)
  const user1IssueRatio = user1.issues_opened && user1.pull_requests ? user1.issues_opened / (user1.issues_opened + user1.pull_requests) : 0.5;

  const user2IssueRatio = user2.issues_opened && user2.pull_requests ? user2.issues_opened / (user2.issues_opened + user2.pull_requests) : 0.5;

  // Calculate similarity in work style (0-100)
  const issueRatioSimilarity = 100 - Math.abs(user1IssueRatio - user2IssueRatio) * 100;

  // Compare repository size preferences
  const user1Repos = user1.repositories || [];
  const user2Repos = user2.repositories || [];

  const user1AvgRepoSize = user1Repos.length > 0 ? user1Repos.reduce((sum, repo) => sum + repo.size, 0) / user1Repos.length : 0;

  const user2AvgRepoSize = user2Repos.length > 0 ? user2Repos.reduce((sum, repo) => sum + repo.size, 0) / user2Repos.length : 0;

  // Calculate size preference similarity (0-100)
  const maxSize = Math.max(user1AvgRepoSize, user2AvgRepoSize);
  const minSize = Math.min(user1AvgRepoSize, user2AvgRepoSize);

  const sizePreferenceSimilarity = maxSize > 0 ? (minSize / maxSize) * 100 : 100;

  // Final work style compatibility score
  const score = Math.round(issueRatioSimilarity * 0.6 + sizePreferenceSimilarity * 0.4);

  // Prepare data for visualization
  const data = [
    { name: `${user1.login} (Issue Ratio)`, value: Math.round(user1IssueRatio * 100) },
    { name: `${user2.login} (Issue Ratio)`, value: Math.round(user2IssueRatio * 100) },
    { name: `${user1.login} (Avg Repo Size KB)`, value: Math.round(user1AvgRepoSize / 1024) },
    { name: `${user2.login} (Avg Repo Size KB)`, value: Math.round(user2AvgRepoSize / 1024) },
  ];

  // Generate explanation
  let explanation = "";
  if (score >= 80) {
    explanation = "Excellent work style compatibility with similar approaches to development";
  } else if (score >= 60) {
    explanation = "Good work style compatibility with complementary development approaches";
  } else if (score >= 40) {
    explanation = "Moderate work style compatibility with some differences in development approach";
  } else if (score >= 20) {
    explanation = "Limited work style compatibility with different approaches to development";
  } else {
    explanation = "Very different work styles which may require clear role definition";
  }

  return {
    score,
    explanation,
    data,
  };
}

// Extract keywords from repository descriptions
export function extractKeywords(repositories: GitHubRepository[]): string[] {
  // Simplified keyword extraction
  const stopWords = new Set([
    "the",
    "and",
    "a",
    "an",
    "in",
    "on",
    "at",
    "to",
    "for",
    "with",
    "by",
    "about",
    "as",
    "of",
    "that",
    "this",
    "is",
    "are",
    "was",
    "were",
    "be",
    "been",
    "being",
  ]);

  const allWords: string[] = [];

  repositories.forEach((repo) => {
    if (repo.description) {
      // Split description into words, convert to lowercase, and remove punctuation
      const words = repo.description
        .toLowerCase()
        .replace(/[^\w\s]/g, "")
        .split(/\s+/)
        .filter((word) => word.length > 2 && !stopWords.has(word));

      allWords.push(...words);
    }
  });

  // Count word frequencies
  const wordCounts: Record<string, number> = {};
  allWords.forEach((word) => {
    wordCounts[word] = (wordCounts[word] || 0) + 1;
  });

  // Sort by frequency and take top keywords
  return Object.entries(wordCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map((entry) => entry[0]);
}

// Recommend project types based on compatibility scores
export function recommendProjectTypes(
  user1: GitHubUserData,
  user2: GitHubUserData,
  compatibilityScores: {
    languageCompatibility: CompatibilityResult["details"]["languageCompatibility"];
    activityCompatibility: CompatibilityResult["details"]["activityCompatibility"];
    experienceCompatibility: CompatibilityResult["details"]["experienceCompatibility"];
    interestCompatibility: CompatibilityResult["details"]["interestCompatibility"];
    workStyleCompatibility: CompatibilityResult["details"]["workStyleCompatibility"];
  },
): string[] {
  const recommendations: string[] = [];

  // Get common languages
  const commonLanguages = compatibilityScores.languageCompatibility.commonLanguages;

  // High language compatibility suggests technical projects
  if (compatibilityScores.languageCompatibility.score >= 70) {
    if (commonLanguages.includes("javascript") || commonLanguages.includes("typescript")) {
      recommendations.push("Web application development");
    }
    if (commonLanguages.includes("python")) {
      recommendations.push("Data science or automation projects");
    }
    if (commonLanguages.includes("java") || commonLanguages.includes("kotlin")) {
      recommendations.push("Android application development");
    }
    if (commonLanguages.includes("swift")) {
      recommendations.push("iOS application development");
    }
    if (commonLanguages.includes("c++") || commonLanguages.includes("c#")) {
      recommendations.push("Desktop application or game development");
    }
  }

  // High interest compatibility suggests domain-specific projects
  if (compatibilityScores.interestCompatibility.score >= 70) {
    const interests = compatibilityScores.interestCompatibility.commonInterests;
    if (interests.includes("machine-learning") || interests.includes("ai")) {
      recommendations.push("Machine learning or AI projects");
    }
    if (interests.includes("web") || interests.includes("frontend")) {
      recommendations.push("Frontend web development");
    }
    if (interests.includes("api") || interests.includes("backend")) {
      recommendations.push("Backend API development");
    }
    if (interests.includes("mobile")) {
      recommendations.push("Mobile app development");
    }
    if (interests.includes("devops") || interests.includes("infrastructure")) {
      recommendations.push("DevOps or infrastructure projects");
    }
  }

  // Different experience levels suggest mentorship
  if (compatibilityScores.experienceCompatibility.score < 50) {
    recommendations.push("Mentorship-focused projects with clear role definition");
  }

  // Different activity levels suggest asynchronous work
  if (compatibilityScores.activityCompatibility.score < 50) {
    recommendations.push("Projects with independent components that can be worked on asynchronously");
  }

  // Fallback if no specific recommendations
  if (recommendations.length === 0) {
    recommendations.push("Start with a small proof-of-concept project to test compatibility");
  }

  return recommendations;
}

// Generate collaboration tips based on compatibility scores
export function generateCollaborationTips(
  user1: GitHubUserData,
  user2: GitHubUserData,
  compatibilityScores: {
    languageCompatibility: CompatibilityResult["details"]["languageCompatibility"];
    activityCompatibility: CompatibilityResult["details"]["activityCompatibility"];
    experienceCompatibility: CompatibilityResult["details"]["experienceCompatibility"];
    interestCompatibility: CompatibilityResult["details"]["interestCompatibility"];
    workStyleCompatibility: CompatibilityResult["details"]["workStyleCompatibility"];
  },
): string[] {
  const tips: string[] = [];

  // Language compatibility tips
  if (compatibilityScores.languageCompatibility.score < 50) {
    tips.push("Consider establishing a primary language for the project that both users are comfortable with");
    tips.push("Set up pair programming sessions to share language expertise");
  }

  // Activity compatibility tips
  if (compatibilityScores.activityCompatibility.score < 50) {
    const moreActiveUser = (user1.commit_frequency || 0) > (user2.commit_frequency || 0) ? user1.login : user2.login;
    const lessActiveUser = moreActiveUser === user1.login ? user2.login : user1.login;
    tips.push(`${moreActiveUser} may need to be patient with ${lessActiveUser}'s response times`);
    tips.push(`Consider async communication tools to bridge activity timing differences`);
  }

  // Experience compatibility tips
  if (compatibilityScores.experienceCompatibility.score < 50) {
    const moreExperiencedUser = new Date(user1.created_at).getTime() < new Date(user2.created_at).getTime() ? user1.login : user2.login;

    tips.push(`Consider a mentorship component where ${moreExperiencedUser} can share expertise`);
    tips.push("Use code reviews as learning opportunities");
  }

  // Interest compatibility tips
  if (compatibilityScores.interestCompatibility.score < 50) {
    tips.push("Focus project scope on the overlapping interests");
    tips.push("Clearly divide responsibilities based on individual interests and strengths");
  }

  // Work style compatibility tips
  if (compatibilityScores.workStyleCompatibility.score < 50) {
    tips.push("Establish clear coding standards and project structure upfront");
    tips.push("Set up regular sync meetings to ensure alignment");
  }

  // General tips
  tips.push("Start with a smaller project to test collaboration dynamics");
  tips.push("Use project management tools to track tasks and progress");

  return tips;
}

// Export the main function
export default calculateUserCompatibility;
