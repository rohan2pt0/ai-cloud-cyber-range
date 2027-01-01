export default Metrics;
declare class Metrics extends Audit {
    /**
     * @param {Pick<LH.Artifacts, 'GatherContext'|'Trace'|'DevtoolsLog'|'URL'|'SourceMaps'|'HostDPR'>} artifacts
     * @param {LH.Audit.Context} context
     * @return {Promise<LH.Audit.Product>}
     */
    static audit(artifacts: Pick<LH.Artifacts, "GatherContext" | "Trace" | "DevtoolsLog" | "URL" | "SourceMaps" | "HostDPR">, context: LH.Audit.Context): Promise<LH.Audit.Product>;
}
import { Audit } from './audit.js';
//# sourceMappingURL=metrics.d.ts.map