# Roblox Studio MCP workflows

These recipes combine the MCP tools into safe, repeatable workflows. Read
`tools-core.md`, `tools-playtest.md`, `tools-assets.md` or `tools-platform.md`
for exact arguments.

## Universal operating loop

1. **Select the Studio:** `list_roblox_studios`; choose by place/file name and
   confirm ambiguity before mutation.
2. **Load current guidance:** `list_roblox_skills`, then
   `get_roblox_skill` for every relevant topic. Load another skill when the
   task crosses domains.
3. **Establish a baseline:** `get_studio_state`; then use
   `search_game_tree`, `inspect_instance`, `script_search`, `script_grep`, and
   `script_read` as needed.
4. **Define a checkable outcome:** list the gameplay or structural result and
   how it will be observed before editing.
5. **Implement narrowly:** preserve the current architecture and make bounded
   edits.
6. **Verify:** inspect changed instances/scripts, run relevant unit or static
   checks, then playtest behavior when needed. Check the console.
7. **Save conditionally:** use `save_place` only when requested.
8. **Report:** identify the Studio, changes, checks, observed outcome, warnings,
   and save state.

## Create a new game

### A. Establish the foundation

1. Confirm the target place and whether an existing baseplate or template must
   be preserved.
2. Load the relevant Roblox skills and current documentation for any API that
   is not covered by a skill.
3. Inspect the full tree to a depth that reveals current services, scripts,
   UI, and world structure. Inspect important instances individually.
4. Design the smallest coherent hierarchy, normally separating world content,
   shared modules/data, server logic, client UI/input, and configuration. Do
   not impose this split when the existing project already has a different
   architecture.

### B. Build the world

Choose by intent:

- Broad environment or set dressing: `generate_scene`.
- Tunable, parameterized object made from primitives: 
  `generate_procedural_model`.
- AI-generated textured mesh: `generate_mesh`.
- Deterministic parts, folders, attributes, and exact placement:
  `execute_luau` in Edit mode.
- Existing creator asset: `search_asset` then `insert_asset`.

For generated work, verify the inserted result with `search_game_tree`,
`inspect_instance`, and `screen_capture`. For `execute_luau`, create bounded
subtrees and parent modest chunks with `task.wait()` between chunks.

### C. Build gameplay code

1. Search for relevant existing scripts and modules before creating new ones.
2. Read the complete relevant code and identify the intended server/client
   boundary, data ownership, remotes, and configuration.
3. Create or edit scripts with `multi_edit`; use `execute_luau` only when a
   dedicated script edit cannot express the operation.
4. Keep server authority for game state and validate client requests. Reuse
   the project's existing module and remote conventions.
5. Make the code runnable after every atomic edit; do not leave an intermediate
   broken state.

### D. Add UI and assets

Use the project's existing UI patterns. For local generated visuals, store an
image with `store_image` before passing it as an attached image to a generation
tool. Use `upload_image` for HTTP-hosted images that need Roblox asset IDs.
Apply generated materials with both `Material` and `MaterialVariant` returned
by `generate_material`.

### E. Test and finish

1. Start play with `start_stop_play`.
2. Confirm `get_studio_state` and inspect the live tree when necessary.
3. Exercise controls with `user_keyboard_input`, `user_mouse_input`, or
   `character_navigation`.
4. Read `get_console_output` for errors and warnings.
5. Capture a `screen_capture` at the important state; use `video_capture` only
   for temporal behavior.
6. Stop the playtest when appropriate.
7. Save only if requested; publishing remains a separate user action.

## Modify or manage an existing game

### A. Audit before editing

1. Map the hierarchy with `search_game_tree` and inspect services and key
   instances.
2. Find scripts by name and content. Use the `explore` subagent when a broad,
   read-only architecture investigation will save context; verify important
   findings directly before relying on them.
3. Read relevant scripts completely. Check conventions for module naming,
   folders, remotes, configuration, and error handling.
4. Separate confirmed defects from ideas or enhancements. Fix the requested
   scope first.

### B. Implement a focused change

- Use `multi_edit` for existing scripts; it is atomic and exact-match.
- Use `execute_luau` for instance-tree mutations that need code.
- Avoid broad renames or moving objects unless requested. When renaming,
  search all references and update them consistently.
- Keep unrelated changes out of the patch.
- For instance properties, verify after mutation with `inspect_instance`.

### C. Regression test

Test the changed path plus likely neighbors:

1. Enter play mode.
2. Reproduce the original behavior and the new expected behavior.
3. Use real input tools rather than assuming a handler fired.
4. Check both client and server consoles/state where relevant.
5. Capture visual evidence when the change affects presentation.
6. Stop play mode and inspect final edited instances.

## Create scenes, 3D content, avatars, and animation

### Procedural scene or object

1. Use `generate_scene` for a complete environment and
   `generate_procedural_model` for one configurable object.
2. For a local reference image, call `store_image` and pass its URI as
   `attachedImageUri` where supported.
3. Prefer asynchronous generation when the tool supports it. Do not wait
   unless the result is needed for the next action.
4. Inspect and capture the generated object; fix placement, scale, materials,
   and naming before gameplay integration.

### Mesh, texture, and material

1. Generate a mesh with `generate_mesh`, or select an existing mesh.
2. Re-texture with `generate_texture`; remember it replaces the source in
   place, so inspect before and after.
3. Generate a MaterialVariant with `generate_material` and set both returned
   IDs on the target BasePart.
4. Inspect properties and take a close visual capture.

### Avatar

- For a brand-new character, use `generate_avatar` with a detailed prompt.
- For an existing static model, use `auto_setup_avatar` and provide
  `instance_path` whenever known.
