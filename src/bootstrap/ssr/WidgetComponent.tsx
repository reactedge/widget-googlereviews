import { WIDGET_ID } from "../config/Config.ts";
import { parseConfig } from "../config/ConfigSchema.ts";
import { WidgetView } from "../view/WidgetView.tsx";

export function WidgetComponent({ contract }: { contract: unknown }) {
    const { data } = parseConfig(contract);
    return (
        <article className={`reactedge-${WIDGET_ID}`}>
            <WidgetView title={data.title} />
        </article>
    );
}
