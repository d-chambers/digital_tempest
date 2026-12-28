// Where everything on the title picture stands, shared by the painter and the page that shows it.
// Units are those of the machines: x right, y up, z toward the viewer.
export const EYE = [0, 2.7, 46];
/** The picture is a window on the plane z = 0, this far to each side, up and down. */
export const WINDOW = { side: 36, top: 21, bottom: -10 };
/** The three giants stand this far apart. */
export const APART = 14.5;
export const LAYERS = ['night', 'ore', 'left', 'right', 'front'];
/** Light is stored up to this strength, with more steps for the dark end. */
export const RANGE = 5;
/** Distance is stored as 1 - exp(-(d - NEAR) / FADE), and is 1 where there is only sky. */
export const NEAR = 20, FADE = 90;
