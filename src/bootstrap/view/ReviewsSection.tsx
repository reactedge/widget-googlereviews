import type { ReactNode } from "react";
import type {WidgetViewConfig} from "../config/Config.ts";

type Props = {
    config: WidgetViewConfig;
    children?: ReactNode;
};

export function ReviewsSection({ config, children }: Props) {
    const {title} = config.data;
    return (
        <section className="re-widget-reviews" aria-label={title}>
            <h3 data-googlereviews-title>{title}</h3>
            {children}
        </section>
    );
}
