import { getIntlayer, type LocalesValues } from "intlayer";

type GetHomePageMetadataReturn = {
	title: string;
};

export function getHomePageMetadata(locale: LocalesValues): GetHomePageMetadataReturn {
	return { title: getIntlayer("home-page", locale).metadataTitle };
}
