import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function offsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${day}`;
}

async function main() {
  console.log("Seeding Mahaal SYNDICATE database...");

  // 1. Site Settings Singleton
  await prisma.siteSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      brandName: "Mahaal SYNDICATE",
      brandTagline: "Precision Automotive Detailing Studio",
      phone: "+91 6230602387",
      whatsappNumber: "916230602387",
      email: "concierge@Mahaalsyndicate.com",
      addressLine1: "Unit 14, Obsidian Trade Park, 100 Feet Road",
      addressLine2: "Indiranagar, Bengaluru",
      cityStatePin: "Karnataka 560038",
      mapsEmbedUrl:
        "https://www.openstreetmap.org/export/embed.html?bbox=77.6300%2C12.9640%2C77.6520%2C12.9820&layer=mapnik&marker=12.9716%2C77.6412",
      mapsLinkUrl: "https://maps.google.com/?q=100+Feet+Road+Indiranagar+Bengaluru",
      businessHours: "Mon – Sun: 08:30 AM – 08:30 PM",
      currencyCode: "INR",
      currencySymbol: "₹",
      instagramUrl: "https://instagram.com/Mahaalsyndicate",
      youtubeUrl: "https://youtube.com/@Mahaalsyndicate",
      facebookUrl: "https://facebook.com/Mahaalsyndicate",
      seoTitle: "Mahaal SYNDICATE — Premium Car Wash & Automotive Detailing Studio",
      seoDescription:
        "Precision car wash, deep interior detailing, paint correction, and ceramic coating studio. Book your detailing bay online in seconds.",
    },
  });

  // 2. Admin User
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@Mahaalsyndicate.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Mahaal@2026!";
  const adminName = process.env.ADMIN_NAME || "Arjun Mahaal";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash,
      role: "ADMIN",
    },
  });

  // 3. All 10 Core Services
  const servicesData = [
    {
      slug: "basic-car-wash",
      name: "Basic Car Wash",
      shortDescription: "Precision maintenance wash with pH-neutral shampoo, microfiber dry, and tyre dressing.",
      description:
        "Our express studio maintenance wash is engineered for spotless daily drivers. Using RO-filtered water, pH-neutral foam pre-rinse, plush dual-bucket microfiber contact wash, and satin tyre conditioning, your vehicle leaves clean and swirl-free in under 45 minutes.",
      category: "WASH",
      imageUrl: "/images/hero-sedan.jpg",
      durationMinutes: 40,
      highlights: [
        "RO-filtered pressure pre-rinse",
        "pH-neutral two-bucket hand wash",
        "Alloy wheel face & tyre cleaning",
        "Streak-free exterior glass finish",
        "Plush microfiber towel dry",
      ],
      priceHatchback: 499,
      priceSedan: 599,
      priceSuv: 749,
      priceLuxury: 999,
      isFeatured: false,
      sortOrder: 1,
    },
    {
      slug: "exterior-wash",
      name: "Exterior Wash",
      shortDescription: "Deep wheel-well flush, bug & tar removal, spotless glass, and hydrophobic spray sealant.",
      description:
        "A dedicated exterior decontamination wash targeting brake dust, road grime, bug splatter, and lower rocker film. We treat every panel with gentle citrus pre-wash before sealing the finish with a slick hydrophobic gloss topper.",
      category: "WASH",
      imageUrl: "/images/wheel-detailing.jpg",
      durationMinutes: 50,
      highlights: [
        "Citrus pre-wash & bug/tar treatment",
        "Deep wheel barrel & caliper brush clean",
        "Wheel arch & exhaust tip detailing",
        "Hydrophobic quick-sealant topper",
        "Satin UV tyre dressing",
      ],
      priceHatchback: 599,
      priceSedan: 749,
      priceSuv: 899,
      priceLuxury: 1299,
      isFeatured: false,
      sortOrder: 2,
    },
    {
      slug: "interior-cleaning",
      name: "Interior Cleaning",
      shortDescription: "Complete cabin vacuum, dashboard sanitization, vent dusting, and crisp glass clarity.",
      description:
        "Restore calm and hygiene inside your cockpit. We thoroughly vacuum carpets, seat seams, and boot areas, gently brush switches and air vents, wipe leather and matte trim with pH-balanced anti-static cleaners, and finish with crystal-clear interior glass.",
      category: "INTERIOR",
      imageUrl: "/images/interior-detailing.jpg",
      durationMinutes: 60,
      highlights: [
        "Compressed air blowout of crevices",
        "HEPA cabin & boot vacuuming",
        "Dash, console & door panel sanitization",
        "Air-vent & switchgear boar-hair brushing",
        "OEM matte UV trim protection",
      ],
      priceHatchback: 699,
      priceSedan: 849,
      priceSuv: 1099,
      priceLuxury: 1499,
      isFeatured: false,
      sortOrder: 3,
    },
    {
      slug: "foam-wash",
      name: "Foam Wash",
      shortDescription: "Dense snow-foam blanket dwell, contactless grime lift, and signature glossy finish.",
      description:
        "Our signature snow-foam bath blankets every millimeter of paintwork in high-density alkaline-safe lather to encapsulate abrasive grit before a single wash mitt touches your clear coat — dramatically reducing micro-marring and leaving a wet-look shine.",
      category: "WASH",
      imageUrl: "/images/foam-wash.jpg",
      durationMinutes: 60,
      highlights: [
        "Thick high-dwell snow foam cannon bath",
        "Soft brush cleaning of badges & window seals",
        "Safe two-bucket microfiber contact wash",
        "Door jamb & fuel-cap wipe-down",
        "Quick gloss spray wax & tyre satin finish",
      ],
      priceHatchback: 799,
      priceSedan: 949,
      priceSuv: 1199,
      priceLuxury: 1599,
      isFeatured: true,
      sortOrder: 4,
    },
    {
      slug: "premium-wash",
      name: "Premium Wash",
      shortDescription: "Full snow-foam exterior wash paired with complete interior vacuum, mats, and SiO2 gloss.",
      description:
        "The studio favorite for weekly and bi-weekly upkeep. Combines our full Foam Wash exterior treatment with thorough interior cabin cleaning, steam-refreshed mats, deep wheel detailing, and a 30-day SiO2 spray sealant.",
      category: "WASH",
      imageUrl: "/images/studio-wide.jpg",
      durationMinutes: 90,
      highlights: [
        "Snow-foam exterior wash + wheel brush clean",
        "Complete cabin vacuum & trim sanitization",
        "All-weather & carpet mat deep clean",
        "30-day SiO2 hydrophobic paint topper",
        "Signature cabin fragrance mist",
      ],
      priceHatchback: 1199,
      priceSedan: 1499,
      priceSuv: 1899,
      priceLuxury: 2499,
      isFeatured: true,
      sortOrder: 5,
    },
    {
      slug: "deep-interior-cleaning",
      name: "Deep Interior Cleaning",
      shortDescription: "Hot-water extraction, dry steam sanitization, leather nourishment, and odour neutralization.",
      description:
        "A surgical interior restoration for heavily used or luxury cabins. We use dry-vapor steam on vents and touchpoints, extract embedded stains from carpets and upholstery, gently foam-clean perforated leather, and apply breathable matte conditioning.",
      category: "INTERIOR",
      imageUrl: "/images/interior-detailing.jpg",
      durationMinutes: 180,
      highlights: [
        "Dry-vapor steam sanitization throughout",
        "Hot-water carpet & fabric stain extraction",
        "Deep leather pore clean & matte conditioning",
        "Headliner, seat belt & pillar detailing",
        "Ozone odour neutralization cycle",
      ],
      priceHatchback: 2499,
      priceSedan: 2999,
      priceSuv: 3799,
      priceLuxury: 4999,
      isFeatured: true,
      sortOrder: 6,
    },
    {
      slug: "full-car-detailing",
      name: "Full Car Detailing",
      shortDescription: "Multi-stage decontamination, single-stage gloss polish, wheel restoration, and cabin reset.",
      description:
        "Our flagship transformation inside our LED-lit inspection bays. Includes iron & clay-bar decontamination, single-stage machine polishing to revive deep optical clarity, exterior trim restoration, deep interior cleaning, and a 6-month polymer sealant.",
      category: "DETAILING",
      imageUrl: "/images/machine-polishing.jpg",
      durationMinutes: 360,
      highlights: [
        "Chemical iron & clay-bar paint decontamination",
        "Single-stage DA machine gloss enhancement",
        "Complete deep interior clean & conditioning",
        "Wheel barrel, brake caliper & arch detailing",
        "6-month high-gloss polymer paint sealant",
      ],
      priceHatchback: 5499,
      priceSedan: 6499,
      priceSuv: 7999,
      priceLuxury: 10999,
      isFeatured: true,
      sortOrder: 7,
    },
    {
      slug: "interior-exterior-detailing",
      name: "Interior & Exterior Detailing",
      shortDescription: "Bumper-to-bumper showroom rejuvenation covering paint correction, glass, wheels, and cabin.",
      description:
        "Designed for owners preparing for delivery, weekend drives, or long-term preservation. Pairs two-stage swirl-reduction polishing on exterior panels with complete leather, Alcantara, and trim restoration inside the cabin.",
      category: "DETAILING",
      imageUrl: "/images/after-suv.jpg",
      durationMinutes: 420,
      highlights: [
        "Two-stage swirl & oxidation correction",
        "Full steam interior & leather restoration",
        "Glass mineral-spot removal & rain repellent",
        "Chrome, exhaust & black trim revival",
        "High-durability SiO2 paint sealant",
      ],
      priceHatchback: 7499,
      priceSedan: 8999,
      priceSuv: 10999,
      priceLuxury: 14999,
      isFeatured: true,
      sortOrder: 8,
    },
    {
      slug: "engine-cleaning",
      name: "Engine Cleaning",
      shortDescription: "Sensor-safe steam degreasing and dry satin OEM dressing for spotless engine bays.",
      description:
        "Executed safely around sensitive ECUs, alternators, and intakes. We mask electrical connectors, dissolve built-up oil mist with citrus degreaser and low-pressure steam, gently agitate tight channels, and dress plastics with a non-greasy anti-static satin finish.",
      category: "DETAILING",
      imageUrl: "/images/engine-bay.jpg",
      durationMinutes: 75,
      highlights: [
        "Sensitive electronics & intake masking",
        "Citrus degreasing & controlled steam rinse",
        "Boar-hair brush agitation of hoses & covers",
        "Forced warm-air crevice drying",
        "Non-sticky OEM satin plastic dressing",
      ],
      priceHatchback: 1199,
      priceSedan: 1499,
      priceSuv: 1799,
      priceLuxury: 2499,
      isFeatured: false,
      sortOrder: 9,
    },
    {
      slug: "ceramic-coating",
      name: "Ceramic Coating",
      shortDescription: "9H multi-layer SiO2 nano-ceramic armour with mirror gloss, UV defence, and hydrophobicity.",
      description:
        "Maximum long-term surface protection applied inside a temperature-controlled dust-free bay. Following thorough decontamination and multi-stage paint correction, we apply dual-layer 9H nano-ceramic coating cured under IR lamps for extreme gloss, self-cleaning water beading, and years of chemical & UV resistance.",
      category: "PROTECTION",
      imageUrl: "/images/ceramic-coating.jpg",
      durationMinutes: 720,
      highlights: [
        "Multi-stage paint correction & inspection",
        "Dual-layer 9H nano-ceramic paint coating",
        "IR-lamp controlled bay curing process",
        "Extreme hydrophobic beading & UV shielding",
        "3-year warranty & annual inspection card",
      ],
      priceHatchback: 18999,
      priceSedan: 23999,
      priceSuv: 28999,
      priceLuxury: 38999,
      isFeatured: true,
      sortOrder: 10,
    },
  ];

  const servicesBySlug = new Map<string, { id: string; name: string; priceHatchback: number; priceSedan: number; priceSuv: number; priceLuxury: number }>();

  for (const s of servicesData) {
    const record = await prisma.service.upsert({
      where: { slug: s.slug },
      update: {},
      create: {
        slug: s.slug,
        name: s.name,
        shortDescription: s.shortDescription,
        description: s.description,
        category: s.category,
        imageUrl: s.imageUrl,
        durationMinutes: s.durationMinutes,
        highlights: JSON.stringify(s.highlights),
        priceHatchback: s.priceHatchback,
        priceSedan: s.priceSedan,
        priceSuv: s.priceSuv,
        priceLuxury: s.priceLuxury,
        isFeatured: s.isFeatured,
        isActive: true,
        sortOrder: s.sortOrder,
      },
    });
    servicesBySlug.set(s.slug, record);
  }

  // 4. Time Slots (2 bays per slot)
  const slotsData = [
    { label: "09:00 AM", startTime: "09:00", endTime: "10:30", capacity: 2, sortOrder: 1 },
    { label: "10:30 AM", startTime: "10:30", endTime: "12:00", capacity: 2, sortOrder: 2 },
    { label: "12:00 PM", startTime: "12:00", endTime: "13:30", capacity: 2, sortOrder: 3 },
    { label: "02:00 PM", startTime: "14:00", endTime: "15:30", capacity: 2, sortOrder: 4 },
    { label: "03:30 PM", startTime: "15:30", endTime: "17:00", capacity: 2, sortOrder: 5 },
    { label: "05:00 PM", startTime: "17:00", endTime: "18:30", capacity: 2, sortOrder: 6 },
    { label: "06:30 PM", startTime: "18:30", endTime: "20:00", capacity: 2, sortOrder: 7 },
  ];

  const slotList = [];
  for (const sl of slotsData) {
    const record = await prisma.timeSlot.upsert({
      where: { startTime: sl.startTime },
      update: {},
      create: {
        label: sl.label,
        startTime: sl.startTime,
        endTime: sl.endTime,
        capacity: sl.capacity,
        isActive: true,
        sortOrder: sl.sortOrder,
      },
    });
    slotList.push(record);
  }

  // 5. Gallery Items (idempotent check)
  const galleryCount = await prisma.galleryItem.count();
  if (galleryCount === 0) {
    await prisma.galleryItem.createMany({
      data: [
        {
          title: "SUV Exterior Restoration & Mirror Finish",
          caption: "Full decontamination, two-stage machine polish, and ceramic seal transforming heavy road grime into obsidian depth.",
          category: "BEFORE_AFTER",
          mediaType: "BEFORE_AFTER",
          imageUrl: "/images/before-suv.jpg",
          afterImageUrl: "/images/after-suv.jpg",
          vehicleLabel: "Range Rover Vogue • Obsidian Black",
          isFeatured: true,
          sortOrder: 1,
        },
        {
          title: "9H Nano-Ceramic Application",
          caption: "Precision cross-hatch ceramic layering under calibrated LED inspection panels.",
          category: "DETAILING",
          mediaType: "IMAGE",
          imageUrl: "/images/ceramic-coating.jpg",
          vehicleLabel: "Sports Coupe • Jet Black",
          isFeatured: true,
          sortOrder: 2,
        },
        {
          title: "High-Dwell Snow Foam Bath",
          caption: "Contactless grit encapsulation before dual-bucket microfiber wash.",
          category: "DETAILING",
          mediaType: "IMAGE",
          imageUrl: "/images/foam-wash.jpg",
          vehicleLabel: "Luxury SUV • Graphite Metallic",
          isFeatured: true,
          sortOrder: 3,
        },
        {
          title: "Two-Stage Machine Paint Correction",
          caption: "Removing wash swirls and haze for distortion-free overhead LED reflections.",
          category: "DETAILING",
          mediaType: "IMAGE",
          imageUrl: "/images/machine-polishing.jpg",
          vehicleLabel: "Performance Coupe • Gunmetal",
          isFeatured: true,
          sortOrder: 4,
        },
        {
          title: "Bespoke Cabin Deep Clean",
          caption: "Perforated leather nourishment, carbon trim care, and OEM matte restoration.",
          category: "DETAILING",
          mediaType: "IMAGE",
          imageUrl: "/images/interior-detailing.jpg",
          vehicleLabel: "Grand Tourer • Black Leather",
          isFeatured: true,
          sortOrder: 5,
        },
        {
          title: "Forged Wheel & Caliper Detailing",
          caption: "Boar-hair brush agitation clearing embedded iron dust around ceramic brakes.",
          category: "DETAILING",
          mediaType: "IMAGE",
          imageUrl: "/images/wheel-detailing.jpg",
          vehicleLabel: "Track Edition • Electric Blue Caliper",
          isFeatured: false,
          sortOrder: 6,
        },
        {
          title: "Carbon Engine Bay Steam Detail",
          caption: "Sensor-safe steam degreasing and anti-static satin dressing.",
          category: "STUDIO",
          mediaType: "IMAGE",
          imageUrl: "/images/engine-bay.jpg",
          vehicleLabel: "Mid-Engine Coupe • Carbon Bay",
          isFeatured: false,
          sortOrder: 7,
        },
        {
          title: "Studio Walk-Through & Dual Bays",
          caption: "Step inside our climate-controlled dual-bay detailing facility illuminated by daylight-calibrated LEDs. Link a YouTube or MP4 studio reel in Admin → Gallery to play video inline.",
          category: "VIDEO",
          mediaType: "VIDEO",
          imageUrl: "/images/studio-wide.jpg",
          videoUrl: null,
          vehicleLabel: "Mahaal SYNDICATE Flagship Studio",
          isFeatured: true,
          sortOrder: 8,
        },
      ],
    });
  }

  // 6. Testimonials
  const testimonialCount = await prisma.testimonial.count();
  if (testimonialCount === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          customerName: "Rohan Deshmukh",
          vehicle: "Porsche Panamera",
          serviceName: "Ceramic Coating",
          rating: 5,
          quote:
            "Easily the cleanest detailing studio I have visited. Every swirl on my black paint vanished under their inspection lamps, and the ceramic finish still sheds monsoon rain like glass.",
          sortOrder: 1,
        },
        {
          customerName: "Ananya Krishnan",
          vehicle: "Mercedes-Benz GLC",
          serviceName: "Deep Interior Cleaning",
          rating: 5,
          quote:
            "My beige leather seats and carpets looked brand new again without any greasy shine or harsh chemical smell. Booking a slot online took literally thirty seconds.",
          sortOrder: 2,
        },
        {
          customerName: "Vikramaditya Nair",
          vehicle: "Land Rover Defender",
          serviceName: "Full Car Detailing",
          rating: 5,
          quote:
            "Brought my Defender straight back from a muddy Coorg trail. Their before-and-after wheel arches, underbody, and glossy finish completely blew me away.",
          sortOrder: 3,
        },
        {
          customerName: "Meera Kapoor",
          vehicle: "Volkswagen Virtus GT",
          serviceName: "Premium Wash",
          rating: 5,
          quote:
            "Zero waiting around because the time slot system actually works. Live tracking showed exactly when my car moved into the wash bay and when it was ready for pickup.",
          sortOrder: 4,
        },
        {
          customerName: "Siddharth Rao",
          vehicle: "BMW M340i",
          serviceName: "Interior & Exterior Detailing",
          rating: 5,
          quote:
            "They pay obsessive attention to brake calipers, exhaust tips, and tight trim seams that regular car washes never touch. Worth every single rupee.",
          sortOrder: 5,
        },
        {
          customerName: "Priya Menon",
          vehicle: "Hyundai i20 N Line",
          serviceName: "Foam Wash",
          rating: 4,
          quote:
            "Super respectful team and genuinely fair pricing for hatchbacks. Even for a foam wash they take their time drying badges and mirrors properly.",
          sortOrder: 6,
        },
      ],
    });
  }

  // 7. FAQs
  const faqCount = await prisma.faqItem.count();
  if (faqCount === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          question: "How long does a car wash or full detailing service take?",
          answer:
            "Maintenance services like Basic Wash and Foam Wash take 40–60 minutes. Premium Wash averages 90 minutes, Deep Interior Cleaning takes around 3 hours, Full Detailing requires 6–7 hours, and Ceramic Coating is typically an overnight 12–24 hour bay cure for optimal durability.",
          sortOrder: 1,
        },
        {
          question: "Do I need to pay online while booking my slot?",
          answer:
            "No upfront payment is required to reserve your detailing bay. Confirm your preferred time slot online in seconds, receive your unique Booking ID, and pay seamlessly at the studio via UPI, card, or cash after inspecting your finished vehicle.",
          sortOrder: 2,
        },
        {
          question: "Why does pricing vary between Hatchback, Sedan, SUV, and Luxury cars?",
          answer:
            "Vehicle size, panel geometry, cabin surface area, and paint softness directly determine product volume, correction steps, and technician time. Luxury finishes also receive dedicated ultra-soft microfiber kits and calibrated inspection passes.",
          sortOrder: 3,
        },
        {
          question: "How can I track the live status of my car?",
          answer:
            "Use the Track Booking page with your unique Booking ID (e.g., MS-2612-K8P4) and registered mobile number to see live progress — from Pending and Confirmed to Vehicle Received, Washing in Progress, and Completed.",
          sortOrder: 4,
        },
        {
          question: "Are your products safe for matte paint, PPF, and ceramic-coated cars?",
          answer:
            "Yes. We stock dedicated pH-neutral, gloss-free shampoos specifically formulated for PPF, vinyl wraps, matte finishes, and existing ceramic coatings. Simply mention your coating or wrap in the booking notes.",
          sortOrder: 5,
        },
        {
          question: "Can I reschedule or cancel my appointment?",
          answer:
            "Yes. Message us on WhatsApp with your Booking ID at least 2 hours before your slot time and our concierge will happily move your reservation to the next available bay.",
          sortOrder: 6,
        },
      ],
    });
  }

  // 8. Sample Bookings (realistic KPIs & analytics across past 30 days, today & upcoming)
  const bookingCount = await prisma.booking.count();
  if (bookingCount === 0) {
    const sampleBookings: Array<{
      code: string;
      name: string;
      mobile: string;
      brand: string;
      model: string;
      type: "HATCHBACK" | "SEDAN" | "SUV" | "LUXURY";
      slug: string;
      dayOffset: number;
      slotIdx: number;
      status: string;
      notes?: string;
    }> = [
        { code: "MS-2611-P4A2", name: "Karthik Subramanian", mobile: "9845011223", brand: "Mercedes-Benz", model: "E-Class", type: "LUXURY", slug: "ceramic-coating", dayOffset: -19, slotIdx: 0, status: "COMPLETED" },
        { code: "MS-2611-M7C9", name: "Divya Iyer", mobile: "9845011224", brand: "Hyundai", model: "Creta", type: "SUV", slug: "premium-wash", dayOffset: -16, slotIdx: 1, status: "COMPLETED" },
        { code: "MS-2611-K2R8", name: "Aravind Shetty", mobile: "9845011225", brand: "Volkswagen", model: "Polo GT", type: "HATCHBACK", slug: "full-car-detailing", dayOffset: -14, slotIdx: 2, status: "COMPLETED" },
        { code: "MS-2611-Q9T1", name: "Neha Malhotra", mobile: "9845011226", brand: "BMW", model: "X5", type: "LUXURY", slug: "interior-exterior-detailing", dayOffset: -12, slotIdx: 0, status: "COMPLETED" },
        { code: "MS-2611-V5J3", name: "Raghavendra Kulkarni", mobile: "9845011227", brand: "Honda", model: "City", type: "SEDAN", slug: "deep-interior-cleaning", dayOffset: -10, slotIdx: 3, status: "COMPLETED" },
        { code: "MS-2612-B3W6", name: "Sanya Verma", mobile: "9845011228", brand: "Toyota", model: "Fortuner", type: "SUV", slug: "foam-wash", dayOffset: -8, slotIdx: 4, status: "COMPLETED" },
        { code: "MS-2612-D8N4", name: "Nikhil Joshi", mobile: "9845011229", brand: "Audi", model: "A4", type: "LUXURY", slug: "engine-cleaning", dayOffset: -6, slotIdx: 2, status: "COMPLETED" },
        { code: "MS-2612-H6F2", name: "Pooja Hegde", mobile: "9845011230", brand: "Maruti Suzuki", model: "Baleno", type: "HATCHBACK", slug: "basic-car-wash", dayOffset: -5, slotIdx: 1, status: "CANCELLED", notes: "Rescheduling for next week" },
        { code: "MS-2612-L4X7", name: "Aditya Chopra", mobile: "9845011231", brand: "Porsche", model: "Macan", type: "LUXURY", slug: "full-car-detailing", dayOffset: -4, slotIdx: 0, status: "COMPLETED" },
        { code: "MS-2612-E9G5", name: "Shreya Bhat", mobile: "9845011232", brand: "Skoda", model: "Slavia", type: "SEDAN", slug: "premium-wash", dayOffset: -3, slotIdx: 5, status: "COMPLETED" },
        { code: "MS-2612-R2Z1", name: "Manish Agarwal", mobile: "9845011233", brand: "Mahindra", model: "XUV700", type: "SUV", slug: "deep-interior-cleaning", dayOffset: -2, slotIdx: 1, status: "COMPLETED" },
        { code: "MS-2612-T7Y8", name: "Kavya Reddy", mobile: "9845011234", brand: "Volvo", model: "XC60", type: "LUXURY", slug: "ceramic-coating", dayOffset: -1, slotIdx: 0, status: "COMPLETED" },
        // Today's active pipeline
        { code: "MS-2612-A1K9", name: "Rohan Deshmukh", mobile: "9845022331", brand: "Porsche", model: "Panamera", type: "LUXURY", slug: "premium-wash", dayOffset: 0, slotIdx: 0, status: "COMPLETED", notes: "Existing ceramic coating — use pH neutral shampoo" },
        { code: "MS-2612-C5M3", name: "Varun Menon", mobile: "9845022332", brand: "Volkswagen", model: "Virtus GT", type: "SEDAN", slug: "foam-wash", dayOffset: 0, slotIdx: 1, status: "WASHING_IN_PROGRESS" },
        { code: "MS-2612-F8S2", name: "Ishita Rao", mobile: "9845022333", brand: "Land Rover", model: "Range Rover Velar", type: "LUXURY", slug: "interior-exterior-detailing", dayOffset: 0, slotIdx: 2, status: "VEHICLE_RECEIVED", notes: "Check tar spots near rear quarter panel" },
        { code: "MS-2612-J3P6", name: "Pranav Kamath", mobile: "9845022334", brand: "Hyundai", model: "i20", type: "HATCHBACK", slug: "interior-cleaning", dayOffset: 0, slotIdx: 4, status: "CONFIRMED" },
        { code: "MS-2612-N9V4", name: "Tarun Khanna", mobile: "9845022335", brand: "Toyota", model: "Hycross", type: "SUV", slug: "full-car-detailing", dayOffset: 0, slotIdx: 5, status: "PENDING", notes: "Please call 15 mins before delivery" },
        // Upcoming bookings
        { code: "MS-2612-W2D7", name: "Aarav Mehta", mobile: "9845033441", brand: "BMW", model: "330Li", type: "LUXURY", slug: "full-car-detailing", dayOffset: 1, slotIdx: 0, status: "CONFIRMED" },
        { code: "MS-2612-X6B1", name: "Simran Kaur", mobile: "9845033442", brand: "Kia", model: "Seltos", type: "SUV", slug: "exterior-wash", dayOffset: 1, slotIdx: 2, status: "PENDING" },
        { code: "MS-2612-Z4H9", name: "Deepak Krishnan", mobile: "9845033443", brand: "Honda", model: "Elevate", type: "SUV", slug: "ceramic-coating", dayOffset: 2, slotIdx: 1, status: "PENDING" },
      ];

    for (const item of sampleBookings) {
      const svc = servicesBySlug.get(item.slug);
      const slot = slotList[item.slotIdx] ?? slotList[0];
      if (!svc || !slot) continue;

      const price =
        item.type === "HATCHBACK"
          ? svc.priceHatchback
          : item.type === "SEDAN"
            ? svc.priceSedan
            : item.type === "SUV"
              ? svc.priceSuv
              : svc.priceLuxury;

      const customer = await prisma.customer.upsert({
        where: { mobile: item.mobile },
        update: { name: item.name },
        create: { name: item.name, mobile: item.mobile },
      });

      const bookingDate = offsetDate(item.dayOffset);
      const created = await prisma.booking.create({
        data: {
          bookingCode: item.code,
          customerId: customer.id,
          customerName: item.name,
          mobile: item.mobile,
          carBrand: item.brand,
          carModel: item.model,
          carType: item.type,
          serviceId: svc.id,
          serviceName: svc.name,
          servicePrice: price,
          bookingDate,
          timeSlotId: slot.id,
          timeSlotLabel: slot.label,
          notes: item.notes ?? null,
          status: item.status,
          source: "WEBSITE",
          createdAt: new Date(Date.now() + item.dayOffset * 86_400_000),
        },
      });

      if (item.status === "PENDING") {
        await prisma.adminNotification.create({
          data: {
            bookingId: created.id,
            title: `New Booking ${created.bookingCode}`,
            message: `${created.customerName} booked ${created.serviceName} for ${created.carBrand} ${created.carModel} on ${created.bookingDate} at ${created.timeSlotLabel}.`,
            isRead: false,
          },
        });
      }
    }
  }

  const { seedRbacAndExtensions } = await import("./seed-rbac");
  await seedRbacAndExtensions(prisma);

  console.log("Seed complete!");
  console.log(`Admin login: ${adminEmail}`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
