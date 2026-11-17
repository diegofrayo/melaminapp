import { useId } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, InlineText, Select } from "~/components/primitive";

import { CUTLIST_TEMPLATES, isCutlistTemplate, type CutlistTemplate } from "../utils/cutlist-table";

type CutlistTemplateSelectProps = {
	value: CutlistTemplate;

	onValueChange: (value: CutlistTemplate) => void;
};

// "Plantilla" select of the cutlist modal footer: the format of the copied TSV and the downloaded CSV
function CutlistTemplateSelect({
	value,
	onValueChange,
}: CutlistTemplateSelectProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("cutlist");
	const selectId = useId();

	// --- HANDLERS ---
	function handleValueChange(newValue: string): void {
		if (isCutlistTemplate(newValue)) onValueChange(newValue);
	}

	return (
		<Box className={styles.container}>
			<InlineText>
				<label
					className={styles.label}
					htmlFor={selectId}
				>
					{content.template}
				</label>
			</InlineText>
			<Select
				className={styles.trigger}
				formattedValue={content.templates[value].value}
				id={selectId}
				value={value}
				onValueChange={handleValueChange}
			>
				{CUTLIST_TEMPLATES.map((template) => (
					<Select.Item
						key={template}
						className={styles.item}
						value={template}
					>
						{content.templates[template]}
					</Select.Item>
				))}
			</Select>
		</Box>
	);
}

export default CutlistTemplateSelect;

// --- STYLES ---

const styles = {
	container: cn("flex items-center gap-2"),
	label: cn("text-xs whitespace-nowrap text-neutral-500"),
	trigger: cn(
		"h-8 w-52 rounded-md border border-neutral-300 bg-white px-2 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none",
	),
	item: cn("text-sm"),
};
