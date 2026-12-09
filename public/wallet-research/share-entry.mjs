// Capture the original landing/referrer before continuing to the interactive view.
import '../seo/acquisition.mjs'
import {interactiveSharePath} from './share-view.mjs'
const next=interactiveSharePath(location.pathname,location.search)
if(next)location.replace(next)
