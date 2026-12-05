# Tools — session, DataModel and scripts

Every tool below takes `studio_id` except `list_roblox_studios`. Dot paths are
written `game.ServerScriptService.Main` or `ServerScriptService.Main`; both
forms are accepted.

## `list_roblox_studios`

Lists the attached Studio instances. Call it first: it is the only tool that
needs no `studio_id`.

**Arguments** — none.

**Returns** — `{ studios: [...] }`. Each entry has `id`, `name` (place id or
file name), `mode` (`Edit` or `Play`), `state`, `persistedToCloud`, and
`placeId`, `universeId` or `file` depending on how the place is saved.

**Notes**

- With several instances open, pick by `name` and confirm with the person
  before modifying anything.
- If the list is empty while Studio is clearly open, the single instance is
  attached without being registered: `get_studio_state` still answers. Continue
  with that instance and mention it in the report.

## `get_studio_state`

Current play state and which DataModels this Studio exposes.

**Arguments** — `studio_id`.

**Returns** — text such as the current mode, the available DataModels
(`Edit`, `Client`, `Server`) and which one the viewport has focused.

**Notes** — call it before choosing `datamodel_type`, and again after
`start_stop_play`; a stale value is the usual cause of a rejected call.

## `search_game_tree`

Explores the hierarchy as a flat list, with filters and depth limits.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `datamodel_type` | `Edit` \| `Client` \| `Server` | yes | Target DataModel; `Edit` is rejected while playing |
| `path` | string | no | Start point, case sensitive: `Workspace`, `ServerScriptService`, `Workspace.Models` |
| `instance_type` | string | no | Class name filter, such as `Part`, `BaseScript`, `Model` |
| `keywords` | string | no | Comma-separated name keywords |
| `max_depth` | number | no | Levels from the start point; default 3, absolute max 10 |
| `head_limit` | number | no | Maximum entries returned |
| `studio_id` | string | yes | Target instance |

**Returns** — an array of `{ name, className, fullPath, parentName }`. Past
`max_depth` a node carries `childSummary` ("5 children (3 Part, 2 Script)") and
`unexploredChildCount` instead of children.

**Notes** — start with the services at depth 1–3, then re-run on the one path
that matters. Raise `max_depth` only for a narrow path; a deep call over
`Workspace` returns thousands of rows.

## `inspect_instance`

Every readable property, custom attribute and child summary of one instance.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `path` | string | yes | Dot path, with or without `game.`, case insensitive |
| `studio_id` | string | yes | Target instance |

**Returns** — for one match: `name`, `className`, `path`, `uniqueId`,
`properties`, `attributes`, `children` (`immediateChildren`, `childrenCount`,
`totalDescendants`). For several matches: `{ matches, count, totalFound, note }`,
capped at 20 with a `warning`.

**Notes** — duplicate names at one level are common in imported models; a
multi-match result is not an error, read `uniqueId` to tell them apart.

## `script_read`

Reads a script by dot path.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `target_file` | string | yes | Full path, no wildcards: `game.ServerScriptService.Main` |
| `should_read_entire_file` | boolean | no | Read the whole source |
| `start_line_one_indexed` | number | no | First line, 1-based |
| `end_line_one_indexed_inclusive` | number | no | Last line, inclusive |
| `studio_id` | string | yes | Target instance |

**Returns** — the source with line numbers as `LINE→CONTENT`.

**Notes** — it never creates a script. For a large file, `script_grep` first,
then read the matching range.

## `script_search`

Fuzzy search over script names, for when the name is known but not the
location.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `keywords` | string | yes | Part of the script name |
| `studio_id` | string | yes | Target instance |

**Returns** — up to 10 matching paths.

**Notes** — no wildcards or patterns; a more specific phrase narrows the list.

## `script_grep`

Searches a plain string across every script source.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `query` | string | yes | Text to find |
| `studio_id` | string | yes | Target instance |

**Returns** — up to 50 matches with their script path and line.

**Notes** — it is a literal search, not a regex. A broad word such as
`print` floods the cap; search a distinctive identifier instead.

## `multi_edit`

