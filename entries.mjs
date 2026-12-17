const DEFAULT_TIMEOUT_MS = 10 * 60_000;
const MIN_TIMEOUT_MS = 5_000;
const MAX_TIMEOUT_MS = 30 * 60_000;

const IMAGE_EXTENSIONS = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

const SETUP_STEPS = [
  "Roblox Studio MCP belum tersambung / Roblox Studio MCP is not available.",
  "Lokasi standar / Standard paths: %LOCALAPPDATA%\\Roblox\\mcp.bat (Windows) atau / or /Applications/RobloxStudio.app/Contents/MacOS/StudioMCP (macOS).",
  "",
  "Langkah setup di Roblox Studio / Setup steps in Roblox Studio:",
  "1. Buka Roblox Studio versi terbaru beserta place Anda / Open the latest Roblox Studio with your place.",
  '2. Assistant → … → Manage MCP Servers → aktifkan / enable "Enable Studio as MCP server".',
  '3. Home → Game Settings (Experience Settings) → Security → aktifkan / enable "Allow HTTP Requests".',
  "4. Assistant → … → Settings → MCP Permissions → aktifkan izin yang dibutuhkan / grant needed permissions (Open Cloud, uploads, DataStore/MemoryStore, HTTP allowlist).",
  "5. Simpan place ke Roblox agar allowlist HTTP & Open Cloud tersedia / Save the place to Roblox so HTTP allowlist & Open Cloud scopes unlock.",
  "6. Jika lokasi install non-standar / For a custom install path: omg plugin program roblox-studio-manager studio-mcp <path>",
  "",
  "Panduan lengkap / Full guide: Skill roblox-studio (references/setup.md).",
].join("\n");

const studioServer = (timeoutMs = DEFAULT_TIMEOUT_MS) => ({
  program: "studio-mcp",
  args: [],
  timeoutMs: Math.min(Math.max(timeoutMs, MIN_TIMEOUT_MS), MAX_TIMEOUT_MS),
});

function parseArguments(raw) {
  if (raw === undefined || raw === null) return {};
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return {};
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch (cause) {
      throw new Error(`Invalid JSON in "arguments": ${cause instanceof Error ? cause.message : String(cause)}`);
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error('"arguments" must decode to a JSON object (e.g. {"studio_id":"..."}).');
    }
    return parsed;
  }
  if (typeof raw === "object" && !Array.isArray(raw)) return raw;
  throw new Error('"arguments" must be a JSON object or JSON-encoded object string.');
}

function collectText(result) {
  const parts = [];
  for (const item of result?.content ?? []) {
    if (item?.type === "text" && typeof item.text === "string" && item.text.trim()) {
      parts.push(item.text.trim());
    } else if (item?.type === "resource" && typeof item.resource?.text === "string" && item.resource.text.trim()) {
      parts.push(item.resource.text.trim());
    }
  }
  return parts.join("\n").trim();
}

const sanitizeSlug = (name) => name.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "studio";

