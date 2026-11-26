
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const DEFAULT_SETTINGS = {
  notification_preferences: {
    new_reports: true,
    critical_reports: true,
    status_changes: true,
    resolved_reports: false,
  },
  report_preferences: {
    require_rejection_reason: true,
    require_resolution_note: true,
  },
  map_preferences: {
    default_zoom: 12,
    show_markers: true,
    show_status_legend: true,
  },
};

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function validatePreferences(value: unknown) {
  if (!isObject(value)) return null;

  const notifications = value.notification_preferences;
  const reports = value.report_preferences;
  const map = value.map_preferences;

  if (!isObject(notifications) || !isObject(reports) || !isObject(map)) {
    return null;
  }

  const notificationKeys = [
    "new_reports",
    "critical_reports",
    "status_changes",
    "resolved_reports",
  ];

  const reportKeys = [
    "require_rejection_reason",
    "require_resolution_note",
  ];

  const mapKeys = [
    "show_markers",
    "show_status_legend",
  ];

  if (
    !notificationKeys.every(
      (key) => typeof notifications[key] === "boolean"
    ) ||
    !reportKeys.every(
      (key) => typeof reports[key] === "boolean"
    ) ||
    !mapKeys.every(
      (key) => typeof map[key] === "boolean"
    ) ||
    typeof map.default_zoom !== "number" ||
    !Number.isInteger(map.default_zoom) ||
    map.default_zoom < 5 ||
    map.default_zoom > 18
  ) {
    return null;
  }

  return {
    notification_preferences: notifications,
    report_preferences: reports,
    map_preferences: map,
  };
}

async function authorizeAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      supabase,
      user: null,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  const { data: isAdmin, error } =
    await supabase.rpc("is_fixmap_admin");

  if (error || isAdmin !== true) {
    return {
      supabase,
      user: null,
      response: NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      ),
    };
  }

  return { supabase, user, response: null };
}

export async function GET() {
  try {
    const { supabase, user, response } = await authorizeAdmin();

    if (response || !user) return response;

    const { error: initializeError } = await supabase
      .from("admin_settings")
      .upsert(
        {
          user_id: user.id,
          ...DEFAULT_SETTINGS,
        },
        {
          onConflict: "user_id",
          ignoreDuplicates: true,
        }
      );

    if (initializeError) {
      console.error("Settings initialization error:", initializeError);
      throw initializeError;
    }

    const { data, error } = await supabase
      .from("admin_settings")
      .select(
        "notification_preferences, report_preferences, map_preferences"
      )
      .eq("user_id", user.id)
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      settings: data,
    });
  } catch (error) {
    console.error("Admin settings GET error:", error);

    return NextResponse.json(
      { error: "Unable to load administrator settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const { supabase, user, response } = await authorizeAdmin();

    if (response || !user) return response;

    const body: unknown = await request.json();
    const settings = validatePreferences(body);

    if (!settings) {
      return NextResponse.json(
        { error: "Invalid settings information." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("admin_settings")
      .upsert(
        {
          user_id: user.id,
          ...settings,
        },
        { onConflict: "user_id" }
      )
      .select(
        "notification_preferences, report_preferences, map_preferences"
      )
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      settings: data,
      message: "Settings saved successfully.",
    });
  } catch (error) {
    console.error("Admin settings PATCH error:", error);

    return NextResponse.json(
      { error: "Unable to save administrator settings." },
      { status: 500 }
    );
  }
}
