import { stat } from "node:fs/promises";
import { extname } from "node:path";

import { checkPromiseReturn, createErr, isErr } from "ts-utility-kit/result";
import { textPrompts } from "../command/common/common";

const images = ["png", "jpg", "jpeg", "gif", "webp"];
const videos = ["mp4", "mov", "webm"];
const extensions = [...images, ...videos];

export function isSupportedMedia(path: string) {
    return extensions.includes(extname(path).slice(1).toLowerCase());
}

export function isVideo(path: string) {
    return videos.includes(extname(path).slice(1).toLowerCase());
}

async function openPicker() {
    const { openFileManagerDialog } = await import("open-file-manager-dialog");
    const patterns = extensions.map((ext) => `*.${ext}`);
    const selection = await openFileManagerDialog(process.cwd(), {
        multiple: true,
        filters: extensions,
        filter: `Images and videos|${patterns.join(";")}`,
        fileTypes: [patterns.join(" ")],
    });
    // The Linux backend returns an array; Finder and Windows return a selection object.
    if (Array.isArray(selection)) return selection;
    return selection.canceled ? [] : selection.files;
}

export async function selectMedia() {
    const selection = await checkPromiseReturn({
        fn: openPicker,
        err: (error) => createErr(error as Error),
    });
    let files: string[];
    if (isErr(selection)) {
        const path = await textPrompts({
            message: "File picker unavailable. Enter an image or video path (leave blank to skip)",
        });
        if (isErr(path)) return path;
        files = path.value.trim() ? [path.value.trim()] : [];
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
