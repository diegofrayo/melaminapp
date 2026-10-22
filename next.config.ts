import type { NextConfig } from "next";
import { withIntlayer } from "next-intlayer/server";

const nextConfig: NextConfig = {
	allowedDevOrigins: ["melaminapp.local"],
	reactStrictMode: false,
	experimental: {
		agentUpgrade: "security",
	},

	// NOTE: Personal project, it must not be indexed by search engines (covers non-HTML responses too)
	async headers() {
		return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
	},
};

export default withIntlayer(nextConfig);
