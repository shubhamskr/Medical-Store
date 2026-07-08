import { PrismaClient } from "@prisma/client";
import type { LaunchWaitlistRole, LaunchWaitlistSource } from "@prisma/client";

type UpsertLaunchWaitlistInput = {
  source: LaunchWaitlistSource;
  role: LaunchWaitlistRole;
  city: string;
  mobile: string;
  name?: string | null;
};

let launchWaitlistClient: PrismaClient | null = null;

function getLaunchWaitlistClient() {
  if (launchWaitlistClient && typeof launchWaitlistClient.launchWaitlist?.upsert === "function") {
    return launchWaitlistClient;
  }
  if (launchWaitlistClient) {
    launchWaitlistClient.$disconnect().catch(() => {});
  }
  launchWaitlistClient = new PrismaClient();
  return launchWaitlistClient;
}

export async function upsertLaunchWaitlistEntry(input: UpsertLaunchWaitlistInput) {
  const db = getLaunchWaitlistClient();
  return db.launchWaitlist.upsert({
    where: {
      source_role_mobile_city: {
        source: input.source,
        role: input.role,
        mobile: input.mobile,
        city: input.city,
      },
    },
    update: {
      name: input.name || undefined,
      createdAt: new Date(),
    },
    create: {
      source: input.source,
      role: input.role,
      name: input.name || null,
      mobile: input.mobile,
      city: input.city,
    },
  });
}

export async function listLaunchWaitlistEntries(
  where: Parameters<PrismaClient["launchWaitlist"]["findMany"]>[0]["where"]
) {
  const db = getLaunchWaitlistClient();
  return db.launchWaitlist.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}
