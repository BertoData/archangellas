import { ShoeRecommendation } from "../../types/shoe";

export function ShoeCard({
  shoe,
  featured = false
}: {
  shoe: ShoeRecommendation;
  featured?: boolean;
}) {
  return (
    <article className={featured ? "shoe-card shoe-card-featured" : "shoe-card"}>
      <div className="shoe-card-header">
        <div>
          <p className="eyebrow">{shoe.brand}</p>
          <h3>{shoe.name}</h3>
        </div>
        <div className="shoe-card-badges">
          {featured ? <div className="feature-badge">Top Match</div> : null}
          <div className="match-badge">{shoe.matchScore}% match</div>
        </div>
      </div>
      <p className="shoe-reason">{shoe.reason}</p>
      <div className="shoe-spec-grid">
        <div>
          <span>Support</span>
          <strong>{shoe.supportType}</strong>
        </div>
        <div>
          <span>Cushioning</span>
          <strong>{shoe.cushioningLevel}</strong>
        </div>
        <div>
          <span>Heel drop</span>
          <strong>{shoe.heelDrop}</strong>
        </div>
        <div>
          <span>Surface</span>
          <strong>{shoe.surfaceType}</strong>
        </div>
        <div>
          <span>Widths</span>
          <strong>{shoe.widthOptions.join(", ")}</strong>
        </div>
      </div>
      <div className="pill-row">
        {shoe.highlights.map((highlight) => (
          <span key={highlight} className="pill">
            {highlight}
          </span>
        ))}
      </div>
    </article>
  );
}
