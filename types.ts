
export interface AdData {
  category: string | null;
  condition: 'new' | 'used' | 'refurbished' | null;
  brand: string | null;
  model: string | null;
  price: string | null;
  city: string | null;
  description: string | null;
}

export interface AnalysisResponse {
  data: AdData;
  missing_fields: string[];
  questions: string[];
}

export type AppStage = 'upload' | 'analyzing' | 'refining' | 'result';
