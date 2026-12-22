import { WIDGET_ID } from "../config/Config.ts";
import { WidgetView } from "../view/WidgetView.tsx";

export function WidgetComponent({ contract }: { contract: unknown }) {
    return (
        <article className={`reactedge-${WIDGET_ID}`}>
            <WidgetView contract={contract} />
        </article>
    );
}
