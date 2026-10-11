import type { IAuthRepository } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

const sendMagicLink: IAuthRepository["sendMagicLink"] = async function sendMagicLink(params) {
	await apiClient.post<void>("/auth/magic-link", params);
};

export default sendMagicLink;
