import type { DataClient } from "../../../common/types";
import ProjectsRepository from "./projects";
import ScenesRepository from "./scenes";

const dataClient: DataClient = {
	projects: new ProjectsRepository(),
	scenes: new ScenesRepository(),
};

export default dataClient;
