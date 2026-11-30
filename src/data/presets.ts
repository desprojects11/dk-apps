import type { DecisionAnalysis, DecisionInput } from '../types/decision';

export interface DecisionPreset {
  id: string;
  label: string;
  category: string;
  input: DecisionInput;
}

export const DECISION_PRESETS: DecisionPreset[] = [
  {
    id: 'preset_startup_vs_bigtech',
    label: 'Startup offer vs. staying at current company',
    category: 'Career',
    input: {
      question:
        'Should I leave my stable senior role at an established tech company to join a Series A startup as an early engineering lead?',
      options: ['Join Series A Startup', 'Stay at Current Company'],
      context:
        'Startup offers 15% lower base salary with meaningful equity; current role has predictable 40h weeks, steady promotion track, and strong benefits.',
      preferredFramework: 'pros-cons',
    },
  },
  {
    id: 'preset_buy_vs_rent',
    label: 'Buy a home now vs. rent and invest',
    category: 'Finance',
    input: {
      question:
        'Should I use most of my liquid savings for a down payment on a condo now, or keep renting for two more years and invest the difference?',
      options: ['Buy Condo Now', 'Rent & Invest Savings'],
      context:
        'I expect to stay in this city for at least 3–5 years, mortgage rates are moderate, and keeping a 6-month emergency fund matters to me.',
      preferredFramework: 'comparison',
    },
  },
  {
    id: 'preset_build_vs_buy',
    label: 'Build in-house vs. adopt a managed platform',
    category: 'Product',
    input: {
      question:
        'For our customer analytics pipeline, should our 4-person engineering team build a custom solution or adopt a managed SaaS platform?',
      options: ['Build Custom In-House', 'Adopt Managed SaaS', 'Hybrid Core + SaaS'],
      context:
        'We need to ship within 8 weeks, data compliance is important, and engineering bandwidth is our tightest bottleneck.',
      preferredFramework: 'swot',
    },
  },
  {
    id: 'preset_relocate_vs_remote',
    label: 'Relocate for an opportunity vs. stay local',
    category: 'Lifestyle',
    input: {
      question:
        'Should I relocate to a larger metro area for faster career growth, or stay in my current city where my family and close friends live?',
      options: ['Relocate to Major Hub', 'Stay Local & Work Remote'],
      context:
        'Living costs would rise by ~30% after moving, but in-person networking and leadership roles would be much more accessible.',
      preferredFramework: 'pros-cons',
    },
  },
];

export function analysisToMarkdown(analysis: DecisionAnalysis): string {
  const lines: string[] = [];
  lines.push(`# ${analysis.title}`);
  lines.push(`Category: ${analysis.category} | Date: ${new Date(analysis.createdAt).toLocaleDateString()}`);
  lines.push('');
  lines.push(analysis.summary);
  lines.push('');
  lines.push(`## Tiebreaker Recommendation: ${analysis.tiebreaker.recommendedOptionName}`);
  lines.push(analysis.tiebreaker.rationale);
  lines.push(`- **What flips the decision:** ${analysis.tiebreaker.decidingFactor}`);
  lines.push(`- **Next step:** ${analysis.tiebreaker.nextStep}`);
  lines.push('');

  lines.push('## Pros & Cons');
  for (const pc of analysis.prosCons) {
    lines.push(`### ${pc.optionName}`);
    lines.push('**Pros:**');
    for (const p of pc.pros) {
      lines.push(`- [${p.impact.toUpperCase()}] ${p.text}${p.note ? ` — ${p.note}` : ''}`);
    }
    lines.push('**Cons:**');
    for (const c of pc.cons) {
      lines.push(`- [${c.impact.toUpperCase()}] ${c.text}${c.note ? ` — ${c.note}` : ''}`);
    }
    lines.push('');
  }

  lines.push('## Comparison Table');
  const headerCols = ['Criterion', 'Weight', ...analysis.options.map((o) => o.name)];
  lines.push(`| ${headerCols.join(' | ')} |`);
  lines.push(`| ${headerCols.map(() => '---').join(' | ')} |`);
  for (const crit of analysis.comparison.criteria) {
    const scoreCells = analysis.options.map((opt) => {
      const s = crit.scores.find((sc) => sc.optionId === opt.id);
      return s ? `${s.score}/10 (${s.assessment})` : '—';
    });
    lines.push(`| ${crit.name} | ${crit.weight}/5 | ${scoreCells.join(' | ')} |`);
  }
  lines.push('');

  lines.push('## SWOT Analysis');
  for (const sw of analysis.swot) {
    lines.push(`### ${sw.optionName}`);
    lines.push(`- **Strengths:** ${sw.strengths.join('; ')}`);
    lines.push(`- **Weaknesses:** ${sw.weaknesses.join('; ')}`);
    lines.push(`- **Opportunities:** ${sw.opportunities.join('; ')}`);
    lines.push(`- **Threats:** ${sw.threats.join('; ')}`);
    lines.push('');
  }

  return lines.join('\n');
}
