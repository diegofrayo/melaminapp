import { getIntlayer, type LocalesValues } from "intlayer";

type GetTemplateEditorPageMetadataParams = {
	locale: LocalesValues;
	templateName: string;
};

type GetTemplateEditorPageMetadataReturn = {
	title: string;
	robots: { index: false; follow: false };
};

// NOTE: Only the admin can open it, so it's never indexed
export function getTemplateEditorPageMetadata({
	locale,
	templateName,
}: GetTemplateEditorPageMetadataParams): GetTemplateEditorPageMetadataReturn {
	const suffix = getIntlayer("template-editor-page", locale).metadataTitleSuffix;

	return { title: `${templateName} - ${suffix}`, robots: { index: false, follow: false } };
}
