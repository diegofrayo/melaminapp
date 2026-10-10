import LocalStorageRouter from "./clients/local-storage";
import type { DataClient, DataSource } from "./common/types";

const DATA_SOURCE: DataSource = "local-storage";

const DATA_CLIENTS: Record<DataSource, DataClient> = {
	"local-storage": LocalStorageRouter,
};

const dataClient = DATA_CLIENTS[DATA_SOURCE];

export default dataClient;

// --- RE-EXPORTS ---

export type * from "./common/types";
