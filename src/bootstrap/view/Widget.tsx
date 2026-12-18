import {WidgetRoot} from "../widget-root.tsx";
import {createRoot} from "react-dom/client";
import type { WidgetOptions } from "../../../api/types/index.js";
import {ShadowHostProvider} from "@reactedge/framework/host.ts";
import { styles } from "../../styles/entry.ts";

export function Widget({
   container,
   contract,
   runtime
}: WidgetOptions) {
    const hostProvider = new ShadowHostProvider(styles);
    const host = hostProvider.getMountedHost(container);

    createRoot(host).render(
        <WidgetRoot
            contract={contract}
            runtime={runtime}
        />
    );
}