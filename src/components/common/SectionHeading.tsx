interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description
}: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <div className="section-heading-top">
        <p className="eyebrow">{eyebrow}</p>
        <span className="section-heading-line" />
      </div>
      <h2>{title}</h2>
      <p className="section-description">{description}</p>
    </div>
  );
}
