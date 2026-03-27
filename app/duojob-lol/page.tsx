import type { Metadata } from "next";
import EloJobPage from "../_components/elojob-page";
import { serviceCatalog } from "@/lib/services/catalog";

const config = serviceCatalog["duojob-lol"];

export const metadata: Metadata = {
  title: config.metadataTitle,
  description: config.metadataDescription,
};

export default function DuojobLolPage() {
  return <EloJobPage {...config} />;
}
