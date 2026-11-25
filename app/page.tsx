
import Link from "next/link";
import Image from "next/image";
import {
  Accessibility,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Construction,
  Eye,
  Lightbulb,
  Map,
  MapPin,
  MapPinned,
  Route,
  ShieldCheck,
  Users,
  Waves,
  Wrench,
} from "lucide-react";

const issues = [
  {
    number: "01",
    title: "Road damage",
    description: "Potholes, cracked roads, and damaged pavement.",
    icon: Construction,
  },
  {
    number: "02",
    title: "Broken streetlights",
    description: "Streetlights that are damaged or no longer working.",
    icon: Lightbulb,
  },
  {
    number: "03",
    title: "Flooding & drainage",
    description: "Blocked drainage systems and flood-prone areas.",
    icon: Waves,
  },
  {
    number: "04",
    title: "Damaged sidewalks",
    description: "Unsafe walkways and inaccessible pedestrian paths.",
    icon: Accessibility,
  },
];

const steps = [
  {
    number: "01",
    title: "Spot a problem",
    description:
      "Notice an infrastructure issue? Capture a photo and describe what happened.",
    icon: Camera,
  },
  {
    number: "02",
    title: "Let AI assist",
    description:
      "Gemini analyzes your image and suggests an issue category and severity.",
    icon: BrainCircuit,
  },
  {
    number: "03",
    title: "Pin the location",
    description:
      "Select the exact location so the problem can be identified on the community map.",
    icon: MapPinned,
  },
  {
    number: "04",
    title: "Track its progress",
    description:
      "Follow report updates and see when the issue moves toward resolution.",
    icon: ClipboardCheck,
  },
];

const trackingSteps = [
  {
    title: "Submitted",
    description: "Your report has been received.",
    color: "bg-blue-500",
  },
  {
    title: "Under review",
    description: "The report is being evaluated.",
    color: "bg-amber-500",
  },
  {
    title: "Verified",
    description: "The issue has been confirmed.",
    color: "bg-violet-500",
  },
  {
    title: "In progress",
    description: "Action is being taken.",
    color: "bg-orange-500",
  },
  {
    title: "Resolved",
    description: "The reported issue has been addressed.",
    color: "bg-emerald-500",
  },
];

const benefits = [
  {
    title: "Resident participation",
    description:
      "Give people a structured way to document infrastructure concerns in their neighborhoods.",
    icon: Users,
  },
  {
    title: "Accountable processes",
    description:
      "Maintain report histories and provide visibility into recorded status updates and actions.",
    icon: ShieldCheck,
  },
  {
    title: "Smarter documentation",
    description:
      "Use AI-assisted image analysis to help organize reports without replacing human review.",
    icon: BrainCircuit,
  },
];

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="FixMap homepage"
      className="flex w-fit items-center gap-2.5"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/10 bg-white shadow-sm">
        <Image
          src="/fixmap-logo.png"
          alt="FixMap logo"
          width={48}
          height={48}
          priority
          className="h-full w-full rounded-full object-cover"
        />
      </span>

      <span
        className={`text-[23px] font-extrabold tracking-tight ${
          light ? "text-white" : "text-[#171717]"
        }`}
      >
        Fix<span className="text-[#D6A817]">Map</span>.
      </span>
    </Link>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  centered?: boolean;
}) {
  return (
    <div className={`mb-12 max-w-2xl ${centered ? "mx-auto text-center" : ""}`}>
      <span className="eyebrow text-[#9A7611]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#F2C230]" />
        {eyebrow}
      </span>

      <h2 className="text-balance mt-4 text-3xl font-bold leading-tight tracking-tight text-[#171717] sm:text-4xl lg:text-[46px]">
        {title}
      </h2>

      <p className="mt-5 text-[15px] leading-7 text-[#777873] sm:text-base">
        {description}
      </p>
    </div>
  );
}

