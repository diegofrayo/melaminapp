import envalid, { str, url } from "@diegofrayo-pkg/next-envalid";

export const EnvVars = envalid(
	{
		BACKEND_URL: url(),
		SUPABASE_URL: url(),
		SUPABASE_PUBLISHABLE_KEY: str(),
		WEBSITE_URL: url(),
	},
	{
		BACKEND_URL: process.env["BACKEND_URL"],
		SUPABASE_URL: process.env["SUPABASE_URL"],
		SUPABASE_PUBLISHABLE_KEY: process.env["SUPABASE_PUBLISHABLE_KEY"],
		WEBSITE_URL: process.env["WEBSITE_URL"],
	},
);
