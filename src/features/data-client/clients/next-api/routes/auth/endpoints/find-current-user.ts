import type { IAuthRepository } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";
import type { GetSessionResponse } from "../../../common/next-api.types";

const findCurrentUser: IAuthRepository["findCurrentUser"] = async function findCurrentUser() {
	const response = await apiClient.get<GetSessionResponse>("/auth/session");

	return response.user;
};

export default findCurrentUser;
