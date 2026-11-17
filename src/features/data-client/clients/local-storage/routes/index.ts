import type { DataClient } from "../../../common/types";
import AuthRepository from "../../next-api/routes/auth";
import CloudProjectsRepository from "../../next-api/routes/cloud-projects";
import TemplatesRepository from "../../next-api/routes/templates";
import SceneDraftsRepository from "./scene-drafts";

// NOTE: The session, the cloud projects and the templates live in Supabase, so every data source reaches them
//       through the app's API routes
const dataClient: DataClient = {
	auth: new AuthRepository(),
	cloudProjects: new CloudProjectsRepository(),
	sceneDrafts: new SceneDraftsRepository(),
	templates: new TemplatesRepository(),
};

export default dataClient;
