#!/usr/bin/env node
// Starts the MCP server that ships inside Roblox Studio and passes stdio
// straight through, so OhMyGame's agent talks to Studio without any manual
// client configuration. When Studio's server is missing or not enabled, this
// process still speaks MCP and answers every tool call with the fix, instead of
// leaving the agent with a dead connection.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createInterface } from "node:readline";
import { homedir } from "node:os";
import { join } from "node:path";

const TOOLS = [
  ["list_roblox_studios", "List the connected Roblox Studio instances and their ids."],
  ["get_studio_state", "Current play state and the DataModels available."],
  ["search_game_tree", "Explore the instance hierarchy as a flat list."],
  ["inspect_instance", "All readable properties, attributes and children of one instance."],
  ["script_read", "Read a script by dot path, whole or by line range."],
  ["script_search", "Fuzzy search script names."],
  ["script_grep", "Search a pattern across all script sources."],
  ["multi_edit", "Apply several edits to one script, or create it."],
  ["execute_luau", "Run Luau in Edit, Client or Server context."],
  ["save_place", "Save the open place like Ctrl+S. Never publishes."],
  ["list_plugin_actions", "List Studio plugin windows and toggles."],
  ["open_plugin", "Open or close a built-in Studio plugin window."],
  ["subagent", "Run an explore or playtest subagent."],
  ["submit_feedback", "Send feedback about Studio and its tools to Roblox."],
  ["start_stop_play", "Start or stop a playtest."],
  ["get_console_output", "Read the Studio output log."],
  ["screen_capture", "Capture the viewport as an image."],
  ["video_capture", "Record the viewport during a playtest."],
  ["character_navigation", "Walk the character to a position or instance."],
  ["user_keyboard_input", "Send keyboard input to the playtest."],
  ["user_mouse_input", "Send mouse input to the playtest."],
  ["generate_scene", "Generate a scene of models and parts from a prompt."],
  ["generate_mesh", "Generate a textured mesh from a prompt or image."],
  ["generate_texture", "Re-texture an existing mesh with AI."],
  ["generate_material", "Create a material variant from a base material."],
  ["generate_procedural_model", "Build a parametric model from primitive parts."],
  ["wait_job_finished", "Wait for a background generation job."],
  ["generate_avatar", "Generate a rigged R15 avatar from a prompt."],
  ["auto_setup_avatar", "Rig an existing model as an R15 avatar."],
  ["segment_mesh", "Split a mesh into named parts with AI."],
  ["generate_animation", "Generate R15 animation, or upscale R6 to R15."],
  ["search_asset", "Search Creator Store and creator inventory."],
  ["insert_asset", "Insert an asset by its numeric id."],
  ["upload_image", "Upload images to the Roblox asset server."],
  ["store_image", "Turn a local image file into an IMAGEID uri."],
  ["list_roblox_skills", "List Roblox's own current guides."],
  ["get_roblox_skill", "Load one Roblox guide by name."],
  ["create_skill", "Create a custom Roblox skill."],
  ["edit_skill", "Edit a custom Roblox skill."],
  ["http_get", "Fetch Roblox documentation pages."],
  ["open_cloud_invoke", "Call any Roblox Open Cloud API without an API key."],
];

const local = process.env.LOCALAPPDATA || join(homedir(), "AppData", "Local");

function candidates() {
  const list = [];
  const custom = (process.env.ROBLOX_MCP_PATH || "").trim().replace(/^"|"$/g, "");
  if (custom) list.push(custom);
  if (process.platform === "win32") list.push(join(local, "Roblox", "mcp.bat"));
  if (process.platform === "darwin") list.push("/Applications/RobloxStudio.app/Contents/MacOS/StudioMCP");
  return list;
}

function resolveTarget() {
  for (const candidate of candidates()) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

function steps(target) {
  const where = target || candidates().join("  atau  ") || "mcp.bat Roblox Studio";
  return [
    "Roblox Studio belum bisa dipakai lewat MCP dari sesi ini.",
    "",
    `Server MCP yang dicari: ${where}`,
    "",
    "Yang harus dilakukan pemilik game, di Roblox Studio:",
    "1. Pakai Roblox Studio versi terbaru, lalu buka place-nya.",
    "2. Assistant → … → Manage MCP Servers → aktifkan \"Enable Studio as MCP server\".",
    "3. Home → Game Settings (Experience Settings) → Security → aktifkan \"Allow HTTP Requests\".",
    "4. Assistant → … → Settings → MCP Permissions → buka izin yang dibutuhkan",
    "   (Open Cloud scopes, folder upload, DataStore/MemoryStore, HTTP allowlist).",
    "5. Simpan place ke Roblox bila belum pernah disimpan; allowlist HTTP baru bisa diisi setelah itu.",
    "6. Pasang Roblox Studio di lokasi standar; plugin mencari mcp.bat di %LOCALAPPDATA%\\Roblox.",
    "",
    "Setelah itu mulai ulang percakapan atau panggil tool ini lagi.",
    "Panduan lengkap ada di Skill roblox-studio, references/setup.md.",
  ].join("\n");
}

function fallback(reason) {
  const message = steps(resolveTarget()) + (reason ? `\n\nDetail: ${reason}` : "");
  const send = (payload) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...payload })}\n`);
  const tools = TOOLS.map(([name, description]) => ({
    name,
    description: `${description} (Roblox Studio belum tersambung; panggil untuk melihat langkah perbaikannya.)`,
    inputSchema: { type: "object", properties: {}, additionalProperties: true },
  }));

  void (async () => {
    for await (const line of createInterface({ input: process.stdin })) {
      const text = line.trim();
      if (!text) continue;
      let request;
      try {
        request = JSON.parse(text);
      } catch {
        continue;
      }
      if (request.id === undefined) continue;
      const { id, method, params } = request;
      if (method === "initialize") {
        send({
          id,
          result: {
            protocolVersion: params?.protocolVersion ?? "2025-06-18",
            capabilities: { tools: {} },
            serverInfo: { name: "roblox-studio", version: "0.1.0" },
          },
        });
      } else if (method === "ping") {
        send({ id, result: {} });
      } else if (method === "tools/list") {
        send({ id, result: { tools } });
      } else if (method === "tools/call") {
        send({
          id,
          result: { content: [{ type: "text", text: message }], isError: true },
        });
      } else {
        send({ id, error: { code: -32601, message: `Unknown method ${method}` } });
      }
    }
  })();
}

const target = resolveTarget();
if (!target) {
  fallback("File server MCP tidak ditemukan.");
} else {
  const batch = /\.(bat|cmd)$/i.test(target);
  const child = batch
    ? spawn(process.env.ComSpec || "cmd.exe", ["/c", target], { stdio: ["pipe", "pipe", "pipe"] })
    : spawn(target, [], { stdio: ["pipe", "pipe", "pipe"] });

  let sawOutput = false;
  child.stdout?.on("data", () => {
    sawOutput = true;
  });

  child.on("spawn", () => {
    process.stdin.pipe(child.stdin);
    child.stdout.pipe(process.stdout);
    child.stderr.pipe(process.stderr);
  });

  child.on("error", (error) => {
    fallback(`Gagal menjalankan ${target}: ${error.message}`);
  });

  child.on("exit", (code) => {
    if (code && !sawOutput) {
      process.stderr.write(`${steps(target)}\n`);
    }
    process.exit(code ?? 0);
  });
}
