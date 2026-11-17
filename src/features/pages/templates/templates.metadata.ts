import { getIntlayer, type LocalesValues } from "intlayer";

type GetTemplatesPageMetadataReturn = {
	title: string;
	robots: { index: false; follow: false };
};

// NOTE: Only the admin can open it, so it's never indexed
export function getTemplatesPageMetadata(locale: LocalesValues): GetTemplatesPageMetadataReturn {
	return {
		title: getIntlayer("templates-page", locale).metadataTitle,
		robots: { index: false, follow: false },
	};
}
