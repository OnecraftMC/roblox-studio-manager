# Tools — assets and generation

All of these need `studio_id`. Generation calls are slow: the ones with an
`async` flag run in the background and return a `jobId`, which
`wait_job_finished` follows. Generation spends the creator's AI quota, so make
only what was asked for.

## `generate_scene`

Builds a scene of models and parts from a prompt and/or reference images and
runs the generated script in the DataModel.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `textPrompt` | string | no | What the scene should contain |
| `images` | array | no | Reference images, such as `store_image` uris |
| `boundingBoxPosition` | `{x,y,z}` | no | Where the scene goes |
| `boundingBoxSize` | `{x,y,z}` | no | How much space it may use |
| `useMeshGen` | boolean | no | Build with generated meshes instead of parts |
| `async` | boolean | no | Run in the background and return a `jobId` |
| `studio_id` | string | yes | Target instance |

**Returns** — the created instance path, or a `jobId` when `async`.

**Notes** — the scene is inserted and scripted for you; inspect the result
before assuming names. Give a bounding box for anything that must fit a
specific footprint.

## `generate_mesh`

Generates a textured mesh from a prompt and/or a reference image.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `textPrompt` | string | no | What to build |
| `hintImage` | string | no | Reference image uri |
| `size` | `{x,y,z}` | no | Target size in studs |
| `maxTriangles` | number | no | Triangle budget |
| `partNames` | string | no | Names for the segmented parts |
| `segmentation` | `auto` \| `none` \| `explicit` | no | How to split the mesh |
| `async` | boolean | no | Run in the background |
| `studio_id` | string | yes | Target instance |

**Returns** — the inserted mesh, or a `jobId`.

## `generate_texture`

Re-textures an existing mesh with AI. Replaces the source in place.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `instance_path` | string | no | Source `MeshPart` or `Model`; omit to use the selection |
| `textPrompt` | string | no | The look to paint |
| `hintImage` | string | no | Reference image uri |
| `model` | `Fast` \| `Quality` | no | Speed against fidelity |
| `keepExistingUv` | boolean | no | Keep the current UV layout |
| `async` | boolean | no | Run in the background |
| `studio_id` | string | yes | Target instance |

**Returns** — the re-textured instance, or a `jobId`.

**Notes** — it edits the source, so duplicate the mesh first if the original
must be kept.

## `generate_material`

Creates a material variant from a base material.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `baseMaterial` | enum | yes | One of Roblox's base materials: `Plastic`, `SmoothPlastic`, `Wood`, `WoodPlanks`, `Marble`, `Slate`, `Concrete`, `Brick`, `Cobblestone`, `Rock`, `Sandstone`, `CorrodedMetal`, `DiamondPlate`, `Foil`, `Metal`, `Grass`, `LeafyGrass`, `Sand`, `Fabric`, `Snow`, `Mud`, `Asphalt`, `Ice`, `Glacier`, `Cardboard`, `Carpet`, `CeramicTiles`, `Leather`, `Plaster`, `Rubber`, and the rest of the enum |
| `materialDescription` | string | yes | What the variant looks like |
| `materialId` | string | yes | Id for the new variant |
| `materialPattern` | `Regular` \| `Organic` | yes | Tiling style |
| `async` | boolean | no | Run in the background |
| `studio_id` | string | yes | Target instance |

**Returns** — `BaseMaterial` and `Name` of the variant.

**Notes** — applying it means setting both `Material` (to the returned base)
and `MaterialVariant` (to the returned name) on each part.

## `generate_procedural_model`

Builds a model from primitive parts with editable attributes.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `prompt` | string | yes | What to build |
| `attachedImageUri` | string | no | Reference image uri from `store_image` |
| `partNames` | string | no | Names for the segmented parts |
| `segmentation` | `auto` \| `none` \| `explicit` | no | How to split it |
| `async` | boolean | no | Run in the background |
| `studio_id` | string | yes | Target instance |

**Returns** — the inserted `ProceduralModel`, or a `jobId`.

**Notes** — the result is parametric: size, colour and proportions stay
editable as attributes, so tune those instead of regenerating. It inserts
itself; no follow-up code is needed. Default to `async: true`.

## `wait_job_finished`

Waits for a backgrounded job.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `jobId` | string | yes | The id returned by an `async` call |
| `timeout` | number | no | Seconds to wait; default 600, capped at 45 for external clients |
| `studio_id` | string | yes | Target instance |

**Returns** — `status` (`Running`, `Completed`, `Failed`, `Cancelled`) and
details.

**Notes** — only when the result is needed for the next step or the person
asked to wait. `Running` just means the timeout ended: call again with the same
id.

## `generate_avatar`

Generates a rigged R15 avatar from a prompt, uploads it as an asset and inserts
it in front of the camera.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `textPrompt` | string | yes | Body, head and clothing description |
| `avatarName` | string | no | Name for the uploaded asset |
| `dynamicHead` | boolean | no | Generate a dynamic head |
| `pipelineName` | `npc` \| `modesty` | no | Generation pipeline |
| `r15Plus` | boolean | no | Use the R15+ rig |
| `studio_id` | string | yes | Target instance |

**Returns** — the inserted avatar and its uploaded asset.

