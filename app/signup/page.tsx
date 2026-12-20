"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Camera, Eye, EyeOff, Heart, Store } from "lucide-react";
import { toast } from "sonner";
import { AuthShell, Divider, GoogleButton } from "@/components/auth-shell";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/input";
import { clearToken } from "@/lib/api";
import { signIn, signUp } from "@/lib/auth-client";
import { uploadImage } from "@/lib/upload";
import { cn, safeRedirect } from "@/lib/utils";

const roles = [
  { value: "customer", label: "Customer", text: "Find and book vendors", icon: Heart },
  { value: "vendor", label: "Vendor", text: "List services, get bookings", icon: Store },
] as const;

function SignUpForm() {
  const router = useRouter();
  const redirect = safeRedirect(useSearchParams().get("redirect"));
  const [form, setForm] = useState({ name: "", email: "", password: "", businessName: "" });
  const [role, setRole] = useState<"customer" | "vendor">("customer");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  function validate() {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address";
    if (form.password.length < 6) e.password = "Use at least 6 characters";
    else if (!/[a-z]/.test(form.password) || !/[A-Z]/.test(form.password)) e.password = "Include one uppercase and one lowercase letter";
    if (role === "vendor" && form.businessName.trim().length < 2) e.businessName = "Enter your business name";
    setErrors(e);
    return !Object.keys(e).length;
  }

  function pick(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return void toast.error("Please choose an image file");
    if (f.size > 5 * 1024 * 1024) return void toast.error("Image must be 5 MB or smaller");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      let image: string | undefined;
      if (file) {
        try { image = await uploadImage(file); } catch (err) { toast.error((err as Error).message); setLoading(false); return; }
      }
      const { error } = await signUp.email({
        name: form.name.trim(), email: form.email, password: form.password, image, role,
        ...(role === "vendor" ? { businessName: form.businessName.trim() } : {}),
      });
      if (error) return void toast.error(error.message || "Could not create your account");
      clearToken();
      toast.success("Account created. Welcome to WedPlan!");
      router.replace(redirect);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function google() {
    clearToken();
    // The chosen role travels in a short-lived cookie; the server only accepts "vendor" or "customer".
    document.cookie = `wp_role=${role}; path=/; max-age=600; SameSite=Lax`;
    await signIn.social({ provider: "google", callbackURL: redirect });
  }

  return (
    <AuthShell title="Create your account" subtitle="Join WedPlan as a customer or a wedding vendor."
      footer={<>Already have an account? <Link href="/signin" className="font-semibold text-primary hover:underline">Sign in</Link></>}>
      <fieldset className="mb-6">
        <legend className="mb-2 text-sm font-medium">I am joining as</legend>
        <div className="grid grid-cols-2 gap-3">
          {roles.map((r) => (
            <label key={r.value} className={cn("flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors", role === r.value ? "border-primary bg-blush/50" : "border-border bg-card hover:bg-muted")}>
              <input type="radio" name="role" value={r.value} checked={role === r.value} onChange={() => setRole(r.value)} className="sr-only" />
              <r.icon className={cn("mt-0.5 size-5", role === r.value ? "text-primary" : "text-muted-foreground")} />
              <span><span className="block text-sm font-semibold">{r.label}</span><span className="block text-xs text-muted-foreground">{r.text}</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      <GoogleButton onClick={google} loading={loading} />
      <Divider />

      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="flex items-center gap-4">
          <Avatar src={preview} name={form.name} className="size-16 text-base" />
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium hover:bg-muted">
            <Camera className="size-4" /> {file ? "Change photo" : "Add profile photo (optional)"}
            <input type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
          </label>
        </div>
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input id="name" autoComplete="name" value={form.name} aria-invalid={!!errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <FieldError message={errors.name} />
        </div>
        {role === "vendor" && (
          <div>
            <Label htmlFor="biz">Business name</Label>
            <Input id="biz" placeholder="e.g. Golden Hour Studio" value={form.businessName} aria-invalid={!!errors.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
            <FieldError message={errors.businessName} />
          </div>
        )}
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" value={form.email} aria-invalid={!!errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <FieldError message={errors.email} />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input id="password" type={show ? "text" : "password"} autoComplete="new-password" className="pr-11" value={form.password} aria-invalid={!!errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground">
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <FieldError message={errors.password} />
          {!errors.password && <p className="mt-1.5 text-xs text-muted-foreground">At least 6 characters with an uppercase and a lowercase letter.</p>}
        </div>
        <Button type="submit" size="lg" className="w-full" loading={loading}>Create account</Button>
      </form>
    </AuthShell>
  );
}

export default function SignUpPage() {
  return <Suspense><SignUpForm /></Suspense>;
}
