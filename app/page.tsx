import { Suspense } from "react";
import { MainExperience } from "@/components/MainExperience";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="text-center text-sm text-gray-400">Loading your AI music companion...</div>}>
      <MainExperience />
    </Suspense>
  );
}