**Notes** — takes minutes and creates a persistent asset, which costs the
creator. To rig a model that already exists, use `auto_setup_avatar` instead.

## `auto_setup_avatar`

Rigs a static Workspace model as an R15 avatar and places the copy beside it.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `instance_path` | string | no | The model to rig; omit to use the single selected model |
| `setup_type` | `Platform` \| `Development` | no | Target rig setup |
| `classifications` | array | no | `{ classification, path, uniqueId? }` with `Body`, `Layered`, `EyeLayered` or `Rigid` |
| `decal_to_dynamic_head` | boolean | no | Convert head decals into a dynamic head |
| `enable_additional_head_processing` | boolean | no | Extra head handling |
| `r15_plus` | boolean | no | Rig as R15+ |
| `reduce_triangles` | boolean | no | Simplify the mesh |
| `align_front_angle` | boolean | no | Align the rig's front axis |
| `studio_id` | string | yes | Target instance |

**Returns** — the new rigged model.

**Notes** — usually 3–5 minutes. Pass `instance_path` whenever the model is
known; do not set `Selection` through `execute_luau` for this. Classify the
parts yourself when the automatic pass gets limbs or clothing wrong.

## `segment_mesh`

Splits a mesh into named sub-parts with AI.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `parts` | string[] | yes | Up to 5 part names, such as `["head", "body", "tail"]` |
| `instance_path` | string | no | Source `MeshPart` or `Model`; omit to use the selection |
| `studio_id` | string | yes | Target instance |

**Returns** — a new `Model` with the parts, inserted as a sibling of the source.

**Notes** — the source is left untouched, so the split result sits next to it.

## `generate_animation`

Generates an R15+ animation from a prompt, or upscales an R6 animation.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `textPrompt` | string | no | The motion to create |
| `inputAssetId` | string | no | Existing R6 animation to convert to R15 |
| `duration` | number | no | Length in seconds, at most 10 |
| `instance_path` | string | no | Rig to target |
| `studio_id` | string | yes | Target instance |

**Returns** — the animation asset, applied to the rig when one was given.

**Notes** — pass either `textPrompt` or `inputAssetId`, not both. The motion
plays on the rig; check it in a playtest rather than trusting the description.

## `search_asset`

Searches the Creator Store and creator inventories.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `query` | string | no | Keywords |
| `scope` | `auto` \| `creator_store` \| `user` \| `group` \| `universe` | no | Where to search; default `auto` waterfalls universe → group → user → store |
| `assetType` | `Model` \| `Audio` \| `Mesh` \| `MeshPart` \| `Image` \| `Decal` \| `Video` \| `Package` | no | Type filter; inventory defaults to `Model` |
| `groupId` / `groupName` | string | no | Only with `scope: "group"` |
| `priceFilter` | `free` \| `paid` \| `all` | no | Store only |
| `minPriceCents` / `maxPriceCents` | number | no | Store only |
| `tags`, `facets` | string[] | no | Extra filters |
| `audioMinDuration` / `audioMaxDuration` | number | no | Audio length filter |
| `maxResults` | number | no | Result cap |
| `includeSources` / `excludeSources` | string[] | no | Limit the sources |
| `verifiedCreatorsOnly` | boolean | no | Store only |
| `studio_id` | string | yes | Target instance |

**Returns** — matches with name, type, source, price, `creatorId`,
`creatorName` and a `thumbnailUrl`, plus a `context` block describing the
current place and the person's groups.

**Notes**

- Use `assetType: "Package"` for packages; searching the word "package" finds
  the wrong things.
- A result whose `creatorId` differs from the place's owner is another owner's
  asset. Name both sides and ask before inserting it.
- `thumbnailUrl` returns JSON with `data[0].imageUrl`; fetch it to compare
  assets visually before choosing.

## `insert_asset`

Inserts an asset by its numeric id.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `assetId` | string | yes | Roblox asset id, digits only |
| `assetName` | string | no | Name for the inserted instance |
| `assetType` | `Model` \| `Package` \| `Mesh` \| `MeshPart` \| `Image` \| `Decal` \| `Audio` \| `Video` \| `Animation` | no | Type hint |
| `parentPath` | string | no | Where to put it; default is the Workspace |
| `studio_id` | string | yes | Target instance |

**Returns** — the inserted instance path.

**Notes** — pass `assetName` so the instance is findable afterwards. Store
results that fail to insert may be restricted; try the next result instead of
retrying the same id.

## `upload_image`

Uploads images from HTTP URLs to the Roblox asset server.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `imagePaths` | string[] | yes | Image URLs to upload |
| `studio_id` | string | yes | Target instance |

**Returns** — a map from each source URL to `rbxassetid://<id>`.

**Notes** — the URLs must be reachable from Studio, which needs **Allow HTTP
Requests** on. Uploads count against the creator's asset quota.

## `store_image`

Turns a local image file into an `IMAGEID_<id>` uri for other tools.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `filePath` | string | yes | Absolute path to a `png`, `jpg` or `jpeg`, at most 5 MB |
| `studio_id` | string | yes | Target instance |

**Returns** — an `IMAGEID_<id>` uri.

**Notes** — this does not upload anything; it prepares a reference for
`generate_mesh`, `generate_texture` or `generate_procedural_model`. Use
`upload_image` when a real asset id is needed.
