export interface PokemonCard {
  id: string;
  name: string;
  set: string;
  number: string;
  rarity: string;
  type: string;
  images: {
    front: string;
    back: string;
  };
}

export interface AnalysisResult {
  cardInfo: {
    name: string;
    set: string;
    number: string;
    rarity: string;
    description: string;
  };
  grading: {
    score: number; // 1-10
    centering: number;
    edges: number;
    corners: number;
    surface: number;
    explanation: string;
    potentialGrades: {
      grade: number;
      probability: number;
    }[];
  };
  valuation: {
    rawPrice: number;
    psa10Price: number;
    psa9Price: number;
    psa8Price: number;
    lastSoldEbay: number;
    lastSoldTCGPlayer: number;
    trend: 'up' | 'down' | 'stable';
    prediction: {
      week: number;
      month: number;
      year: number;
    };
    ebayListings: {
      title: string;
      price: number;
      date: string;
      url: string;
    }[];
  };
  authenticity: {
    isFake: boolean;
    confidence: number;
    reasons: string[];
  };
  roiAnalysis: {
    shouldGrade: boolean;
    gradingFee: number;
    estimatedProfit: number;
    roiPercentage: number;
  };
}

export interface MarketInsight {
  id: string;
  title: string;
  type: 'card' | 'sealed';
  description: string;
  currentValue: number;
  predictedValue: number;
  growthRate: number;
  tags: string[];
  imageUrl?: string;
}
