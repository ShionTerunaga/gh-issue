import {
    createNone,
    createSome,
    isSome,
    optionConversion,
    type Option,
} from "ts-utility-kit/option";
import { checkResultReturn, createErr, isOk } from "ts-utility-kit/result";

export function getErrorStatus(error: unknown): Option<number> {
    return error instanceof Error && "status" in error && typeof error.status === "number"
        ? createSome(error.status)
        : createNone();
}

export async function githubRequest<T>(
    path: string,
    init: RequestInit = {},
): Promise<{ status: number; data: Option<T> }> {
    const response = await fetch(`https://api.github.com${path}`, {
        ...init,
        headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
            "X-GitHub-Api-Version": "2022-11-28",
            ...init.headers,
        },
    });

    if (response.status === 204) {
        return { status: response.status, data: createNone<T>() };
    }

    const text = await response.text();
    let data: Option<T | { message: string }> = createNone();

    if (text) {
        const parsed = checkResultReturn({
            fn: () => optionConversion(JSON.parse(text) as T),
            err: (error) => createErr(error as Error),
        });
        data = isOk(parsed) ? parsed.value : createSome({ message: text });
    }

    if (!response.ok) {
        const message =
            isSome(data) &&
            typeof data.value === "object" &&
            "message" in data.value &&
            typeof data.value.message === "string"
                ? data.value.message
                : `GitHub API request failed with status ${response.status}`;

        throw Object.assign(new Error(message), {
            status: response.status,
            ...(isSome(data) ? { data: data.value } : {}),
            path,
            method: init.method ?? "GET",
        });
    }

    return { status: response.status, data: data as Option<T> };
}
