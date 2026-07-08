export const APP_NAME = "Nestro";
export const APP_TAGLINE =
  "From electricians to marble installers — every home construction service in one place";

export const CUSTOMER_PORTAL = {
  loginTitle: "Customer Login",
  loginTagline:
    "Secure access to book trusted home services, track your requests, and manage your Nestro account.",
} as const;

export const CUSTOMER_AUTH_MESSAGES = {
  NOT_REGISTERED: {
    title: "New to Nestro?",
    message:
      "We couldn't find a Nestro account linked to this mobile number. Register in under a minute to book verified electricians, plumbers, and home service professionals.",
    action: "Create your account",
  },
  ALREADY_EXISTS: {
    title: "Welcome back",
    message:
      "This mobile number is already registered on Nestro. Sign in to view your service requests and account details.",
    action: "Sign in instead",
  },
} as const;

export const CROSS_ROLE_AUTH_MESSAGES = {
  CUSTOMER_LOGIN_AS_EXPERT: {
    title: "Number registered as Nestro Expert",
    message:
      "This mobile number is already registered on the Nestro Expert portal. Please use the Expert login to access your professional account.",
    action: "Go to Expert login",
  },
  CUSTOMER_REGISTER_AS_EXPERT: {
    title: "Number already registered as Nestro Expert",
    message:
      "This mobile number is linked to a Nestro Expert profile and cannot be used for customer registration. Please sign in through the Expert portal or use a different number.",
    action: "Go to Expert login",
  },
  EXPERT_LOGIN_AS_CUSTOMER: {
    title: "Number registered as Nestro Customer",
    message:
      "This mobile number is already registered as a Nestro customer account. Please use the Customer login to continue.",
    action: "Go to Customer login",
  },
  EXPERT_REGISTER_AS_CUSTOMER: {
    title: "Number already registered as Customer",
    message:
      "This mobile number is linked to a Nestro customer account and cannot be used for Nestro Expert registration. Please use a different mobile number.",
    action: "Go to Customer login",
  },
} as const;

export const NESTRO_EXPERT_PORTAL = {
  title: "Nestro Expert Portal",
  loginTitle: "Nestro Expert Login",
  registerTitle: "Nestro Expert Registration",
  portalDescription: "Sign in or register as a Nestro verified service expert",
  loginTagline:
    "Secure access for electricians, plumbers, painters, and certified home service experts.",
  registerTagline:
    "Your mobile number has been verified. Complete your Nestro Expert profile below. Optional fields can be updated later.",
} as const;

export const NESTRO_EXPERT_AUTH_MESSAGES = {
  NOT_REGISTERED: {
    title: "Apply as a Nestro Expert",
    message:
      "This mobile number is not yet registered on the Nestro Expert network. Complete a short registration to join as a verified service professional.",
    action: "Start registration",
  },
  ALREADY_EXISTS: {
    title: "Welcome back, Expert",
    message:
      "This mobile number is already registered as a Nestro Expert. Sign in to access your dashboard and assigned service requests.",
    action: "Sign in instead",
  },
} as const;

export const FREE_REPLACEMENT_SLOGAN =
  "Not Satisfied with Your Professional? Free Replacement.";
export const FREE_REPLACEMENT_DESCRIPTION =
  "If your assigned service professional does not meet your expectations, we will arrange a complimentary replacement at no additional cost.";

export const FREE_REPLACEMENT_STEPS = [
  "Submit a free replacement request from your dashboard while your service is active.",
  "Our admin team reviews your request — no additional charges apply.",
  "A new professional is assigned and a fresh site verification OTP is issued.",
] as const;

export const MAX_FREE_REPLACEMENTS_PER_ORDER = 1;

export const REPLACEMENT_ELIGIBLE_STATUSES = ["WORKER_ASSIGNED", "IN_PROGRESS"] as const;

export const SUPPORT_SECTION_EYEBROW = "Always Here For You";
export const SUPPORT_SECTION_TITLE = "Need Help? 24×7 Support";
export const SUPPORT_SECTION_DESCRIPTION =
  "Questions about a service, your account, or an active request? Our support team is available around the clock to assist you.";
