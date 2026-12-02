import type { ZillowFact } from '@/types/zillow';

interface FactListProps {
  title: string;
  facts: ZillowFact[];
}

export const FactList = ({ title, facts }: FactListProps) =>
  facts.length > 0 && (
    <section>
      <h2 className="mb-3 font-oswald text-2xl text-fg">{title}</h2>
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {facts.map(fact => (
          <div key={fact.label}>
            <dt className="text-sm text-muted">{fact.label}</dt>
            <dd className="text-fg">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
