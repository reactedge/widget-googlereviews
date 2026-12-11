import { renderToString } from "react-dom/server";
import { parseConfig } from "../config/ConfigSchema.ts";
import { WidgetView } from "../view/WidgetView.tsx";

export function renderHtml(contract: unknown): string {
    const { data } = parseConfig(contract);

    return renderToString(<WidgetView title={data.title} />);
}
