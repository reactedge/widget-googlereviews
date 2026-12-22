import { z } from 'zod';

const TranslationsSchema = z.record(
    z.string(),
    z.string()
);

const ReviewLayoutSchema = z.enum(['vertical', 'horizontal']);

export type ReviewLayout = z.infer<typeof ReviewLayoutSchema>;

export const WidgetConfigSchema = z.object({
    data: z.object({
        country: z.string().min(2).max(2),
        title: z.string().min(1),
        layout: ReviewLayoutSchema.default('vertical'),
        showBusinessName: z.boolean().default(true)
    }),
    integration: z.object({
        requires: z.array(z.literal('googleMaps')).length(1)
    }),
    translations: TranslationsSchema
        .optional()
}).strict();

export type SchemaWidgetConfig =
    z.infer<typeof WidgetConfigSchema>;

export function parseConfig(
    input: unknown
): SchemaWidgetConfig {
    return WidgetConfigSchema.parse(input);
}
