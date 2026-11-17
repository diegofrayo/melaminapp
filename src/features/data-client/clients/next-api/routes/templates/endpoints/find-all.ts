import type { ITemplatesRepository, Template } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

const findAll: ITemplatesRepository["findAll"] = async function findAll() {
	return apiClient.get<Template[]>("/templates");
};

export default findAll;
