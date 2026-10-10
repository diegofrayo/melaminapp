import type { DataClient } from "../../../common/types";
import ScenesRepository from "./scenes";

const dataClient: DataClient = {
	scenes: new ScenesRepository(),
};

export default dataClient;
