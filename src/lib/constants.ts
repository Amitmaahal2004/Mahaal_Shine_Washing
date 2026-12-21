export const CAR_TYPES = [
  { value: "HATCHBACK", label: "Hatchback", subtitle: "Polo, i20, Swift, Baleno" },
  { value: "SEDAN", label: "Sedan", subtitle: "Virtus, Civic, City, C-Class" },
  { value: "SUV", label: "SUV", subtitle: "Creta, Fortuner, XUV700, X5" },
  { value: "LUXURY", label: "Luxury", subtitle: "Porsche, Range Rover, AMG, S-Class" },
] as const;

export type CarType = (typeof CAR_TYPES)[number]["value"];

export const BOOKING_STATUSES = [
  {
    value: "PENDING",
    label: "Pending",
    description: "Booking received and awaiting bay confirmation.",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    dotClass: "bg-amber-400",
    stepIndex: 0,
  },
  {
    value: "CONFIRMED",
    label: "Confirmed",
    description: "Detailing bay and time slot reserved for your vehicle.",
    badgeClass: "bg-[#1677FF]/15 text-[#66A8FF] border-[#1677FF]/35",
    dotClass: "bg-[#1677FF]",
    stepIndex: 1,
  },
  {
    value: "VEHICLE_RECEIVED",
    label: "Vehicle Received",
    description: "Your vehicle has been checked in and inspected.",
    badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    dotClass: "bg-cyan-400",
    stepIndex: 2,
  },
  {
    value: "WASHING_IN_PROGRESS",
    label: "Washing in Progress",
    description: "Technicians are actively detailing your vehicle.",
    badgeClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    dotClass: "bg-indigo-400",
    stepIndex: 3,
  },
  {
    value: "COMPLETED",
    label: "Completed",
    description: "Quality inspection passed. Ready for handover.",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    dotClass: "bg-emerald-400",
    stepIndex: 4,
  },
  {
    value: "CANCELLED",
    label: "Cancelled",
    description: "This booking has been cancelled.",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    dotClass: "bg-rose-400",
    stepIndex: -1,
  },
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number]["value"];

export const STATUS_MAP: Record<string, (typeof BOOKING_STATUSES)[number]> =
  Object.fromEntries(BOOKING_STATUSES.map((s) => [s.value, s]));

export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = [
  "PENDING",
  "CONFIRMED",
  "VEHICLE_RECEIVED",
  "WASHING_IN_PROGRESS",
  "COMPLETED",
];

export const SERVICE_CATEGORIES = [
  { value: "ALL", label: "All Services" },
  { value: "WASH", label: "Signature Washes" },
  { value: "INTERIOR", label: "Interior Care" },
  { value: "DETAILING", label: "Full Detailing" },
  { value: "PROTECTION", label: "Protection" },
] as const;

export const GALLERY_CATEGORIES = [
  { value: "ALL", label: "All Work" },
  { value: "BEFORE_AFTER", label: "Before & After" },
  { value: "DETAILING", label: "Detailing" },
  { value: "STUDIO", label: "Studio" },
  { value: "VIDEO", label: "Reels & Videos" },
] as const;

export const POPULAR_CAR_BRANDS = [
  "Mercedes-Benz",
  "BMW",
  "Audi",
  "Porsche",
  "Land Rover",
  "Volvo",
  "Toyota",
  "Hyundai",
  "Honda",
  "Volkswagen",
  "Skoda",
  "Mahindra",
  "Tata",
  "Maruti Suzuki",
  "Kia",
  "MG",
];

export const DEFAULT_IMAGES = [
  "/images/hero-sedan.jpg",
  "/images/foam-wash.jpg",
  "/images/interior-detailing.jpg",
  "/images/ceramic-coating.jpg",
  "/images/machine-polishing.jpg",
  "/images/wheel-detailing.jpg",
  "/images/engine-bay.jpg",
  "/images/studio-wide.jpg",
  "/images/before-suv.jpg",
  "/images/after-suv.jpg",
];
