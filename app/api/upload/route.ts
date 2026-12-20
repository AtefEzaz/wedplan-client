// import { NextResponse } from "next/server";

// export const runtime = "nodejs";

// const MAX_BYTES = 5 * 1024 * 1024;
// const hits = new Map<string, number[]>();

// /** Tiny per-IP limiter (per server instance) to keep the upload endpoint from being abused. */
// function limited(ip: string) {
//   const now = Date.now();
//   const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
//   recent.push(now);
//   hits.set(ip, recent);
//   return recent.length > 12;
// }

// // Uploads go through the server so the ImgBB key is never shipped to the browser.
// export async function POST(request: Request) {
//   const key = process.env.IMGBB_API_KEY;
//   if (!key)
//     return NextResponse.json(
//       { message: "Image uploads are not configured" },
//       { status: 500 },
//     );

//   const ip =
//     request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
//   if (limited(ip))
//     return NextResponse.json(
//       { message: "Too many uploads. Please wait a minute." },
//       { status: 429 },
//     );

//   const form = await request.formData().catch(() => null);
//   const file = form?.get("file");
//   if (!(file instanceof File))
//     return NextResponse.json(
//       { message: "No image file received" },
//       { status: 400 },
//     );
//   if (!file.type.startsWith("image/"))
//     return NextResponse.json(
//       { message: "Only image files are allowed" },
//       { status: 400 },
//     );
//   if (file.size > MAX_BYTES)
//     return NextResponse.json(
//       { message: "Image must be 5 MB or smaller" },
//       { status: 400 },
//     );

//   const body = new FormData();
//   body.append(
//     "image",
//     Buffer.from(await file.arrayBuffer()).toString("base64"),
//   );

//   try {
//     const res = await fetch(
//       `https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`,
//       { method: "POST", body },
//     );
//     const json = await res.json();
//     if (!res.ok || !json?.data?.url)
//       throw new Error(json?.error?.message || "Upload failed");
//     return NextResponse.json({ url: json.data.url as string });
//   } catch {
//     return NextResponse.json(
//       { message: "Image upload failed. Please try again." },
//       { status: 502 },
//     );
//   }
// }

// import { MongoClient } from "mongodb";

// export async function GET() {
//   if (process.env.NODE_ENV === "production")
//     return NextResponse.json({ message: "Not found" }, { status: 404 });

//   const env = {
//     BETTER_AUTH_SECRET: !!process.env.BETTER_AUTH_SECRET,
//     BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ?? "MISSING",
//     NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? "MISSING",
//     MONGODB_URI: !!process.env.MONGODB_URI,
//     MONGODB_DB: process.env.MONGODB_DB ?? "wedplan (default)",
//     IMGBB_API_KEY: !!process.env.IMGBB_API_KEY,
//     GOOGLE_OAUTH: !!(
//       process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
//     ),
//   };

//   let mongo = "ok";
//   if (!process.env.MONGODB_URI) mongo = "MONGODB_URI is missing in .env.local";
//   else {
//     const client = new MongoClient(process.env.MONGODB_URI, {
//       serverSelectionTimeoutMS: 6000,
//     });
//     try {
//       await client.connect();
//       await client.db(process.env.MONGODB_DB || "wedplan").command({ ping: 1 });
//     } catch (e) {
//       mongo = (e as Error).message;
//     } finally {
//       await client.close().catch(() => {});
//     }
//   }
//   return NextResponse.json({ env, mongo });
// }

// import { NextResponse } from "next/server";
// import { MongoClient } from "mongodb";
// import { auth } from "@/lib/auth";

// export const runtime = "nodejs";

// export async function GET(request: Request) {
//   if (process.env.NODE_ENV === "production")
//     return NextResponse.json({ message: "Not found" }, { status: 404 });

//   const env = {
//     BETTER_AUTH_SECRET: !!process.env.BETTER_AUTH_SECRET,
//     BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ?? "MISSING",
//     NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? "MISSING",
//     MONGODB_URI: !!process.env.MONGODB_URI,
//     MONGODB_DB: process.env.MONGODB_DB ?? "wedplan (default)",
//     IMGBB_API_KEY: !!process.env.IMGBB_API_KEY,
//     GOOGLE_OAUTH: !!(
//       process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
//     ),
//   };

