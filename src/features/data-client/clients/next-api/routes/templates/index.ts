import type {
	CreateTemplateParams,
	ITemplatesRepository,
	PublicTemplate,
	ReorderTemplatesParams,
	SaveTemplateSceneParams,
	Template,
	UpdateTemplateParams,
} from "../../../../common/types";
import archiveTemplate from "./endpoints/archive";
import createTemplate from "./endpoints/create";
import findAll from "./endpoints/find-all";
import findAllPublic from "./endpoints/find-all-public";
import reorderTemplates from "./endpoints/reorder";
import saveScene from "./endpoints/save-scene";
import updateTemplate from "./endpoints/update";

class TemplatesRepository implements ITemplatesRepository {
	findAllPublic(): Promise<PublicTemplate[]> {
		return findAllPublic();
	}

	findAll(): Promise<Template[]> {
		return findAll();
	}

	create(params: CreateTemplateParams): Promise<Template> {
		return createTemplate(params);
	}

	update(templateId: Template["id"], params: UpdateTemplateParams): Promise<Template> {
		return updateTemplate(templateId, params);
	}

	archive(templateId: Template["id"]): Promise<Template> {
		return archiveTemplate(templateId);
	}

	saveScene(templateId: Template["id"], params: SaveTemplateSceneParams): Promise<Template> {
		return saveScene(templateId, params);
	}

	reorder(params: ReorderTemplatesParams): Promise<Template[]> {
		return reorderTemplates(params);
	}
}

export default TemplatesRepository;
