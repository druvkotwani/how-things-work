'use client';

import { Section00Intro } from '@/components/sections/Section00Intro';
import { Section01Snapshots } from '@/components/sections/Section01Snapshots';
import { Section02ThreeTrees } from '@/components/sections/Section02ThreeTrees';
import { Section03Commit } from '@/components/sections/Section03Commit';
import { Section04GitInternals } from '@/components/sections/Section04GitInternals';
import { Section05Branches } from '@/components/sections/Section05Branches';
import { Section06Head } from '@/components/sections/Section06Head';
import { Section07Merging } from '@/components/sections/Section07Merging';
import { Section08Conflicts } from '@/components/sections/Section08Conflicts';
import { Section09Remotes } from '@/components/sections/Section09Remotes';
import { Section10Undoing } from '@/components/sections/Section10Undoing';
import { SectionDivider } from '@/components/layout/SectionDivider';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#050505]">
      <main className="max-w-3xl mx-auto px-6">
        <Section00Intro />

        <SectionDivider />
        <Section01Snapshots />

        <SectionDivider />
        <Section02ThreeTrees />

        <SectionDivider />
        <Section03Commit />

        <SectionDivider />
        <Section04GitInternals />

        <SectionDivider />
        <Section05Branches />

        <SectionDivider />
        <Section06Head />

        <SectionDivider />
        <Section07Merging />

        <SectionDivider />
        <Section08Conflicts />

        <SectionDivider />
        <Section09Remotes />

        <SectionDivider />
        <Section10Undoing />
      </main>
    </div>
  );
}
