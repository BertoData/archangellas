import { ErrorState } from "../components/common/ErrorState";
import { LoadingState } from "../components/common/LoadingState";
import { SectionHeading } from "../components/common/SectionHeading";
import { ShoeCard } from "../components/recommendations/ShoeCard";
import { useRecommendations } from "../hooks/useRecommendations";

export function RecommendationsPage() {
  const { data, loading, error } = useRecommendations();
  const [featured, ...remaining] = data;

  return (
    <div className="page">
      <section className="content-section">
        <SectionHeading
          eyebrow="Recommendations"
          title="Shoe recommendations driven by the latest pressure scan"
          description="This page now shows only database-backed recommendations returned from the Flask service."
        />
      </section>

      <section className="recommendation-banner">
        <div>
          <p className="eyebrow">Database source</p>
          <h3>Results come directly from the recommendation query, not the old mock catalog</h3>
        </div>
        <p>
          If no cards appear, run a scan first and verify the backend returned database matches for the current pressure profile.
        </p>
      </section>

      {loading ? <LoadingState label="Loading shoe matches..." /> : null}
      {error ? <ErrorState message={error} /> : null}

      {featured ? (
        <section className="featured-shoe-section">
          <SectionHeading
            eyebrow="Top Recommendation"
            title="Best current match from the recommendation engine"
            description="The leading result is highlighted first, followed by the rest of the database-ranked options."
          />
          <ShoeCard shoe={featured} featured />
        </section>
      ) : null}

      {remaining.length > 0 ? (
        <section className="content-section">
          <SectionHeading
            eyebrow="More Options"
            title="Additional ranked shoes"
            description="These results are still matched from the current scan profile, but with slightly broader fit criteria."
          />
          <section className="shoe-grid">
            {remaining.map((shoe) => (
              <ShoeCard key={shoe.id} shoe={shoe} />
            ))}
          </section>
        </section>
      ) : null}
    </div>
  );
}
