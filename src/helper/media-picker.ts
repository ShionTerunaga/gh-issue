import { execFile } from "node:child_process";
import { stat } from "node:fs/promises";
import { extname } from "node:path";
import { promisify } from "node:util";
import { checkPromiseReturn, createErr, isErr } from "ts-utility-kit/result";
import { textPrompts } from "../command/common/common";

const execute = promisify(execFile);
const images = ["png", "jpg", "jpeg", "gif", "webp"];
const videos = ["mp4", "mov", "webm"];
const extensions = [...images, ...videos];

export function isSupportedMedia(path: string) {
    return extensions.includes(extname(path).slice(1).toLowerCase());
}

export function isVideo(path: string) {
    return videos.includes(extname(path).slice(1).toLowerCase());
}

async function openPicker(): Promise<string[]> {
    if (process.platform === "darwin") {
        const script = `
            const app = Application.currentApplication();
            app.includeStandardAdditions = true;
            const files = app.chooseFile({
                withPrompt: "Choose images or videos for this issue draft",
                ofType: ${JSON.stringify(extensions)},
                multipleSelectionsAllowed: true
            });
            JSON.stringify(files.map(file => file.toString()));
        `;
        const { stdout } = await execute("/usr/bin/osascript", ["-l", "JavaScript", "-e", script]);
        return JSON.parse(stdout);
    }

    const patterns = extensions.map((ext) => `*.${ext}`);
    if (process.platform === "win32") {
        const script = `
            Add-Type -AssemblyName System.Windows.Forms
            [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
            $dialog = New-Object System.Windows.Forms.OpenFileDialog
            $dialog.Multiselect = $true
            $dialog.Filter = 'Images and videos|${patterns.join(";")}'
            if ($dialog.ShowDialog() -eq 'OK') { ConvertTo-Json -InputObject @($dialog.FileNames) }
        `;
        const { stdout } = await execute("powershell.exe", [
            "-NoProfile",
            "-STA",
            "-Command",
            script,
        ]);
        return stdout.trim() ? JSON.parse(stdout) : [];
    }

    const { stdout } = await execute("zenity", [
        "--file-selection",
        "--multiple",
        "--separator=\n",
        `--file-filter=Images and videos | ${patterns.join(" ")}`,
    ]);
    return stdout.trimEnd().split("\n").filter(Boolean);
}

export async function selectMedia() {
    const selection = await checkPromiseReturn({
        fn: openPicker,
        err: (error) => createErr(error as NodeJS.ErrnoException),
    });
    let files: string[];
    if (isErr(selection)) {
        const error = selection.err;
        if (
            /\(-128\)/.test(error.message) ||
            (process.platform === "linux" && Number(error.code) === 1)
        ) {
            files = [];
        } else {
            const path = await textPrompts({
                message:
                    "File picker unavailable. Enter an image or video path (leave blank to skip)",
            });
            if (isErr(path)) return path;
            files = path.value.trim() ? [path.value.trim()] : [];
        }
    } else {
        files = selection.value;
    }

    return checkPromiseReturn({
        fn: async () => {
            for (const file of files) {
                if (!isSupportedMedia(file) || !(await stat(file)).isFile()) {
                    throw new Error(`Select an image or video file: ${file}`);
                }
            }
            return files;
        },
        err: (error) => createErr(error as Error),
    });
}
