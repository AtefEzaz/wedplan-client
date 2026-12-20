"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ImagePicker } from "@/components/image-picker";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import { uploadImage } from "@/lib/upload";
import type { Service } from "@/lib/types";

export function ServiceForm({ service }: { service?: Service }) {
  const router = useRouter();
  const [form, setForm] = useState({
    serviceName: service?.serviceName ?? "", category: service?.category ?? "", description: service?.description ?? "",
    price: service ? String(service.price) : "", location: service?.location ?? "",
  });
  const [urls, setUrls] = useState<string[]>(service?.images ?? []);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (form.serviceName.trim().length < 3) next.serviceName = "Enter a service name (3+ characters)";
    if (!form.category) next.category = "Choose a category";
    if (form.description.trim().length < 20) next.description = "Describe the service in at least 20 characters";
    if (!(Number(form.price) > 0)) next.price = "Enter a price greater than 0";
    if (form.location.trim().length < 2) next.location = "Enter the service location";
    if (urls.length + files.length === 0) next.images = "Upload at least one image";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const uploaded = await Promise.all(files.map(uploadImage));
      const body = { ...form, price: Number(form.price), images: [...urls, ...uploaded] };
      if (service) await api(`/vendor/services/${service._id}`, { method: "PATCH", body });
      else await api("/vendor/services", { method: "POST", body });
      toast.success(service ? "Service updated" : "Service submitted for admin review");
      router.push("/dashboard/vendor/services");
    } catch (err) {
      const e2 = err as ApiError;
      toast.error(e2.message);
      if (e2.code === "PLAN_LIMIT") router.push("/dashboard/vendor/subscription");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="max-w-3xl">
      <CardContent>
        <form onSubmit={submit} className="space-y-5" noValidate>
          <div>
            <Label htmlFor="sn">Service name</Label>
            <Input id="sn" value={form.serviceName} aria-invalid={!!errors.serviceName} onChange={set("serviceName")} placeholder="e.g. Golden Hour Wedding Photography" />
            <FieldError message={errors.serviceName} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="cat">Category</Label>
              <Select id="cat" value={form.category} aria-invalid={!!errors.category} onChange={set("category")}>
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </Select>
              <FieldError message={errors.category} />
            </div>
            <div>
              <Label htmlFor="loc">Location</Label>
              <Input id="loc" value={form.location} aria-invalid={!!errors.location} onChange={set("location")} placeholder="City or area" />
              <FieldError message={errors.location} />
            </div>
          </div>
          <div>
            <Label htmlFor="price">Starting price (USD)</Label>
            <Input id="price" type="number" min="1" step="1" value={form.price} aria-invalid={!!errors.price} onChange={set("price")} placeholder="1500" />
            <FieldError message={errors.price} />
          </div>
          <div>
            <Label htmlFor="desc">Description</Label>
            <Textarea id="desc" className="min-h-36" value={form.description} aria-invalid={!!errors.description} onChange={set("description")} placeholder="What is included, how long it takes, what makes you different…" />
            <FieldError message={errors.description} />
          </div>
          <div>
            <Label>Service images</Label>
            <ImagePicker urls={urls} files={files} onChange={(u, f) => { setUrls(u); setFiles(f); }} max={4} />
            <p className="mt-2 text-xs text-muted-foreground">Up to 4 images, 5 MB each. The first image is the cover.</p>
            <FieldError message={errors.images} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={loading}>{service ? "Save changes" : "Submit for review"}</Button>
            <Link href="/dashboard/vendor/services" className="inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-semibold hover:bg-muted">Cancel</Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
