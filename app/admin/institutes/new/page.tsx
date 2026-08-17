import { InstituteForm } from "@/components/admin/InstituteForm";

export const runtime = 'edge';

export default function NewInstitutePage() {
  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Add Institute</h1>
        <p className="text-muted-foreground mt-1">Add a new institute to the directory.</p>
      </div>
      <InstituteForm />
    </div>
  );
}
