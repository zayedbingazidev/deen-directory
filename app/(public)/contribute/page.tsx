import type { Metadata } from "next";
import { ContributeForm } from "@/components/contribute/ContributeForm";

export const runtime = 'edge';

export const metadata: Metadata = {
  title: "Contribute — Add a Mosque or Institute",
  description: "Help build the most complete Islamic directory in Bangladesh.",
};

export default function ContributePage() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Add to the Directory</h1>
        <p className="text-muted-foreground mt-2">
          Fill in what you know — our team will review and publish it. No account needed.
        </p>
      </div>
      <ContributeForm />
    </div>
  );
}
