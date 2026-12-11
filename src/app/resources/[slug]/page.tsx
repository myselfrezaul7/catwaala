import { resources } from "@/data/resources";
import { notFound, redirect } from "next/navigation";
import { ResourceDetailClient } from "@/components/resources/ResourceDetailClient";

export const dynamicParams = false;

export function generateStaticParams() {
    return resources
        .filter((r) => r.slug !== "local-vet-directory")
        .map((r) => ({ slug: r.slug }));
}

interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

export default async function ResourcePage({ params }: PageProps) {
    const { slug } = await params;

    if (slug === "local-vet-directory") {
        redirect("/find-vet");
    }

    const resource = resources.find((r) => r.slug === slug);

    if (!resource) {
        notFound();
    }

    const headings = resource.content
        .split("\n")
        .filter((line) => line.startsWith("## "))
        .map((line) => line.replace("##", "").trim());

    const otherResources = resources
        .filter((r) => r.slug !== slug && r.slug !== "local-vet-directory")
        .slice(0, 2);

    return (
        <ResourceDetailClient
            resource={resource}
            headings={headings}
            otherResources={otherResources}
        />
    );
}
