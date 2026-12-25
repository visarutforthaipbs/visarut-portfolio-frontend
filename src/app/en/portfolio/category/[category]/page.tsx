import { CategoryView, categoryMetadata, categoryStaticParams } from "@/views/categoryPage";

type Props = { params: Promise<{ category: string }> };

export const generateStaticParams = categoryStaticParams;
export const generateMetadata = async ({ params }: Props) => categoryMetadata((await params).category, "en");

export default async function Page({ params }: Props) {
  return <CategoryView category={(await params).category} locale="en" />;
}
