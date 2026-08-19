import { AnalyticsView } from "@/components/admin/analytics-view";
import { getAnalyticsSummary } from "@/lib/queries";

export const metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const data = await getAnalyticsSummary();
  return <AnalyticsView data={data} />;
}
