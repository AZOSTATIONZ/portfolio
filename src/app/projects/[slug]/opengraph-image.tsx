import { ImageResponse } from "next/og";
import { getAllProjects, getProject } from "@/lib/projects";
import { CATEGORIES, STATUSES } from "@/data/taxonomy";
import { profile } from "@/data/profile";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Project summary card";

export function generateStaticParams() {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

export default async function ProjectOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  const title = project?.title ?? "Project";
  const status = project ? STATUSES[project.status].label : "";
  const category = project ? CATEGORIES[project.category].label : "";
  const tags = project ? [...(project.microcontrollers ?? []), ...(project.communication ?? [])].slice(0, 4) : [];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#ffffff",
          color: "#1a1c20",
          padding: 72,
          borderTop: "16px solid #4a76ee",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 26, fontWeight: 600 }}>
          <div style={{ display: "flex", color: "#2f56c9" }}>{category}</div>
          <div
            style={{
              display: "flex",
              border: "2px solid #c9d7fb",
              background: "#eef2fd",
              color: "#1f3fa0",
              borderRadius: 40,
              padding: "6px 22px",
            }}
          >
            {status}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: title.length > 26 ? 80 : 100, fontWeight: 700, lineHeight: 1.04, letterSpacing: -2 }}>
          {title}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 28 }}>
          <div style={{ display: "flex", gap: 12 }}>
            {tags.map((t) => (
              <div
                key={t}
                style={{ display: "flex", background: "#f3f5fb", border: "2px solid #dfe5f6", borderRadius: 40, padding: "6px 20px", fontSize: 24, color: "#2f56c9" }}
              >
                {t}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", color: "#5a5f6b" }}>{profile.name}</div>
        </div>
      </div>
    ),
    size,
  );
}
