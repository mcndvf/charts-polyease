// Shared, stable locale inventory.
export const LOCALE_NAMES=Object.freeze({"en":"English","zh-Hans":"简体中文","zh-Hant":"繁體中文","es":"Español","ko":"한국어","pt-BR":"Português (Brasil)","tr":"Türkçe","de":"Deutsch","ja":"日本語","fr":"Français","vi":"Tiếng Việt","id":"Bahasa Indonesia","ru":"Русский","th":"ไทย","hi":"हिन्दी","ar":"العربية","uk":"Українська"})
export const LOCALES=Object.freeze(Object.keys(LOCALE_NAMES))
export const LEGACY_LOCALES=Object.freeze(["en","zh-Hans","zh-Hant"])
export const isLocale=value=>typeof value==="string"&&LOCALES.includes(value)
export const baseLocale=value=>LEGACY_LOCALES.includes(value)?value:"en"
export function matchBrowserLocale(value){const tag=String(value??"").toLowerCase();if(/^zh-(hant|tw|hk|mo)/.test(tag))return "zh-Hant";if(/^zh(?:-|$)/.test(tag))return "zh-Hans";if(/^pt(?:-|$)/.test(tag))return "pt-BR";return LOCALES.find(x=>x.toLowerCase()===tag)||LOCALES.find(x=>x===tag.split("-")[0])}
