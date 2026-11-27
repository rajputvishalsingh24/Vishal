import type { MetadataRoute } from "next";
import { getPublicPortfolioData } from "@/lib/portfolio-service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://vishalkumarsingh.vercel.app"
  ).replace(/\/+$/, "");

  const data = await getPublicPortfolioData();
  const projectRoutes: MetadataRoute.Sitemap = data.projects.map((project) => ({
    url: `${siteUrl}/projects/${project.slug}`,
    lastModified: new Date(project.updated_at || Date.now()),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const articleRoutes: MetadataRoute.Sitemap = data.articles
    .filter((a) => a.status === "published")
    .map((article) => ({
      url: `${siteUrl}/insights/${article.slug}`,
      lastModified: new Date(article.updated_at || Date.now()),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...(articleRoutes.length > 0
      ? [
          {
            url: `${siteUrl}/insights`,
            lastModified: new Date(),
            changeFrequency: "weekly" as const,
            priority: 0.7,
          },
        ]
      : []),
    ...projectRoutes,
    ...articleRoutes,
  ];
}
