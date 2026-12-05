# Tools — playtest and input

All of these need `studio_id`. Input and capture tools take
`datamodel_type: "Client"`, which exists only while a playtest runs.

## `start_stop_play`

Starts or stops a playtest.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `is_start` | boolean | yes | `true` to start, `false` to stop |
| `studio_id` | string | yes | Target instance |

**Returns** — the new play state.

**Notes** — starting is asynchronous: wait for `get_studio_state` to report the
`Client` or `Server` DataModel before sending input. Always stop when the
checks are done; a running playtest blocks `save_place`.

## `get_console_output`

Reads the Studio output log.

**Arguments** — `studio_id`.

**Returns** — the log text, including errors and warnings from the running
game.

**Notes** — read it right after starting a playtest to catch load-time errors,
and again after driving the scenario. It is the cheapest way to verify
behaviour; screenshots come after.

## `screen_capture`

Captures the viewport as an image.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `capture_id` | string | yes | Short unique id for this capture |
| `camera_position` | number[] | no | Temporary camera position `[x, y, z]` |
| `look_at_position` | number[] | no | Point the temporary camera looks at `[x, y, z]` |
| `studio_id` | string | yes | Target instance |

**Returns** — the image data.

**Notes** — the default choice for visual checks; a few stills at key moments
beat a recording. A custom camera is temporary and does not change the place.

## `video_capture`

Records the viewport during a playtest.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `is_start` | boolean | yes | `true` starts, `false` stops and returns the recording |
| `datamodel_type` | `Client` | yes | Client context |
| `studio_id` | string | yes | Target instance |

**Returns** — on stop, JSON with `recording_id`, `status` (`completed` or
`partial`), the artifact paths (`video`, `manifest`, `frame_times`) and capture
warnings. Media is not inlined; read the files only when needed.

**Notes** — use it only for what stills cannot show: smoothness, timing,
flicker. `status: "partial"` means capture ended early (usually a duration
limit), not that gameplay ended. Stop it before stopping the playtest.

## `character_navigation`

Walks the player character to a position or an instance.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `datamodel_type` | `Client` | yes | Client context |
| `instance_path` | string | no | Target instance; alternative to coordinates |
| `x`, `y`, `z` | number | no | Target position; required when no `instance_path` |
| `speed_multiplier` | number | no | `0.5` half speed, `2.0` double; range 0.1–10 |
| `studio_id` | string | yes | Target instance |

**Returns** — whether the character arrived.

**Notes** — navigation is blocked by geometry the character cannot walk
around; for a far or walled target, teleport with `execute_luau` in `Client`
context instead.

## `user_keyboard_input`

Sends keyboard input in order.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `datamodel_type` | `Client` | yes | Client context |
| `actions` | array | yes | Ordered steps |
| `studio_id` | string | yes | Target instance |

Each action: `{ action, key_code?, text_inputs?, instance_path?, wait_time_ms? }`.

| Field | Meaning |
| --- | --- |
| `action` | `keyDown`, `keyUp`, `keyPress` (down then up), `textInput`, or `wait` |
| `key_code` | `Enum.KeyCode` name, such as `W`, `Space`, `LeftShift`, `Return`, `F5` |
| `text_inputs` | Text to type, for `textInput` |
| `instance_path` | Focus this UI instance first, such as a TextBox |
| `wait_time_ms` | Pause in milliseconds, for `wait` and between steps |

**Returns** — confirmation that the steps ran.

**Notes** — `keyPress` is the usual choice for a tap; `keyDown` plus `keyUp`
is for held keys such as sprint. Type into a TextBox by setting
`instance_path` before the `textInput` step.

## `user_mouse_input`

Sends mouse input in order.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `datamodel_type` | `Client` | yes | Client context |
| `actions` | array | yes | Ordered steps |
| `studio_id` | string | yes | Target instance |

Each action: `{ action, x?, y?, instance_path?, mouse_button?, wait_time_ms? }`.

| Field | Meaning |
| --- | --- |
| `action` | `moveTo`, `mouseButtonDown`, `mouseButtonUp`, `mouseButtonClick`, `scrollUp`, `scrollDown`, or `wait` |
| `x`, `y` | Screen coordinates |
| `instance_path` | Target a UI instance instead of coordinates |
| `mouse_button` | `left` or `right`, for the button actions |
| `wait_time_ms` | Pause in milliseconds |

**Returns** — confirmation that the steps ran.

**Notes** — after the first step that sets a position, later steps may omit
coordinates and reuse it. Clicking an instance is more stable than clicking
coordinates when the layout changes.
