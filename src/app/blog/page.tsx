import { BlogIndexView, blogMetadata } from "@/views/blogIndex";

export const metadata = blogMetadata("th");

export default function Page() {
  return <BlogIndexView locale="th" />;
}
