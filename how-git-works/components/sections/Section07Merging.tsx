'use client';

import { Section } from '@/components/layout/Section';
import { MergeVisualizer } from '@/components/interactive/MergeVisualizer';

export function Section07Merging() {
  return (
    <Section
      number="07"
      title="Merging Strategies"
      description="Git has multiple ways to combine branches: fast-forward, merge commit, and rebase. Each has trade-offs between simplicity and history preservation."
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[
            {
              name: 'Fast-Forward',
              color: '#22c55e',
              pros: 'Clean linear history',
              cons: 'Only works if no divergence',
              when: 'Target branch has no new commits',
            },
            {
              name: 'Merge Commit',
              color: '#eab308',
              pros: 'Preserves full history',
              cons: 'Creates extra commits',
              when: 'Default when branches diverge',
            },
            {
              name: 'Rebase',
              color: '#3b82f6',
              pros: 'Linear history, clean log',
              cons: 'Rewrites history (SHA changes)',
              when: 'Want clean history, haven\'t pushed',
            },
          ].map(strategy => (
            <div
              key={strategy.name}
              className="p-4 border rounded-lg bg-[#111111]"
              style={{ borderColor: strategy.color + '40' }}
            >
              <h4 className="font-semibold mb-2" style={{ color: strategy.color }}>
                {strategy.name}
              </h4>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-[#22c55e]">+</span>
                  <span className="text-[#a3a3a3] ml-1">{strategy.pros}</span>
                </div>
                <div>
                  <span className="text-[#ef4444]">-</span>
                  <span className="text-[#a3a3a3] ml-1">{strategy.cons}</span>
                </div>
                <div className="pt-2 border-t border-[#262626]">
                  <span className="text-[#737373]">When: </span>
                  <span className="text-[#a3a3a3]">{strategy.when}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <MergeVisualizer />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-[#262626] rounded-lg bg-[#111111]">
            <h4 className="text-sm font-semibold text-white mb-2">Commands</h4>
            <div className="space-y-2 font-mono text-xs">
              <div className="p-2 rounded bg-[#0a0a0a]">
                <span className="text-[#737373]"># Fast-forward (default if possible)</span>
                <br />
                <span className="text-[#22c55e]">git merge feature</span>
              </div>
              <div className="p-2 rounded bg-[#0a0a0a]">
                <span className="text-[#737373]"># Force merge commit</span>
                <br />
                <span className="text-[#22c55e]">git merge --no-ff feature</span>
              </div>
              <div className="p-2 rounded bg-[#0a0a0a]">
                <span className="text-[#737373]"># Rebase instead</span>
                <br />
                <span className="text-[#22c55e]">git rebase main</span>
              </div>
            </div>
          </div>

          <div className="p-4 border border-[#f97316]/30 rounded-lg bg-[#f97316]/5">
            <h4 className="text-sm font-semibold text-[#f97316] mb-2">Golden Rule of Rebasing</h4>
            <p className="text-sm text-[#a3a3a3]">
              Never rebase commits that have been pushed to a shared repository.
              Rebase rewrites commit SHAs, which can cause serious problems for others
              who have based work on those commits.
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
