import { NextResponse } from "next/server";
import { resolveSchoolMonthlyPrice, type SchoolDiscountType } from "@/lib/partnerSchools";
import { createClient } from "@/utils/supabase/server";

/** Public lookup for signup invite preview (active schools only). */
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("school_token")?.trim();
  if (!token) {
    return NextResponse.json({ error: "school_token required" }, { status: 400 });
  }

  try {
    const supabase = await createClient();

    // Prefer safe SECURITY DEFINER RPC (migration 029); fall back cleanly if not yet migrated
    let schoolRow: {
      id: string;
      school_name: string;
      city: string | null;
      school_code: string | null;
      discount_type: string;
      discount_percentage: number | null;
      custom_price_pkr: number | null;
      is_active: boolean;
    } | null = null;

    const rpcRes = await supabase.rpc("lookup_school_by_token", { p_token: token });
    if (!rpcRes.error && Array.isArray(rpcRes.data)) {
      schoolRow = (rpcRes.data[0] as typeof schoolRow) ?? null;
    } else {
      const { data, error } = await supabase
        .from("partner_schools")
        .select(
          "id, school_name, city, school_code, discount_type, discount_percentage, custom_price_pkr, is_active",
        )
        .eq("school_token", token)
        .eq("is_active", true)
        .maybeSingle();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      schoolRow = data;
    }

    if (!schoolRow) {
      return NextResponse.json({ error: "Invalid or expired school invite" }, { status: 404 });
    }

    const normalizedDiscountType: SchoolDiscountType =
      schoolRow.discount_type === "FREE_100" ||
      schoolRow.discount_type === "CUSTOM_PRICE"
        ? schoolRow.discount_type
        : "PERCENTAGE";

    const monthly_price_pkr = resolveSchoolMonthlyPrice({
      discount_type: normalizedDiscountType,
      discount_percentage: schoolRow.discount_percentage ?? 0,
      custom_price_pkr: schoolRow.custom_price_pkr ?? 0,
    });
    return NextResponse.json({
      school: {
        ...schoolRow,
        monthly_price_pkr,
        granted_basic_pro: monthly_price_pkr <= 0,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 503 },
    );
  }
}
