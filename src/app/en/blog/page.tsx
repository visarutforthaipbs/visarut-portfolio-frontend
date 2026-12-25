import { BlogIndexView, blogMetadata } from "@/views/blogIndex";

export const metadata = blogMetadata("en");

export default function Page() {
  return <BlogIndexView locale="en" />;
}
