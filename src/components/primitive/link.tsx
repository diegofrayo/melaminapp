import type { ComponentProps } from "react";
import NextLink from "next/link";

type LinkProps = ComponentProps<typeof NextLink>;

// Link to a page of the app, with client-side navigation
function Link(props: LinkProps): React.ReactElement {
	return <NextLink {...props} />;
}

export default Link;
