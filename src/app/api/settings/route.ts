import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStoreSettings, updateStoreSettings } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const settingsSchema = z.object({
  brandName: z.string().min(1).max(40).optional(),
  announcementText: z.string().min(4).max(200).optional(),
  freeShippingThresholdCents: z.number().int().min(0).optional(),
  standardShippingCents: z.number().int().min(0).optional(),
  supportEmail: z.string().email().optional(),
});

export async function GET() {
  return NextResponse.json({ settings: await getStoreSettings() });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid settings values" }, { status: 400 });
    }
    const settings = await updateStoreSettings(parsed.data);
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
