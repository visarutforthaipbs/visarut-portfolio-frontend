import { BlogPostView, blogPostMetadata, blogStaticParams } from "@/views/blogPost";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => blogStaticParams("th");
export const generateMetadata = async ({ params }: Props) => blogPostMetadata((await params).slug, "th");

export default async function Page({ params }: Props) {
  return <BlogPostView slug={(await params).slug} locale="th" />;
}
