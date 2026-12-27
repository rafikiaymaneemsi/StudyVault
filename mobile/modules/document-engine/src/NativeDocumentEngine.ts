import { requireNativeModule } from "expo-modules-core";
let mod: any = null;
try { mod = requireNativeModule("DocumentEngine"); } catch { mod = null; }
export default mod;
