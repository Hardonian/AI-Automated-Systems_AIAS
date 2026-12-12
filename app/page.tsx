import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";

import { InstantRoiSizer } from "@/components/home/instant-roi-sizer";
import {
  OrganizationSchema,
  ServiceListSchema,
  WebSiteSchema,
} from "@/components/seo/structured-data";
import { generateMetadata as generateSEOMetadata } from "@/lib/seo/metadata";
import {
  getPrimaryCtaHref,
  homeExperience,
  siteContent,
} from "@/src/content/site";

import styles from "./home.module.css";

export const metadata = {
  ...generateSEOMetadata({
    title: "AI Automated Systems | AI Systems That Ship — And Stay Running",
    description:
      "AIAS designs and operationalizes deterministic, static-first automation systems that blend controlled AI assistance with measurable business outcomes.",
    canonical: "/",
  }),
};

export default function HomePage() {
  return (
    <>
      <WebSiteSchema hasSiteSearch={true} />
      <OrganizationSchema />
      <ServiceListSchema
        services={siteContent.services.map((service) => ({
          name: service.title,
          description: service.description,
          serviceType: "AI automation consulting",
        }))}
      />
      <div className={styles.home}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                <span aria-hidden="true" />
                {homeExperience.eyebrow}
              </p>
              <h1 id="hero-title">{siteContent.brand.tagline}</h1>
              <p className={styles.heroIntro}>{homeExperience.intro}</p>
              <div className={styles.heroActions} data-testid="hero-cta-group">
                <Link
                  className={styles.primaryButton}
                  href={getPrimaryCtaHref()}
                >
                  {siteContent.positioning.primaryCTA.label}
                  <ArrowUpRight aria-hidden="true" size={18} />
                </Link>
                <Link
                  className={styles.textLink}
                  href={siteContent.positioning.secondaryCTA.href}
                >
                  {siteContent.positioning.secondaryCTA.label}
                  <ArrowRight aria-hidden="true" size={17} />
                </Link>
              </div>
            </div>
            <div
              className={styles.heroArt}
              aria-label="A workflow from idea to human oversight"
            >
              <div className={styles.artHeader}>
                <span>AIAS / FIELD NOTES</span>
                <span>01 — 04</span>
              </div>
              <div className={styles.orbit} aria-hidden="true">
                <div className={styles.orbitInner}>
                  <span>AI</span>
                  <small>+ HUMAN</small>
                </div>
              </div>
              <div className={styles.artCaption}>
                <span>{homeExperience.diagramLabel}</span>
                <ArrowDownRight aria-hidden="true" size={24} />
              </div>
              <ol className={styles.artSteps}>
                {homeExperience.diagramSteps.map((step, index) => (
                  <li key={step}>
                    <span>0{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className={styles.heroFoot}>
            <span>Built for people. Designed for what’s next.</span>
            <a href="#start">
              Explore AIAS <ArrowDownRight aria-hidden="true" size={15} />
            </a>
          </div>
        </section>

        <section
          className={styles.paths}
          id="start"
          aria-labelledby="paths-title"
        >
          <div className={styles.sectionHeading}>
            <p className={styles.sectionLabel}>{homeExperience.pathsEyebrow}</p>
            <h2 id="paths-title">{homeExperience.pathsTitle}</h2>
          </div>
          <div className={styles.pathGrid}>
            {homeExperience.paths.map((path) => (
              <Link className={styles.path} href={path.href} key={path.number}>
                <div className={styles.pathTop}>
                  <span>{path.number} /</span>
                  <ArrowUpRight aria-hidden="true" size={21} />
                </div>
                <h3>{path.title}</h3>
                <p>{path.description}</p>
                <span className={styles.pathLink}>
                  {path.link} <ArrowRight aria-hidden="true" size={16} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className={styles.approach} aria-labelledby="approach-title">
          <div className={styles.approachInner}>
            <div className={styles.approachCopy}>
              <p className={styles.sectionLabel}>
                {homeExperience.approachEyebrow}
              </p>
              <h2 id="approach-title">{homeExperience.approachTitle}</h2>
              <p>{homeExperience.approachDescription}</p>
              <Link className={styles.textLink} href="/how-it-works">
                See how we work <ArrowRight aria-hidden="true" size={17} />
              </Link>
            </div>
            <div className={styles.methodVisual}>
              <div className={styles.imageFrame}>
                <Image
                  src="/images/workflow_schema.avif"
                  alt="An illustration of a connected workflow"
                  fill
                  sizes="(min-width: 768px) 45vw, 100vw"
                  className={styles.workflowImage}
                />
              </div>
              <div className={styles.imageCaption}>
                <span>THE WORKFLOW</span>
                <span>CONSIDERED, END TO END ↗</span>
              </div>
            </div>
          </div>
          <div className={styles.principles}>
            {homeExperience.principles.map((principle, index) => (
              <div key={principle.title}>
                <span>0{index + 1}</span>
                <h3>{principle.title}</h3>
                <p>{principle.description}</p>
              </div>
            ))}
          </div>
        </section>

        <InstantRoiSizer />

        <section className={styles.finalCta}>
          <div>
            <p className={styles.sectionLabel}>{homeExperience.finalEyebrow}</p>
            <h2>{homeExperience.finalTitle}</h2>
            <p>{homeExperience.finalDescription}</p>
          </div>
          <Link className={styles.primaryButton} href={getPrimaryCtaHref()}>
            {siteContent.positioning.primaryCTA.label}
            <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
        </section>
      </div>
    </>
  );
}