export const SUPPORT_PHONE_LABEL = "Phone Support";
export const SUPPORT_PHONE_HOURS = "Available 24 hours a day, 7 days a week";
export const SUPPORT_EMAIL_LABEL = "Email Support";
export const SUPPORT_EMAIL_RESPONSE = "We respond within 24 hours";

export const VERIFIED_PROFESSIONALS_EYEBROW = "The Nestro Trust Standard";
export const VERIFIED_PROFESSIONALS_HEADLINE =
  "Every Professional Is Verified Before They Reach Your Home";
export const VERIFIED_PROFESSIONALS_DESCRIPTION =
  "We do not list unverified professionals. Each Nestro Expert passes our verification process — reviewed by our admin team, confirmed on site, and rated by real customers after every completed job.";

export const VERIFICATION_PILLARS = [
  {
    title: "Registered & Reviewed Profiles",
    description:
      "Professionals are registered with Nestro and assigned only after our admin team reviews the service request personally.",
  },
  {
    title: "Admin-Approved Assignment",
    description:
      "No automatic matching. Every electrician, plumber, or specialist is hand-approved and assigned by our operations team.",
  },
  {
    title: "On-Site OTP Verification",
    description:
      "Your presence is confirmed through a secure OTP when the professional arrives — so you know the right person is at your door.",
  },
  {
    title: "Post-Service Customer Ratings",
    description:
      "Completed jobs require customer feedback. Ratings are published transparently to help you choose services with confidence.",
  },
] as const;

export const VERIFICATION_ASSURANCES = [
  "Admin-reviewed before assignment",
  "OTP-verified site visits",
  "Transparent service ratings",
  "Free replacement guarantee",
] as const;

export const MOCK_OTP = "123456";
export const OTP_EXPIRY_MINUTES = 10;

export const ADMIN_MOBILE = process.env.ADMIN_MOBILE || "9876543210";
export const ADMIN_WHATSAPP = process.env.ADMIN_WHATSAPP || ADMIN_MOBILE;

export const CONSTRUCTION_MATERIALS_EYEBROW = "Nestro Construction Dealer";
export const CONSTRUCTION_MATERIALS_HEADLINE =
  "Your Trusted Construction Dealer — Cement, Sand, Bricks & More";
export const CONSTRUCTION_MATERIALS_DESCRIPTION =
  "Nestro is a full-scale construction dealer supplying building materials across Patna — from cement bori and steel & iron (saria) to gitti, balu, bricks, and rubble. Request an official site quote with verified delivery and transparent split payment.";
export const CONSTRUCTION_MATERIALS_SLOGAN =
  "One Dealer. Every Material. Quote in 5 Minutes.";
export const CONSTRUCTION_MATERIALS_DEALER_NOTE =
  "As a leading construction dealer, Nestro sources premium brands — JSW, JK, ACC, Ultratech cement and more — with admin-verified rates, 50/50 payment security, and OTP-confirmed delivery on every order.";
export const CONSTRUCTION_MATERIALS_ASSURANCES = [
  "Official admin rate quotes within 5 minutes",
  "50% advance before dispatch · 50% after verified delivery",
  "OTP-secured delivery confirmation on every order",
  "Transparent pricing with no hidden site charges",
] as const;

export const LAUNCH_NOTIFY_MESSAGES = {
  liveBadge: "Now live in Patna",
  expandLink: "Not in Patna? Get notified when we launch in your city",
  panelTitle: "Coming to your city soon",
  panelBody:
    "Nestro is operational in Patna today. Share your city and mobile — we will notify you the moment we expand to your area.",
  submit: "Notify Me When We Launch",
  success: (city: string) =>
    `Thank you! We will notify you when Nestro launches in ${city}.`,
  comingSoonTitle: (city: string) => `Nestro is not in ${city} yet`,
  comingSoonBody:
    "Registration is open in Patna only for now. Leave your mobile and we will alert you when we launch in your city.",
  patnaOnlyRegister: "Please enter Patna to complete registration. Nestro is live in Patna only.",
  homepageTitle: "Check service availability in your city",
  homepageSubtitle: "See if Nestro home services and construction materials are available where you live.",
  homepageLiveTitle: "Great news — Nestro is live in Patna!",
  homepageLiveBody:
    "Book verified professionals and construction materials with official quotes, OTP-verified delivery, and transparent pricing.",
  homepageComingSoonTitle: (city: string) => `Nestro is coming soon to ${city}`,
  homepageComingSoonBody:
    "We are expanding city by city. Leave your details below and we will notify you on WhatsApp the moment Nestro launches in your area.",
  homepageSuccess: (city: string) =>
    `You're all set! We will notify you when Nestro launches in ${city}.`,
} as const;

