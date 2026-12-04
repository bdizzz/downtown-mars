import { CORRIDOR_KEY, DEMOLISH_KEY, HOTKEYS } from "../view/buildCatalog";
import { roomDefs } from "../sim/rooms";
import { touchFirst } from "../view/touch";

const GENERAL: [string, string][] = [
  ["Build", "The rail down the left: open a group, pick a room, click where it goes. What's in hand shows its choices (size, walls, the corridor tool's jobs) along the bottom"],
  ["Modes", "View, Map and Charts, bottom right: each opens its buttons along the bottom (again to close)"],
  ["B", "Build: opens the rail's last group (the rooms' keys, on the right, work only in Build)"],
  ["1 – 7", "Open a group on the build rail (again to close)"],
  ["V", "View mode: cameras, plan and unrolled views, overlays"],
  ["C", "Charts mode: people, flows, network, construction"],
  ["M", "Map mode: the planet"],
  ["O", "The office: visits, promises, ordinances and notables (outside Build, where O is the smelter)"],
  ["Space", "Pause / resume, at the speed you had"],
  ["− +", "Slower / faster (1×, 2×, 4×)"],
  ["Esc", "Put down the tool, close a panel or mode, or open the menu"],
  ["R", "Turn the room you're placing to its next layout (in Build); Sizes & layouts shows them all"],
  ["[ ]", "Previous / next hole"],
  [DEMOLISH_KEY, "Demolish tool (in Build)"],
  [CORRIDOR_KEY, "Corridor tool (in Build): drag to snake a corridor along the borders, confirm on release; Shift fills in"],
  ["⌘Z / Ctrl+Z", "Undo your last placement"],
  ["?", "Show or hide this help"],
  ["Drag", "3D: turn round the hole; Plan and Unrolled: pan (draws corridors with the corridor tool)"],
  ["⌘ / Ctrl + drag", "3D: turn and tilt, even with a tool in hand (it waits until you let go)"],
  ["Shift + drag", "3D: pan (with the corridor tool, ⌘ / Ctrl + Shift)"],
  ["Scroll", "Pan up, down and around (zooms the plan)"],
  ["Pinch / Ctrl+scroll", "Zoom"],
  [", .", "Cutaway: zoom out / in (or the − + buttons, top left)"],
  ["; '", "Cutaway: narrow / widen the cut, from a flat slice through the middle (180°) to a 60° wedge (or the slider, top left)"],
  ["Right-click", "Cancel the current tool"],
  ["WASD, Q E", "First person: walk (Shift runs) and turn"],
  ["R F", "First person: up and down the stairs; F at a kitchenette or serving counter grabs a hot drink"],
  ["WASD, Q E", "Free view: pan across the floor and turn round the hole (E right, Q left; Settings can swap them; not in Build, where they're room keys); Reset camera (top left) goes back"],
  ["↑ ↓ / Page Up, Page Down", "Floor up / down in the Plan and 3D views"],
];

/** On a phone or tablet: what fingers do (the keys still work with a keyboard attached). */
const TOUCH: [string, string][] = [
  ["Tap", "Select a room; with a tool, aim it (the ghost shows where it lands)"],
  ["Tap again", "Place, dig or demolish where you aimed"],
  ["Hold", "Show what's under your finger, as hovering does with a mouse"],
  ["Drag", "3D: turn round the hole (Free view: drag up and down to tilt). Plan and Unrolled: pan. With the corridor tool: draw"],
  ["Two fingers", "Pinch to zoom, twist to turn, move together to pan (in the side-on views, to go up and down)"],
  ["Stick", "First person: the stick bottom left walks (all the way runs); drag elsewhere to look; ▲ ▼ take the stairs; ☕ grabs a hot drink at a kitchenette or serving counter"],
  ["Build", "On a phone, the Build button along the bottom brings out the rail down the left (again to put it away); tap the view to fold a room list away"],
  ["Modes", "The office, View, Map and Charts along the bottom (and Build, on a phone)"],
];

export function Help({ onClose }: { onClose: () => void }) {
  const finger = touchFirst();
  const rooms = finger ? [] : roomDefs.filter((d) => HOTKEYS[d.id]);
  return (
    <div className="menu-backdrop" onClick={onClose}>
      <div className="menu help" role="dialog" aria-label="Keyboard shortcuts" onClick={(e) => e.stopPropagation()}>
        <h2>Controls</h2>
        <div className="help-cols">
          <dl>
            {(finger ? TOUCH : GENERAL).map(([k, v]) => (
              <div key={k}>
                <dt>
                  <kbd>{k}</kbd>
                </dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <dl>
            {rooms.map((d) => (
              <div key={d.id}>
                <dt>
                  <kbd>{HOTKEYS[d.id]}</kbd>
                </dt>
                <dd>{d.name}</dd>
              </div>
            ))}
          </dl>
        </div>
        <button className="primary" onClick={onClose}>
          Got it
        </button>
      </div>
    </div>
  );
}
