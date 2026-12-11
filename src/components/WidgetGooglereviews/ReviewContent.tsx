import type { ReviewLayout } from "../../bootstrap/config/ConfigSchema.ts";
import { ReviewCard, type Review } from "./ReviewContent/ReviewCard.tsx";
import { ReviewSlider } from "./ReviewContent/ReviewSlider.tsx";

export type PlacesData = {
    name: string;
    rating: number;
    totalReviews: number;
    reviews: Review[];
};

type Props = {
    data: PlacesData;
    layout: ReviewLayout;
    showBusinessName: boolean;
};

export function ReviewContent({ data, layout, showBusinessName }: Props) {
    const reviews = data.reviews.slice(0, 10);

    return (
        <>
            <header className="re-widget-reviews__header">
                {showBusinessName && (
                    <strong className="re-widget-reviews__title">{data.name}</strong>
                )}
                <p className="re-widget-reviews__rating">
                    <span className="re-widget-reviews__stars" aria-hidden="true">
                        {"★".repeat(Math.round(data.rating))}
                    </span>
                    <span>{data.rating} ({data.totalReviews} reviews)</span>
                </p>
            </header>
            {layout === "horizontal" ? (
                reviews.length > 0 && <ReviewSlider reviews={reviews} />
            ) : (
                <ul className="re-widget-reviews__list">
                    {reviews.map((review, index) => (
                        <ReviewCard key={index} review={review} />
                    ))}
                </ul>
            )}
        </>
    );
}
