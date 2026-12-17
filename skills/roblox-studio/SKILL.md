---
name: roblox-studio
description: Connects the agent to the Roblox Studio MCP server this plugin starts, documents all 41 Studio tools with their arguments, and guides creating, changing, testing and managing a Roblox place. Use for any Roblox Studio work, and when the connection, the HTTP requests setting or MCP permissions must be checked.
---

# Roblox Studio

This OhMyGame v3 plugin bridges the MCP server built into Roblox Studio through
three catalog commands (`omg roblox-studio-manager ...`):

- `omg roblox-studio-manager status` — check local Studio MCP binary discovery
  and list connected Roblox Studio instances (pass `--no-connect` to check the
  local binary path only).
- `omg roblox-studio-manager tools` — inspect all live tools and input schemas
  exposed by Roblox Studio's MCP server.
- `omg roblox-studio-manager tool <tool_name> --arguments '{...}'` — invoke any
  of the 41 Studio MCP tools below (omit `--arguments` when no arguments are
  needed, e.g. `omg roblox-studio-manager tool list_roblox_studios`; pass
  `--timeout-seconds <n>` up to `1800` for slow asset generation or captures).
  Any image returned by `screen_capture` is saved automatically to the project's
  plugin media folder.
- Custom Studio binary path (if installed outside the default location):
  `omg plugin program roblox-studio-manager studio-mcp <path>`

In MCP-enabled coding agents, the same commands are also available as the
`roblox_studio_manager_status`, `roblox_studio_manager_tools`, and
`roblox_studio_manager_tool` tools.

Tool names below are the `<tool_name>` values passed to
`omg roblox-studio-manager tool <tool_name> --arguments '{...}'`.

## Before the first Studio call

1. `list_roblox_studios` — the only tool without `studio_id`. It returns each
   open instance with its id, name, mode and place or file. With several
   places open, confirm which one the person means before changing anything.
2. `get_studio_state` — play state and the available DataModels.
3. `list_roblox_skills`, then `get_roblox_skill` for every guide that fits.
   Roblox changes faster than memory: build on those guides, not on recalled
   APIs.

If a call fails, returns no instance, or the tools are missing from the tool
list, read [references/setup.md](references/setup.md) and report the exact
missing step. Never describe a place you could not read.

## Tool map

| Group | Tools | Reference |
| --- | --- | --- |
| Session, DataModel and scripts | `list_roblox_studios`, `get_studio_state`, `search_game_tree`, `inspect_instance`, `script_read`, `script_search`, `script_grep`, `multi_edit`, `execute_luau`, `save_place`, `list_plugin_actions`, `open_plugin`, `subagent`, `submit_feedback` | [references/tools-core.md](references/tools-core.md) |
| Playtest and input | `start_stop_play`, `get_console_output`, `screen_capture`, `video_capture`, `character_navigation`, `user_keyboard_input`, `user_mouse_input` | [references/tools-playtest.md](references/tools-playtest.md) |
| Assets and generation | `generate_scene`, `generate_mesh`, `generate_texture`, `generate_material`, `generate_procedural_model`, `wait_job_finished`, `generate_avatar`, `auto_setup_avatar`, `segment_mesh`, `generate_animation`, `search_asset`, `insert_asset`, `upload_image`, `store_image` | [references/tools-assets.md](references/tools-assets.md) |
| Platform | `list_roblox_skills`, `get_roblox_skill`, `create_skill`, `edit_skill`, `http_get`, `open_cloud_invoke` | [references/tools-platform.md](references/tools-platform.md) |

Read a group's reference before using its tools: every entry lists all
arguments, what it returns and the traps. For end-to-end recipes — new game,
feature, refactor, debugging, assets, Open Cloud — read
[references/workflows.md](references/workflows.md).

## Rules

- Pass `studio_id` on every call except `list_roblox_studios`.
- `datamodel_type` is `Edit` in edit mode. `Client` and `Server` exist only
  during a playtest; `Edit` is rejected while playing.
- Edit in `Edit`. Changes made in `Client` or `Server` are discarded when the
  playtest stops.
- `execute_luau` freezes Studio until it yields: work in chunks, call
  `task.wait()` once per chunk, keep each inserted subtree small, and never
  write an unbounded loop.
- `save_place` only when the person asks to save. It never publishes, and each
  save to Roblox creates a place version.
- Never publish, buy an asset, or spend Robux without explicit approval. Ask
  before inserting an asset owned by another creator into this place.
- When a permission is missing (403, "has not been granted", HTTP allowlist),
  ask the person to enable it in Studio. Do not work around it.
- Use the dedicated generation tools for scene, model, mesh, texture,
  material, avatar and animation work instead of assembling primitives by hand.
- `search_asset` before `insert_asset`; check owner, price and cross-owner
  implications first.
- `screen_capture` for visual checks; `video_capture` only for motion, timing,
  flicker, or when the person asks for a recording.
- `wait_job_finished` only when the result is needed for the next step or the
  person asked to wait.
- `submit_feedback` only for a real Studio or MCP defect: one issue per call,
  no source code or personal data, and tell the person afterwards.
- Stop a playtest when the checks are done. Never claim a test passed unless it
  was run and observed.

## Working loop

1. **Orient** — `search_game_tree` over the services first, then
   `script_search` or `script_grep` for the feature.
2. **Read** — `script_read` every script to be touched and the modules it
   requires. If the project syncs from disk (Rojo, Script Sync), the files are
   the source of truth: edit there instead of through `multi_edit`.
3. **Edit** — `multi_edit` for exact, minimal script edits; `execute_luau` in
   `Edit` for instances, attributes and tags. Wrap larger edits in
   `ChangeHistoryService` recordings so the person can undo them in one step.
4. **Verify** — re-read the result, then check behaviour in a playtest:
   `start_stop_play`, `get_console_output`, drive the scenario with
   `character_navigation` and the input tools, `screen_capture` for visuals.
5. **Report** — the target Studio, what changed, which tools and tests were
   used, the observed result, warnings, and whether the place was saved. Leave
   publishing, paid assets, live data changes and destructive actions for
   explicit confirmation.
