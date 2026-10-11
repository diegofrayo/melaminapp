import envalid, { str, url } from "@diegofrayo-pkg/next-envalid";

export const EnvVars = envalid(
	{
		SUPABASE_URL: url(),
		SUPABASE_PUBLISHABLE_KEY: str(),
		SUPABASE_SERVICE_ROLE_KEY: str(),
		WEBSITE_URL: url(),
	},
	{
		SUPABASE_URL: process.env["SUPABASE_URL"],
		SUPABASE_PUBLISHABLE_KEY: process.env["SUPABASE_PUBLISHABLE_KEY"],
		SUPABASE_SERVICE_ROLE_KEY: process.env["SUPABASE_SERVICE_ROLE_KEY"],
		WEBSITE_URL: process.env["WEBSITE_URL"],
	},
);
