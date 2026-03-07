import Link from "next/link";

// This interface defines the props that can be accepted into the Header (right most content)
interface HeaderProps {
  title?: string;
  titleColor: string;
  headerColor: string;
  rightContent? : React.ReactNode;
  homeHref?: string;
}

export default function Header({title, titleColor, headerColor, rightContent, homeHref}: HeaderProps) {
  const titleContent = (
    <div className="text-h1 leading-none" style={{ color: titleColor }}>{title || "LexShareWare"}</div>
  );

  return (
    <header className={`flex justify-between items-center px-8 py-4 w-screen relative z-50`}
            style={{ 
              backgroundColor: headerColor,
              boxShadow: '0 2px 6px 0 rgba(30, 30, 30, 0.20)'
            }}>
      {homeHref ? (
        <Link href={homeHref} className="hover:opacity-80 transition-opacity cursor-pointer">
          {titleContent}
        </Link>
      ) : (
        titleContent
      )}
      <div className="flex gap-8 flex-1 items-center justify-between">{rightContent}</div>
    </header>
  );
}
