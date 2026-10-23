import { t, type Dictionary } from "intlayer";

const projectNotesContent = {
	key: "project-notes",
	content: {
		button: t({ es: "Notas" }),
		title: t({ es: "Notas del proyecto" }),
		empty: t({ es: "Este proyecto aún no tiene notas." }),
		textareaLabel: t({ es: "Notas del proyecto" }),
		textareaPlaceholder: t({ es: "Escribe aquí las notas del proyecto…" }),
		markdownHint: t({
			es: "Admite Markdown: **negrita**, *cursiva*, # títulos, - listas, [enlace](url)",
		}),
		edit: t({ es: "Editar" }),
		save: t({ es: "Guardar" }),
		cancel: t({ es: "Cancelar" }),
		close: t({ es: "Cerrar" }),
	},
} satisfies Dictionary;

export default projectNotesContent;
