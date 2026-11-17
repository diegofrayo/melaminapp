import { parseSceneDocument } from "~/features/editor-3d";

import type { ITemplatesRepository } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";
import type { GetPublicTemplateResponse } from "../../../common/next-api.types";

// NOTE: The scenes are validated like an imported file, so their invalid objects are dropped
const findAllPublic: ITemplatesRepository["findAllPublic"] = async function findAllPublic() {
	const response = await apiClient.get<GetPublicTemplateResponse[]>("/templates/public");

	return response.map(({ id, name, groups, objects }) => {
		const document = parseSceneDocument({ groups, objects });

		return { id, name, groups: document.groups, objects: document.objects };
	});
};

export default findAllPublic;
