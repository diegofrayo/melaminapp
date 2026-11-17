import { t, type Dictionary } from "intlayer";

const editorPanelContent = {
	key: "editor-panel",
	content: {
		objectsList: {
			excludedFromCutlist: t({ es: "Excluido de la lista de cortes" }),
			hasSceneAction: t({ es: "Tiene una acción en el visor" }),
			title: t({ es: "Objetos" }),
			emptyScene: t({ es: "La escena está vacía. Añade un tablero para empezar." }),
			showAll: t({ es: "Mostrar todo" }),
			showAllTitle: t({ es: "Mostrar todos los objetos ocultos (Mayús + H)" }),
			hiddenCount: t({ es: "ocultos" }),
			rename: t({ es: "Renombrar" }),
			doubleClickToRename: t({ es: "Doble clic para renombrar" }),
			dragToReorder: t({ es: "Arrastra para reordenar" }),
			show: t({ es: "Mostrar" }),
			hide: t({ es: "Ocultar" }),
			expand: t({ es: "Expandir" }),
			collapse: t({ es: "Contraer" }),
		},
		categories: {
			newCategory: t({ es: "Nueva categoría" }),
			emptyCategory: t({ es: "Categoría vacía. Arrastra aquí muebles u objetos." }),
			clickToToggle: t({ es: "Clic para abrir o cerrar, doble clic para renombrar" }),
			createModal: {
				title: t({ es: "Nueva categoría" }),
				name: t({ es: "Nombre" }),
				cancel: t({ es: "Cancelar" }),
				create: t({ es: "Crear" }),
			},
			nameErrors: {
				empty: t({ es: "Escribe un nombre" }),
				duplicate: t({ es: "Ya existe una categoría con ese nombre" }),
			},
			delete: t({ es: "Eliminar categoría" }),
			deleteDialog: {
				title: t({ es: "¿Eliminar la categoría" }),
				description: t({
					es: "Su contenido no se elimina: los muebles y objetos pasan a la raíz de la lista.",
				}),
				cancel: t({ es: "Cancelar" }),
				confirm: t({ es: "Eliminar" }),
			},
		},
		inspector: {
			name: t({ es: "Nombre" }),
			inGroup: t({ es: "en" }),
			properties: t({ es: "Propiedades" }),
			noSelection: t({ es: "Ningún objeto seleccionado" }),
			position: t({ es: "Posición" }),
			rotation: t({ es: "Rotación" }),
			actions: t({ es: "Acciones" }),
			multipleSelection: t({ es: "Selección múltiple" }),
			object: t({ es: "objeto" }),
			objects: t({ es: "objetos" }),
			cutlist: t({ es: "Lista de cortes" }),
			includeGroupInCutlist: t({ es: "Incluir el grupo en la lista de cortes" }),
		},
		position: {
			elevation: t({ es: "Elevación" }),
			cornerHint: t({ es: "Medida desde la esquina izquierda, inferior y trasera." }),
			verticalGuideHint: t({ es: "Guía vertical: se mueve en X y Z." }),
			horizontalGuideHint: t({ es: "Guía horizontal: se mueve en elevación y Z." }),
		},
		rotation: {
			rotateAround: t({ es: "Rotar alrededor de" }),
		},
		sceneAction: {
			title: t({ es: "Acción" }),
			type: t({ es: "Al hacer clic en el visor" }),
			types: {
				none: t({ es: "Ninguna" }),
				"open-door": t({ es: "Abrir puerta" }),
				"open-drawer": t({ es: "Abrir cajón" }),
			},
			direction: t({ es: "Dirección" }),
			directions: {
				left: t({ es: "Desde la izquierda" }),
				right: t({ es: "Desde la derecha" }),
				top: t({ es: "Desde arriba" }),
				bottom: t({ es: "Desde abajo" }),
			},
			doorHint: t({ es: "La bisagra va en ese lado; la puerta se abre hacia su cara frontal." }),
			drawerWithoutRail: t({
				es: "El grupo no tiene rieles telescópicos: el cajón no se abrirá en el visor hasta que agregues uno.",
			}),
		},
		actions: {
			group: t({ es: "Agrupar" }),
			groupTitle: t({ es: "Agrupar como un mueble (Ctrl/⌘ + G)" }),
			ungroup: t({ es: "Desagrupar" }),
			ungroupTitle: t({ es: "Desagrupar (Ctrl/⌘ + Mayús + G)" }),
			show: t({ es: "Mostrar" }),
			hide: t({ es: "Ocultar" }),
			duplicate: t({ es: "Duplicar" }),
			duplicateTitle: t({ es: "Duplicar (Ctrl/⌘ + D)" }),
			delete: t({ es: "Eliminar" }),
			deleteTitle: t({ es: "Eliminar (Supr / Retroceso)" }),
		},
	},
} satisfies Dictionary;

export default editorPanelContent;
