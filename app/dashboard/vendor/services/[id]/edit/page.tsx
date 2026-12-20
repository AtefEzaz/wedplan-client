"use client";

import { useParams } from "next/navigation";
import { PageHeader } from "@/components/dashboard-ui";
import { ServiceForm } from "@/components/service-form";
import { ErrorState, PageLoader } from "@/components/ui/states";
import { useFetch } from "@/hooks/use-fetch";
import type { Service } from "@/lib/types";

export default function EditServicePage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error, reload } = useFetch<Service>(`/vendor/services/${id}`);
  if (loading) return <PageLoader />;
  if (error || !data) return <ErrorState message={error ?? "Service not found"} onRetry={reload} />;
  return (
    <>
      <PageHeader title="Edit service" description="Rejected services are resubmitted for review when you save." />
      <ServiceForm service={data} />
    </>
  );
}
