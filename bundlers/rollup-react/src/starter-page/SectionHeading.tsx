interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  text: string;
}

export function SectionHeading({ eyebrow, title, text }: SectionHeadingProps) {
  return (
    <div className="zw-head">
      <p className="zw-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}
