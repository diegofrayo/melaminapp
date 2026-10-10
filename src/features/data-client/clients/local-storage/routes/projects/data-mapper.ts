import { parseSceneDocument } from "~/features/editor-3d";

import type { Project } from "../../../../common/types";
import type { RawProject } from "../../common/local-storage.types";

export const ProjectsDataMapper = {
	toDomain(rawProject: RawProject): Project {
		return {
			id: rawProject.id,
			name: rawProject.name,
			document: parseSceneDocument({ groups: rawProject.groups, objects: rawProject.objects }),
			createdAt: rawProject.createdAt,
			updatedAt: rawProject.updatedAt,
		};
	},
};
