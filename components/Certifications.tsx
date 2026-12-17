"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";

type CertificateCategory = "all" | "fullstack" | "cloud" | "ai";

interface Certificate {
  id: number;
  title: string;
  issuer: string;
  issuerShort: string;
  category: Exclude<CertificateCategory, "all">;
  issueDate: string;
  credentialId: string;
  verifyUrl: string;
  accentGradient: string;
  skills: string[];
  summary: string;
  isDemo: boolean;
}

// Demo certificates — replace these entries with your actual certificates later.
const demoCertificates: Certificate[] = [
  {
    id: 1,
    title: "Meta Front-End Developer Professional Certificate",
    issuer: "Meta • Coursera",
    issuerShort: "META",
    category: "fullstack",
    issueDate: "Jan 2026",
    credentialId: "DEMO-META-FE-2026",
    verifyUrl: "#certifications",
    accentGradient: "from-blue-500 via-cyan-400 to-indigo-500",
    skills: ["React", "Next.js", "TypeScript", "UI Architecture"],
    summary:
      "Completed advanced coursework in component-driven frontend architecture, responsive design systems, and accessible modern web applications.",
    isDemo: true,
  },
  {
    id: 2,
    title: "Full Stack Web Development Specialization",
    issuer: "freeCodeCamp",
    issuerShort: "FCC",
    category: "fullstack",
    issueDate: "Nov 2025",
    credentialId: "DEMO-FCC-FS-8841",
    verifyUrl: "#certifications",
    accentGradient: "from-purple-500 via-fuchsia-400 to-blue-500",
    skills: ["Node.js", "Express", "MongoDB", "REST APIs"],
    summary:
      "Engineered end-to-end full stack web applications featuring JWT authentication, scalable REST APIs, and MongoDB data modeling.",
    isDemo: true,
  },
  {
    id: 3,
    title: "AWS Certified Cloud Practitioner (Foundational)",
    issuer: "Amazon Web Services",
    issuerShort: "AWS",
    category: "cloud",
    issueDate: "Feb 2026",
    credentialId: "DEMO-AWS-CCP-4092",
    verifyUrl: "#certifications",
    accentGradient: "from-amber-400 via-orange-500 to-rose-500",
    skills: ["Cloud Architecture", "IAM Security", "Serverless", "Deployment"],
    summary:
      "Demonstrated foundational fluency in cloud computing concepts, security best practices, and reliable modern deployment architectures.",
    isDemo: true,
  },
  {
    id: 4,
    title: "Python for Data Science & AI Foundations",
    issuer: "IBM • Coursera",
    issuerShort: "IBM",
    category: "ai",
    issueDate: "Sep 2025",
    credentialId: "DEMO-IBM-AI-7730",
    verifyUrl: "#certifications",
    accentGradient: "from-emerald-400 via-teal-400 to-cyan-500",
    skills: ["Python", "NumPy", "Matplotlib", "Data Analysis"],
    summary:
      "Built analytical workflows and data visualizations using Python, NumPy, and Matplotlib to solve practical data-driven problems.",
    isDemo: true,
  },
];

const categoryTabs: { id: CertificateCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "fullstack", label: "Full Stack" },
  { id: "cloud", label: "Cloud & DevOps" },
  { id: "ai", label: "AI & Data" },
];

