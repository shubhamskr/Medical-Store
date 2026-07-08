import { WORKER_ID_PROOF_TYPES } from "@/lib/constants";

export type IdProofType = (typeof WORKER_ID_PROOF_TYPES)[number];

const ID_PROOF_RULES: Record<
  IdProofType,
  {
    placeholder: string;
    hint: string;
    normalize: (value: string) => string;
    validate: (value: string) => boolean;
    formatError: string;
  }
> = {
  "Aadhaar Card": {
    placeholder: "1234 5678 9012",
    hint: "12-digit Aadhaar number",
    normalize: (value) => value.replace(/\D/g, "").slice(0, 12),
    validate: (value) => /^[2-9]\d{11}$/.test(value.replace(/\D/g, "")),
    formatError: "Please enter a valid 12-digit Aadhaar number",
  },
  "PAN Card": {
    placeholder: "ABCDE1234F",
    hint: "10-character PAN (5 letters, 4 digits, 1 letter)",
    normalize: (value) => value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10),
    validate: (value) => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value),
    formatError: "Please enter a valid PAN number (e.g. ABCDE1234F)",
  },
  "Voter ID": {
    placeholder: "ABC1234567",
    hint: "EPIC number — 3 letters followed by 7 digits",
    normalize: (value) => value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10),
    validate: (value) => /^[A-Z]{3}[0-9]{7}$/.test(value),
    formatError: "Please enter a valid Voter ID / EPIC number (e.g. ABC1234567)",
  },
  "Driving License": {
    placeholder: "DL-1420110012345",
    hint: "15–20 character driving license number",
    normalize: (value) => value.toUpperCase().replace(/\s/g, "").slice(0, 20),
    validate: (value) => /^[A-Z0-9-]{15,20}$/.test(value),
    formatError: "Please enter a valid driving license number (15–20 characters)",
  },
};

export function isIdProofType(value: string): value is IdProofType {
  return (WORKER_ID_PROOF_TYPES as readonly string[]).includes(value);
}

export function getIdProofRule(type: IdProofType) {
  return ID_PROOF_RULES[type];
}

export function normalizeIdProofNumber(type: IdProofType, value: string) {
  return ID_PROOF_RULES[type].normalize(value);
}

export function validateIdProofNumber(type: IdProofType, value: string) {
  const normalized = normalizeIdProofNumber(type, value);
  return ID_PROOF_RULES[type].validate(normalized);
}

export function getIdProofValidationError(type: IdProofType, value: string) {
  if (!value.trim()) {
    return "ID proof number is required";
  }
  if (!validateIdProofNumber(type, value)) {
    return ID_PROOF_RULES[type].formatError;
  }
  return null;
}
