import type { ReactNode } from "react";

type Props = {
    title: string;
    children?: ReactNode;
};

export function WidgetView({ title, children }: Props) {
    return (
        <section className="re-widget-reviews" aria-label={title}>
            <h3 data-googlereviews-title>{title}</h3>
            {children}
        </section>
    );
}
