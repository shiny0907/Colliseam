"use client";
import { useState, useEffect } from "react";
import { BlueLoadingSpinner } from "@/app/ui/components/Loading";
import Image from "next/image";
import { IoMdInformationCircleOutline } from "react-icons/io";
import { Radar } from "react-chartjs-2";
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from "chart.js";
import { createClient } from "@/utils/supabase/client";
import { FaCrown } from "react-icons/fa";

export const dynamic = "force-dynamic";

// Register Chart.js components
ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function QuickFindCompatibility() {
  const [user1, setUser1] = useState("");
  const [user2, setUser2] = useState("");
  const [loading, setLoading] = useState(false);
  const [compatibilityResult, setCompatibilityResult] = useState<any>(null);
  const [userData1, setUserData1] = useState<any>(null);
  const [userData2, setUserData2] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProUser, setIsProUser] = useState(false);

  // Installation ID - in production, this should be retrieved from the user's session
  const installationId = "61874988";

  // Check if user has pro subscription
  useEffect(() => {
    async function checkProStatus() {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        const { data: subscription } = await supabase.from("subscriptions").select("tier").eq("user_id", session.user.id).single();

        if (subscription) {
          const hasPro = subscription.tier === "pro" || subscription.tier === "advanced";
          setIsProUser(hasPro);
        }
      }
    }

    checkProStatus();
  }, []);

  async function calculateCompatibility() {
    if (!user1 || !user2) {
      setError("Please enter both GitHub usernames");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Call the API endpoint
      const response = await fetch(`/api/github/user-compatibility?user1=${user1}&user2=${user2}&installation_id=${installationId}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to calculate compatibility");
      }

      const data = await response.json();

      // Store results
      setUserData1(data.user1);
      setUserData2(data.user2);
      setCompatibilityResult(data.compatibility);

      console.log("Compatibility data:", data);
    } catch (error) {
      console.error("Error calculating compatibility:", error);
      setError("Failed to calculate compatibility. Please check the usernames and try again.");
    } finally {
      setLoading(false);
    }
  }

  // Prepare radar chart data
  const radarData = compatibilityResult
    ? {
        labels: ["Language", "Activity", "Experience", "Interests", "Work Style"],
        datasets: [
          {
            label: "Compatibility Score",
            data: [
              compatibilityResult.details?.languageCompatibility?.score || 0,
              compatibilityResult.details?.activityCompatibility?.score || 0,
              compatibilityResult.details?.experienceCompatibility?.score || 0,
              compatibilityResult.details?.interestCompatibility?.score || 0,
              compatibilityResult.details?.workStyleCompatibility?.score || 0,
            ],
            backgroundColor: "rgba(54, 162, 235, 0.2)",
            borderColor: "rgba(54, 162, 235, 1)",
            borderWidth: 2,
            pointBackgroundColor: "rgba(54, 162, 235, 1)",
            pointBorderColor: "#fff",
            pointHoverBackgroundColor: "#fff",
            pointHoverBorderColor: "rgba(54, 162, 235, 1)",
          },
        ],
      }
    : null;

  const radarOptions = {
    scales: {
      r: {
        angleLines: {
          color: "rgba(255, 255, 255, 0.1)",
        },
        grid: {
          color: "rgba(255, 255, 255, 0.1)",
        },
        pointLabels: {
          color: "rgba(255, 255, 255, 0.8)",
          font: {
            size: 12,
          },
        },
        ticks: {
          backdropColor: "transparent",
          color: "rgba(255, 255, 255, 0.6)",
          z: 1,
          stepSize: 20,
        },
        suggestedMin: 0,
        suggestedMax: 100,
      },
    },
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  return (
    <div className="flex h-full w-full flex-col items-center gap-8 p-8 text-white">
      <div className="text-3xl font-bold">Developer Compatibility Analysis</div>

      <div className="flex w-full max-w-3xl flex-col gap-4 rounded-3xl border border-blackLighter bg-blackLight p-6">
        <div className="text-xl font-semibold">Compare GitHub Users</div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="user1" className="mb-1 block text-sm font-medium">
              GitHub Username 1
            </label>
            <input
              id="user1"
              type="text"
              value={user1}
              onChange={(e) => setUser1(e.target.value)}
              placeholder="e.g., octocat"
              className="w-full rounded-full border border-blackLighter bg-blackLight px-4 py-2 text-white focus:border-primary focus:outline-none"
            />
          </div>
          <div className="flex-1">
            <label htmlFor="user2" className="mb-1 block text-sm font-medium">
              GitHub Username 2
            </label>
            <input
              id="user2"
              type="text"
              value={user2}
              onChange={(e) => setUser2(e.target.value)}
              placeholder="e.g., torvalds"
              className="w-full rounded-full border border-blackLighter bg-blackLight px-4 py-2 text-white focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isProUser ? <FaCrown className="text-yellow-400" /> : <span className="text-red-500">*</span>}
          <div className="text-sm font-medium">{isProUser ? "Pro subscription active" : "Pro subscription required for private repositories"}</div>
        </div>

        <button
          onClick={calculateCompatibility}
          disabled={loading}
          className="mt-2 rounded-full bg-primary px-6 py-2 font-medium text-white hover:bg-primaryHover disabled:opacity-50"
        >
          {loading ? "Calculating..." : "Calculate Compatibility"}
        </button>

        {error && <div className="mt-2 rounded-full bg-red-900/30 p-3 text-red-200">{error}</div>}
      </div>

      {loading && (
        <div className="flex h-40 w-full items-center justify-center">
          <BlueLoadingSpinner />
        </div>
      )}

      {compatibilityResult && userData1 && userData2 && (
        <div className="grid w-full max-w-6xl gap-6 md:grid-cols-2">
          {/* Overall Compatibility Score */}
          <div className="col-span-full rounded-3xl border border-blackLighter bg-blackLight p-6 text-center">
            <div className="text-xl font-semibold">Overall Compatibility</div>
            <div className="mt-4 text-6xl font-bold text-primary">{compatibilityResult.overallScore}%</div>
            <div className="mt-2 text-gray-400">Based on language, activity, experience, interests, and work style</div>
          </div>

          {/* User Profiles */}
          <div className="rounded-3xl border border-blackLighter bg-blackLight p-6">
            <div className="flex items-center gap-4">
              {userData1.avatarUrl && <Image src={userData1.avatarUrl} alt={userData1.login} width={64} height={64} className="rounded-full" />}
              <div>
                <div className="text-xl font-semibold">{userData1.name || userData1.login}</div>
                <div className="text-gray-400">{userData1.bio || "No bio available"}</div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-400">Repositories</div>
                <div className="text-lg font-semibold">{userData1.repositories?.length || 0}</div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Top Language</div>
                <div className="text-lg font-semibold">
                  {/* @ts-expect-error */}
                  {Object.entries(userData1.languages || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A"}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Contributions</div>
                <div className="text-lg font-semibold">{userData1.contributions?.total || 0}</div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Activity Level</div>
                <div className="text-lg font-semibold">{userData1.commitFrequency || "Low"}</div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-blackLighter bg-blackLight p-6">
            <div className="flex items-center gap-4">
              {userData2.avatarUrl && <Image src={userData2.avatarUrl} alt={userData2.login} width={64} height={64} className="rounded-full" />}
              <div>
                <div className="text-xl font-semibold">{userData2.name || userData2.login}</div>
                <div className="text-gray-400">{userData2.bio || "No bio available"}</div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-400">Repositories</div>
                <div className="text-lg font-semibold">{userData2.repositories?.length || 0}</div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Top Language</div>
                {/* @ts-expect-error */}
                <div className="text-lg font-semibold">{Object.entries(userData2.languages || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A"}</div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Contributions</div>
                <div className="text-lg font-semibold">{userData2.contributions?.total || 0}</div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Activity Level</div>
                <div className="text-lg font-semibold">{userData2.commitFrequency || "Low"}</div>
              </div>
            </div>
          </div>

          {/* Radar Chart */}
          <div className="col-span-full rounded-3xl border border-blackLighter bg-blackLight p-6">
            <div className="text-xl font-semibold">Compatibility Breakdown</div>
            <div className="mt-4 flex justify-center" style={{ height: "400px" }}>
              {radarData && <Radar data={radarData} options={radarOptions} />}
            </div>
          </div>

          {/* Detailed Compatibility Scores */}
          <CompatibilityCard
            title="Language Compatibility"
            score={compatibilityResult.details?.languageCompatibility?.score || 0}
            details={compatibilityResult.details?.languageCompatibility?.explanation || ""}
          />

          <CompatibilityCard
            title="Activity Compatibility"
            score={compatibilityResult.details?.activityCompatibility?.score || 0}
            details={compatibilityResult.details?.activityCompatibility?.explanation || ""}
          />

          <CompatibilityCard
            title="Experience Compatibility"
            score={compatibilityResult.details?.experienceCompatibility?.score || 0}
            details={compatibilityResult.details?.experienceCompatibility?.explanation || ""}
          />

          <CompatibilityCard
            title="Interest Compatibility"
            score={compatibilityResult.details?.interestCompatibility?.score || 0}
            details={compatibilityResult.details?.interestCompatibility?.explanation || ""}
          />

          <CompatibilityCard
            title="Work Style Compatibility"
            score={compatibilityResult.details?.workStyleCompatibility?.score || 0}
            details={compatibilityResult.details?.workStyleCompatibility?.explanation || ""}
          />

          <div className="col-span-full rounded-3xl border border-blackLighter bg-blackLight p-6">
            <div className="flex items-center gap-2">
              <IoMdInformationCircleOutline className="text-xl text-gray-400" />
              <div className="text-lg font-semibold">Compatibility Analysis</div>
            </div>
            <div className="mt-4 text-gray-300">
              {compatibilityResult.isAIEnhanced && compatibilityResult.details.aiInsights ? (
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <FaCrown className="text-yellow-400" />
                    <div className="font-medium text-yellow-400">AI-Enhanced Analysis</div>
                  </div>

                  <div className="mb-4">
                    <h3 className="mb-2 text-lg font-semibold text-primary">Overall Analysis</h3>
                    <p className="whitespace-pre-line">{compatibilityResult.details.aiInsights.detailedAnalysis}</p>
                  </div>

                  {compatibilityResult.details.aiInsights.recommendations && compatibilityResult.details.aiInsights.recommendations.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-lg font-semibold text-primary">Recommendations for Effective Collaboration</h3>
                      <ul className="list-inside list-disc space-y-2">
                        {compatibilityResult.details.aiInsights.recommendations.map((rec: string, index: number) => (
                          <li key={index} className="ml-2">
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <p>
                    This compatibility analysis evaluates how well two developers might work together based on their GitHub profiles. The overall
                    score is calculated from five key dimensions:
                  </p>
                  <ul className="mt-2 list-inside list-disc space-y-1">
                    <li>
                      <span className="font-medium">Language Compatibility:</span> Shared programming languages and proficiency
                    </li>
                    <li>
                      <span className="font-medium">Activity Compatibility:</span> Similar activity patterns and commitment levels
                    </li>
                    <li>
                      <span className="font-medium">Experience Compatibility:</span> Complementary experience levels and expertise
                    </li>
                    <li>
                      <span className="font-medium">Interest Compatibility:</span> Overlap in project topics and domains
                    </li>
                    <li>
                      <span className="font-medium">Work Style Compatibility:</span> Similar approaches to collaboration and problem-solving
                    </li>
                  </ul>
                  <p className="mt-2">
                    Higher scores indicate greater potential for successful collaboration. Consider both the overall score and the individual
                    dimensions when evaluating potential team members.
                  </p>
                  {!isProUser && (
                    <div className="mt-4 rounded-lg border border-yellow-800 bg-yellow-900/30 p-4 text-yellow-200">
                      <div className="flex items-center gap-2">
                        <FaCrown className="text-yellow-400" />
                        <p className="font-medium">
                          Upgrade to Pro for AI-enhanced compatibility analysis and personalized collaboration recommendations.
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Compatibility Card Component
function CompatibilityCard({ title, score, details }: { title: string; score: number; details: string }) {
  return (
    <div className="rounded-3xl border border-blackLighter bg-blackLight p-6">
      <div className="flex items-center justify-between">
        <div className="text-lg font-semibold">{title}</div>
        <div className="rounded-full bg-primary px-3 py-1 text-sm font-medium">{score}%</div>
      </div>
      <div className="mt-3 text-gray-300">{details}</div>
      <div className="bg-blackDark mt-4 h-2 w-full rounded-full">
        <div className="h-2 rounded-full bg-primary" style={{ width: `${score}%` }}></div>
      </div>
    </div>
  );
}
