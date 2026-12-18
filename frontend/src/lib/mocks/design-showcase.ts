import type { ListingCardItem } from "@/components/ListingCard";
import type { PassportOwner } from "@/components/GarmentPassport";
import type { TimelineStep } from "@/components/StepTimeline";

/**
 * Flagged mock data for the /design style guide and component previews
 * until Modules 2–5 endpoints are connected.
 * Per AGENTS.md Rule 6: mock data lives only in src/lib/mocks and is flagged.
 */
export const IS_MOCK_DATA = true;

export const DESIGN_SHOWCASE_LISTINGS: ListingCardItem[] = [
  {
    id: "mock-linen-overshirt",
    title: "Olive Washed Linen Overshirt",
    size: "M",
    condition: "like_new",
    category: "tops",
    imageUrl: "/demo/linen-overshirt.jpg",
    imageAlt: "Olive washed linen overshirt laid flat on natural cream linen",
    highestBidOrStart: 28,
    acceptsBids: true,
    acceptsSwap: true,
    mutualMatch: true,
    aiChecked: true,
    likeCount: 14,
    liked: false,
    saved: true,
    sellerName: "Amara K.",
  },
  {
    id: "mock-camel-coat",
    title: "Tailored Wool Blend Trench Coat",
    size: "S",
    condition: "good",
    category: "outerwear",
    imageUrl: "/demo/wool-trench.jpg",
    imageAlt: "Camel wool blend double-breasted trench coat on a wooden hanger",
    highestBidOrStart: 64,
    acceptsBids: true,
    acceptsSwap: false,
    mutualMatch: false,
    aiChecked: true,
    likeCount: 31,
    liked: true,
    saved: false,
    sellerName: "Zara N.",
  },
  {
    id: "mock-selvedge-denim",
    title: "Raw Indigo Straight-Leg Denim",
    size: "30",
    condition: "good",
    category: "bottoms",
    imageUrl: "/demo/selvedge-denim.jpg",
    imageAlt: "Folded dark indigo selvedge denim trousers on warm stone surface",
    highestBidOrStart: null,
    acceptsBids: false,
    acceptsSwap: true,
    mutualMatch: false,
    aiChecked: false,
    likeCount: 9,
    liked: false,
    saved: false,
    sellerName: "Hamza R.",
  },
];

export const DESIGN_PASSPORT_OWNERS: PassportOwner[] = [
  {
    position: 1,
    ownerName: "Sana Tariq",
    city: "Lahore",
    acquiredAt: "Sep 2024",
    note: "Original owner — worn twice",
    isOriginal: true,
  },
  {
    position: 2,
    ownerName: "Amara Khan",
    city: "Karachi",
    acquiredAt: "Mar 2025",
    note: "Bid exchange #EX-104",
  },
  {
    position: 3,
    ownerName: "Nadia Malik",
    city: "Islamabad",
    acquiredAt: "Nov 2025",
    note: "Direct swap",
    isCurrent: true,
  },
];

export const DESIGN_EXCHANGE_STEPS: TimelineStep[] = [
  {
    id: "accepted",
    label: "Accepted",
    detail: "Bid locked in escrow (28 tokens)",
    status: "complete",
    timestamp: "12 Dec, 14:10",
  },
  {
    id: "handover",
    label: "Handover arranged",
    detail: "Seller confirmed parcel dispatch",
    status: "complete",
    timestamp: "13 Dec, 09:45",
  },
  {
    id: "confirmed",
    label: "Receipt confirmed",
    detail: "Waiting for buyer receipt confirmation",
    status: "current",
    timestamp: "Auto-confirms in 2d 4h",
  },
  {
    id: "return_window",
    label: "48h return window",
    detail: "Opens after both confirm handover",
    status: "upcoming",
  },
  {
    id: "released",
    label: "Tokens released",
    detail: "Escrow settles and passport stamps",
    status: "upcoming",
  },
];
