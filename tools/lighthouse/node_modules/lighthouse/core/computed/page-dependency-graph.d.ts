export { PageDependencyGraphComputed as PageDependencyGraph };
declare const PageDependencyGraphComputed: typeof PageDependencyGraph & {
    request: (dependencies: {
        trace: LH.Trace;
        devtoolsLog: LH.DevtoolsLog;
        settings: Partial<import("../index.js").Util.ImmutableObject<Pick<import("../../types/lhr/settings.js").ConfigSettings, "throttlingMethod"> & Partial<Omit<import("../../types/lhr/settings.js").ConfigSettings, "throttling">> & {
            throttling?: Partial<import("../index.js").Config.Settings["throttling"]>;
        }>>;
        URL: LH.Artifacts["URL"];
        SourceMaps: LH.Artifacts["SourceMaps"];
        HostDPR: LH.Artifacts["HostDPR"];
        fromTrace: boolean;
    }, context: LH.Artifacts.ComputedContext) => Promise<import("../../types.js").Gatherer.Simulation.GraphNode>;
};
declare class PageDependencyGraph {
    /**
     * @param {{trace: LH.Trace, devtoolsLog: LH.DevtoolsLog, settings: Partial<LH.Artifacts.ComputedSettings>, URL: LH.Artifacts['URL'], SourceMaps: LH.Artifacts['SourceMaps'], HostDPR: LH.Artifacts['HostDPR'], fromTrace: boolean}} data
     * @param {LH.Artifacts.ComputedContext} context
     * @return {Promise<LH.Gatherer.Simulation.GraphNode>}
     */
    static compute_(data: {
        trace: LH.Trace;
        devtoolsLog: LH.DevtoolsLog;
        settings: Partial<LH.Artifacts.ComputedSettings>;
        URL: LH.Artifacts["URL"];
        SourceMaps: LH.Artifacts["SourceMaps"];
        HostDPR: LH.Artifacts["HostDPR"];
        fromTrace: boolean;
    }, context: LH.Artifacts.ComputedContext): Promise<LH.Gatherer.Simulation.GraphNode>;
}
//# sourceMappingURL=page-dependency-graph.d.ts.map