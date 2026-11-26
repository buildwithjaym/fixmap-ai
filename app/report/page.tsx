
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  CloudUpload,
  Construction,
  Lightbulb,
  LoaderCircle,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Waves,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import DashboardNav from "@/components/dashboard/dashboard-nav";

const LocationPicker = dynamic(
  () => import("@/components/reports/location-picker"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[330px] items-center justify-center rounded-2xl bg-[#F1F1EB]">
        <LoaderCircle className="animate-spin text-[#A17D14]" />
      </div>
    ),
  }
);

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const categories = [
  { value: "road_damage", label: "Road damage", icon: Construction },
  { value: "broken_streetlight", label: "Broken streetlights", icon: Lightbulb },
  { value: "flooding_drainage", label: "Flooding and drainage", icon: Waves },
  { value: "damaged_sidewalk", label: "Damaged sidewalks", icon: MapPin },
  {
    value: "damaged_public_facility",
    label: "Damaged public facilities",
    icon: ShieldCheck,
  },
  { value: "other", label: "Other infrastructure issue", icon: Plus },
];

const severities = [
  { value: "low", label: "Low", description: "Minor issue", color: "#26945C" },
  { value: "medium", label: "Medium", description: "Needs attention", color: "#D6A817" },
  { value: "high", label: "High", description: "Significant problem", color: "#EA8733" },
  { value: "critical", label: "Critical", description: "Urgent concern", color: "#DC5555" },
];

const steps = ["Details", "Photos", "Location", "Review"];

interface Analysis {
  isInfrastructureIssue: boolean;
  category: string;
  severity: string;
  confidence: number | null;
  summary: string;
  observations: string[];
  recommendation: string;
  model?: string | null;
  analyzedAt?: string | null;
}

const fieldClass =
  "h-[50px] w-full rounded-xl border border-[#E5E5DE] bg-white px-4 text-sm text-[#171717] outline-none transition-all placeholder:text-[#A5A59B] focus:border-[#D6A817] focus:ring-[3px] focus:ring-[#F2C230]/15";

