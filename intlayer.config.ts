import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
	internationalization: {
		locales: [Locales.SPANISH],
		defaultLocale: Locales.SPANISH,
	},
	routing: {
		// NOTE: The locale is never added to the URLs (e.g. `/` instead of `/es`)
		mode: "no-prefix",
	},
};

export default config;
