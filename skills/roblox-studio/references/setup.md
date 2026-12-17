# Connecting Roblox Studio

## How the connection works

Roblox Studio ships its own MCP server. It is a local process that speaks MCP
over stdio, and it binds to the Studio instance that is already open. There is
no port, no URL and no Roblox plugin to install.

This plugin starts that process for the agent:

| OS | Command the plugin runs |
| --- | --- |
| Windows | `%LOCALAPPDATA%\Roblox\mcp.bat` |
| macOS | `/Applications/RobloxStudio.app/Contents/MacOS/StudioMCP` |

OhMyGame runs the Studio MCP binary directly via `host.mcp` (resolving
`mcp.bat` on Windows and `StudioMCP` on macOS). When Studio is installed in a
non-standard location, configure the path with
`omg plugin program roblox-studio-manager studio-mcp <path>`. If the binary is
not found, every command returns these setup steps directly.

## What the person must set up in Studio

These are per person and per place. The agent cannot turn them on.

1. **Latest Roblox Studio**, with the place open.
2. **MCP server on** — Assistant → **…** → **Manage MCP Servers** → enable
   **Enable Studio as MCP server**. A green indicator and a connected-client
   count appear once a client is attached.
3. **HTTP requests on** — Home → **Game Settings** (Experience Settings) →
   **Security** → **Allow HTTP Requests**. Without it `http_get`,
   `upload_image`, `open_cloud_invoke` uploads and any Luau that calls
   `HttpService` fail, even though the MCP connection itself is up.
4. **MCP permissions** — Assistant → **…** → **Settings** → **MCP
   Permissions**: Open Cloud scopes, approved upload folders, DataStore and
   MemoryStore access from `execute_luau`, and the HTTP domain allowlist.
5. **Place saved to Roblox** — an unsaved place has no HTTP allowlist and no
   Open Cloud scopes. Save it first, then reopen the settings.
6. **DataStore work** — Security → **Enable Studio Access to API Services**.

## Verify the connection

1. `list_roblox_studios` returns at least one entry with an `id`.
2. `get_studio_state` reports the mode and the available DataModels.
3. `execute_luau` with `return game.PlaceId` returns a number.

When all three pass, the connection is real. Report the place name, place id
and universe id from `list_roblox_studios` so the person can confirm it is the
right place.

## When it does not work

| Symptom | Cause | What to do |
| --- | --- | --- |
| Studio tools missing from the tool list | The plugin is off for this project, or the server failed to start | Turn the plugin on for the project; check the plugin's settings page for the MCP server status |
| Every tool returns the setup steps | `mcp.bat` / `StudioMCP` not found | Update Studio in the standard location, or set a custom path with `omg plugin program roblox-studio-manager studio-mcp <path>` |
| Server starts, then exits at once | **Enable Studio as MCP server** is off | Enable it in Manage MCP Servers, then retry |
| `list_roblox_studios` returns an empty list | Studio is open but not attached | Restart Studio and the conversation; confirm the toggle is still on |
| Tools work, `http_get` or uploads fail | **Allow HTTP Requests** is off, or the host is not on the allowlist | Enable it in Security, add the host to the MCP HTTP allowlist |
| `403`, "has not been granted", "Access forbidden" | The Open Cloud scope is not granted | Ask the person to grant it in MCP Permissions; do not retry blindly |
| "API access is not enabled" on DataStore calls | Studio Access to API Services is off | Enable it in Security |
| A save or playtest call fails with `Busy` | Another save, publish or playtest is running | Wait, or stop the playtest, then retry once |
| The connection drops mid-call | `execute_luau` ran too long without yielding | Split the work into chunks with `task.wait()` between them |
| Several places open, wrong one edited | The call used another `studio_id` | Call `list_roblox_studios` and confirm the name with the person |

## Manual configuration for other clients

Only needed when someone connects a client other than this plugin. Windows:

```json
{
  "mcpServers": {
    "Roblox_Studio": {
      "command": "cmd.exe",
      "args": ["/c", "%LOCALAPPDATA%\\Roblox\\mcp.bat"]
    }
  }
}
```

macOS: `command` is `/Applications/RobloxStudio.app/Contents/MacOS/StudioMCP`
with no arguments. Restart the client after writing the file, and check the
green indicator in Manage MCP Servers.

## Safety

A connected client can read and change every open place. Connect only clients
the person trusts, keep publishing, purchases and player-data changes behind
explicit approval, and treat each MCP permission as something the person
grants deliberately.
