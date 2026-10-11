import type { DataClient } from "../../../common/types";
import AuthRepository from "../../next-api/routes/auth";
import ProjectsRepository from "./projects";
import ScenesRepository from "./scenes";

// NOTE: The session lives in Supabase, so every data source signs in through the app's API routes
const dataClient: DataClient = {
	auth: new AuthRepository(),
	projects: new ProjectsRepository(),
	scenes: new ScenesRepository(),
};

export default dataClient;
