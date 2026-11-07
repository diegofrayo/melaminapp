type GetEditorPageMetadataReturn = {
	title: string;
};

export function getEditorPageMetadata(projectName: string): GetEditorPageMetadataReturn {
	return { title: `${projectName} - Melaminapp` };
}
