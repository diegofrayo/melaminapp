import type { IAuthRepository } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

const signOut: IAuthRepository["signOut"] = async function signOut() {
	await apiClient.post<void>("/auth/sign-out");
};

export default signOut;
