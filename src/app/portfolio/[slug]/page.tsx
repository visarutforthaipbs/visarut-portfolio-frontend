import { PortfolioDetailView, portfolioMetadata, portfolioStaticParams } from "@/views/portfolioDetail";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => portfolioStaticParams("th");
export const generateMetadata = async ({ params }: Props) => portfolioMetadata((await params).slug, "th");

export default async function Page({ params }: Props) {
  return <PortfolioDetailView slug={(await params).slug} locale="th" />;
}
