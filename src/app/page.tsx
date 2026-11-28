import React from "react";
import { PROJECTS } from "@/data/projects";
import { PortfolioExperience } from "@/components/home/PortfolioExperience";

export default function HomePage() {
  return <PortfolioExperience projects={PROJECTS} />;
}