//   let mongo = "ok";
//   let signup: unknown = "skipped (add ?signup=1 to the URL)";
//   if (!process.env.MONGODB_URI) {
//     mongo = "MONGODB_URI is missing in .env.local";
//   } else {
//     const client = new MongoClient(process.env.MONGODB_URI, {
//       serverSelectionTimeoutMS: 6000,
//     });
//     try {
//       await client.connect();
//       const db = client.db(process.env.MONGODB_DB || "wedplan");
//       await db.command({ ping: 1 });

//       if (new URL(request.url).searchParams.get("signup")) {
//         const email = `diag${Date.now()}@example.com`;
//         try {
//           await auth.api.signUpEmail({
//             body: { name: "Diag User", email, password: "Diag12345" },
//           });
//           signup = "ok - test user was created";
//         } catch (e) {
//           const err = e as {
//             status?: unknown;
//             body?: unknown;
//             message?: string;
//             stack?: string;
//           };
//           signup = {
//             status: err.status,
//             body: err.body,
//             message: err.message,
//             stack: err.stack?.split("\n").slice(0, 8),
//           };
//         }
//         const user = await db.collection("user").findOne({ email });
//         if (user) {
//           await db.collection("session").deleteMany({
//             userId: { $in: [user._id, String(user._id)] },
//           } as never);
//           await db.collection("account").deleteMany({
//             userId: { $in: [user._id, String(user._id)] },
//           } as never);
//           await db.collection("user").deleteOne({ _id: user._id });
//         }
//       }
//     } catch (e) {
//       mongo = (e as Error).message;
//     } finally {
//       await client.close().catch(() => {});
//     }
//   }
//   return NextResponse.json({ env, mongo, signup });
// }

import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;
const hits = new Map<string, number[]>();
const dev = process.env.NODE_ENV !== "production";

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 12;
}

export async function POST(request: Request) {
  const key = process.env.IMGBB_API_KEY?.trim().replace(/^["']|["']$/g, "");
  if (!key)
    return NextResponse.json(
      {
        message: "Image uploads are not configured (IMGBB_API_KEY is missing)",
      },
      { status: 500 },
    );

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip))
    return NextResponse.json(
      { message: "Too many uploads. Please wait a minute." },
      { status: 429 },
    );

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File))
    return NextResponse.json(
      { message: "No image file received" },
      { status: 400 },
    );
  if (!file.type.startsWith("image/"))
    return NextResponse.json(
      { message: "Only image files are allowed" },
      { status: 400 },
    );
  if (file.size > MAX_BYTES)
    return NextResponse.json(
      { message: "Image must be 5 MB or smaller" },
      { status: 400 },
    );

  const body = new FormData();
  body.append(
    "image",
    Buffer.from(await file.arrayBuffer()).toString("base64"),
  );
  body.append(
    "name",
    file.name.replace(/\.[^.]+$/, "").slice(0, 60) || "wedplan",
  );

  try {
    const res = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`,
      { method: "POST", body },
    );
    const raw = await res.text();
    let json: {
      data?: { url?: string; display_url?: string };
      error?: { message?: string };
    } = {};
    try {
      json = JSON.parse(raw);
    } catch {
      /* non-JSON response */
    }

    const url = json.data?.url || json.data?.display_url;
    if (!res.ok || !url) {
      const reason =
        json.error?.message || `ImgBB responded with status ${res.status}`;
      console.error("[upload] ImgBB error:", res.status, raw.slice(0, 300));
      return NextResponse.json(
        {
          message: dev
            ? `ImgBB: ${reason}`
            : "Image upload failed. Please try again.",
        },
        { status: 502 },
      );
    }
    return NextResponse.json({ url });
  } catch (err) {
    console.error("[upload] request failed:", err);
    return NextResponse.json(
      {
        message: dev
          ? `Could not reach ImgBB: ${(err as Error).message}`
          : "Image upload failed. Please try again.",
      },
      { status: 502 },
    );
  }
}