function Navbar() {
  return (
    <header className="nav-glass fixed inset-x-0 top-0 z-50">
      <nav className="container-main flex h-[76px] items-center justify-between">
        <Brand />

        <div className="hidden items-center gap-8 md:flex">
          <Link href="#about" className="text-sm font-medium text-[#666] transition-colors hover:text-black">
            About
          </Link>

          <Link href="#issues" className="text-sm font-medium text-[#666] transition-colors hover:text-black">
            Issues
          </Link>

          <Link href="#how-it-works" className="text-sm font-medium text-[#666] transition-colors hover:text-black">
            How it works
          </Link>

          <Link href="#tracking" className="text-sm font-medium text-[#666] transition-colors hover:text-black">
            Tracking
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden rounded-full px-4 py-2.5 text-sm font-semibold text-[#333] transition-colors hover:bg-black/5 sm:inline-flex"
          >
            Sign in
          </Link>

          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-full bg-[#F2C230] px-5 py-3 text-sm font-bold text-[#171717] transition-all hover:bg-[#e4b41f] hover:shadow-md"
          >
            Get started
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </nav>
    </header>
  );
}

function IllustrativeMap() {
  return (
    <div className="relative h-[290px] overflow-hidden rounded-[19px] bg-[#E9E9DF]">
      <div className="grid-pattern absolute inset-0 opacity-50" />

      <svg
        viewBox="0 0 500 290"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Illustrative map with sample infrastructure issue locations"
      >
        <path
          d="M-30 70 L530 70 M-30 170 L530 170 M100 -20 L100 320 M330 -20 L330 320"
          className="map-road-secondary"
        />

        <path d="M-30 240 L180 120 L300 120 L530 10" className="map-road" />
        <path d="M160 -20 L160 90 L230 170 L230 320" className="map-road" />
        <path d="M410 -20 L410 100 L340 170 L340 320" className="map-road" />
        <path d="M-20 70 L100 70 L160 120 L300 120" className="map-road" />
        <path d="M-20 170 L100 170 L160 120" className="map-road" />
        <path d="M330 170 L410 170 L530 240" className="map-road" />

        <rect x="30" y="95" width="35" height="35" rx="7" fill="#D9DFCE" />
        <rect x="350" y="190" width="40" height="30" rx="7" fill="#D9DFCE" />
        <rect x="190" y="205" width="55" height="28" rx="7" fill="#D9DFCE" />
        <rect x="430" y="35" width="35" height="35" rx="7" fill="#D9DFCE" />
      </svg>

      <div className="map-pin absolute left-[28%] top-[22%]">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white bg-[#F2C230] text-[#171717] shadow-lg">
          <Construction size={18} />
        </span>
      </div>

      <div className="map-pin absolute left-[62%] top-[51%]">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white bg-[#171717] text-white shadow-lg">
          <Lightbulb size={17} />
        </span>
      </div>

      <div className="map-pin absolute left-[77%] top-[18%]">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white bg-[#F2C230] text-[#171717] shadow-lg">
          <Waves size={18} />
        </span>
      </div>

      <div className="absolute bottom-3 left-3 rounded-lg border border-white/80 bg-white/90 px-3 py-2 text-[10px] font-semibold text-[#777] backdrop-blur">
        <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#D5A619]" />
        Illustrative map — sample locations
      </div>
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-36 pb-20 lg:pt-44 lg:pb-28">
      <div className="grid-pattern absolute inset-0 -z-10 opacity-50" />

      <div className="absolute -right-40 top-20 -z-10 h-[450px] w-[450px] rounded-full bg-[#F2C230]/10 blur-[100px]" />

      <div className="container-main grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="animate-fade-up">
          <div className="eyebrow rounded-full border border-[#E7DDAF] bg-[#FFF9E7] px-4 py-2 text-[#87690F]">
            <span className="h-2 w-2 rounded-full bg-[#F2C230]" />
            COMMUNITY-POWERED REPORTING
          </div>

          <h1 className="text-balance mt-7 max-w-[650px] text-[46px] font-extrabold leading-[1.08] tracking-[-0.055em] text-[#171717] sm:text-6xl lg:text-[70px]">
            See the problem.
            <br />
            <span className="relative inline-block">
              Make it visible.
              <span className="absolute bottom-1 left-0 -z-0 h-3 w-full bg-[#F2C230]/60" />
            </span>
          </h1>

          <p className="mt-7 max-w-[500px] text-base leading-8 text-[#73736D] sm:text-lg">
            From potholes to broken streetlights, FixMap helps communities
            report infrastructure problems, map their locations, and follow
            their progress toward resolution.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="group inline-flex items-center gap-3 rounded-full bg-[#F2C230] px-7 py-4 text-sm font-bold text-[#171717] transition-all hover:-translate-y-1 hover:bg-[#e5b41d] hover:shadow-lg"
            >
              Report an issue
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-full border border-[#DEDED6] bg-white px-7 py-4 text-sm font-semibold text-[#333] transition-colors hover:bg-[#F1F1EC]"
            >
              Discover how it works
            </Link>
          </div>

          <div className="mt-10 flex items-center gap-3 border-t border-[#E5E5DE] pt-7">
            <div className="flex -space-x-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F8F8F5] bg-[#E9D8BC]">
                <Users size={16} />
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F8F8F5] bg-[#E6E8D9]">
                <MapPin size={16} />
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F8F8F5] bg-[#F2DCA1]">
                <Wrench size={16} />
              </span>
            </div>

            <p className="text-xs leading-5 text-[#777873] sm:text-sm">
              A more transparent way to make community concerns visible.
            </p>
          </div>
        </div>

        <div className="animate-fade-up delay-200 relative mx-auto w-full max-w-[530px]">
          <div className="absolute -inset-5 -z-10 rounded-[40px] bg-[#F2C230]/10 blur-2xl" />

          <div className="overflow-hidden rounded-[28px] border border-[#E7E7DF] bg-white p-3 shadow-[0_25px_80px_rgba(23,23,23,0.09)]">
            <div className="flex items-center justify-between px-3 py-3">
              <div>
                <p className="text-sm font-bold text-[#171717]">Community map</p>
                <p className="mt-1 text-xs text-[#888]">
                  Preview of mapped infrastructure issues
                </p>
              </div>

              <span className="rounded-full bg-[#FFF5D5] px-3 py-1.5 text-[10px] font-bold text-[#92700C]">
                PREVIEW
              </span>
            </div>

            <IllustrativeMap />

            <div className="grid grid-cols-3 gap-2 p-2">
              {[
                { label: "Road damage", icon: Construction },
                { label: "Streetlights", icon: Lightbulb },
                { label: "Drainage", icon: Waves },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.label} className="rounded-xl bg-[#F7F7F3] p-3">
                    <Icon size={17} className="text-[#B88C0D]" />
                    <p className="mt-2 text-[11px] font-semibold text-[#333]">
                      {item.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="animate-float absolute -left-5 top-[35%] hidden items-center gap-3 rounded-2xl border border-[#EAEAE4] bg-white p-3 shadow-xl sm:flex">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF2D0] text-[#A77D09]">
              <MapPinned size={21} />
            </span>
            <div>
              <p className="text-xs font-bold text-[#171717]">Location-based</p>
              <p className="text-[10px] text-[#888]">Reports on a map</p>
            </div>
          </div>

          <div className="animate-float absolute -right-5 bottom-[15%] hidden items-center gap-3 rounded-2xl border border-[#EAEAE4] bg-white p-3 shadow-xl sm:flex">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F5ED] text-[#26845B]">
              <ClipboardCheck size={21} />
            </span>
            <div>
              <p className="text-xs font-bold text-[#171717]">Track progress</p>
              <p className="text-[10px] text-[#888]">Follow report updates</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function IssuesSection() {
  return (
    <section id="issues" className="section-padding border-t border-[#EAEAE4] bg-white">
      <div className="container-main">
        <SectionHeading
          eyebrow="What you can report"
          title="Small problems can become big concerns."
          description="Give residents a clear way to report visible infrastructure issues that affect everyday community life."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {issues.map((issue) => {
            const Icon = issue.icon;

            return (
              <article
                key={issue.number}
                className="hover-lift group rounded-[22px] border border-[#EBEBE5] bg-[#FDFDFC] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3CF] text-[#9A7611] transition-colors group-hover:bg-[#F2C230]">
                    <Icon size={23} />
                  </span>

                  <span className="text-xs font-semibold tracking-wider text-[#B6B6AC]">
                    {issue.number}
                  </span>
                </div>

                <h3 className="mt-7 text-lg font-bold tracking-tight text-[#171717]">
                  {issue.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#777873]">
                  {issue.description}
                </p>

                <Link
                  href="/register"
                  className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-[#8D6D10] transition-all group-hover:gap-3"
                >
                  Report this issue
                  <ArrowRight size={14} />
                </Link>
              </article>
            );
          })}
        </div>

        <p className="mt-8 text-center text-sm text-[#85857D]">
          Other infrastructure concerns can also be reported through the platform.
        </p>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="section-padding overflow-hidden bg-[#F8F8F5]">
      <div className="container-main">
        <SectionHeading
          centered
          eyebrow="Simple by design"
          title="From noticing a problem to tracking a solution."
          description="A straightforward reporting process designed to make community infrastructure concerns easier to document and follow."
        />

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div key={step.number} className="relative">
                {index !== steps.length - 1 && (
                  <div className="absolute left-[58px] top-7 hidden h-px w-[calc(100%-35px)] border-t border-dashed border-[#D8D8CD] lg:block" />
                )}

                <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E6E1CE] bg-white text-[#99770F] shadow-sm">
                  <Icon size={23} />
                </div>

                <p className="mt-6 text-xs font-bold tracking-[0.14em] text-[#B08A19]">
                  STEP {step.number}
                </p>

                <h3 className="mt-2 text-lg font-bold text-[#171717]">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#777873]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 rounded-[25px] bg-[#171717] p-7 text-white sm:p-10">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <span className="eyebrow text-[#F2C230]">
                <BrainCircuit size={15} />
                AI-ASSISTED REPORTING
              </span>

              <h3 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                Technology helps make reports clearer.
              </h3>

              <p className="mt-3 max-w-xl text-sm leading-7 text-[#B9B9B3]">
                Gemini can suggest an issue category and severity from an uploaded
                image. Residents review and confirm suggestions before submitting
                their reports.
              </p>
            </div>

            <div className="flex h-20 w-20 items-center justify-center rounded-[25px] bg-[#F2C230] text-[#171717]">
              <BrainCircuit size={39} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MapSection() {
  const features = [
    {
      title: "Location-specific reports",
      description: "Each report can be associated with a geographical location.",
      icon: MapPin,
    },
    {
      title: "Category and status filters",
      description: "Find reports based on the type of issue and its current status.",
      icon: Route,
    },
    {
      title: "Greater visibility",
      description: "Explore reported concerns without searching through separate lists.",
      icon: Eye,
    },
  ];

  return (
    <section id="map" className="section-padding bg-white">
      <div className="container-main">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Location matters"
              title="See infrastructure concerns on one map."
              description="A location-based view helps residents understand where issues have been reported and makes community concerns easier to discover."
            />

            <div className="space-y-5">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div key={feature.title} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF3CF] text-[#9A7611]">
                      <Icon size={20} />
                    </span>

                    <div>
                      <h3 className="font-bold text-[#171717]">{feature.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-[#777873]">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link
              href="/register"
              className="mt-9 inline-flex items-center gap-2 rounded-full border border-[#DEDED6] px-6 py-3.5 text-sm font-bold transition-colors hover:bg-[#F2C230]"
            >
              Explore FixMap
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="relative">
            <div className="absolute -inset-5 -z-10 rounded-[35px] bg-[#F2C230]/10 blur-2xl" />

            <div className="overflow-hidden rounded-[26px] border border-[#E8E8E2] bg-[#F8F8F5] p-3 shadow-xl">
              <div className="flex items-center justify-between px-3 py-3">
                <div className="flex items-center gap-2">
                  <Map size={19} />
                  <span className="text-sm font-bold">FixMap community map</span>
                </div>

                <span className="rounded-full bg-[#FFF3CF] px-3 py-1 text-[10px] font-bold text-[#87690F]">
                  DEMO
                </span>
              </div>

              <IllustrativeMap />

              <div className="flex flex-wrap items-center justify-between gap-3 p-3">
                <div className="flex flex-wrap gap-3 text-[11px] text-[#777873]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#F2C230]" />
                    Road issue
                  </span>

                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#171717]" />
                    Other concern
                  </span>
                </div>

                <span className="text-[10px] text-[#999]">Sample visualization</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrackingSection() {
  return (
    <section id="tracking" className="section-padding overflow-hidden bg-[#171717] text-white">
      <div className="container-main">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <span className="eyebrow text-[#F2C230]">
              <Clock3 size={14} />
              TRANSPARENT PROGRESS
            </span>

            <h2 className="text-balance mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[48px]">
              A report shouldn't disappear after submission.
            </h2>

            <p className="mt-6 max-w-lg text-sm leading-8 text-[#B7B7B0] sm:text-base">
              FixMap is designed to make report progress visible. Residents can
              follow status changes, read relevant updates, and understand where
              their reported concerns stand.
            </p>

            <div className="mt-9 space-y-4">
              {[
                "View report status changes",
                "Read updates and remarks",
                "Keep a history of reported concerns",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm text-[#D4D4CE]">
                  <CheckCircle2 size={19} className="text-[#F2C230]" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[25px] border border-white/10 bg-[#222222] p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div>
                <p className="text-sm font-bold">Report progress</p>
                <p className="mt-1 text-xs text-[#999]">Example status timeline</p>
              </div>

              <span className="rounded-full bg-[#F2C230]/15 px-3 py-1.5 text-[10px] font-bold text-[#F2C230]">
                DEMO
              </span>
            </div>

            <div className="mt-7">
              {trackingSteps.map((step, index) => (
                <div key={step.title} className="relative flex gap-4 pb-8 last:pb-0">
                  {index !== trackingSteps.length - 1 && (
                    <span className="absolute left-[7px] top-5 h-[calc(100%-10px)] w-px bg-white/15" />
                  )}

                  <span
                    className={`relative z-10 mt-1 h-4 w-4 shrink-0 rounded-full border-[3px] border-[#222] ${step.color}`}
                  />

                  <div>
                    <p className="text-sm font-semibold text-white">{step.title}</p>
                    <p className="mt-1 text-xs leading-5 text-[#999]">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs leading-6 text-[#B9B9B3]">
                Status changes are intended to be recorded in an auditable report history.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CommunitySection() {
  return (
    <section id="about" className="section-padding bg-[#F8F8F5]">
      <div className="container-main">
        <SectionHeading
          centered
          eyebrow="Built around community"
          title="Better visibility starts with participation."
          description="FixMap aims to connect residents and responsible authorities through a shared, organized view of local infrastructure concerns."
        />

        <div className="grid gap-5 md:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.title}
                className="hover-lift rounded-[22px] border border-[#E9E9E2] bg-white p-7"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3CF] text-[#96700D]">
                  <Icon size={24} />
                </div>

                <h3 className="mt-6 text-lg font-bold">{benefit.title}</h3>

                <p className="mt-3 text-sm leading-7 text-[#777873]">
                  {benefit.description}
                </p>
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-5 rounded-[22px] border border-[#E7E2D2] bg-[#FFF9E9] p-7 sm:flex-row sm:p-9">
          <div>
            <h3 className="text-xl font-bold text-[#171717]">
              Every report starts with someone who cares.
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#777873]">
              Make community concerns easier to see and follow.
            </p>
          </div>

         
<Link
  href="/register"
  className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-full bg-[#171717] px-7 py-3.5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#333333] hover:shadow-lg"
  style={{ color: "#FFFFFF" }}
>
  Create your account
  <ArrowRight size={17} />
</Link>

        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section id="get-started" className="bg-white px-4 py-20 sm:py-24">
      <div className="container-main relative overflow-hidden rounded-[30px] bg-[#F2C230] px-7 py-16 text-center sm:px-14 sm:py-20">
        <div className="absolute -right-16 -top-28 h-72 w-72 rounded-full border-[45px] border-black/[0.035]" />
        <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border-[45px] border-black/[0.035]" />

        <div className="relative z-10 mx-auto max-w-2xl">
          <span className="eyebrow text-[#5D480D]">
            <MapPin size={15} />
            MAKE YOUR COMMUNITY VISIBLE
          </span>

          <h2 className="text-balance mt-5 text-4xl font-extrabold leading-tight tracking-tight text-[#171717] sm:text-5xl lg:text-[58px]">
            See it. Report it. Fix it.
          </h2>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[#554719] sm:text-base">
            Start documenting the infrastructure concerns around you.
            Because better communities begin with visible problems.
          </p>

          
<Link
  href="/register"
  className="mt-9 inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#171717] px-9 py-4 text-sm font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-1 hover:bg-[#333333] hover:shadow-xl"
  style={{ color: "#FFFFFF" }}
>
  Create your FixMap account
  <ArrowRight size={18} />
</Link>

<p className="mt-5 text-sm font-medium text-[#554719]">
  Already have an account?{" "}
  <Link
    href="/login"
    className="font-bold underline underline-offset-4 hover:text-black"
  >
    Sign in here
  </Link>
</p>

        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#171717] text-white">
      <div className="container-main py-14">
        <div className="grid gap-12 border-b border-white/10 pb-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
           <Brand light />

           
            </div>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[#A8A8A2]">
              A community infrastructure reporting platform designed to make
              local concerns visible, organized, and easier to track.
            </p>

            <p className="mt-5 text-sm font-semibold text-[#F2C230]">
              See it. Report it. Fix it.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold">Explore</h4>

            <div className="mt-5 flex flex-col gap-4 text-sm text-[#A8A8A2]">
              <Link href="#about" className="transition-colors hover:text-white">
                About FixMap
              </Link>
              <Link href="#issues" className="transition-colors hover:text-white">
                Reportable issues
              </Link>
              <Link href="#how-it-works" className="transition-colors hover:text-white">
                How it works
              </Link>
              <Link href="#tracking" className="transition-colors hover:text-white">
                Report tracking
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold">Get started</h4>

            <div className="mt-5 flex flex-col gap-4 text-sm text-[#A8A8A2]">
              <Link href="/register" className="transition-colors hover:text-white">
                Create an account
              </Link>
              <Link href="/login" className="transition-colors hover:text-white">
                Sign in
              </Link>
              <Link href="#get-started" className="transition-colors hover:text-white">
                Start reporting
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-7 text-xs text-[#85857F] sm:flex-row">
          <p>© FixMap. All rights reserved.</p>
          <p>Built for more visible and accountable communities.</p>
        </div>
      </div>
    </footer>
  );
}

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        <HeroSection />
        <IssuesSection />
        <HowItWorksSection />
        <MapSection />
        <TrackingSection />
        <CommunitySection />
        <CTASection />
      </main>

      <Footer />
    </>
  );
}
