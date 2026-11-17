import type { ITemplatesRepository, Template } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

const createTemplate: ITemplatesRepository["create"] = async function createTemplate(params) {
	return apiClient.post<Template>("/templates", params);
};

export default createTemplate;
