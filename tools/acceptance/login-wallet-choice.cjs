// The normal guest dialog now reveals wallet providers on demand.
// Pending-order and Google-linking dialogs still expose them directly.
module.exports=async function walletChoice(page){
 const toggle=page.locator('#connection-wallet-toggle[aria-expanded="false"]')
 if(await toggle.isVisible())await toggle.click()
 return page.locator('#connection-wallet-0')
}
