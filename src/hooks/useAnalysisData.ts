import { useEffect, useState } from "react";
import { fetchPressureAnalysis } from "../services/pressureService";
import { PressureAnalysis } from "../types/analysis";

interface UseAnalysisState {
  data: PressureAnalysis | null;
  loading: boolean;
  error: string | null;
}

export function useAnalysisData() {
  const [state, setState] = useState<UseAnalysisState>({
    data: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    let active = true;

    fetchPressureAnalysis()
      .then((data) => {
        if (active) {
          setState({ data, loading: false, error: null });
        }
      })
      .catch(() => {
        if (active) {
          setState({
            data: null,
            loading: false,
            error: "Unable to load pressure analysis."
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
