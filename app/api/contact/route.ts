import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { saveQuoteLead } from "@/lib/db/repositories";
import { checkRateLimit } from "@/lib/rateLimit";

const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(8).max(30),
  company: z.string().max(120).optional(),
  projectType: z.string().min(2).max(120),
  estimatedDays: z.number().int().min(1).max(60),
  budgetRange: z.string().min(2).max(120),
  message: z.string().min(10).max(2000),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  const rl = await checkRateLimit(ip, "contact_quote", 10, 60);
  if (!rl.success) {
    return NextResponse.json({ error: "Too many quote submissions." }, { status: 429 });
  }

  const body = await request.json();
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please fill out all required quote fields." }, { status: 400 });
  }

  const lead = {
    id: `lead-${Date.now()}`,
    ...parsed.data,
    status: "new" as const,
    createdAt: new Date().toISOString(),
  };

  await saveQuoteLead(lead);
  return NextResponse.json({ ok: true, lead }, { status: 201 });
}

