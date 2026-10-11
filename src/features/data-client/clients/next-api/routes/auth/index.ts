import type { IAuthRepository, SendMagicLinkParams, User } from "../../../../common/types";
import findCurrentUser from "./endpoints/find-current-user";
import sendMagicLink from "./endpoints/send-magic-link";
import signOut from "./endpoints/sign-out";

class AuthRepository implements IAuthRepository {
	findCurrentUser(): Promise<User | null> {
		return findCurrentUser();
	}

	sendMagicLink(params: SendMagicLinkParams): Promise<void> {
		return sendMagicLink(params);
	}

	signOut(): Promise<void> {
		return signOut();
	}
}

export default AuthRepository;
