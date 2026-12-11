import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent, CardHeader } from "@/components/common/Card";

export function TermsPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-[720px] px-4 py-10 sm:px-6">
        <Card>
          <CardHeader>
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
              Terms and Conditions
            </h1>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-relaxed text-[var(--gray-700)]">
            <p>
              By using CampusFlow, you agree to submit accurate campus facility
              and infrastructure reports and to use operational tools solely for
              authorized campus maintenance workflows.
            </p>
            <section className="space-y-1">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                1. Acceptable use
              </h2>
              <p>
                Complaints should describe genuine campus issues such as Wi-Fi,
                water, electricity, sanitation, or classroom equipment faults.
                Do not upload unrelated files, sensitive personal records, or
                executable content.
              </p>
            </section>
            <section className="space-y-1">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                2. AI triage recommendations
              </h2>
              <p>
                Automated summaries, priority levels, and department routing
                suggestions are advisory recommendations. Campus administrators
                review and approve incident routing and resolution actions.
              </p>
            </section>
            <section className="space-y-1">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                3. Emergency situations
              </h2>
              <p>
                CampusFlow is an operations tracking interface and does not
                replace campus emergency services. Report immediate life-safety
                hazards directly to campus security.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
