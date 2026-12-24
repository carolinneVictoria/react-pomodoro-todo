import { isNative } from "./native";

export const keepAwakeSupported = isNative || (typeof navigator !== "undefined" && "wakeLock" in navigator);
