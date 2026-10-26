// Base name (without extension) of the files exported from the editor: the project name without the
// characters file systems reject
// NOTE: Scenes not saved as a project yet have no name, so they are exported with the current date
export function getExportFileName(name: string | undefined): string {
	const safeName = name?.replace(/[\\/:*?"<>|]/g, "-").trim() ?? "";

	return safeName === "" ? `melaminapp-${new Date().toISOString().slice(0, 10)}` : safeName;
}
