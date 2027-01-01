export type ExitError = Error & {
    code: string;
    friendlyMessage?: string;
};
/**
 * Logs a warning on Linux when `/dev/shm` is small (e.g. default 64MB in Docker/CI containers)
 * and `--disable-dev-shm-usage` was not passed, as Chrome may crash or hang (`PROTOCOL_TIMEOUT`).
 * @param {Array<string>} chromeFlags
 * @param {NodeJS.Platform} [platform]
 */
export function checkDevShmUsage(chromeFlags: Array<string>, platform?: NodeJS.Platform): void;
/**
 * exported for testing
 * @param {string|Array<string>} flags
 * @return {Array<string>}
 */
export function parseChromeFlags(flags?: string | Array<string>): Array<string>;
/**
 * @param {LH.RunnerResult} runnerResult
 * @param {LH.CliFlags} flags
 * @return {Promise<string|undefined>}
 */
export function saveResults(runnerResult: LH.RunnerResult, flags: LH.CliFlags): Promise<string | undefined>;
/**
 * @param {string|string[]|undefined} urlOrUrls
 * @param {LH.CliFlags} flags
 * @param {LH.Config|undefined} config
 * @return {Promise<LH.RunnerResult|LH.RunnerResult[]|undefined>}
 */
export function runLighthouse(urlOrUrls: string | string[] | undefined, flags: LH.CliFlags, config: LH.Config | undefined): Promise<LH.RunnerResult | LH.RunnerResult[] | undefined>;
//# sourceMappingURL=run.d.ts.map