import { create } from "zustand";

import type { Preset } from "../presets/preset-catalog";

// The templates of the "Plantillas" library, as last loaded from the backend. `null` until the first
// load. Set through `presetCommands.setPresets`
export const usePresetsStore = create<{ presets: Preset[] | null }>()(() => ({ presets: null }));