/** @deprecated use LAUNCH_NOTIFY_MESSAGES */
export const CITY_GATE_MESSAGES = {
  cityLabel: "City / Service Area",
  cityPlaceholder: "Enter your city (e.g. Patna)",
  continue: "Continue",
  changeCity: "Change city",
  launchingSoonTitle: (city: string) => LAUNCH_NOTIFY_MESSAGES.comingSoonTitle(city),
  launchingSoonBody: LAUNCH_NOTIFY_MESSAGES.comingSoonBody,
  notifyMe: LAUNCH_NOTIFY_MESSAGES.submit,
  notifyDialogTitle: "Get Launch Notification",
  notifyDialogBody: LAUNCH_NOTIFY_MESSAGES.panelBody,
  notifySubmit: LAUNCH_NOTIFY_MESSAGES.submit,
  notifySuccess: LAUNCH_NOTIFY_MESSAGES.success("your city"),
  patnaOnlyRegister: LAUNCH_NOTIFY_MESSAGES.patnaOnlyRegister,
} as const;

export const SUPPORT_PHONE = "9999999999";
export const SUPPORT_EMAIL = "s@gmail.com";

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING_ADMIN_APPROVAL: "Submitted — Under Review",
  WORKER_ASSIGNED: "Approved — Professional Assigned",
  IN_PROGRESS: "Work In Progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  REJECTED: "Not Approved",
};

export const ORDER_STATUS_DESCRIPTIONS: Record<string, string> = {
  PENDING_ADMIN_APPROVAL:
    "Your service request has been received successfully. Our team is currently reviewing it.",
  WORKER_ASSIGNED:
    "A professional has been assigned. Share your site verification OTP with them when they arrive on site.",
  IN_PROGRESS:
    "Work is in progress. When the professional finishes, you will receive a completion OTP to confirm the job.",
  COMPLETED: "This service has been completed. Please rate your experience with the professional.",
  CANCELLED: "This service request was cancelled after on-site verification.",
  REJECTED: "This service request could not be approved at this time.",
};

export const GENDER_LABELS: Record<string, string> = {
  MALE: "Male",
  FEMALE: "Female",
};

export const CUSTOMER_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Active Account",
  PAUSED: "Account Paused",
  SUSPENDED: "Account Suspended",
};

export const CUSTOMER_STATUS_DESCRIPTIONS: Record<string, string> = {
  ACTIVE: "Your Nestro account is active. You can book services and manage your requests.",
  PAUSED:
    "Your Nestro account is temporarily paused by our admin team. Please contact support for assistance.",
  SUSPENDED:
    "Your Nestro account has been suspended. Please contact Nestro support for further assistance.",
};

export const WORKER_ID_PROOF_TYPES = [
  "Aadhaar Card",
  "PAN Card",
  "Voter ID",
  "Driving License",
] as const;

export const WORKER_STATUS_LABELS: Record<string, string> = {
  PENDING_APPROVAL: "Pending Admin Approval",
  APPROVED: "Approved — Active Professional",
  PAUSED: "Account Paused",
  REJECTED: "Registration Not Approved",
  SUSPENDED: "Account Suspended",
};

export const WORKER_STATUS_DESCRIPTIONS: Record<string, string> = {
  PENDING_APPROVAL:
    "Your Nestro Expert profile has been submitted. Our admin team is reviewing your details.",
  APPROVED: "Your Nestro Expert profile is approved. You are eligible for service assignments from Nestro.",
  PAUSED:
    "Your Nestro Expert account is temporarily paused by our admin team. Please contact support for assistance.",
  REJECTED: "Your registration could not be approved. Please contact support for assistance.",
  SUSPENDED: "Your account has been suspended. Please contact the Nestro support team.",
};

