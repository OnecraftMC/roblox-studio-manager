# Roblox Studio MCP

Menyambungkan agen ke Roblox Studio lewat MCP resmi Studio, mendokumentasikan 41 tool-nya, lalu memandu membuat, mengubah, menguji, dan mengelola place.

Connects OhMyGame agents to Roblox Studio via Studio's built-in official MCP server, documents all 41 tools, and guides building, editing, playtesting, and managing Roblox places.

An [OhMyGame](https://github.com/WhiteTowerAI/ohmygame) v3 plugin (`OnecraftMC/roblox-studio-manager`).

## Install / Pemasangan

```bash
omg plugin add OnecraftMC/roblox-studio-manager
```

Aktifkan Skill `roblox-studio` di proyek Anda dengan menandai bintang plugin ini / Star the plugin in your project to activate the bundled `roblox-studio` Skill automatically:

```bash
omg plugin star roblox-studio-manager
```

## Setup Roblox Studio / Pengaturan di Roblox Studio

1. Buka Roblox Studio versi terbaru beserta place yang ingin dikerjakan / Open the latest Roblox Studio with your place.
2. **Assistant → … → Manage MCP Servers** → aktifkan **Enable Studio as MCP server**.
3. **Home → Game Settings (Experience Settings) → Security** → aktifkan **Allow HTTP Requests**.
4. **Assistant → … → Settings → MCP Permissions** → aktifkan izin yang dibutuhkan (Open Cloud scopes, folder upload, DataStore/MemoryStore, HTTP allowlist).
5. Jika Roblox Studio dipasang di lokasi non-standar, arahkan binary MCP secara manual / If Studio is installed in a non-standard location, configure the binary path directly:

```bash
omg plugin program roblox-studio-manager studio-mcp <path-to-mcp.bat-or-StudioMCP>
```

Panduan koneksi dan pemecahan masalah lengkap tersedia di `skills/roblox-studio/references/setup.md`.

## Commands / Perintah CLI

```bash
# Periksa status binary MCP dan daftar instance Studio yang terhubung
omg roblox-studio-manager status

# Periksa lokasi binary lokal saja tanpa membuka koneksi MCP
omg roblox-studio-manager status --no-connect

# Tampilkan daftar 41 tool yang diekspos MCP server Roblox Studio
omg roblox-studio-manager tools

# Jalankan tool Roblox Studio apa pun (sertakan studio_id selain list_roblox_studios)
omg roblox-studio-manager tool list_roblox_studios
omg roblox-studio-manager tool get_studio_state --arguments '{"studio_id":"<id>"}'
omg roblox-studio-manager tool execute_luau --arguments '{"studio_id":"<id>","datamodel_type":"Edit","code":"return game.PlaceId"}'

# Gunakan timeout lebih lama (hingga 1800 detik) untuk generasi aset atau rekaman
omg roblox-studio-manager tool generate_scene --arguments '{"studio_id":"<id>","textPrompt":"Cozy medieval village"}' --timeout-seconds 1200
```

Screenshot yang dikembalikan oleh `screen_capture` otomatis disimpan ke folder media plugin proyek (`.ohmygame/media/plugins/roblox-studio-manager/`).

## Develop / Pengembangan

```bash
# Validasi manifest, entries, skill, dan contoh
omg plugin check .

# Tautkan folder lokal dengan hot-reload
omg plugin dev . --yes
```

## Publish / Publikasi

1. Naikkan `version` di `omg-plugin.json`.
2. Pastikan `omg plugin check .` lulus tanpa masalah.
3. Jalankan `omg plugin publish .` (memerlukan `omg github login`), atau buat GitHub Release `v<version>` dengan aset `roblox-studio-manager-<version>.tar.gz` (atau tanpa aset `.zip` agar indeks Discover v3 OhMyGame mengindeksnya dalam 30 menit).

Add a license before publishing.
