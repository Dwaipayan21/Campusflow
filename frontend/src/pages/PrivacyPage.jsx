import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent, CardHeader } from "@/components/common/Card";

export function PrivacyPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-[720px] px-4 py-10 sm:px-6">
        <Card>
          <CardHeader>
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
              Privacy Policy
            </h1>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-relaxed text-[var(--gray-700)]">
            <p>
              CampusFlow collects only the information needed to receive,
              triage, assign, and verify campus facility and infrastructure
              complaints.
            </p>
            <section className="space-y-1">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                1. Information collected
              </h2>
              <p>
                Account registration records your name, campus email address,
                role (student or campus administrator). Submitted complaints store the issue title,
                category, location, description, and any optional attachment
                you upload.
              </p>
            </section>
            <section className="space-y-1">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                2. How information is used
              </h2>
              <p>
                Complaint text and attachments are transmitted to the CampusFlow
                backend API to generate triage summaries, detect duplicate
                reports, route work to campus maintenance teams, and notify you
                of status updates.
              </p>
            </section>
            <section className="space-y-1">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                3. Data retention and access
              </h2>
              <p>
                Access is scoped by your authenticated role. Contact your
                campus IT or facilities administrator for account updates or
                data removal requests before public launch.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
