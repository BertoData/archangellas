import { useEffect, useState } from "react";
import { fetchRecommendations } from "../services/recommendationService";
import { ShoeRecommendation } from "../types/shoe";

interface UseRecommendationState {
  data: ShoeRecommendation[];
  loading: boolean;
  error: string | null;
}

export function useRecommendations() {
  const [state, setState] = useState<UseRecommendationState>({
    data: [],
    loading: true,
    error: null
  });

  useEffect(() => {
    let active = true;

    fetchRecommendations()
      .then((data) => {
        if (active) {
          setState({ data, loading: false, error: null });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            data: [],
            loading: false,
            error:
              error instanceof Error
                ? error.message
                : "Unable to load recommendations."
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
