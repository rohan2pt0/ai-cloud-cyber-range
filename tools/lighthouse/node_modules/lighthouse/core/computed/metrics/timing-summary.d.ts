export { TimingSummaryComputed as TimingSummary };
declare const TimingSummaryComputed: typeof TimingSummary & {
    request: (dependencies: {
        trace: LH.Trace;
        devtoolsLog: LH.DevtoolsLog;
        gatherContext: LH.Artifacts["GatherContext"];
        settings: import("../../index.js").Util.ImmutableObject<Pick<import("../../../types/lhr/settings.js").ConfigSettings, "throttlingMethod"> & Partial<Omit<import("../../../types/lhr/settings.js").ConfigSettings, "throttling">> & {
            throttling?: Partial<import("../../index.js").Config.Settings["throttling"]>;
        }>;
        URL: LH.Artifacts["URL"];
        SourceMaps: LH.Artifacts["SourceMaps"];
        HostDPR: LH.Artifacts["HostDPR"];
    }, context: LH.Artifacts.ComputedContext) => Promise<{
        metrics: LH.Artifacts.TimingSummary;
        debugInfo: Record<string, boolean>;
    }>;
};
declare class TimingSummary {
    /**
       * @param {LH.Trace} trace
       * @param {LH.DevtoolsLog} devtoolsLog
       * @param {LH.Artifacts['GatherContext']} gatherContext
       * @param {LH.Artifacts.ComputedSettings} settings
       * @param {LH.Artifacts['URL']} URL
       * @param {LH.Artifacts['SourceMaps']} SourceMaps
       * @param {LH.Artifacts['HostDPR']} HostDPR
       * @param {LH.Artifacts.ComputedContext} context
       * @return {Promise<{metrics: LH.Artifacts.TimingSummary, debugInfo: Record<string,boolean>}>}
       */
    static summarize(trace: LH.Trace, devtoolsLog: LH.DevtoolsLog, gatherContext: LH.Artifacts["GatherContext"], settings: LH.Artifacts.ComputedSettings, URL: LH.Artifacts["URL"], SourceMaps: LH.Artifacts["SourceMaps"], HostDPR: LH.Artifacts["HostDPR"], context: LH.Artifacts.ComputedContext): Promise<{
        metrics: LH.Artifacts.TimingSummary;
        debugInfo: Record<string, boolean>;
    }>;
    /**
     * @param {{trace: LH.Trace, devtoolsLog: LH.DevtoolsLog, gatherContext: LH.Artifacts['GatherContext']; settings: LH.Artifacts.ComputedSettings, URL: LH.Artifacts['URL'], SourceMaps: LH.Artifacts['SourceMaps'], HostDPR: LH.Artifacts['HostDPR']}} data
     * @param {LH.Artifacts.ComputedContext} context
     * @return {Promise<{metrics: LH.Artifacts.TimingSummary, debugInfo: Record<string,boolean>}>}
     */
    static compute_(data: {
        trace: LH.Trace;
        devtoolsLog: LH.DevtoolsLog;
        gatherContext: LH.Artifacts["GatherContext"];
        settings: LH.Artifacts.ComputedSettings;
        URL: LH.Artifacts["URL"];
        SourceMaps: LH.Artifacts["SourceMaps"];
        HostDPR: LH.Artifacts["HostDPR"];
    }, context: LH.Artifacts.ComputedContext): Promise<{
        metrics: LH.Artifacts.TimingSummary;
        debugInfo: Record<string, boolean>;
    }>;
}
//# sourceMappingURL=timing-summary.d.ts.map