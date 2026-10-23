import type { ComponentProps } from "react";
import Markdown, { type Components, type ExtraProps } from "react-markdown";

import cn from "@diegofrayo-pkg/cn";

import { Box } from "~/components/primitive";

type ProjectNotesMarkdownProps = {
	notes: string;
};

// The project notes rendered as Markdown (CommonMark, no GFM). `react-markdown` builds React elements, so raw
// HTML in the notes shows as text and unsafe URLs (e.g. `javascript:`) are dropped.
// NOTE: The elements are styled from the wrapper with descendant selectors, since there's no typography plugin
function ProjectNotesMarkdown({ notes }: ProjectNotesMarkdownProps): React.ReactElement {
	// --- STYLES ---
	const classes = {
		container: cn(
			"text-sm break-words text-neutral-800",
			"[&>*+*]:mt-3",
			"[&_h1]:text-lg [&_h1]:font-semibold [&_h2]:text-base [&_h2]:font-semibold",
			"[&_h3]:font-semibold [&_h4]:font-semibold [&_h5]:font-semibold [&_h6]:font-semibold",
			"[&_li+li]:mt-1 [&_li>ol]:mt-1 [&_li>ul]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5",
			"[&_em]:italic [&_strong]:font-semibold",
			"[&_a]:text-sky-700 [&_a]:underline [&_a:hover]:text-sky-900",
			"[&_blockquote]:border-l-4 [&_blockquote]:border-neutral-300 [&_blockquote]:pl-3 [&_blockquote]:text-neutral-600",
			"[&_code]:rounded [&_code]:bg-neutral-200 [&_code]:px-1 [&_code]:font-mono [&_code]:text-xs",
			"[&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-neutral-200 [&_pre]:p-3",
			"[&_pre_code]:bg-transparent [&_pre_code]:p-0",
			"[&_hr]:border-neutral-300",
		),
	};

	return (
		<Box className={classes.container}>
			<Markdown components={MARKDOWN_COMPONENTS}>{notes}</Markdown>
		</Box>
	);
}

export default ProjectNotesMarkdown;

// --- COMPONENTS ---

type MarkdownLinkProps = ComponentProps<"a"> & ExtraProps;

// Links in the notes open in a new tab, so the editor stays open.
// NOTE: The `Link` primitive is for pages of the app (Next.js navigation), so this uses the native element
function MarkdownLink({ children, href }: MarkdownLinkProps): React.ReactElement {
	return (
		<a
			href={href}
			rel="noopener noreferrer"
			target="_blank"
		>
			{children}
		</a>
	);
}

const MARKDOWN_COMPONENTS: Components = {
	a: MarkdownLink,
};
