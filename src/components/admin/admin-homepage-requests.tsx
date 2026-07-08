import { Card } from "@/components/ui/card";

type HomepageRequest = {
  id: string;
  city: string;
  mobile: string;
  name: string | null;
  createdAt: string;
};

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function AdminHomepageRequests({ entries }: { entries: HomepageRequest[] }) {
  if (entries.length === 0) {
    return (
      <Card className="mt-6 p-6 text-center text-sm text-gray-600">
        No city launch requests yet. Requests appear here when visitors use Check Availability on
        the homepage.
      </Card>
    );
  }

  return (
    <div className="mt-6 space-y-3">
      <p className="text-sm text-gray-600">
        {entries.length} request{entries.length === 1 ? "" : "s"} from homepage city check
      </p>
      {entries.map((entry) => (
        <Card key={entry.id} id={`request-${entry.id}`} className="scroll-mt-24 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              {entry.name && <p className="font-semibold text-gray-900">{entry.name}</p>}
              <p className="text-sm text-gray-800">{entry.city}</p>
              <p className="text-sm text-gray-600">{entry.mobile}</p>
            </div>
            <p className="text-xs text-gray-500">{formatDateTime(entry.createdAt)}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}
