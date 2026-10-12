import { keyMirror } from "@diegofrayo-pkg/utilities/arrays-and-objects";

import * as LibraryIcons from "./library-icons";
import InlineIcons from "./svg-icons";

export const Icons = { ...InlineIcons, ...LibraryIcons };

export type IconName = keyof typeof Icons;

export const IconCatalog = keyMirror(Object.keys(Icons)) satisfies Record<IconName, IconName>;
