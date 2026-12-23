interface PageHeaderProps {
  title: string;
  lead?: React.ReactNode;
  /** Breadcrumb or back link shown above the title. */
  breadcrumb?: React.ReactNode;
}

/** One page-title block for every inner page: same width, left edge and type scale. */
export function PageHeader({ title, lead, breadcrumb }: PageHeaderProps) {
  return (
    <header className="max-w-6xl w-full mx-auto px-5 md:px-6 pt-8 md:pt-16 pb-6 md:pb-10">
      <div className="max-w-3xl flex flex-col gap-3 md:gap-4">
        {breadcrumb}
        <h1 className="text-[1.75rem] md:text-[2.5rem] font-bold text-content leading-[1.2] tracking-tight">
          {title}
        </h1>
        {lead && <p className="text-base md:text-lg text-muted leading-relaxed">{lead}</p>}
      </div>
    </header>
  );
}
