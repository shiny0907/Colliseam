"use client";
// Explore > Compatibility: compare two GitHub people and see how well they would work together.
import { useEffect, useState } from "react";
import { Radar } from "react-chartjs-2";
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from "chart.js";
import { Crown, GitCompareArrows, Github, Sparkles } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { BlueLoadingSpinner } from "@/ui/Loading";

export const dynamic = "force-dynamic";

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const DIMENSIONS = [
  ["languageCompatibility", "Languages", "Shared languages and how well each person knows them"],
  ["activityCompatibility", "Activity", "Similar rhythm and commitment"],
  ["experienceCompatibility", "Experience", "Experience levels that fit together"],
  ["interestCompatibility", "Interests", "Overlap in topics and kinds of projects"],
  ["workStyleCompatibility", "Work style", "Similar ways of working together"],
] as const;

export default function Compatibility() {
  const [user1, setUser1] = useState("");
  const [user2, setUser2] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [userData1, setUserData1] = useState<any>(null);
  const [userData2, setUserData2] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProUser, setIsProUser] = useState(false);

  // Installation ID - in production, this should be retrieved from the user's session
  const installationId = "61874988";

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user) return;
      const { data: subscription } = await supabase.from("subscriptions").select("tier").eq("user_id", session.user.id).single();
      if (subscription) setIsProUser(subscription.tier === "pro" || subscription.tier === "advanced");
    })();
  }, []);

  async function calculate() {
    if (!user1 || !user2) return setError("Enter both GitHub usernames.");
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/github/user-compatibility?user1=${user1}&user2=${user2}&installation_id=${installationId}`);
      if (!response.ok) throw new Error((await response.json()).error || "Failed");
      const data = await response.json();
      setUserData1(data.user1);
      setUserData2(data.user2);
      setResult(data.compatibility);
    } catch (e) {
      console.error("Error calculating compatibility:", e);
      setError("That did not work. Check both usernames and try again.");
    } finally {
      setLoading(false);
    }
  }

  const score = (k: string) => result?.details?.[k]?.score || 0;
  const radarData = result && {
    labels: DIMENSIONS.map((d) => d[1]),
    datasets: [
      {
        data: DIMENSIONS.map((d) => score(d[0])),
        backgroundColor: "rgba(65, 120, 230, 0.25)",
        borderColor: "#4178E6",
        borderWidth: 2,
        pointBackgroundColor: "#8FB4FF",
        pointBorderColor: "#111",
      },
    ],
  };
  const radarOptions = {
    maintainAspectRatio: false,
    scales: {
      r: {
        angleLines: { color: "rgba(255,255,255,0.08)" },
        grid: { color: "rgba(255,255,255,0.08)" },
        pointLabels: { color: "rgba(255,255,255,0.8)", font: { size: 12, family: "Inter" } },
        ticks: { display: false, stepSize: 20 },
        suggestedMin: 0,
        suggestedMax: 100,
      },
    },
    plugins: { legend: { display: false } },
  };

  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-6 px-4 py-6 md:px-8">
      <section className="ds-card ds-card-pad flex flex-col gap-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-[#8FB4FF]">
            <GitCompareArrows size={20} strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="ds-h2">Compare two developers</h2>
            <p className="ds-meta">We read both GitHub profiles and score how well the two would work together.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            ["user1", "First GitHub username", user1, setUser1, "octocat"],
            ["user2", "Second GitHub username", user2, setUser2, "torvalds"],
          ].map(([id, label, value, set, ph]: any) => (
            <label key={id} className="flex flex-col gap-2">
              <span className="ds-field-label">{label}</span>
              <span className="ds-search">
                <Github size={16} strokeWidth={1.75} />
                <input value={value} onChange={(e) => set(e.target.value)} onKeyDown={(e) => e.key === "Enter" && calculate()} placeholder={ph} />
              </span>
            </label>
          ))}
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm text-white/60">
            <Crown size={15} strokeWidth={1.75} className={isProUser ? "text-[#EFFF38]" : "text-white/40"} />
            {isProUser ? "Pro is on: private repositories are included" : "Private repositories need Pro"}
          </p>
          <button onClick={calculate} disabled={loading} className="ds-btn ds-btn-primary">
            {loading ? "Comparing..." : "Compare"}
          </button>
        </div>
        {error && <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-[#FF8080]">{error}</p>}
      </section>

      {loading && (
        <div className="flex h-40 items-center justify-center">
          <BlueLoadingSpinner />
        </div>
      )}

      {!result && !loading && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {DIMENSIONS.map(([, name, about]) => (
            <div key={name} className="ds-inset flex flex-col gap-1 p-4">
              <p className="text-sm font-semibold text-white">{name}</p>
              <p className="text-xs leading-5 text-white/60">{about}</p>
            </div>
          ))}
        </div>
      )}

      {result && userData1 && userData2 && (
        <>
          <section className="ds-card ds-card-pad grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
            <Person data={userData1} />
            <div className="flex flex-col items-center gap-1 text-center">
              <span className="ds-gradient-text text-6xl font-bold leading-none">{result.overallScore}%</span>
              <span className="ds-overline">Match</span>
            </div>
            <Person data={userData2} />
          </section>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className="ds-card ds-card-pad flex flex-col gap-4">
              <h3 className="ds-h3">Breakdown</h3>
              <div className="h-72">{radarData && <Radar data={radarData} options={radarOptions as any} />}</div>
            </section>
            <section className="ds-card ds-card-pad flex flex-col gap-5">
              {DIMENSIONS.map(([key, name]) => (
                <div key={key} className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-white">{name}</span>
                    <span className="text-sm font-semibold text-[#8FB4FF]">{score(key)}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-blackLight">
                    <div className="h-1.5 rounded-full bg-primary" style={{ width: `${score(key)}%` }} />
                  </div>
                  {result.details?.[key]?.explanation && <p className="text-xs leading-5 text-white/60">{result.details[key].explanation}</p>}
                </div>
              ))}
            </section>
          </div>

          {result.isAIEnhanced && result.details?.aiInsights ? (
            <section className="ds-card ds-card-pad flex flex-col gap-4">
              <h3 className="ds-h3 flex items-center gap-2">
                <Sparkles size={18} strokeWidth={1.75} className="text-[#8FB4FF]" /> What we noticed
              </h3>
              <p className="whitespace-pre-line text-sm leading-6 text-white/80">{result.details.aiInsights.detailedAnalysis}</p>
              {result.details.aiInsights.recommendations?.length > 0 && (
                <ul className="flex flex-col gap-2">
                  {result.details.aiInsights.recommendations.map((rec: string, i: number) => (
                    <li key={i} className="ds-inset px-4 py-3 text-sm text-white/80">
                      {rec}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : (
            !isProUser && (
              <div className="flex items-center gap-3 rounded-2xl border border-[#EFFF38]/20 bg-[#EFFF38]/5 p-4 text-sm text-white/80">
                <Crown size={18} strokeWidth={1.75} className="shrink-0 text-[#EFFF38]" />
                Pro adds a written read on how the two of you would work together, with tips.
              </div>
            )
          )}
        </>
      )}
    </div>
  );
}

function Person({ data }: { data: any }) {
  const top = Object.entries(data.languages || {}).sort((a: any, b: any) => b[1] - a[1])[0]?.[0] || "None";
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      {data.avatarUrl && <img src={data.avatarUrl} alt="" className="size-16 rounded-full bg-blackLight object-cover" />}
      <div>
        <p className="text-base font-semibold text-white">{data.name || data.login}</p>
        <p className="line-clamp-2 text-sm text-white/60">{data.bio || `@${data.login}`}</p>
      </div>
      <dl className="grid w-full grid-cols-2 gap-2 text-left">
        {[
          ["Repositories", data.repositories?.length || 0],
          ["Top language", top],
          ["Contributions", data.contributions?.total || 0],
          ["Activity", data.commitFrequency || "Low"],
        ].map(([k, v]) => (
          <div key={k as string} className="ds-inset px-3 py-2">
            <dt className="text-xs text-white/50">{k}</dt>
            <dd className="text-sm font-semibold text-white">{v as any}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
