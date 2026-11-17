import type { ITemplatesRepository, Template } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

const saveScene: ITemplatesRepository["saveScene"] = async function saveScene(templateId, params) {
	return apiClient.put<Template>(`/templates/${templateId}/scene`, params.sceneFileContent);
};

export default saveScene;