- Verify the rig, proportions, clothing, and placement. Use
  `generate_animation` for new R15 motion or R6-to-R15 conversion, then test
  it with `animation` playback in the live game and capture the result.

### Mesh segmentation

Use `segment_mesh` when a mesh must become functional sub-parts. Keep part
names semantically useful and verify the new sibling model and its properties.

## Find and insert marketplace or inventory assets

1. Determine whether the user wants a free marketplace asset, a paid asset,
   personal inventory, a group inventory, or the current universe's inventory.
2. Use the matching `search_asset` scope and one explicit `assetType` for
   inventory searches. Use price filters for Creator Store price requests.
3. Inspect creator, source, price, and universe context in the result.
4. Ask for explicit consent before inserting a cross-owner asset into a place
   owned by someone else.
5. Insert with `insert_asset`, providing the known asset name and a safe parent
   path.
6. Inspect the inserted hierarchy and visually verify placement and scale.
7. If a Creator Store result is restricted, try another suitable result; do
   not bypass restrictions.

## Playtest, interact, and debug

### Reproduce a gameplay issue

1. Start play mode and record the exact reproduction steps and expected result.
2. Use keyboard, mouse, and character-navigation tools to reproduce naturally.
3. Read the console. For a runtime error, identify the script and line, read
   enough surrounding code, and fix the root cause rather than suppressing the
   symptom.
4. If the issue is timing, network, UI/device layout, or performance, load the
   corresponding Roblox skill from `list_roblox_skills` and follow it.
5. Rerun the original reproduction and a nearby regression path.
6. Capture a screenshot and keep the console result as evidence.

### Visual verification

- Use `screen_capture` for a still frame or a particular camera view.
- Use multiple captures for before/after or state transitions.
- Use `video_capture` for smooth animation, flicker, stutter, or timing. Start
  it before the event, stop it afterward, and inspect the returned status and
  warnings.

### Live DataModel inspection

During play, `search_game_tree` accepts `Client` or `Server`, not `Edit`.
Inspect `Players`, replicated state, the server workspace, and the client UI as
needed. Stop play before switching back to Edit-mode inspection.

## Unit tests, performance, and analysis

- Load the unit-test Roblox skill before creating or running Luau tests.
- Use the project test runner and isolate failures with focused assertions.
- Load the performance skill before MicroProfiler work; capture a baseline and
  compare after the change.
- Use the scene-analysis skill for instance counts, rendering, memory, and leak
  checks.
- Use the network simulator for latency, packet loss, 3G/4G, lag, and desync
  scenarios; do not infer real-network health from local play alone.
- Use the device simulator skill for UI across device sizes and orientations.

## Open Cloud management

### Read-only discovery

1. Identify the universe and creator context from Studio results.
2. Read the current Cloud API endpoint documentation with `http_get`.
3. Use `open_cloud_invoke` with the exact path under
   `https://apis.roblox.com`, the documented method, and minimal read scopes.
4. Do not add credentials; authentication is automatic.

### Mutating resources

1. Determine the exact universe and resource.
2. Read its current state first.
3. Verify the endpoint, method, body, and required scopes against current
   documentation.
4. Explain externally visible or irreversible consequences and get explicit
   user intent before creating, changing, or deleting developer products, game
   passes, assets, universe settings, or other live resources.
5. Send one narrowly scoped request.
6. Read the resource again to verify the final state.
7. A 403/ungranted scope is a permissions action for the creator in MCP
   Permissions. Never try to bypass it. Retry a 401 only once.

### Asset uploads

Use the documented Assets API multipart format. Keep files in a creator-approved
directory and within the allowed file types and size limits. Save the returned
operation ID, poll the operation endpoint until `done` is true, and verify the
resulting asset ID.

## Manage Studio assistant skills

- Use `create_skill` only when the user asks to author a new Studio skill; it
  publishes immediately.
- Use `edit_skill` only on user-created skills.
- Read the custom-skill authoring Roblox skill first and write reusable,
  executable procedures rather than generic advice.

## Background jobs

1. Start a long job with `async: true` when the tool supports it.
2. Continue independent, safe inspection or implementation work.
3. Use `wait_job_finished` only when the user explicitly requested a wait or a
   dependent action requires completion.
4. If the result is `Running`, wait again with the same job ID.
5. Inspect and verify a completed result before integrating it.

## Save, version, and publish boundaries

- `save_place` is the only save operation; it creates a Roblox place version or
  writes a local file. It does not publish.
- Do not call it after each edit. Save once after a requested batch of work.
- If it returns `NeedsUserAction`, relay the required Studio action. If it
  returns `Busy`, wait for or stop the conflicting operation, then retry only
  when appropriate.
- There is no automatic publish step in this workflow. Publishing remains
  explicit and manual unless a separately confirmed tool path exists.

## Recover from tool failures

1. Re-read the current Studio state and confirm the target instance.
2. Check whether the failed mutation was partially applied before retrying.
3. Use console output and instance inspection to determine actual state.
4. Prefer the live tool description over this catalog.
5. Retry only when the operation is idempotent or partial state is understood.
6. If the MCP tool itself is defective or unclear, use `submit_feedback` with
   one issue, no source code, no personal data, and no credentials. Tell the
   user that feedback was sent and that they can ask to stop.

## Completion checklist

A Roblox task is complete only when the relevant items are true:

- The correct Studio instance was modified.
- Current Roblox guidance was loaded before action.
- Existing structure and conventions were preserved where relevant.
- Scripts compile far enough to execute and console output has no new relevant
  errors.
- Requested behavior was exercised in play mode and observed.
- Visual changes were captured and inspected.
- Modified instances/scripts were re-inspected.
- The user was told what changed, what was tested, what remains, and whether the
  place was saved.
