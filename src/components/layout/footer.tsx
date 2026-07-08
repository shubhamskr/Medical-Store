import {
  APP_NAME,
  FREE_REPLACEMENT_SLOGAN,
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
} from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8 text-center text-sm text-gray-600">
        <p className="font-medium text-gray-800">{APP_NAME}</p>
        <p className="mt-1">
          Professional construction and home services — electricians, plumbers, tilers, painters,
          marble installation, and more.
        </p>
        <p className="mt-3 font-medium text-emerald-800">{FREE_REPLACEMENT_SLOGAN}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
          <a href={`tel:${SUPPORT_PHONE}`} className="font-medium text-amber-700 hover:underline">
            Support: {SUPPORT_PHONE}
          </a>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="break-all font-medium text-amber-700 hover:underline">
            {SUPPORT_EMAIL}
          </a>
        </div>
        <p className="mt-4 text-xs text-gray-500">
          © {new Date().getFullYear()} Nestro. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
