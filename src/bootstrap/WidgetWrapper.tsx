import {useActivityContext} from "../activity/Context/useActivityContext.ts";
import {readWidgetConfig} from "./config/Config.ts";
import {SystemStateProvider} from "../state/System/SystemStateProvider.tsx";
import {TranslationStateProvider} from "../state/Translation/TranslationStateProvider.tsx";
import {WidgetGooglereviews} from "../components/WidgetGooglereviews.tsx";
import {ReviewsSection} from "./view/ReviewsSection.tsx";

type Props = {
    contract: unknown,
    runtime: unknown;
}

export default function WidgetWrapper({contract, runtime}: Props) {
    const activity = useActivityContext()
    const config = readWidgetConfig(contract, runtime, activity);

    return <TranslationStateProvider translations={config.translations}>
        <SystemStateProvider config={config}>
            <ReviewsSection config={config}>
                <WidgetGooglereviews config={config} />
            </ReviewsSection>
        </SystemStateProvider>
    </TranslationStateProvider>
}