export default function ReportPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState("medium");

  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationText, setLocationText] = useState("");

  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [appliedAnalysis, setAppliedAnalysis] = useState(false);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  function addFiles(selected: FileList | null) {
    if (!selected) return;

    const incoming = Array.from(selected);
    const valid: File[] = [];

    for (const file of incoming) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        toast.error(`${file.name}: Use JPEG, PNG, or WebP.`);
        continue;
      }

      if (file.size === 0 || file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name}: Maximum size is 10 MB.`);
        continue;
      }

      valid.push(file);
    }

    const remaining = MAX_IMAGES - files.length;

    if (remaining <= 0) {
      toast.error("You have reached the 5-photo limit.");
      return;
    }

    if (valid.length > remaining) {
      toast.error(`You can add only ${remaining} more photo(s).`);
    }

    setFiles((current) => [
      ...current,
      ...valid.slice(0, remaining),
    ]);

    setAnalysis(null);
    setAppliedAnalysis(false);
  }

  function removeFile(index: number) {
    setFiles((current) => current.filter((_, i) => i !== index));
    setAnalysis(null);
    setAppliedAnalysis(false);
  }


  async function handleAnalyze() {
    if (files.length === 0) {
      toast.error("Take a picture or upload a photo first.");
      return;
    }

    setAnalyzing(true);
    setAnalysis(null);
    setAppliedAnalysis(false);

    try {
      const formData = new FormData();

      files.forEach((file) => {
        formData.append("images", file);
      });

      const response = await fetch("/api/reports/analyze", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Image analysis failed.");
      }

      if (!result.analysis || typeof result.analysis !== "object") {
        throw new Error("The analysis response was incomplete. Please try again.");
      }

      setAnalysis({
        ...result.analysis,
        model: result.model ?? null,
        analyzedAt: result.analyzedAt ?? new Date().toISOString(),
      });
      setAppliedAnalysis(false);
      toast.success("Photo analysis completed. Review and apply the suggestions.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to analyze your photographs."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  function applySuggestion() {
    if (!analysis || !analysis.isInfrastructureIssue) {
      toast.error("No clear infrastructure issue was identified.");
      return;
    }

    setCategory(analysis.category);
    setSeverity(analysis.severity);
    setAppliedAnalysis(true);

    toast.success("AI suggestions applied. You can edit them.");
  }

  function validateStep() {
    if (step === 0) {
      if (title.trim().length < 5 || title.trim().length > 120) {
        toast.error("Title must contain between 5 and 120 characters.");
        return false;
      }

      if (description.trim().length < 10 || description.trim().length > 3000) {
        toast.error("Description must contain between 10 and 3,000 characters.");
        return false;
      }

      if (!category) {
        toast.error("Please select an issue category.");
        return false;
      }

      return true;
    }

    if (step === 1 && files.length === 0) {
      toast.error("Please add at least one supporting photograph.");
      return false;
    }

    if (step === 2 && (latitude === null || longitude === null)) {
      toast.error("Please select the problem's location.");
      return false;
    }

    return true;
  }

  function nextStep() {
    if (!validateStep()) return;

    setStep((current) => Math.min(current + 1, 3));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function previousStep() {
    setStep((current) => Math.max(current - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit() {
    if (submittingRef.current || loading || step !== 3) return;

    if (
      title.trim().length < 5 ||
      title.trim().length > 120 ||
      description.trim().length < 10 ||
      description.trim().length > 3000 ||
      !category ||
      latitude === null ||
      longitude === null ||
      files.length === 0
    ) {
      toast.error("Please complete all required report information.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    let reportId: string | null = null;
    const uploadedPaths: string[] = [];

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        toast.error("Your session has expired. Please sign in again.");
        router.replace("/login");
        return;
      }

      // Save the resident's report and the complete Gemini assessment
      // in the same reports INSERT operation.
      const aiAnalysisPayload = analysis
        ? {
            isInfrastructureIssue: analysis.isInfrastructureIssue,
            category: analysis.category,
            severity: analysis.severity,
            confidence: analysis.confidence,
            summary: analysis.summary,
            observations: analysis.observations,
            recommendation: analysis.recommendation,
            appliedByResident: appliedAnalysis,
            finalCategory: category,
            finalSeverity: severity,
          }
        : null;

      const { data: report, error: reportError } = await supabase
        .from("reports")
        .insert({
          reporter_id: user.id,
          title: title.trim(),
          description: description.trim(),
          category,
          severity,
          latitude,
          longitude,
          location_text: locationText.trim() || null,

          // Persist Gemini's original suggestions separately from
          // the category and severity selected by the resident.
          ai_suggested_category: analysis?.category ?? null,
          ai_suggested_severity: analysis?.severity ?? null,
          ai_confidence: analysis?.confidence ?? null,
          ai_analysis: aiAnalysisPayload,
          ai_model: analysis?.model ?? null,
          ai_analyzed_at: analysis?.analyzedAt ?? null,
        })
        .select("id")
        .single();

      if (reportError || !report) {
        console.error("Supabase report insert error:", reportError);
        throw new Error(
          reportError?.message || "Unable to create your report."
        );
      }

      reportId = report.id;

      const extensions: Record<string, string> = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      };

      for (const file of files) {
        const extension = extensions[file.type];

        if (!extension) {
          throw new Error(`Unsupported photograph format: ${file.name}`);
        }

        const fileName = `${crypto.randomUUID()}.${extension}`;
        const path = `${user.id}/${report.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("report-photos")
          .upload(path, file, {
            contentType: file.type,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Photo upload failed: ${uploadError.message}`);
        }

        uploadedPaths.push(path);

        const { error: mediaError } = await supabase
          .from("report_media")
          .insert({
            report_id: report.id,
            storage_path: path,
            mime_type: file.type,
            file_size_bytes: file.size,
          });

        if (mediaError) {
          throw new Error(
            `Unable to save photo information: ${mediaError.message}`
          );
        }
      }

      toast.success("Your infrastructure report was submitted!");
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      console.error("FixMap report submission error:", error);

      if (uploadedPaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from("report-photos")
          .remove(uploadedPaths);

        if (cleanupError) {
          console.error("Photo cleanup failed:", cleanupError);
        }
      }

      if (reportId) {
        toast.error(
          "Your report record was created, but uploading its photographs was incomplete. Please check your reports before submitting again."
        );
      } else {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to submit your report."
        );
      }
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  const selectedCategory = categories.find(
    (item) => item.value === category
  );

  return (
    <div className="min-h-screen bg-[#F7F7F3]">
      <DashboardNav />

      <main className="mx-auto max-w-[850px] px-4 pb-32 pt-7 sm:px-7 sm:pt-10">
        <div className="mb-8">
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="mb-6 flex items-center gap-2 text-xs font-semibold text-[#85857D] transition-colors hover:text-[#171717]"
          >
            <ArrowLeft size={15} />
            Back to dashboard
          </button>

          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#D6A817]" />
            <p className="text-[10px] font-bold tracking-[2px] text-[#A17D14]">
              COMMUNITY REPORTING
            </p>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
            Report an issue.
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#85857D]">
            Capture the problem, let AI help describe what is visible,
            and send an accurate report to your community.
          </p>
        </div>

        <section className="mb-6 rounded-2xl border border-[#E8E8E1] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-bold text-[#171717]">
              Reporting progress
            </p>
            <p className="text-xs font-bold text-[#99730C]">
              {step + 1} of 4
            </p>
          </div>

          <div className="mb-4 flex gap-2">
            {steps.map((item, index) => (
              <div
                key={item}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  index <= step ? "bg-[#F2C230]" : "bg-[#EBEBE5]"
                }`}
              />
            ))}
          </div>

          <div className="grid grid-cols-4 gap-1">
            {steps.map((item, index) => (
              <p
                key={item}
                className={`text-center text-[10px] font-semibold sm:text-xs ${
                  index === step ? "text-[#171717]" : "text-[#A0A097]"
                }`}
              >
                {item}
              </p>
            ))}
          </div>
        </section>

        <form
          onSubmit={(event) => event.preventDefault()}
          className="overflow-hidden rounded-[24px] border border-[#E8E8E1] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.035)]"
        >
          <div className="p-5 sm:p-8">
            {step === 0 && (
              <section>
                <div className="mb-7">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF4D2] text-[#99730C]">
                    <ClipboardCheck size={22} />
                  </span>
                  <h2 className="mt-5 text-xl font-bold text-[#171717]">
                    Tell us what happened
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#85857D]">
                    Give your report a clear title and describe the problem.
                  </p>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="mb-2 block text-xs font-bold text-[#34342F]">
                      Report title
                    </label>
                    <input
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      maxLength={120}
                      placeholder="e.g. Large pothole near the public market"
                      className={fieldClass}
                    />
                    <p className="mt-1.5 text-right text-[10px] text-[#A0A097]">
                      {title.length}/120
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold text-[#34342F]">
                      Description
                    </label>
                    <textarea
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      maxLength={3000}
                      rows={5}
                      placeholder="Describe the issue, how long it has existed, and how it affects people in the area..."
                      className="w-full resize-y rounded-xl border border-[#E5E5DE] bg-white p-4 text-sm leading-6 text-[#171717] outline-none transition-all placeholder:text-[#A5A59B] focus:border-[#D6A817] focus:ring-[3px] focus:ring-[#F2C230]/15"
                    />
                    <p className="mt-1.5 text-right text-[10px] text-[#A0A097]">
                      {description.length}/3000
                    </p>
                  </div>

                  <div>
                    <label className="mb-3 block text-xs font-bold text-[#34342F]">
                      Issue category
                    </label>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {categories.map((item) => {
                        const Icon = item.icon;
                        const active = category === item.value;

                        return (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() => setCategory(item.value)}
                            className={`flex min-h-[62px] items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                              active
                                ? "border-[#D6A817] bg-[#FFF9E8] ring-1 ring-[#F2C230]/30"
                                : "border-[#E8E8E1] hover:border-[#D4D3C9]"
                            }`}
                          >
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              active ? "bg-[#F2C230] text-[#171717]" : "bg-[#F5F5F1] text-[#77776F]"
                            }`}>
                              <Icon size={18} />
                            </span>
                            <span className="flex-1 text-xs font-semibold text-[#292923]">
                              {item.label}
                            </span>
                            {active && (
                              <CheckCircle2 size={17} className="text-[#99730C]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="mb-3 block text-xs font-bold text-[#34342F]">
                      Issue severity
                    </label>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {severities.map((item) => {
                        const active = severity === item.value;

                        return (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() => setSeverity(item.value)}
                            className={`rounded-xl border p-3 text-left transition-all ${
                              active
                                ? "border-[#D6A817] bg-[#FFF9E8]"
                                : "border-[#E8E8E1] hover:border-[#D4D3C9]"
                            }`}
                          >
                            <span
                              className="mb-2 block h-2 w-2 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                            <p className="text-xs font-bold text-[#292923]">
                              {item.label}
                            </p>
                            <p className="mt-1 text-[10px] text-[#85857D]">
                              {item.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {step === 1 && (
              <section>
                <div className="mb-7">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF4D2] text-[#99730C]">
                    <Camera size={22} />
                  </span>
                  <h2 className="mt-5 text-xl font-bold text-[#171717]">
                    Capture the problem
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#85857D]">
                    Take a new photograph or choose existing images from your gallery.
                    You can add up to five photographs.
                  </p>
                </div>

                <input
                  ref={cameraRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  className="hidden"
                  onChange={(event) => {
                    addFiles(event.target.files);
                    event.target.value = "";
                  }}
                />

                <input
                  ref={galleryRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={(event) => {
                    addFiles(event.target.files);
                    event.target.value = "";
                  }}
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => cameraRef.current?.click()}
                    disabled={files.length >= MAX_IMAGES}
                    className="group flex min-h-[150px] flex-col items-center justify-center rounded-2xl border border-[#E7D9A9] bg-[#FFFAEC] p-5 text-center transition-all hover:border-[#D6A817] hover:bg-[#FFF4D2] disabled:opacity-50"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2C230] text-[#171717] transition-transform group-hover:scale-105">
                      <Camera size={23} />
                    </span>
                    <span className="mt-3 text-sm font-bold text-[#171717]">
                      Take a picture
                    </span>
                    <span className="mt-1 text-[11px] text-[#85857D]">
                      Open your device camera
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => galleryRef.current?.click()}
                    disabled={files.length >= MAX_IMAGES}
                    className="group flex min-h-[150px] flex-col items-center justify-center rounded-2xl border border-[#E8E8E1] bg-[#FAFAF7] p-5 text-center transition-all hover:border-[#D6A817] hover:bg-[#FFF9E8] disabled:opacity-50"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EBEBE5] text-[#55554D] transition-transform group-hover:scale-105">
                      <CloudUpload size={23} />
                    </span>
                    <span className="mt-3 text-sm font-bold text-[#171717]">
                      Upload photos
                    </span>
                    <span className="mt-1 text-[11px] text-[#85857D]">
                      Browse your gallery or files
                    </span>
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <p className="text-[10px] text-[#85857D]">
                    JPEG, PNG or WebP · Maximum 10 MB each
                  </p>
                  <p className="text-xs font-bold text-[#99730C]">
                    {files.length}/{MAX_IMAGES}
                  </p>
                </div>

                {files.length > 0 && (
                  <div className="mt-7">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-xs font-bold text-[#171717]">
                        Your photo evidence
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setFiles([]);
                          setAnalysis(null);
                          setAppliedAnalysis(false);
                        }}
                        className="text-[10px] font-bold text-red-600 hover:text-red-700"
                      >
                        Remove all
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {previews.map((preview, index) => (
                        <div
                          key={`${files[index]?.name}-${index}`}
                          className="group relative aspect-square overflow-hidden rounded-xl border border-[#E8E8E1] bg-[#F4F4EF]"
                        >
                          <Image
                            src={preview}
                            alt={`Report photograph ${index + 1}`}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 45vw, 180px"
                            className="object-cover"
                          />

                          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-8">
                            <span className="text-[10px] font-bold text-white">
                              Photo {index + 1}
                            </span>
                            <span className="text-[9px] text-white/80">
                              {(files[index].size / (1024 * 1024)).toFixed(1)} MB
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            aria-label={`Remove photograph ${index + 1}`}
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-white transition-colors hover:bg-red-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}

                      {files.length < MAX_IMAGES && (
                        <button
                          type="button"
                          onClick={() => galleryRef.current?.click()}
                          className="flex aspect-square flex-col items-center justify-center rounded-xl border border-dashed border-[#D8D7CE] bg-[#FAFAF7] text-[#85857D] transition-colors hover:border-[#D6A817] hover:bg-[#FFF9E8]"
                        >
                          <Plus size={24} />
                          <span className="mt-2 text-[10px] font-bold">
                            Add another
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {!analysis && (
                <div className="mt-7 overflow-hidden rounded-2xl border border-[#E7DDBD] bg-[#FFFCF2]">
                  <div className="flex items-center gap-3 border-b border-[#EEE5CA] p-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2C230] text-[#171717]">
                      <Sparkles size={19} />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#171717]">
                        Fixmap AI photo analysis
                      </h3>
                      <p className="mt-1 text-[10px] text-[#85857D]">
                        AI-assisted infrastructure assessment
                      </p>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5">
                    <p className="text-xs leading-6 text-[#77776F]">
                      Fixmap will examine your photographs for visible
                      infrastructure concerns and suggest a category,
                      severity, observations, and recommended action.
                    </p>

                    <button
                      type="button"
                      onClick={handleAnalyze}
                      disabled={analyzing || files.length === 0}
                      className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 text-xs font-bold text-white transition-colors hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {analyzing ? (
                        <>
                          <LoaderCircle size={16} className="animate-spin" />
                          Examining your photographs...
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          Analyze photos with Fixmap
                          <ArrowRight size={15} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
                )}

                {analysis && (
                  <div className="mt-5 rounded-2xl border border-[#E7D8A8] bg-[#FFFBEE] p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={18} className="text-emerald-700" />
                          <h3 className="text-sm font-bold text-[#171717]">
                            Analysis completed
                          </h3>
                        </div>
                        <p className="mt-1 text-[10px] text-[#85857D]">
                          AI-assisted assessment · Not official verification
                        </p>
                      </div>

                      <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-[#80610D]">
                       {analysis.confidence !== null
  ? `${Math.round(analysis.confidence * 100)}% confidence`
  : "Confidence unavailable"}
                      </span>
                    </div>

                    <p className="mt-4 text-xs leading-6 text-[#68675D]">
                      {analysis.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="rounded-full bg-white px-3 py-2 text-[10px] font-semibold text-[#39382F]">
                        {categories.find((item) => item.value === analysis.category)?.label ?? "Other"}
                      </span>
                      <span className="rounded-full bg-white px-3 py-2 text-[10px] font-semibold capitalize text-[#39382F]">
                        {analysis.severity} severity
                      </span>
                    </div>

                    {analysis.observations.length > 0 && (
                      <div className="mt-5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#80610D]">
                          Visible observations
                        </p>
                        <ul className="mt-3 space-y-2">
                          {analysis.observations.map((item, index) => (
                            <li
                              key={`${index}-${item}`}
                              className="flex gap-2 text-xs leading-5 text-[#68675D]"
                            >
                              <Check size={14} className="mt-0.5 shrink-0 text-[#A17D14]" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="mt-5 rounded-xl bg-white p-3">
                      <p className="text-[10px] font-bold text-[#80610D]">
                        Suggested next action
                      </p>
                      <p className="mt-2 text-xs leading-5 text-[#68675D]">
                        {analysis.recommendation}
                      </p>
                    </div>

                    {!analysis.isInfrastructureIssue ? (
                      <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                        <AlertCircle size={16} className="mt-0.5 shrink-0" />
                        Gemini could not clearly identify an infrastructure issue.
                        Please review the images and enter the report manually.
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={applySuggestion}
                        disabled={appliedAnalysis}
                        className={`mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold transition-colors ${
                          appliedAnalysis
                            ? "cursor-default bg-[#EAF5ED] text-[#247344]"
                            : "bg-[#171717] text-white hover:bg-[#333]"
                        }`}
                      >
                        {appliedAnalysis ? (
                          <>
                            <CheckCircle2 size={17} />
                            Suggestions applied to your report
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={17} />
                            Apply AI suggestions
                          </>
                        )}
                      </button>
                    )}

                    <p className="mt-3 text-[10px] leading-5 text-[#85857D]">
                      {appliedAnalysis
                        ? "Your report category and severity have been updated. You can still review or change them in the Details step."
                        : "Apply these suggestions to update your report category and severity. You can review or edit them before submitting. AI confidence is not official verification."}
                    </p>
                  </div>
                )}
              </section>
            )}

            {step === 2 && (
              <section>
                <div className="mb-7">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF4D2] text-[#99730C]">
                    <MapPin size={22} />
                  </span>
                  <h2 className="mt-5 text-xl font-bold text-[#171717]">
                    Where did it happen?
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#85857D]">
                    Pinpoint the actual location of the infrastructure issue.
                    This may be different from your current location.
                  </p>
                </div>

                <LocationPicker
                  latitude={latitude}
                  longitude={longitude}
                  onChange={(lat, lng) => {
                    setLatitude(lat);
                    setLongitude(lng);
                  }}
                />

                <div className="mt-5">
                  <label className="mb-2 block text-xs font-bold text-[#34342F]">
                    Additional location details
                    <span className="ml-1 font-normal text-[#A0A097]">
                      (optional)
                    </span>
                  </label>
                  <input
                    value={locationText}
                    onChange={(event) => setLocationText(event.target.value)}
                    maxLength={250}
                    placeholder="Street, barangay, landmark, or nearby establishment"
                    className={fieldClass}
                  />
                </div>
              </section>
            )}

            {step === 3 && (
              <section>
                <div className="mb-7">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF4D2] text-[#99730C]">
                    <ClipboardCheck size={22} />
                  </span>
                  <h2 className="mt-5 text-xl font-bold text-[#171717]">
                    Review your report
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#85857D]">
                    Check your information and photographs before submission.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="rounded-xl border border-[#E8E8E1] p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold tracking-wider text-[#A17D14]">
                        REPORT DETAILS
                      </p>
                      <button
                        type="button"
                        onClick={() => setStep(0)}
                        className="text-[11px] font-bold text-[#99730C]"
                      >
                        Edit
                      </button>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-[#171717]">
                      {title}
                    </h3>
                    <p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-[#77776F]">
                      {description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="rounded-full bg-[#FFF4D2] px-3 py-1.5 text-[10px] font-bold text-[#80610D]">
                        {selectedCategory?.label}
                      </span>
                      <span className="rounded-full bg-[#F3F3EF] px-3 py-1.5 text-[10px] font-bold capitalize text-[#5E5E56]">
                        {severity} severity
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E8E8E1] p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold tracking-wider text-[#A17D14]">
                        PHOTO EVIDENCE
                      </p>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-[11px] font-bold text-[#99730C]"
                      >
                        Edit
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {previews.map((preview, index) => (
                        <div
                          key={preview}
                          className="relative h-20 w-20 overflow-hidden rounded-lg"
                        >
                          <Image
                            src={preview}
                            alt={`Evidence ${index + 1}`}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>

                    <p className="mt-2 text-[11px] text-[#85857D]">
                      {files.length} supporting photograph(s)
                      {analysis ? " · AI analysis completed" : ""}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E8E8E1] p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold tracking-wider text-[#A17D14]">
                        LOCATION
                      </p>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-[11px] font-bold text-[#99730C]"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="mt-3 text-xs font-semibold text-[#171717]">
                      {locationText || "Selected map coordinates"}
                    </p>
                    <p className="mt-1 text-[11px] text-[#85857D]">
                      {latitude?.toFixed(6)}, {longitude?.toFixed(6)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#FFF9E9] p-4">
                  <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#99730C]" />
                  <p className="text-[11px] leading-5 text-[#77705A]">
                    By submitting, you confirm that your report contains
                    accurate information and genuine supporting evidence.
                    AI analysis is advisory and does not constitute official
                    verification.
                  </p>
                </div>
              </section>
            )}
          </div>

          <div className="flex flex-col-reverse justify-between gap-3 border-t border-[#EEEEEA] bg-[#FAFAF8] p-4 sm:flex-row sm:p-6">
            <button
              type="button"
              onClick={previousStep}
              disabled={step === 0 || loading}
              className="flex min-h-[49px] items-center justify-center gap-2 rounded-xl border border-[#E5E5DE] bg-white px-6 text-xs font-bold text-[#57574F] transition-colors hover:bg-[#F5F5F1] disabled:invisible"
            >
              <ArrowLeft size={15} />
              Previous
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={nextStep}
                className="flex min-h-[49px] items-center justify-center gap-2 rounded-xl bg-[#171717] px-7 text-xs font-bold text-white transition-all hover:bg-[#333]"
              >
                Continue
                <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="flex min-h-[49px] items-center justify-center gap-2 rounded-xl bg-[#F2C230] px-7 text-xs font-extrabold text-[#171717] transition-all hover:bg-[#E6B51F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Submitting report...
                  </>
                ) : (
                  <>
                    Submit report
                    <CheckCircle2 size={16} />
                  </>
                )}
              </button>
            )}
          </div>
        </form>

        <p className="mt-5 text-center text-[10px] leading-5 text-[#A0A097]">
          FixMap helps communities document infrastructure problems.
          Submission does not guarantee immediate repair.
        </p>
      </main>
    </div>
  );
}
