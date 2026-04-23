import Link from "next/link";

// This interface defines the props that can be accepted into the Header (right most content)
interface HeaderProps {
  title?: string;
  titleColor: string;
  headerColor: string;
  rightContent? : React.ReactNode;
  bottomContent?: React.ReactNode;
  homeHref?: string;
}

export default function Header({title, titleColor, headerColor, rightContent, bottomContent, homeHref}: HeaderProps) {
  const titleContent = (
    <div className="text-[34px] leading-none sm:text-h1" style={{ color: titleColor }}>
      {title || "LexShareWare"}
    </div>
  );

  return (
    <header className={`relative z-[80] flex w-full flex-col gap-3 overflow-visible px-4 py-4 sm:px-6 md:grid md:grid-cols-[auto_1fr_auto] md:items-center md:gap-8 lg:px-8`}
            style={{ 
              backgroundColor: headerColor,
              boxShadow: '0 2px 6px 0 rgba(30, 30, 30, 0.20)'
            }}>
      <div className="flex w-full items-center justify-between gap-3 md:contents">
        {homeHref ? (
          <Link href={homeHref} className="shrink-0 cursor-pointer transition-opacity hover:opacity-80 md:col-start-1 md:row-start-1 md:justify-self-start">
            {titleContent}
          </Link>
        ) : (
          <div className="shrink-0 md:col-start-1 md:row-start-1 md:justify-self-start">{titleContent}</div>
        )}

        <div className="shrink-0 md:col-start-3 md:row-start-1 md:justify-self-end">
          {rightContent}
        </div>
      </div>

      {bottomContent ? (
        <div className="flex w-full items-center justify-center md:col-start-2 md:row-start-1 md:min-w-0 md:w-auto md:justify-self-center">
          {bottomContent}
        </div>
      ) : null}
    </header>
  );
}
