import { Metadata } from "next";
import ChannelTypesClient from "./components/ChannelTypesClient";

export const metadata: Metadata = {
  title: "Channel Types | Admin",
  description: "Manage channel types and categories",
};

export default function ChannelTypesPage() {
  return <ChannelTypesClient />;
}
