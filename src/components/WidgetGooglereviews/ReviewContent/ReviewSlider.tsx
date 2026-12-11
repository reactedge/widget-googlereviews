import { useState, type CSSProperties } from "react";
import { useTranslationState } from "../../../state/Translation/useTranslationState.ts";
import { ReviewCard, type Review } from "./ReviewCard.tsx";

export function ReviewSlider({ reviews }: { reviews: Review[] }) {
    const { t } = useTranslationState();
    const [index, setIndex] = useState(0);
    const lastIndex = reviews.length - 1;
    const activeIndex = Math.min(index, Math.max(lastIndex, 0));
    const slideOffset: CSSProperties & { "--review-slide-offset": string } = {
        "--review-slide-offset": `${activeIndex * 100}%`,
    };

    function move(step: number) {
        setIndex(current => (Math.min(current, lastIndex) + step + reviews.length) % reviews.length);
    }

    return (
        <section className="re-widget-reviews__slider" aria-label={t("Review slides")}>
            <ul className="re-widget-reviews__list re-widget-reviews__track" style={slideOffset}>
                {reviews.map((review, index) => (
                    <ReviewCard key={index} review={review} inactive={index !== activeIndex} />
                ))}
            </ul>
            {reviews.length > 1 && (
                <footer className="re-widget-reviews__controls">
                    <button type="button" aria-label={t("Previous review")} onClick={() => move(-1)}>
                        <span aria-hidden="true">‹</span>
                    </button>
                    <span role="status">{t("Review %1 of %2", activeIndex + 1, reviews.length)}</span>
                    <button type="button" aria-label={t("Next review")} onClick={() => move(1)}>
                        <span aria-hidden="true">›</span>
                    </button>
                </footer>
            )}
        </section>
    );
}
