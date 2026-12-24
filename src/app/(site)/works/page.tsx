import type { Metadata, NextPage } from "next";
import { WorksGrid } from "@/components/worksGrid";
import { getCollection } from "@/services/projects";

export const metadata: Metadata = {
  title: "Projects",
};

const Page: NextPage = async () => (
  <WorksGrid projects={await getCollection("works").getListed()} />
);

export default Page;
