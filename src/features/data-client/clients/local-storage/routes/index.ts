import type { DataClient } from "../../../common/types";
import AuthRepository from "../../next-api/routes/auth";
import CloudProjectsRepository from "../../next-api/routes/cloud-projects";
import ProjectsRepository from "./projects";
import ScenesRepository from "./scenes";

// NOTE: The session and the cloud projects live in Supabase, so every data source reaches them
//       through the app's API routes
const dataClient: DataClient = {
	auth: new AuthRepository(),
	cloudProjects: new CloudProjectsRepository(),
	projects: new ProjectsRepository(),
	scenes: new ScenesRepository(),
};

export default dataClient;
