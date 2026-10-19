import { t, type Dictionary } from "intlayer";

const insertMenuContent = {
	key: "insert-menu",
	content: {
		title: t({ es: "Insertar aquí" }),
		selectionActions: {
			group: t({ es: "Agrupar" }),
			ungroup: t({ es: "Desagrupar" }),
			hide: t({ es: "Ocultar" }),
			show: t({ es: "Mostrar" }),
			duplicate: t({ es: "Duplicar" }),
			delete: t({ es: "Eliminar" }),
		},
	},
} satisfies Dictionary;

export default insertMenuContent;
