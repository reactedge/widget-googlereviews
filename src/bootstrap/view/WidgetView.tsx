import {readPreviewConfig} from "../config/Config.ts";
import {ReviewsSection} from "./ReviewsSection.tsx";

export function WidgetView({contract}: {contract: unknown}) {
    return <ReviewsSection config={readPreviewConfig(contract)} />;
}
