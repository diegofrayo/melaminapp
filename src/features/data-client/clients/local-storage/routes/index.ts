import type { DataClient } from "../../../common/types";
import AuthRepository from "../../next-api/routes/auth";
import CloudProjectsRepository from "../../next-api/routes/cloud-projects";
import SceneDraftsRepository from "./scene-drafts";

// NOTE: The session and the cloud projects live in Supabase, so every data source reaches them
//       through the app's API routes
const dataClient: DataClient = {
	auth: new AuthRepository(),
	cloudProjects: new CloudProjectsRepository(),
	sceneDrafts: new SceneDraftsRepository(),
};

export default dataClient;
