import type { ITemplatesRepository, Template } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

const archiveTemplate: ITemplatesRepository["archive"] = async function archiveTemplate(templateId) {
	return apiClient.post<Template>(`/templates/${templateId}/archive`);
};

export default archiveTemplate;
