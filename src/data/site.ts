import talent1 from "@/assets/talent-1.jpg";
import talent2 from "@/assets/talent-2.jpg";
import talent3 from "@/assets/talent-3.jpg";
import talent4 from "@/assets/talent-4.jpg";
import portfolio1 from "@/assets/portfolio-1.jpg";
import portfolio2 from "@/assets/portfolio-2.jpg";
import portfolio3 from "@/assets/portfolio-3.jpg";

export const talentCategories = [
  "Gaming Influencers",
  "Fashion Influencers",
  "Lifestyle Creators",
  "Celebrities",
  "Photographers",
  "Videographers",
  "Event Managers",
];

export const talents = [
  {
    id: "aarav-mehta",
    name: "Aarav Mehta",
    category: "Gaming Influencers",
    image: talent3,
    followers: "1.2M",
    engagement: "8.4%",
    bio: "Top Telugu gaming creator known for high-energy live streams and esports coverage.",
    work: "Garena, BGMI, Krafton collaborations.",
    price: "₹85,000 / campaign",
  },
  {
    id: "ishita-rao",
    name: "Ishita Rao",
    category: "Fashion Influencers",
    image: talent2,
    followers: "640K",
    engagement: "11.2%",
    bio: "Hyderabad-based fashion editorial creator with a refined, premium aesthetic.",
    work: "Myntra, Nykaa Fashion, House of Masaba.",
    price: "₹1,20,000 / campaign",
  },
  {
    id: "rohan-das",
    name: "Rohan Das",
    category: "Lifestyle Creators",
    image: talent1,
    followers: "920K",
    engagement: "9.7%",
    bio: "Lifestyle, audio gear & travel storyteller covering South India in cinematic reels.",
    work: "Boat, Sony, MakeMyTrip features.",
    price: "₹95,000 / campaign",
  },
  {
    id: "priya-nair",
    name: "Priya Nair",
    category: "Celebrities",
    image: talent4,
    followers: "3.4M",
    engagement: "6.1%",
    bio: "Tollywood actress and brand ambassador with mass appeal across AP & Telangana.",
    work: "Tanishq, Pothys, Kalyan Jewellers.",
    price: "On request",
  },
];

export const services = [
  {
    title: "Influencer Marketing",
    description:
      "We connect brands with the right influencers to deliver authentic and high-performing campaigns.",
  },
  {
    title: "Celebrity Marketing",
    description: "Promote your brand with well-known personalities and increase credibility.",
  },
  {
    title: "Social Media Marketing",
    description: "Grow your brand across platforms with targeted content strategies.",
  },
  {
    title: "SEO Optimization",
    description: "Improve your website ranking and visibility on search engines.",
  },
  {
    title: "Meta Ads Campaigns",
    description: "Run high-converting paid ad campaigns on Facebook & Instagram for maximum ROI.",
  },
  {
    title: "Video Production & Editing",
    description: "Professional video creation for ads, reels, and full-scale campaigns.",
  },
  {
    title: "Event Management",
    description: "End-to-end event planning and execution with seamless influencer integration.",
  },
];

export const projects = [
  {
    id: "luxe-fashion-launch",
    title: "Luxe Fashion Launch",
    brand: "House of Veera",
    category: "Fashion",
    type: "Multi-creator Reel Campaign",
    description: "12 fashion creators, 4M+ reach in 7 days for a premium ethnic wear launch.",
    image: portfolio3,
  },
  {
    id: "telugu-gaming-blitz",
    title: "Telugu Gaming Blitz",
    brand: "PlayPro Gear",
    category: "Gaming",
    type: "Live Stream Sponsorship",
    description: "8 gaming creators, 220K concurrent viewers across two tournament weekends.",
    image: portfolio1,
  },
  {
    id: "monsoon-product-reveal",
    title: "Monsoon Product Reveal",
    brand: "Aurova Cosmetics",
    category: "Beauty",
    type: "Celebrity Endorsement + Event",
    description: "Tollywood-led product reveal event with 30+ press attendees and 6.2M impressions.",
    image: portfolio2,
  },
];
