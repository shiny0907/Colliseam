// Time per week, one scale for both sides: what a person has (profiles.availability.hours) and what a
// project asks of each teammate (projects.hours_needed). Matching compares positions on the scale.
export const HOURS = ["Up to 5 hrs/week", "5-10 hrs/week", "10-20 hrs/week", "20-30 hrs/week", "30+ hrs/week"];

/** Position on the scale, or -1 for "not saying". */
export function hoursRank(label?: string | null) {
  if (!label) return -1;
  const i = HOURS.indexOf(label);
  if (i >= 0) return i;
  // older profiles typed a number ("15 hrs/week"): place the lower end of what they typed (so "15-20" counts as 10-20)
  const nums = (label.match(/\d+/g) || []).map(Number);
  if (!nums.length) return -1;
  const n = Math.min(...nums);
  return n < 5 ? 0 : n < 10 ? 1 : n < 20 ? 2 : n < 30 ? 3 : 4;
}

/** Whether someone with `has` hours can give what a project `needs`. Unknown on either side counts as a fit. */
export function fitsTime(has?: string | null, needs?: string | null) {
  const h = hoursRank(has);
  const n = hoursRank(needs);
  return h < 0 || n < 0 || h >= n;
}

/** Short form for chips: "10-20 hrs/week" -> "10-20h". */
export const shortHours = (label?: string | null) => (label ? label.replace(" hrs/week", "h").replace("Up to ", "≤") : "");
