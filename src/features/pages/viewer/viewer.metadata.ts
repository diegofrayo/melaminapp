type GetViewerPageMetadataReturn = {
	title: string;
};

export function getViewerPageMetadata(projectName: string): GetViewerPageMetadataReturn {
	return { title: `${projectName} | Melaminapp` };
}
