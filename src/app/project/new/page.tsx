import { redirect } from "next/navigation";

// Opens the editor with a new project, with its own id
export default function NewProjectRoute(): never {
	redirect(`/project/${crypto.randomUUID()}`);
}
