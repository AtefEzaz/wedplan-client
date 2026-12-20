"use client";

import { useState } from "react";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/avatar";
import { PageHeader } from "@/components/dashboard-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FieldError, Input, Label } from "@/components/ui/input";
import { useCurrentUser } from "@/hooks/use-current-user";
import { authClient } from "@/lib/auth-client";
import { uploadImage } from "@/lib/upload";

export function ProfileForm() {
  const { user } = useCurrentUser();
  const [name, setName] = useState(user?.name ?? "");
  const [businessName, setBusinessName] = useState(user?.businessName ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  if (!user) return null;

  function pick(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return void toast.error("Please choose an image file");
    if (f.size > 5 * 1024 * 1024) return void toast.error("Image must be 5 MB or smaller");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Enter your full name");
    setError("");
    setLoading(true);
    try {
      const image = file ? await uploadImage(file) : undefined;
      // Role, blocked state and subscription cannot be changed here — the server strips them.
      const { error: err } = await authClient.updateUser({
        name: name.trim(), ...(image ? { image } : {}), ...(user!.role === "vendor" ? { businessName: businessName.trim() } : {}),
      });
      if (err) throw new Error(err.message || "Could not update your profile");
      setFile(null);
      toast.success("Profile updated");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeader title="Profile settings" description="Update how your name and photo appear across WedPlan." />
      <Card className="max-w-2xl">
        <CardContent>
          <form onSubmit={submit} className="space-y-5" noValidate>
            <div className="flex items-center gap-5">
              <Avatar src={preview ?? user.image} name={user.name} className="size-20 text-xl" />
              <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium hover:bg-muted">
                <Camera className="size-4" /> Change photo
                <input type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
              </label>
            </div>
            <div>
              <Label htmlFor="pname">Full name</Label>
              <Input id="pname" value={name} aria-invalid={!!error} onChange={(e) => setName(e.target.value)} />
              <FieldError message={error} />
            </div>
            {user.role === "vendor" && (
              <div>
                <Label htmlFor="biz">Business name</Label>
                <Input id="biz" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Shown to customers on your services" />
              </div>
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              <div><Label>Email</Label><Input value={user.email} disabled readOnly /></div>
              <div><Label>Account role</Label><div className="flex h-11 items-center"><Badge tone="plum" className="capitalize">{user.role}</Badge></div></div>
            </div>
            <Button type="submit" loading={loading}>Save changes</Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
