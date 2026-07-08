const INDIAN_STATES_AND_UTS = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

const INDIAN_CITIES = [
  "Agartala",
  "Agra",
  "Ahmedabad",
  "Aizawl",
  "Ajmer",
  "Aligarh",
  "Allahabad",
  "Amritsar",
  "Asansol",
  "Aurangabad",
  "Bangalore",
  "Bengaluru",
  "Bareilly",
  "Belagavi",
  "Bhagalpur",
  "Bhilai",
  "Bhopal",
  "Bhubaneswar",
  "Bikaner",
  "Chandigarh",
  "Chennai",
  "Coimbatore",
  "Cuttack",
  "Dehradun",
  "Delhi",
  "New Delhi",
  "Dhanbad",
  "Durgapur",
  "Faridabad",
  "Gaya",
  "Ghaziabad",
  "Gorakhpur",
  "Gurugram",
  "Guwahati",
  "Gwalior",
  "Hubballi",
  "Hyderabad",
  "Imphal",
  "Indore",
  "Jabalpur",
  "Jaipur",
  "Jalandhar",
  "Jammu",
  "Jamshedpur",
  "Jodhpur",
  "Kanpur",
  "Kochi",
  "Kolkata",
  "Kota",
  "Lucknow",
  "Ludhiana",
  "Madurai",
  "Mangalore",
  "Mangaluru",
  "Meerut",
  "Moradabad",
  "Mumbai",
  "Muzaffarpur",
  "Mysuru",
  "Mysore",
  "Nagpur",
  "Nashik",
  "Navi Mumbai",
  "Noida",
  "Greater Noida",
  "Patna",
  "Pondicherry",
  "Pune",
  "Raipur",
  "Rajkot",
  "Ranchi",
  "Rourkela",
  "Salem",
  "Srinagar",
  "Surat",
  "Thane",
  "Thiruvananthapuram",
  "Trivandrum",
  "Udaipur",
  "Vadodara",
  "Varanasi",
  "Vijayawada",
  "Visakhapatnam",
  "Warangal",
] as const;

const ALIASES: Record<string, string> = {
  "new delhi": "Delhi",
  "ncr": "Delhi",
  "bombay": "Mumbai",
  "calcutta": "Kolkata",
  "madras": "Chennai",
  "baroda": "Vadodara",
  "gurgaon": "Gurugram",
  "pondicherry": "Puducherry",
  "allahabad": "Prayagraj",
  "prayagraj": "Prayagraj",
  "orissa": "Odisha",
  "uttaranchal": "Uttarakhand",
  "poona": "Pune",
  "bangalore": "Bengaluru",
  "mysore": "Mysuru",
  "trivandrum": "Thiruvananthapuram",
  "mangalore": "Mangaluru",
};

export const INVALID_INDIAN_LOCATION_MESSAGE =
  "Please enter a valid city or state in India. For example: Patna, Delhi, Mumbai, Ranchi, or Bihar.";

function normalizeKey(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

const LOCATION_LOOKUP = new Map<string, string>();

function registerLocation(name: string) {
  LOCATION_LOOKUP.set(normalizeKey(name), name);
}

for (const state of INDIAN_STATES_AND_UTS) {
  registerLocation(state);
}

for (const city of INDIAN_CITIES) {
  registerLocation(city);
}

registerLocation("Prayagraj");

for (const [alias, canonical] of Object.entries(ALIASES)) {
  LOCATION_LOOKUP.set(normalizeKey(alias), canonical);
}

export function resolveIndianLocation(input: string): string | null {
  const key = normalizeKey(input);
  if (!key) return null;
  return LOCATION_LOOKUP.get(key) ?? null;
}

export function validateIndianLocation(input: string) {
  const canonical = resolveIndianLocation(input);
  if (!canonical) {
    return { valid: false as const, error: INVALID_INDIAN_LOCATION_MESSAGE };
  }
  return { valid: true as const, canonical };
}
