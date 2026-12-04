/* Only push notifications; no fetch interception or offline cache. */
self.addEventListener('push',event=>{
 let data;try{data=event.data.json()}catch{return}
 let url;try{url=new URL(data.url,self.location.origin)}catch{return}
 if(url.origin!==self.location.origin||url.pathname!=='/')return
 event.waitUntil(self.registration.showNotification(String(data.title).slice(0,80),{body:String(data.body).slice(0,160),icon:'/icon.svg',data:{url:url.href}}))
})
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 const url=new URL(event.notification.data.url,self.location.origin)
 if(url.origin===self.location.origin&&url.pathname==='/')event.waitUntil(self.clients.openWindow(url.href))
})
