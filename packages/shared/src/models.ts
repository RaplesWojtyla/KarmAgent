export type ModelPricing = {
    inputUsdPerMillionToken: number
    outputUsdPerMillionToken: number
}

export type SupportedProvider = "google" | "qwen"

export type SupportedChatModelDefinition = {
    id: string
    provider: SupportedProvider
    pricing: ModelPricing
}

export const SUPPORTED_CHAT_MODELS = [
    {
        id: "gemini-3.1-pro-preview",
        provider: "google",
        pricing: {
            inputUsdPerMillionToken: 4,
            outputUsdPerMillionToken: 18
        }
    },
    {
        id: "gemini-3.6-flash",
        provider: "google",
        pricing: {
            inputUsdPerMillionToken: 1.5,
            outputUsdPerMillionToken: 7.5
        }
    },
    {
        id: "gemini-3.5-flash-lite",
        provider: "google",
        pricing: {
            inputUsdPerMillionToken: 0.3,
            outputUsdPerMillionToken: 2.5
        }
    },
    {
        id: "qwen2.5-coder",
        provider: "qwen",
        pricing: {
            inputUsdPerMillionToken: 0.35,
            outputUsdPerMillionToken: 0.7
        }
    }
] as const satisfies readonly SupportedChatModelDefinition[]

export type SupportedChatModel = (typeof SUPPORTED_CHAT_MODELS)[number]

export type SupportedChatModelId = SupportedChatModel["id"]

export function findSupportedChatModel (modelId: string) {
    return SUPPORTED_CHAT_MODELS.find(model => model.id === modelId)
}

export const DEFAULT_CHAT_MODEL_ID: SupportedChatModelId = "gemini-3.6-flash"