"use client";

import { PageHeader } from "@/components/dashboard-ui";
import { ServiceForm } from "@/components/service-form";

export default function NewServicePage() {
  return (
    <>
      <PageHeader title="Add a service" description="New services are reviewed by an admin before they appear publicly." />
      <ServiceForm />
    </>
  );
}
