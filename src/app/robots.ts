import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: [
                "/private/",
                "/admin/",
                "/profile/",
                "/dashboard/",
                "/login",
                "/signup",
                "/auth/",
                "/api/",
                "/find-vet?*",
                "/adopt?*",
            ],
        },
        sitemap: "https://www.catwaala.com/sitemap.xml",
    };
}
