
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_STATUSES = [
  "submitted",
  "under_review",
  "verified",
  "in_progress",
  "resolved",
  "rejected",
] as const;

type ReportStatus = (typeof ALLOWED_STATUSES)[number];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { data: isAdmin, error: adminError } =
      await supabase.rpc("is_fixmap_admin");

    if (adminError || isAdmin !== true) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const { reportId } = await params;

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidPattern.test(reportId)) {
      return NextResponse.json(
        { error: "Invalid report ID." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const status = body.status;
    const note =
      typeof body.note === "string" ? body.note.trim() : "";

    if (
      typeof status !== "string" ||
      !ALLOWED_STATUSES.includes(status as ReportStatus)
    ) {
      return NextResponse.json(
        { error: "Invalid report status." },
        { status: 400 }
      );
    }

    if (note.length > 1000) {
      return NextResponse.json(
        { error: "Administrative note cannot exceed 1000 characters." },
        { status: 400 }
      );
    }

    const newStatus = status as ReportStatus;

    if (
      (newStatus === "resolved" || newStatus === "rejected") &&
      !note
    ) {
      return NextResponse.json(
        {
          error:
            newStatus === "resolved"
              ? "A resolution note is required."
              : "A rejection reason is required.",
        },
        { status: 400 }
      );
    }

    const { data: existing, error: existingError } = await supabase
      .from("reports")
      .select("id, status")
      .eq("id", reportId)
      .maybeSingle();

    if (existingError) {
      console.error("Report lookup error:", existingError);

      return NextResponse.json(
        { error: "Unable to retrieve the report." },
        { status: 500 }
      );
    }

    if (!existing) {
      return NextResponse.json(
        { error: "Report not found." },
        { status: 404 }
      );
    }

    if (existing.status === newStatus) {
      return NextResponse.json(
        { error: "The report already has this status." },
        { status: 400 }
      );
    }

    const { data: report, error: updateError } = await supabase
      .from("reports")
      .update({
        status: newStatus,
        resolved_at:
          newStatus === "resolved"
            ? new Date().toISOString()
            : null,
      })
      .eq("id", reportId)
      .select("id, status, updated_at, resolved_at")
      .single();

    if (updateError) {
      console.error("Admin report status update:", updateError);

      return NextResponse.json(
        { error: "Unable to update the report status." },
        { status: 500 }
      );
    }

    let historyNoteSaved = false;

    if (note) {
      const { data: historyEntry, error: historyError } =
        await supabase
          .from("report_status_history")
          .select("id")
          .eq("report_id", reportId)
          .eq("new_status", newStatus)
          .eq("changed_by", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

      if (historyError || !historyEntry) {
        console.error("Status history lookup error:", historyError);

        return NextResponse.json(
          {
            success: true,
            warning:
              "Status was updated, but the administrative note could not be attached to its history entry.",
            report,
          },
          { status: 200 }
        );
      }

      const { error: noteError } = await supabase
        .from("report_status_history")
        .update({ note })
        .eq("id", historyEntry.id);

      if (noteError) {
        console.error("Status history note error:", noteError);

        return NextResponse.json(
          {
            success: true,
            warning:
              "Status was updated, but the administrative note could not be saved.",
            report,
          },
          { status: 200 }
        );
      }

      historyNoteSaved = true;
    }

    return NextResponse.json({
      success: true,
      message: "Report status updated successfully.",
      historyNoteSaved,
      report,
    });
  } catch (error) {
    console.error("Admin status API error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
