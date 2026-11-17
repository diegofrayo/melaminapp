import type { ITemplatesRepository, Template } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

const reorderTemplates: ITemplatesRepository["reorder"] = async function reorderTemplates(params) {
	return apiClient.put<Template[]>("/templates/order", params);
};

export default reorderTemplates;
