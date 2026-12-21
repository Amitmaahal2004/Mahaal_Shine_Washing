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
    badgeClass: "bg-warning-soft text-warning-fg border-warning-border",
    dotClass: "bg-warning-dot",
    stepIndex: 0,
  },
  {
    value: "CONFIRMED",
    label: "Confirmed",
    description: "Detailing bay and time slot reserved for your vehicle.",
    badgeClass: "bg-accent-soft-strong text-accent-text border-accent-border",
    dotClass: "bg-accent",
    stepIndex: 1,
  },
  {
    value: "VEHICLE_RECEIVED",
    label: "Vehicle Received",
    description: "Your vehicle has been checked in and inspected.",
    badgeClass: "bg-info-soft text-info-fg border-info-border",
    dotClass: "bg-info-dot",
    stepIndex: 2,
  },
  {
    value: "WASHING_IN_PROGRESS",
    label: "Washing in Progress",
    description: "Technicians are actively detailing your vehicle.",
    badgeClass: "bg-progress-soft text-progress-fg border-progress-border",
    dotClass: "bg-progress-dot",
    stepIndex: 3,
  },
  {
    value: "COMPLETED",
    label: "Completed",
    description: "Quality inspection passed. Ready for handover.",
    badgeClass: "bg-success-soft text-success-fg border-success-border",
    dotClass: "bg-success-dot",
    stepIndex: 4,
  },
  {
    value: "CANCELLED",
    label: "Cancelled",
    description: "This booking has been cancelled.",
    badgeClass: "bg-danger-soft text-danger-fg border-danger-border",
    dotClass: "bg-danger-dot",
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
