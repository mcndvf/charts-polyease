// Hyperliquid /info request types counted by the anonymous rate-limit telemetry.
// Anything else is reported as "other" so no free-form text leaves the browser.
export const HL_RATE_TYPES=Object.freeze(['activeAssetData','userFees','userNonFundingLedgerUpdates','allMids','allPerpMetas','candleSnapshot','clearinghouseState','extraAgents','frontendOpenOrders','fundingHistory','historicalOrders','l2Book','maxBuilderFee','meta','metaAndAssetCtxs','openOrders','orderStatus','perpDexs','portfolio','predictedFundings','recentTrades','referral','spotClearinghouseState','spotMeta','spotMetaAndAssetCtxs','subAccounts','userAbstraction','userFills','userFillsByTime','userFunding','userRateLimit','userRole','vaultDetails','webData2','other'])
// upstream: Hyperliquid answered 429.
// cooldown: held back in this browser while waiting out an earlier Hyperliquid 429.
// browser_budget: held back because this browser's own shared weight budget was spent.
// Only "upstream" is an error from Hyperliquid; the other two sent no request.
export const HL_RATE_SOURCES=Object.freeze(['upstream','cooldown','browser_budget'])

export const HL_RATE_MODULES=Object.freeze(["account","leader-account","wallet-fills","leader-fills","catalog","chart-history","referral","capacity","trade","background","unknown"])
