import { renderToString } from "react-dom/server";
import { WidgetView } from "../view/WidgetView.tsx";

export function renderHtml(contract: unknown): string {
    return renderToString(<WidgetView contract={contract} />);
}
