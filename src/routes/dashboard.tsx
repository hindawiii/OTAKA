import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import OtakuGoDashboard from "@/components/OtakuGoDashboard";

const VALID_SECTIONS = ["messages", "square", "games", "anime", "profile"] as const;
type DashboardSection = (typeof VALID_SECTIONS)[number];

export const Route = createFileRoute("/dashboard")({
  validateSearch: (search: Record<string, unknown>): { section?: DashboardSection } => {
    const raw = typeof search.section === "string" ? search.section : undefined;
    return VALID_SECTIONS.includes(raw as DashboardSection)
      ? { section: raw as DashboardSection }
      : {};
  },
  head: () => ({
    meta: [
      { title: "OTAKA — لوحة التحكم" },
      { name: "description", content: "لوحة تحكم مجتمع OTAKA للأنمي والمانجا." },
      { property: "og:title", content: "OTAKA — لوحة التحكم" },
      { property: "og:description", content: "الساحة والألعاب والأنمي والملف الشخصي في OTAKA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { section } = Route.useSearch();
  return <ClientOnly fallback={<div className="min-h-screen bg-background" />}><OtakuGoDashboard initialSection={section} /></ClientOnly>;
}
