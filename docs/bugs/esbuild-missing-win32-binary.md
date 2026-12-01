# Bug: Vite Dev Server Fails to Start (`@esbuild/win32-x64` Platform Mismatch Error)

## Symptom
Running `npm run dev` fails while loading `vite.config.ts`:

```text
failed to load config from E:\QR-web2\vite.config.ts
error when starting dev server:
Error:
You installed esbuild for another platform than the one you're currently using.
...
Specifically the "@esbuild/win32-x64" package is present but this platform
needs the "@esbuild/win32-x64" package instead.
```

## Why It Happened
1. **Missing `esbuild.exe` binary:** `node_modules/@esbuild/win32-x64` only contained `package.json` and `README.md`, with `esbuild.exe` missing.
2. **Misleading error message from `esbuild`:** In `node_modules/esbuild/lib/main.js` (`generateBinPath()`), `esbuild` tries to resolve `@esbuild/win32-x64/esbuild.exe`. When that fails, it tries `require.resolve("@esbuild/win32-x64")`, which also fails because `@esbuild/win32-x64/package.json` has no `"main"` field. It then calls `pkgForSomeOtherPlatform()`, sees the `node_modules/@esbuild/win32-x64` folder exists, and prints the generic cross-platform message naming `@esbuild/win32-x64` as both the installed and required package.
3. **Why `esbuild.exe` disappears / gets quarantined on Windows:**
   - **Is it harmful?** **No.** `esbuild` is a legitimate, widely used open-source JavaScript/TypeScript/CSS bundler bundled with Vite.
   - **Why antivirus / Windows Defender flags or quarantines it:**
     - `esbuild.exe` is compiled from **Go** into a standalone native executable. Antivirus heuristic engines frequently produce **false positives** on Go binaries because malware authors also sometimes use Go, resulting in similar binary headers/signatures.
     - It is an unsigned `.exe` residing inside a project's `node_modules` folder (not `Program Files`), which real-time protection treats as suspicious when spawned repeatedly by `node.exe` / Vite.
     - Other common causes include an interrupted `npm install` or syncing/copying `node_modules` across cloud drives or machines that skip `.exe` files.

## How to Solve It

### Option 1: Re-run `esbuild`'s install script (fastest)
```powershell
node node_modules/esbuild/install.js
```
This downloads the matching Windows binary (`downloaded-@esbuild-win32-x64-esbuild.exe` into `node_modules/esbuild/lib/`).

### Option 2: Reinstall `esbuild` (or all dependencies)
```powershell
npm install --force esbuild@0.25.12
```
Or cleanly reinstall `node_modules`:
```powershell
Remove-Item -Recurse -Force node_modules
npm install
```

### Option 3: Prevent Windows Security from quarantining it again
1. Open **Windows Security** → **Virus & threat protection** → **Protection history**.
2. Check if `esbuild.exe` was quarantined. If so, verify the path is inside your project's `node_modules` and choose **Restore** (or **Allow on device**).
3. Optionally add your project's `node_modules` folder (or workspace folder `E:\QR-web2`) to **Virus & threat protection settings** → **Exclusions** so legitimate dev binaries are not removed during builds.
