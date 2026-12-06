import { Hero } from "@/components/home/Hero";
import { About } from "@/components/home/About";
import { Skills } from "@/components/home/Skills";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { SoftwareProjects } from "@/components/home/SoftwareProjects";
import { SystemsSection } from "@/components/home/SystemsSection";
import { Education } from "@/components/home/Education";
import { Achievements } from "@/components/home/Achievements";
import { GithubSection } from "@/components/home/GithubSection";
import { Contact } from "@/components/home/Contact";
import { profile } from "@/data/profile";
import { education } from "@/data/education";
import { absoluteUrl } from "@/lib/site";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: absoluteUrl("/"),
  jobTitle: "Electronic Engineering student; embedded systems and IoT developer",
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Harare", addressCountry: "ZW" },
  affiliation: { "@type": "CollegeOrUniversity", name: education.degree.institution },
  sameAs: [profile.githubUrl],
  knowsAbout: ["Embedded systems", "Internet of Things", "LoRa", "ESP32", "Arduino", "Raspberry Pi", "PIC16F877A", "Electronics", "Web development"],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        // Escaping "<" keeps the JSON from ever closing the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <About />
      <Skills />
      <FeaturedProjects />
      <SoftwareProjects />
      <SystemsSection />
      <Education />
      <Achievements />
      <GithubSection />
      <Contact />
    </>
  );
}
