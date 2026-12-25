import { ContactView, contactMetadata } from "@/views/contact";

export const metadata = contactMetadata("th");

export default function Page() {
  return <ContactView locale="th" />;
}