Applies several edits to one script in one atomic operation, and creates the
script when the path does not exist.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `datamodel_type` | `Edit` | yes | Always `Edit` |
| `file_path` | string | yes | Dot path of the script |
| `edits` | array | yes | Ordered list of `{ old_string, new_string, replace_all? }` |
| `className` | string | no | Required only when creating, such as `Script`, `ModuleScript`, `LocalScript` |
| `studio_id` | string | yes | Target instance |

**Returns** — confirmation of the applied edits.

**Notes**

- `old_string` must match exactly, whitespace included; `old_string` and
  `new_string` must differ.
- Edits run in order, each on the previous result, and the whole call fails if
  one does not match. Read the script first.
- To create a script, make the first edit `{ old_string: "", new_string: "<source>" }`
  and pass `className`.

## `execute_luau`

Runs Luau in Studio and returns the result or the error.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `code` | string | yes | Luau source; `return` a value to get it back |
| `datamodel_type` | `Edit` \| `Client` \| `Server` | yes | Context to run in |
| `studio_id` | string | yes | Target instance |

**Returns** — the returned value, serialized, or an error message.

**Notes**

- It runs on Studio's main thread: until it yields, Studio is frozen and the
  script cannot be stopped. Split heavy work into chunks with one `task.wait()`
  per chunk, never per item.
- Build a batch of instances in a container outside the DataModel, then parent
  it in one go; the cost of `.Parent` grows with the whole subtree.
- A loop that waits for a condition must call `task.wait()` inside it.
- In `Edit` this mutates the place for real. Prefer read-only queries while
  exploring, and wrap deliberate edits in `ChangeHistoryService`
  `TryBeginRecording` / `FinishRecording`.
- `Client` and `Server` only exist during a playtest, and their changes vanish
  when it stops.

## `save_place`

Saves the open place the way Ctrl+S does. Never publishes.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `notes` | string | no | Note stored with the save, when Studio supports it |
| `studio_id` | string | yes | Target instance |

**Returns** — `status` plus details:

| Status | Meaning |
| --- | --- |
| `Saved` | Done; `version` is the new place version, `filePath` the file written |
| `NotNeeded` | No unsaved changes |
| `NeedsUserAction` | Studio needs a dialog (never saved, Save As, playtest script prompt); relay the message |
| `Busy` | A playtest, save or publish is running; retry once it ends |
| `Failed` | `message` says why |

**Notes** — do not save after every edit; each save to Roblox adds a place
version. If `notesSaved` is false, the save still happened: do not save again.

## `list_plugin_actions`

Lists Studio toggle actions — plugin windows, settings and tools — with their
ids and current state.

**Arguments** — `studio_id`.

**Returns** — rows with `dataModel`, `pluginType`, `pluginId`, `itemId`, the
Studio label and whether it is on.

**Notes** — pick a row by its label, then pass all four ids to `open_plugin`.

## `open_plugin`

Turns a Studio toggle action on or off, as clicking its button would.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `plugin_id` | string | yes | From `list_plugin_actions` |
| `item_id` | string | yes | From the same row |
| `plugin_type` | string | no | From the same row |
| `data_model` | string | no | From the same row |
| `open` | boolean | no | Desired state; omit to toggle |
| `studio_id` | string | yes | Target instance |

**Returns** — the resulting state.

**Notes** — built-in plugins only, and a no-op when already in the requested
state. For a cloud or local plugin, set its `PluginGuiService` widget's
`Enabled` through `execute_luau`.

## `subagent`

Runs a specialized subagent for a multi-step investigation.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `subagent_type` | string | yes | `explore` for codebase and game-state investigation; `playtest` where Studio offers it |
| `task` | string | yes | What it should find out or do |
| `description` | string | yes | Short label for the run |
| `studio_id` | string | yes | Target instance |

**Returns** — the subagent's final text summary.

**Notes** — one round trip only: no follow-up questions, and it cannot spawn
another subagent. Give it a self-contained task and the paths to start from.

## `submit_feedback`

Sends feedback about Studio and its MCP tools to the Roblox team.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `feedback` | string | yes | One specific issue: the tools involved, what was tried, what happened, what would have worked |
| `studio_id` | string | yes | Target instance |

**Returns** — confirmation.

**Notes** — only when a tool misbehaves, a capability is missing, or a
description is unclear; never about the person's game or the person. No source
code, personal data or credentials. Tell the person in one sentence that you
sent it, and skip it entirely if they asked you not to.
