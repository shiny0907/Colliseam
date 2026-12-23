// Your own projects live on Home (and in the rail), not in Explore. Old links land there.
import { redirect } from "next/navigation";

export default function YourProjects() {
  redirect("/home");
}
