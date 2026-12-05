# Tools — platform, documentation and Open Cloud

All of these need `studio_id`.

## `list_roblox_skills`

Lists the Roblox-authored guides available in this Studio.

**Arguments** — `studio_id`.

**Returns** — every skill with its name and when to use it.

**Notes** — call it before answering a Roblox API question or starting any
Roblox work. Roblox changes faster than any model's memory; the guides carry
the current APIs, limits and patterns. Load the ones that fit with
`get_roblox_skill` before writing code.

## `get_roblox_skill`

Loads one guide by name.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `skill_name` | string | yes | A name from `list_roblox_skills`, such as `rbx-open-cloud-usage` |
| `studio_id` | string | yes | Target instance |

**Returns** — the guide: APIs, best practices, procedures and scripts.

**Notes** — load it before acting, follow it as written, and load another when
the work moves into a different area. When no guide fits, read the
documentation with `http_get` instead of guessing.

## `create_skill`

Creates a custom skill, published and available immediately.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `skill_name` | string | yes | Short name |
| `skill_description` | string | yes | When the skill applies |
| `skill_body` | string | yes | The guide itself |
| `studio_id` | string | yes | Target instance |

**Returns** — the created skill.

**Notes** — this writes to the person's Studio, so only do it when asked.

## `edit_skill`

Edits a skill the person created.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `skill_name` | string | yes | Skill to edit |
| `new_name` | string | no | Rename it |
| `new_description` | string | no | New description |
| `new_skill_body` | string | no | New body |
| `studio_id` | string | yes | Target instance |

**Returns** — the updated skill.

**Notes** — Roblox's own skills are read-only; only user-created ones can be
edited.

## `http_get`

Fetches a Roblox documentation page and returns it as text.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `url` | string | yes | Full URL on an allowed Roblox docs path |
| `query` | string | no | Return only the sections matching this keyword |
| `context_lines` | number | no | Lines of context around each match; default 3 |
| `return_full` | boolean | no | Return the whole page even when `query` matches |
| `studio_id` | string | yes | Target instance |

**Returns** — the page text, or the matching sections.

**Notes**

- Allowed paths only: `create.roblox.com/docs/reference/engine`,
  `create.roblox.com/docs/cloud`, `create.roblox.com/docs/performance-optimization`,
  `create.roblox.com/docs`, and `github.com/Roblox/libmp`. The URL must end in
  `.md` or be an `llms.txt`.
- Other hosts are rejected. Fetching needs **Allow HTTP Requests** on.
- Use `query` on a long class page; the whole file is large.

## `open_cloud_invoke`

Calls a Roblox Open Cloud API with the creator's own permissions. No API key,
no auth header: authentication is automatic and limited to the scopes the
creator granted.

| Argument | Type | Required | Meaning |
| --- | --- | --- | --- |
| `method` | `GET` \| `POST` \| `PUT` \| `PATCH` \| `DELETE` | yes | HTTP method |
| `endpoint` | string | yes | Path under `https://apis.roblox.com`, starting with `/`, query string included |
| `body` | string | no | JSON-encoded request body |
| `scopes` | string[] | no | Scopes the endpoint needs, such as `["universe:read"]` |
| `files` | array | no | Multipart uploads: `{ name, path, contentType? }` |
| `studio_id` | string | yes | Target instance |

**Returns** — the status code and the response body.

**Notes**

- Read the endpoint reference first with
  `http_get("https://create.roblox.com/docs/cloud/...md")` to get the path,
  method, body shape and required scopes.
- Pass `scopes` even though it is optional: it turns a vague failure into a
  precise one.
- `403`, "has not been granted" or "Access forbidden" means the creator has not
  allowed that permission. Ask them to grant it in MCP Permissions; never try to
  work around it.
- File uploads: `path` must be absolute and inside a folder the creator
  approved, at most 5 files of 20 MB, and only asset formats (ase, aseprite,
  bmp, fbx, flac, glb, gltf, jpeg, jpg, mov, mp3, mp4, ogg, png, rbxm, rbxmx,
  tga, wav). With `files`, `body` must be a JSON object whose keys become form
  fields; the Assets API uses `fileContent` and a `request` object.
- Asset uploads return an operation: poll
  `GET /assets/v1/operations/{operationId}` until `done` is true.
- Everything that publishes, spends Robux or changes player data needs explicit
  approval from the person first.