export const SERVICES = [
  {
    slug: "electrician",
    name: "Electrician",
    description: "Wiring, switches, MCB panels, and complete electrical work",
  },
  {
    slug: "plumber",
    name: "Plumber",
    description: "Pipe fitting, leak repair, and bathroom plumbing",
  },
  {
    slug: "home-builder",
    name: "Home Builder",
    description: "Full home construction and civil engineering services",
  },
  {
    slug: "house-plumber",
    name: "House Plumber",
    description: "Complete plumbing setup for new residential projects",
  },
  {
    slug: "tile-worker",
    name: "Tiling Specialist",
    description: "Professional floor and wall tiling services",
  },
  {
    slug: "painter",
    name: "Painter",
    description: "Interior and exterior painting services",
  },
  {
    slug: "putty-worker",
    name: "Putty & Surface Expert",
    description: "Wall putty, surface finishing, and smoothing",
  },
  {
    slug: "marble-installer",
    name: "Marble Installer",
    description: "Marble, granite, and stone flooring installation",
  },
] as const;

export const SUPPORT_CATEGORIES = [
  { value: "ORDER_RELATED", label: "Order Related Inquiry" },
  { value: "GENERAL_QUERY", label: "General Query" },
  { value: "WEBSITE_RELATED", label: "Website & Account Support" },
] as const;

export const SUPPORT_CATEGORY_LABELS: Record<string, string> = {
  ORDER_RELATED: "Order Related Inquiry",
  GENERAL_QUERY: "General Query",
  WEBSITE_RELATED: "Website & Account Support",
};

export const OPEN_ORDER_STATUSES = [
  "PENDING_ADMIN_APPROVAL",
  "WORKER_ASSIGNED",
  "IN_PROGRESS",
] as const;

export const MATERIAL_ORDER_STATUS_LABELS: Record<string, string> = {
  QUOTE_REQUESTED: "Quote Requested — Awaiting Rate",
  QUOTE_SENT: "Official Quote Ready — Review & Confirm",
  QUOTE_EXPIRED: "Quote Window Expired",
  ORDER_CONFIRMED: "Order Confirmed — Advance Payment Due",
  IN_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered — Balance & OTP Pending",
  COMPLETED: "Order Completed",
  REJECTED: "Quote Not Available",
  CANCELLED: "Cancelled",
};

export const MATERIAL_ORDER_STATUS_DESCRIPTIONS: Record<string, string> = {
  QUOTE_REQUESTED:
    "Your quote request is with our operations team. Your personalised rate quote will arrive within 5 minutes.",
  QUOTE_SENT:
    "Your official Nestro rate quote is ready. Review the amount and confirm to place your order.",
  QUOTE_EXPIRED:
    "The 5-minute quote window has passed. Please submit a new quote request or contact Nestro support.",
  ORDER_CONFIRMED:
    "Your order is confirmed. Please arrange 50% advance payment before material dispatch.",
  IN_DELIVERY:
    "Advance payment received. Your construction material is scheduled for delivery to your site.",
  DELIVERED:
    "Material delivered on site. Complete the remaining 50% payment and share your delivery OTP with our admin team.",
  COMPLETED:
    "Delivery verified and payment settled. Thank you for choosing Nestro Build Supply.",
  REJECTED: "This material quote could not be fulfilled at this time.",
  CANCELLED: "This material order was cancelled.",
};

export const CEMENT_BRANDS = [
  "JSW Cement",
  "JK Cement",
  "ACC Super Cement",
  "ACC Plain Cement",
  "Ultratech Cement",
] as const;

export type CementBrand = (typeof CEMENT_BRANDS)[number];

export const OPEN_MATERIAL_ORDER_STATUSES = [
  "QUOTE_REQUESTED",
  "QUOTE_SENT",
  "ORDER_CONFIRMED",
  "IN_DELIVERY",
  "DELIVERED",
] as const;

export const SUPPORT_STATUS_LABELS: Record<string, string> = {
  OPEN: "Awaiting Admin Response",
  AWAITING_CUSTOMER: "Response Received",
  AWAITING_ADMIN: "Reopened — Awaiting Admin",
  PENDING_RATING: "Rate Your Experience",
  CLOSED: "Closed",
};
