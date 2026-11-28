// Gobble Run tuning: world size, physics, chase pressure and the escape line.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452;
export const ESCAPE_METRES = 1000;

export const GRAVITY = 2400;          // px per second^2
export const JUMP_VELOCITY = -920;    // px per second
export const TURKEY_X = 300;          // the turkey's fixed screen x; the world scrolls

export const START_SPEED = 330;       // px per second
export const MAX_SPEED = 640;
export const SPEED_RAMP = 3.2;        // px per second gained per second

export const GAP_START = 62;          // farmer gap, percent of the chase meter
export const GAP_STUMBLE = 21;        // gap lost when the turkey trips on something
export const GAP_CORN = 6;            // gap regained per corn cob
export const GAP_PRESSURE = 1.15;     // gap lost per second: the farmer does not tire

export const FEATHERS_START = 3;      // hits the turkey can take
