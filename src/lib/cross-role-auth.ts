import { prisma } from "@/lib/prisma";
import { CROSS_ROLE_AUTH_MESSAGES } from "@/lib/constants";

export async function getCustomerAuthConflict(mobile: string, purpose: "login" | "register") {
  const worker = await prisma.worker.findUnique({ where: { mobile } });
  if (worker) {
    return {
      code: "CROSS_ROLE_EXISTS" as const,
      error:
        purpose === "login"
          ? CROSS_ROLE_AUTH_MESSAGES.CUSTOMER_LOGIN_AS_EXPERT.message
          : CROSS_ROLE_AUTH_MESSAGES.CUSTOMER_REGISTER_AS_EXPERT.message,
      title:
        purpose === "login"
          ? CROSS_ROLE_AUTH_MESSAGES.CUSTOMER_LOGIN_AS_EXPERT.title
          : CROSS_ROLE_AUTH_MESSAGES.CUSTOMER_REGISTER_AS_EXPERT.title,
    };
  }
  return null;
}

export async function getWorkerAuthConflict(mobile: string, purpose: "login" | "register") {
  const customer = await prisma.customer.findUnique({ where: { mobile } });
  if (customer) {
    return {
      code: "CROSS_ROLE_EXISTS" as const,
      error:
        purpose === "login"
          ? CROSS_ROLE_AUTH_MESSAGES.EXPERT_LOGIN_AS_CUSTOMER.message
          : CROSS_ROLE_AUTH_MESSAGES.EXPERT_REGISTER_AS_CUSTOMER.message,
      title:
        purpose === "login"
          ? CROSS_ROLE_AUTH_MESSAGES.EXPERT_LOGIN_AS_CUSTOMER.title
          : CROSS_ROLE_AUTH_MESSAGES.EXPERT_REGISTER_AS_CUSTOMER.title,
    };
  }
  return null;
}
