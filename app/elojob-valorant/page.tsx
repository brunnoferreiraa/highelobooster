import type { Metadata } from "next";
import EloJobPage from "../_components/elojob-page";
import { serviceCatalog } from "@/lib/services/catalog";

const config = serviceCatalog["elojob-valorant"];

export const metadata: Metadata = {
  title: config.metadataTitle,
  description: config.metadataDescription,
};

export default function ElojobValorantPage() {
  return <EloJobPage {...config} />;
}