export default function Certifications() {
  const [activeCategory, setActiveCategory] = useState<CertificateCategory>("all");
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const filteredCertificates =
    activeCategory === "all"
      ? demoCertificates
      : demoCertificates.filter((cert) => cert.category === activeCategory);

  const openModal = (cert: Certificate) => {
    setSelectedCert(cert);
    requestAnimationFrame(() => {
      setIsModalVisible(true);
    });
  };

  const closeModal = () => {
    setIsModalVisible(false);
    window.setTimeout(() => {
      setSelectedCert(null);
    }, 260);
  };

  useEffect(() => {
    if (!selectedCert) return;

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [selectedCert]);

  const handleMouseMove = (
    event: React.MouseEvent<HTMLDivElement>,
    index: number
  ) => {
    const card = cardRefs.current[index];
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    card.style.setProperty("--mouse-x", `${x}px`);
    card.style.setProperty("--mouse-y", `${y}px`);

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -4;
    const rotateY = ((x - centerX) / centerX) * 4;

    card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
  };

  const handleMouseLeave = (index: number) => {
    const card = cardRefs.current[index];
    if (!card) return;

    card.style.transform =
      "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)";
    card.style.setProperty("--mouse-x", "-1000px");
    card.style.setProperty("--mouse-y", "-1000px");
  };

  return (
    <section
      id="certifications"
      className="relative px-6 py-16 md:py-28 overflow-hidden"
    >
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[360px] bg-gradient-to-tr from-cyan-500/10 via-blue-600/10 to-purple-600/10 rounded-full blur-3xl opacity-45 pointer-events-none -z-10 animate-ambient" />

      <div className="max-w-6xl mx-auto">
        {/* Section Heading + Filter Pills */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm text-blue-400 tracking-widest uppercase font-medium">
              Certifications
            </p>
            <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight text-white">
              Credentials &amp; learning
            </h2>
            <p className="mt-4 text-base md:text-lg text-gray-400 leading-relaxed">
              Verified courses, specializations, and technical milestones — currently showcasing demo certificates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categoryTabs.map((tab) => {
              const count =
                tab.id === "all"
                  ? demoCertificates.length
                  : demoCertificates.filter((c) => c.category === tab.id).length;
              const isActive = activeCategory === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs md:text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? "bg-blue-500/20 border border-blue-400/50 text-blue-300 shadow-lg shadow-blue-500/10"
                      : "border border-white/10 bg-white/[0.02] text-gray-400 hover:border-white/20 hover:text-white"
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Certificates Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCertificates.map((cert, idx) => (
            <div
              key={`${activeCategory}-${cert.id}`}
              style={{ animationDelay: `${idx * 90}ms` }}
              className="card-tilt-container cert-card-enter flex"
            >
              <div
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onMouseMove={(e) => handleMouseMove(e, idx)}
                onMouseLeave={() => handleMouseLeave(idx)}
                className="spotlight-card rotating-border group relative w-full rounded-2xl border border-white/10 bg-white/[0.02] p-7 md:p-8 flex flex-col justify-between transition-all duration-300 hover:border-blue-400/35 hover:shadow-2xl hover:shadow-blue-500/10"
              >
                {/* Clipped decorative foil sheen + top accent ribbon */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${cert.accentGradient} opacity-70 transition-opacity duration-300 group-hover:opacity-100`}
                  />
                  <div className="cert-foil-sheen-layer" />
                </div>

                <div>
                  {/* Header: Issuer Emblem + Demo / Date Badges */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-black/60 shadow-inner">
                        <div
                          className={`absolute inset-0 rounded-xl bg-gradient-to-br ${cert.accentGradient} opacity-20 transition-opacity duration-300 group-hover:opacity-40`}
                        />
                        <span className="relative text-xs font-bold tracking-wider text-white">
                          {cert.issuerShort}
                        </span>
                      </div>

                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-blue-400">
                          {cert.issuer}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          Issued {cert.issueDate}
                        </p>
                      </div>
                    </div>

                    {cert.isDemo && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-cyan-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                        Demo
                      </span>
                    )}
                  </div>

                  {/* Certificate Title */}
                  <h3 className="mt-6 text-xl md:text-2xl font-semibold tracking-tight text-white transition-colors duration-300 group-hover:text-blue-200">
                    {cert.title}
                  </h3>

                  {/* Summary */}
                  <p className="mt-3 text-sm md:text-base leading-relaxed text-gray-400">
                    {cert.summary}
                  </p>

                  {/* Skills Covered */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {cert.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-gray-300 transition-colors duration-300 group-hover:border-blue-400/30 group-hover:text-white"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer: Credential ID + Preview Action */}
                <div className="mt-7 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xs text-gray-500">
                    ID: {cert.credentialId}
                  </span>

                  <button
                    type="button"
                    onClick={() => openModal(cert)}
                    className="btn-shine inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white transition-all duration-300 hover:border-blue-400/50 hover:bg-blue-500/15 hover:text-blue-200 active:scale-95"
                  >
                    <span>Preview Certificate</span>
                    <svg
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Smooth Animated Digital Certificate Preview Modal */}
      {selectedCert &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedCert.title} preview`}
            onClick={closeModal}
            className={`fixed inset-0 z-[9998] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl transition-opacity duration-300 ${
              isModalVisible ? "opacity-100" : "opacity-0"
            }`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/15 bg-[#090d16] p-1 shadow-2xl shadow-blue-500/20 transition-all duration-300 ease-out ${
                isModalVisible
                  ? "scale-100 translate-y-0 opacity-100"
                  : "scale-95 translate-y-4 opacity-0"
              }`}
            >
              {/* Inner Certificate Frame */}
              <div className="relative rounded-[20px] border border-white/10 bg-gradient-to-br from-[#0c1220] via-[#070a12] to-[#0b1020] p-7 sm:p-10">
                {/* Decorative corner highlights */}
                <div
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${selectedCert.accentGradient}`}
                />

                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-[0.2em] text-blue-400">
                      Certificate of Completion
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {selectedCert.isDemo
                        ? "Demo Certificate Preview — Replace with official credential"
                        : selectedCert.issuer}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Close certificate preview"
                    className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-gray-300 transition-colors hover:border-red-400/40 hover:bg-red-500/15 hover:text-white"
                  >
                    Close [ESC]
                  </button>
                </div>

                <div className="my-8 border-y border-white/10 py-8 text-center">
                  <p className="text-xs uppercase tracking-[0.25em] text-gray-500">
                    Awarded To
                  </p>
                  <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    Vivek Mittal
                  </p>
                  <p className="mt-4 text-sm text-gray-400">
                    for successfully completing
                  </p>
                  <h3 className="mt-2 text-xl sm:text-2xl font-semibold text-blue-300">
                    {selectedCert.title}
                  </h3>
                  <p className="mt-3 text-sm text-gray-400">
                    Issued by <span className="text-white font-medium">{selectedCert.issuer}</span> • {selectedCert.issueDate}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    {selectedCert.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-xs text-blue-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <span className="font-mono text-xs text-gray-400 shrink-0">
                    {selectedCert.credentialId}
                  </span>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