export default [
  {
    name: "status",
    summary: "Check Roblox Studio MCP binary discovery and connected Studio instances",
    description:
      "Checks whether Roblox Studio's built-in MCP server binary is detected (respecting overrides set with omg plugin program roblox-studio-manager studio-mcp <path>) and, unless --no-connect is passed, queries list_roblox_studios over MCP.",
    risk: "read",
    scope: "project",
    input: {
      type: "object",
      properties: {
        connect: {
          type: "boolean",
          default: true,
          description: "Query Roblox Studio over MCP for open instances (pass --no-connect to check local binary discovery only)",
        },
      },
    },
    examples: [{ input: { connect: false }, about: "Check local Roblox Studio MCP binary discovery" }],
    async run(input, host) {
      const studioMcp = await host.which("studio-mcp");
      if (!studioMcp) {
        return {
          text: SETUP_STEPS,
          data: { studioMcp: null, connected: input.connect === false ? null : false, checkedLive: false },
        };
      }
      if (input.connect === false) {
        return {
          text: `Roblox Studio MCP binary found at ${studioMcp}. Run omg roblox-studio-manager status to query open Studio instances.`,
          data: { studioMcp, connected: null, checkedLive: false },
        };
      }

      host.progress("Querying Roblox Studio MCP server");
      try {
        const result = await host.mcp(studioServer(30_000), "tools/call", {
          name: "list_roblox_studios",
          arguments: {},
        });
        const text = collectText(result);
        if (result?.isError) {
          return {
            text: text || SETUP_STEPS,
            data: { studioMcp, connected: false, checkedLive: true, error: text || "Roblox Studio MCP is not connected." },
          };
        }
        return {
          text: text || "Connected to Roblox Studio MCP (list_roblox_studios returned empty output; try get_studio_state).",
          data: {
            studioMcp,
            connected: true,
            checkedLive: true,
            ...(result?.structuredContent !== undefined ? { result: result.structuredContent } : {}),
          },
        };
      } catch (cause) {
        const reason = cause instanceof Error ? cause.message : String(cause);
        return {
          text: `Could not connect to Roblox Studio MCP: ${reason}\n\n${SETUP_STEPS}`,
          data: { studioMcp, connected: false, checkedLive: true, error: reason },
        };
      }
    },
  },
  {
    name: "tools",
    summary: "List all tools exposed by Roblox Studio's MCP server with their input schemas",
    description:
      "Queries tools/list from Roblox Studio's stdio MCP server. Invoke any listed tool via omg roblox-studio-manager tool <name> --arguments '{...}'.",
    risk: "read",
    scope: "project",
    input: { type: "object", properties: {} },
    async run(_input, host) {
      const studioMcp = await host.which("studio-mcp");
      if (!studioMcp) {
        return { text: SETUP_STEPS, data: { studioMcp: null, connected: false, tools: [] } };
      }
      host.progress("Listing Roblox Studio MCP tools");
      const listed = await host.mcp(studioServer(60_000), "tools/list");
      const tools = (listed?.tools ?? []).map((item) => ({
        name: item.name,
        description: item.description ?? "",
        inputSchema: item.inputSchema ?? { type: "object" },
      }));
      const lines = tools.map((item) => {
        const firstLine = item.description.split("\n")[0]?.trim() || "";
        return firstLine ? `${item.name}: ${firstLine}` : item.name;
      });
      return {
        text: lines.join("\n") || `Roblox Studio MCP listed no tools.\n\n${SETUP_STEPS}`,
        data: { studioMcp, connected: true, tools },
      };
    },
  },
  {
    name: "tool",
    summary: "Call one of Roblox Studio's 41 MCP tools (pass studio_id on every call except list_roblox_studios)",
    description:
      "Calls any tool exposed by Roblox Studio's official MCP server over stdio. Accepts arguments as a JSON object or JSON-encoded string, saves returned viewport images (such as screen_capture) into project plugin media via host.save, and supports up to 1800s timeout for long generation or capture tasks. External Open Cloud operations via open_cloud_invoke remain additionally governed by Roblox Studio's MCP Permissions.",
    risk: "write",
    scope: "project",
    positional: ["name"],
    input: {
      type: "object",
      properties: {
        name: { type: "string", minLength: 1, description: "Roblox Studio MCP tool name (see omg roblox-studio-manager tools)" },
        arguments: { anyOf: [{ type: "object" }, { type: "string" }], description: "Tool arguments as a JSON object or JSON-encoded object string" },
        timeoutSeconds: { type: "integer", minimum: 5, maximum: 1800, default: 600, description: "Timeout in seconds for this Studio MCP call (default 600, max 1800)" },
      },
      required: ["name"],
    },
    examples: [
      { input: { name: "list_roblox_studios" }, about: "List connected Roblox Studio instances" },
      { input: { name: "get_studio_state", arguments: { studio_id: "studio-1" } }, about: "Inspect Studio play state and DataModels" },
      { input: { name: "execute_luau", arguments: '{"studio_id":"studio-1","datamodel_type":"Edit","code":"return game.PlaceId"}' }, about: "Run Luau using JSON string arguments" },
    ],
    async run(input, host) {
      const name = input.name.trim();
      if (!name) throw new Error('Tool "name" must not be empty.');
      const args = parseArguments(input.arguments);
      const studioMcp = await host.which("studio-mcp");
      if (!studioMcp) {
        return { text: SETUP_STEPS, data: { tool: name, studioMcp: null, connected: false } };
      }

      host.progress(`Calling Roblox Studio tool ${name}`);
      const result = await host.mcp(studioServer((input.timeoutSeconds ?? 600) * 1000), "tools/call", {
        name,
        arguments: args,
      });

      const text = collectText(result);
      if (result?.isError) throw new Error(text || `Roblox Studio tool "${name}" failed.`);

      let saved = 0;
      const slug = sanitizeSlug(name);
      for (const [index, item] of (result?.content ?? []).entries()) {
        if (item?.type === "image" && typeof item.data === "string" && item.data.length > 0) {
          const mime = typeof item.mimeType === "string" ? item.mimeType.toLowerCase().split(";")[0].trim() : "image/png";
          await host.save(`${slug}-${Date.now()}-${index}.${IMAGE_EXTENSIONS[mime] ?? "png"}`, Buffer.from(item.data, "base64"));
          saved++;
        }
      }

      return {
        text: text || (saved ? `Roblox Studio tool "${name}" finished and saved ${saved} image${saved === 1 ? "" : "s"}.` : `Roblox Studio tool "${name}" finished.`),
        data: {
          tool: name,
          ...(result?.structuredContent !== undefined ? { result: result.structuredContent } : {}),
        },
      };
    },
  },
];
