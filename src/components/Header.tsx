
<<<<<<< HEAD
interface HeaderProps {
  titleColor: string;
  headerColor: string;
  rightContent?: React.ReactNode;
}

export default function Header({ titleColor, headerColor, rightContent }: HeaderProps) {
  return (
    <header
      className="flex items-center justify-between p-4 shadow"
      style={{ backgroundColor: headerColor }}
    >
      <div
        className="font-bold"
        style={{ fontSize: 'var(--fs-nav)', color: titleColor }}
      >
        LexShareWare
      </div>
      <div className="flex gap-8">{rightContent}</div>
    </header>
  );
}
=======
// This interface defines the props that can be accepted into the Header (right most content)
interface HeaderProps {
  titleColor: string;
  headerColor: string;
  rightContent? : React.ReactNode;
}

export default function Header({titleColor, headerColor, rightContent}: HeaderProps) {
  return (
    <header className={`flex items-center justify-between p-4 shadow bg-[${headerColor}]`}>
      <div className={`font-bold`} style={{ fontSize: 'var(--fs-nav)', color: titleColor }}>LexShareWare</div>
      <div className="flex gap-8">{rightContent}</div>
    </header>
  );
}
>>>>>>> af71040 (Header and Footer)
