import { SpeakerForm } from "@/components/admin/SpeakerForm";

export const runtime = 'edge';

export default function NewSpeakerPage() {
  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Add Speaker</h1>
        <p className="text-muted-foreground mt-1">Add a new speaker to the directory.</p>
      </div>
      <SpeakerForm />
    </div>
  );
}
