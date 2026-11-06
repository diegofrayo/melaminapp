// Initial camera of the 3D view, shared by the editor and the viewer
export const CAMERA_SETTINGS = { fov: 45, near: 0.01, far: 100, position: [1.6, 1.2, 2] } as const;

// Solid background of the 3D view. The axes fade their ends into it (see `scene-axes.tsx`)
export const SCENE_BACKGROUND_COLOR = "#f4f4f5";

// NOTE: Three.js units in the scene are meters. Keeping the camera within this distance of its target keeps
// the depth precision good enough to avoid the floor axes flickering with the grid (see `scene-axes.tsx`)
export const CAMERA_MAX_DISTANCE = 20;

// NOTE: The full polar range lets the camera orbit below the floor to see the bottom of the objects.
// OrbitControls already keeps the camera slightly away from the exact poles, so it never flips
export const CAMERA_MAX_POLAR_ANGLE = Math.PI;

// NOTE: Half the default speed (1), so the same mouse drag rotates the camera less
export const CAMERA_ROTATE_SPEED = 0.5;

// NOTE: With damping on, the rotation eases to a stop after releasing the mouse instead of stopping abruptly.
// A lower value glides for longer
export const CAMERA_DAMPING_FACTOR = 0.05;
