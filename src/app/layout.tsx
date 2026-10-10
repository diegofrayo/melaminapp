import { getHTMLTextDir, getIntlayer } from "intlayer";
import type { Metadata } from "next";
import { getLocale, IntlayerProvider } from "next-intlayer/server";

import "./globals.css";

export const generateMetadata = async (): Promise<Metadata> => {
	const locale = await getLocale();
	const { title, description } = getIntlayer("metadata", locale);

	return {
		title,
		description,
		icons: { icon: "https://fav.farm/🪚" },
		// NOTE: Personal project, it must not be indexed by search engines
		robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
	};
};

export default async function RootLayout({
	children,
}: {
	children: React.ReactNode;
}): Promise<React.ReactElement> {
	const locale = await getLocale();

	return (
		<html
			dir={getHTMLTextDir(locale)}
			lang={locale}
		>
			<body>
				<IntlayerProvider locale={locale}>{children}</IntlayerProvider>
			</body>
		</html>
	);
}
