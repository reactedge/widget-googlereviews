type Review = {
    author: string;
    rating: number;
    text: string;
};

export type PlacesData = {
    name: string;
    rating: number;
    totalReviews: number;
    reviews: Review[];
};

function truncate(text: string, max = 180): string {
    return text.length > max ? text.slice(0, max) + "..." : text;
}

export function ReviewContent({ data }: { data: PlacesData }) {
    return (
        <>
            <header className="re-widget-reviews__header">
                <strong className="re-widget-reviews__title">{data.name}</strong>
                <p className="re-widget-reviews__rating">
                    <span className="re-widget-reviews__stars" aria-hidden="true">
                        {"★".repeat(Math.round(data.rating))}
                    </span>
                    <span>{data.rating} ({data.totalReviews} reviews)</span>
                </p>
            </header>
            <ul className="re-widget-reviews__list">
                {data.reviews.slice(0, 10).map((review, index) => (
                    <li key={index} className="re-widget-reviews__card">
                        <strong className="re-widget-reviews__author">{review.author}</strong>
                        <span className="re-widget-reviews__stars" aria-label={`Rating ${review.rating} out of 5`}>
                            {"★".repeat(Math.round(review.rating))}
                        </span>
                        <p className="re-widget-reviews__text">{truncate(review.text)}</p>
                    </li>
                ))}
            </ul>
        </>
    );
}
