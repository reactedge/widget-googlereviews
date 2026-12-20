import { useEffect, useState } from "react";
import { LoadScript, type Libraries } from "@react-google-maps/api";
import {useSystemState} from "../state/System/useSystemState.ts";
import type {WidgetConfig} from "../bootstrap/config/Config.ts";
import { ReviewContent, type PlacesData } from "./WidgetGooglereviews/ReviewContent.tsx";

const libraries: Libraries = ["places"];

type Props = {
    config: WidgetConfig;
};

export const WidgetGooglereviews = ({ config }: Props) => {
    const { layout, showBusinessName } = config.data;
    const [data, setData] = useState<PlacesData | null>(null);
    const { googleMapsApiKey } = useSystemState()
    const [mapsLoaded, setMapsLoaded] = useState(false)

    const placeId = config.integrations.googleMaps?.placeId || ''

    useEffect(() => {
        if (!mapsLoaded) return;
        if (!window.google?.maps?.places) return;
        if (!window.google) return;

        const div = document.createElement("div");
        document.body.appendChild(div);

        const service = new window.google.maps.places.PlacesService(div);

        service.getDetails(
            {
                placeId,
                fields: ["name", "rating", "user_ratings_total", "reviews"],
            },
            (
                result: google.maps.places.PlaceResult | null,
                status: google.maps.places.PlacesServiceStatus
            ) => {
                if (
                    status === google.maps.places.PlacesServiceStatus.OK &&
                    result
                ) {
                    setData({
                        name: result.name ?? "",
                        rating: result.rating ?? 0,
                        totalReviews: result.user_ratings_total ?? 0,
                        reviews: (result.reviews ?? [])
                            .filter(
                                (review): review is typeof review & { rating: number } =>
                                    review.rating !== undefined
                            )
                            .map((review) => ({
                                author: review.author_name,
                                rating: review.rating,
                                text: review.text,
                            })),
                    });
                }
            }
        );
    }, [placeId, mapsLoaded]);

    return (
        <LoadScript
            googleMapsApiKey={googleMapsApiKey}
            libraries={libraries}
            onLoad={() => setMapsLoaded(true)}
        >
            {data && <ReviewContent data={data} layout={layout} showBusinessName={showBusinessName} />}
        </LoadScript>
    );
};
