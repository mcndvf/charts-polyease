// macOS accessibility bridge for the authorized, already logged-in Chrome.
// No cookie access, injected browser JS, or changes to security preferences.
import AppKit
import ApplicationServices
func attr(_ e:AXUIElement,_ k:String)->AnyObject?{var v:CFTypeRef?;return AXUIElementCopyAttributeValue(e,k as CFString,&v) == .success ? v:nil}
func str(_ e:AXUIElement,_ k:String)->String{attr(e,k) as? String ?? ""}
func url(_ e:AXUIElement)->String{(attr(e,kAXURLAttribute) as? URL)?.absoluteString ?? ""}
func walk(_ e:AXUIElement,_ d:Int=0)->[AXUIElement]{
 if d>50{return []}
 return [e]+(attr(e,kAXChildrenAttribute) as? [AXUIElement] ?? []).flatMap{walk($0,d+1)}
}
func fail(_ s:String)->Never{fputs(s+"\n",stderr);exit(1)}
guard CommandLine.arguments.count>1 else{fail("MISSING_ACTION")}
// The named app is the LaunchAgent entry point, rather than a child of a
// generic interpreter. macOS can therefore attribute GUI access to the app
// the operator explicitly authorizes. Keep the interpreter a child process.
if CommandLine.arguments[1]=="daily" {
 guard AXIsProcessTrusted() else{fail("ACCESSIBILITY_PERMISSION_REQUIRED")}
 let script=FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent(".local/share/polyease/chats-editorial-x/bin/wallet_x_browser.py")
 guard let python=ProcessInfo.processInfo.environment["CHATS_EDITORIAL_PYTHON"],python.hasPrefix("/"),FileManager.default.isExecutableFile(atPath:python),FileManager.default.fileExists(atPath:script.path) else{fail("WORKFLOW_NOT_INSTALLED")}
 let child=Process()
 child.executableURL=URL(fileURLWithPath:python)
 child.arguments=[script.path,"daily"]
 child.environment=ProcessInfo.processInfo.environment
 do {try child.run();child.waitUntilExit();exit(child.terminationStatus)}
 catch {fail("WORKFLOW_START_FAILED")}
}
if CommandLine.arguments[1]=="permission" {
 guard AXIsProcessTrusted() else{fail("ACCESSIBILITY_PERMISSION_REQUIRED")}
 print("ACCESSIBILITY_OK");exit(0)
}
guard AXIsProcessTrusted() else{fail("ACCESSIBILITY_PERMISSION_REQUIRED")}
guard let a=NSRunningApplication.runningApplications(withBundleIdentifier:"com.google.Chrome").first else{fail("CHROME_NOT_RUNNING")}
let app=AXUIElementCreateApplication(a.processIdentifier)
guard let w=attr(app,kAXFocusedWindowAttribute) else{fail("NO_CHROME_WINDOW")}
let all=walk(w as! AXUIElement)
let web=all.filter{str($0,kAXRoleAttribute)=="AXWebArea" && (url($0).hasPrefix("https://x.com/"))}
guard let page=web.first else{fail("X_NOT_ACTIVE")}
let nodes=walk(page)
let command=CommandLine.arguments[1]
let expected=CommandLine.arguments.count>2 ? CommandLine.arguments[2]:""
func named(_ e:AXUIElement,_ n:String)->Bool{str(e,kAXTitleAttribute)==n || str(e,kAXDescriptionAttribute)==n}
func press(_ e:AXUIElement){guard (attr(e,kAXEnabledAttribute) as? Bool) != false,AXUIElementPerformAction(e,kAXPressAction as CFString) == .success else{fail("ACTION_FAILED")}}
func composer()->AXUIElement{
 guard let e=nodes.first(where:{str($0,kAXRoleAttribute)=="AXTextArea" && (named($0,"Post text") || named($0,"What's happening?"))}),str(e,kAXValueAttribute).trimmingCharacters(in:.whitespacesAndNewlines)==expected.trimmingCharacters(in:.whitespacesAndNewlines) else{fail("COMPOSER_TEXT_MISMATCH")}
 guard nodes.contains(where:{str($0,kAXRoleAttribute)=="AXImage" && (named($0,"PolyEase | Polymarket & CHATS") || named($0,"@polyease"))}) else{fail("COMPOSER_ACCOUNT_MISMATCH")}
 return e
}
switch command{
case "account":
 guard nodes.contains(where:{str($0,kAXRoleAttribute)=="AXLink" && url($0)=="https://x.com/polyease" && named($0,"Profile")}),
 nodes.contains(where:{str($0,kAXRoleAttribute)=="AXImage" && named($0,"@polyease")}) else{fail("ACCOUNT_MISMATCH")}
 print("ACCOUNT_OK")
case "upload":
 _=composer()
 guard !nodes.contains(where:{named($0,"Remove media")}),let e=nodes.first(where:{str($0,kAXRoleAttribute)=="AXButton" && (named($0,"Add photos or video") || named($0,"Add media"))}) else{fail("MEDIA_NOT_EMPTY_OR_CONTROL_MISSING")}
 press(e);print("CHOOSER_OPEN")
case "verify","post":
 _=composer()
 guard nodes.filter({str($0,kAXRoleAttribute)=="AXButton" && named($0,"Remove media")}).count==1 else{fail("EXACTLY_ONE_IMAGE_REQUIRED")}
 if command=="post"{
  guard let e=nodes.first(where:{str($0,kAXRoleAttribute)=="AXButton" && named($0,"Post")}) else{fail("POST_CONTROL_MISSING")}
  press(e);print("POST_CLICKED")
 }else{print("COMPOSER_READY")}
case "receipt":
 let first=expected.components(separatedBy:"\n").first ?? ""
 guard !first.isEmpty else{fail("MISSING_EXPECTED_TEXT")}
 var found=Set<String>()
 for group in nodes where str(group,kAXRoleAttribute)=="AXGroup" && str(group,kAXTitleAttribute).contains("@polyease") && str(group,kAXTitleAttribute).contains(first){
  let links=walk(group).filter{str($0,kAXRoleAttribute)=="AXLink"}.map{url($0)}
  for link in links where link.range(of:"^https://x\\.com/polyease/status/[0-9]+$",options:.regularExpression) != nil{
   if links.contains(link+"/photo/1"){found.insert(link)}
  }
 }
 guard found.count==1,let link=found.first else{fail("UNIQUE_POST_WITH_IMAGE_NOT_VERIFIED")}
 print(link)
default:fail("UNKNOWN_ACTION")
}
