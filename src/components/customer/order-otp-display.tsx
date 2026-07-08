import { ShieldCheck } from "lucide-react";

export function OrderOtpDisplay({
  type,
  otp,
  workerName,
}: {
  type: "visit" | "completion" | "delivery";
  otp: string;
  workerName: string | null;
}) {
  const isVisit = type === "visit";
  const isDelivery = type === "delivery";

  return (
    <div
      className={`mt-4 rounded-xl border p-4 ${
        isVisit ? "border-blue-200 bg-blue-50" : "border-emerald-200 bg-emerald-50"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`rounded-xl p-2 ${isVisit ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"}`}
        >
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p className="font-semibold text-gray-900">
            {isVisit
              ? "Site Verification OTP"
              : isDelivery
                ? "Delivery Verification OTP"
                : "Work Completion OTP"}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            {isVisit
              ? `${workerName ?? "Your assigned professional"} will ask for this OTP when they arrive on site. Share it only when you are present at the location.`
              : isDelivery
                ? "Your construction material has been delivered. Complete the balance payment and share this OTP with our admin team to verify delivery and close your order."
                : "Work is in progress on site. Keep this OTP ready — share it with our admin team only after the professional finishes the job and you confirm the work is complete."}
          </p>
          <div className="mt-3 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
            <span
              className={`rounded-xl px-4 py-3 text-2xl font-bold tracking-[0.2em] sm:px-5 sm:text-3xl sm:tracking-[0.3em] ${
                isVisit ? "bg-white text-blue-800" : "bg-white text-emerald-800"
              }`}
            >
              {otp}
            </span>
            <span className="text-xs text-gray-500">3-digit code · Do not share publicly</span>
          </div>
        </div>
      </div>
    </div>
  );
}
