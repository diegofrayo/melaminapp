import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	allowedDevOrigins: ["melamina-3d.local"],
	reactStrictMode: false,

	// NOTE: Personal project, it must not be indexed by search engines (covers non-HTML responses too)
	async headers() {
		return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
	},
};

export default nextConfig;
