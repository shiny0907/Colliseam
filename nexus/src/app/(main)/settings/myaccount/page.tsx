import { redirect } from "next/navigation";

// the old address for the Account page
export default function MyAccount() {
  redirect("/settings/account");
}
