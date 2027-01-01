export { LCPBreakdownComputed as LCPBreakdown };
declare const LCPBreakdownComputed: typeof LCPBreakdown & {
    request: (dependencies: import("../../index.js").Artifacts.MetricComputationDataInput, context: LH.Artifacts.ComputedContext) => Promise<{
        ttfb: number;
        loadDelay?: number;
        loadDuration?: number;
        renderDelay?: number;
    }>;
};
/**
 * Note: this omits renderDelay for simulated throttling.
 */
declare class LCPBreakdown {
    /**
     * @param {Map<LH.Gatherer.Simulation.GraphNode, LH.Gatherer.Simulation.NodeTiming>} nodeTimings
     * @param {LH.Artifacts.NetworkRequest} lcpRecord
     * @return {LH.Gatherer.Simulation.NodeTiming|undefined}
     */
    static findLcpNodeTiming(nodeTimings: Map<LH.Gatherer.Simulation.GraphNode, LH.Gatherer.Simulation.NodeTiming>, lcpRecord: LH.Artifacts.NetworkRequest): LH.Gatherer.Simulation.NodeTiming | undefined;
    /**
     * Returns simulated [loadStart, loadEnd] for `lcpRecord` from Lantern's nodeTimings,
     * or undefined if the record is non-network or absent from both graphs.
     * Uses `queuedTime` (when Chrome enqueues the request) rather than `startTime`
     * (when a connection slot opens), matching how observed LCPBreakdown defines loadDelay.
     * @param {LH.Artifacts.LanternMetric} lanternLcp
     * @param {LH.Artifacts.NetworkRequest} lcpRecord
     * @return {{loadStart: number, loadEnd: number}|undefined}
     */
    static getSimulatedLcpLoadBounds(lanternLcp: LH.Artifacts.LanternMetric, lcpRecord: LH.Artifacts.NetworkRequest): {
        loadStart: number;
        loadEnd: number;
    } | undefined;
    /**
     * @param {LH.Artifacts.MetricComputationDataInput} data
     * @param {LH.Artifacts.ComputedContext} context
     * @return {Promise<{ttfb: number, loadDelay?: number, loadDuration?: number, renderDelay?: number}>}
     */
    static compute_(data: LH.Artifacts.MetricComputationDataInput, context: LH.Artifacts.ComputedContext): Promise<{
        ttfb: number;
        loadDelay?: number;
        loadDuration?: number;
        renderDelay?: number;
    }>;
}
//# sourceMappingURL=lcp-breakdown.d.ts.map