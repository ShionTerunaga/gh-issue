declare module "open-file-manager-dialog" {
    export function openFileManagerDialog(
        directory: string,
        options: {
            multiple: boolean;
            filters: string[];
            filter: string;
            fileTypes: string[];
        },
    ): Promise<string[] | { files: string[]; canceled: boolean }>;
}
