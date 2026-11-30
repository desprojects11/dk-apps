export type FrameworkView = 'pros-cons' | 'comparison' | 'swot';

export type ImpactLevel = 'high' | 'medium' | 'low';

export interface DecisionInput {
  question: string;
  options: string[];
  context: string;
  preferredFramework?: FrameworkView;
}

export interface DecisionOption {
  id: string;
  name: string;
  summary: string;
}

export interface ProConItem {
  id: string;
  text: string;
  impact: ImpactLevel;
  note?: string;
  isUserAdded?: boolean;
}

export interface OptionProsCons {
  optionId: string;
  optionName: string;
  pros: ProConItem[];
  cons: ProConItem[];
}

export interface CriterionOptionScore {
  optionId: string;
  optionName: string;
  score: number; // 1-10
  assessment: string;
}

export interface ComparisonCriterion {
  id: string;
  name: string;
  description: string;
  weight: number; // 1-5
  scores: CriterionOptionScore[];
}

export interface OptionSwot {
  optionId: string;
  optionName: string;
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface TiebreakerVerdict {
  recommendedOptionId: string;
  recommendedOptionName: string;
  rationale: string;
  decidingFactor: string;
  nextStep: string;
}

export interface DecisionAnalysis {
  id: string;
  title: string;
  category: string;
  summary: string;
  createdAt: string;
  input: DecisionInput;
  options: DecisionOption[];
  prosCons: OptionProsCons[];
  comparison: {
    criteria: ComparisonCriterion[];
  };
  swot: OptionSwot[];
  tiebreaker: TiebreakerVerdict;
}
