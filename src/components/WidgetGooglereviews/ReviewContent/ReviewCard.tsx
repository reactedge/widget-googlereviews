export type Review = {
    author: string;
    rating: number;
    text: string;
};

type Props = {
    review: Review;
    inactive?: boolean;
};

function truncate(text: string, max = 180): string {
    return text.length > max ? text.slice(0, max) + "..." : text;
}

export function ReviewCard({ review, inactive }: Props) {
    return (
        <li className="re-widget-reviews__card" aria-hidden={inactive || undefined}>
            <strong className="re-widget-reviews__author">{review.author}</strong>
            <span className="re-widget-reviews__stars" aria-label={`Rating ${review.rating} out of 5`}>
                {"★".repeat(Math.round(review.rating))}
            </span>
            <p className="re-widget-reviews__text">{truncate(review.text)}</p>
        </li>
    );
}
