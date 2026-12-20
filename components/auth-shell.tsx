import Link from "next/link";
import { SmartImage } from "@/components/smart-image";
import { unsplash } from "@/lib/constants";

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl lg:grid-cols-2">
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <h1 className="text-5xl font-semibold">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-muted-foreground">{footer}</p>
        </div>
      </div>
      <div className="relative m-6 hidden overflow-hidden rounded-[2rem] bg-primary lg:block">
        <SmartImage src={unsplash("photo-1519741497674-611481863552", 1400)} alt="" priority sizes="50vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#220f27]/85 via-[#220f27]/20 to-transparent" />
        <div className="absolute bottom-0 p-10 text-white">
          <p className="font-serif text-3xl font-semibold leading-snug">&ldquo;We booked our photographer, venue and florist in one weekend.&rdquo;</p>
          <p className="mt-3 text-sm text-white/70">Planning is calmer when every reply lives in one place.</p>
        </div>
      </div>
    </div>
  );
}

export function GoogleButton({ onClick, loading }: { onClick: () => void; loading?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={loading}
      className="flex h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-border bg-card text-sm font-semibold transition-colors hover:bg-muted disabled:opacity-60">
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
        <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.900H1.400v3.100A12 12 0 0 0 12 24Z" />
        <path fill="#FBBC05" d="M5.400 14.400a7.200 7.200 0 0 1 0-4.800V6.500H1.400a12 12 0 0 0 0 11l4-3.100Z" />
        <path fill="#EA4335" d="M12 4.800c1.800 0 3.300.6 4.600 1.800l3.400-3.400A12 12 0 0 0 1.400 6.500l4 3.100C6.300 6.900 8.900 4.800 12 4.800Z" />
      </svg>
      Continue with Google
    </button>
  );
}

export const Divider = () => (
  <div className="my-6 flex items-center gap-4 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or with email<span className="h-px flex-1 bg-border" /></div>
);

export { Link };
