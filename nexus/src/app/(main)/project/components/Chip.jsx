import { PriorityChip } from "@/ui/ds/Tasks";

// Kept for the screens that import it; the look lives in the design system.
const Chip = ({ priority = "low" }) => <PriorityChip priority={priority} />;

export default Chip;
