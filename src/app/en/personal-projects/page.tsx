import PhotoForAirClient from "@/app/personal-projects/PhotoForAirClient";
import { generateSEO } from "@/lib/seo";

export const metadata = generateSEO({
  title: "#PHOTOFORAIR: changing photos for equal air",
  description:
    "A social campaign that sells the CNXPM2.5 photo preset to buy N95 masks for migrant workers in Chiang Mai during the PM2.5 haze crisis. Running since 2021.",
  url: "/personal-projects",
  image: "/image/pfa/facebook-thumnail.jpg",
  locale: "en",
});

export default function PersonalProjectsPage() {
  return <PhotoForAirClient />;
}
