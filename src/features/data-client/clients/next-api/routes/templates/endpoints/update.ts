import type { ITemplatesRepository, Template } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

const updateTemplate: ITemplatesRepository["update"] = async function updateTemplate(
	templateId,
	params,
) {
	return apiClient.patch<Template>(`/templates/${templateId}`, params);
};

export default updateTemplate;
