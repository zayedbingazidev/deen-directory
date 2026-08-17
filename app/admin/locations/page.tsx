import { LocationsManager } from "@/components/admin/LocationsManager";

export const runtime = 'edge';

export default function LocationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Locations</h1>
        <p className="text-muted-foreground mt-1">
          Manage divisions, districts, and areas. Select a division to see its districts, then a district to see its areas.
        </p>
      </div>
      <LocationsManager />
    </div>
  );
}
