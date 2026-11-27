/*! weq8 0.2.2 (ISC, Tero Parviainen) bundled with lit 2.8.0 (BSD-3-Clause,
 * Google LLC) and nanoevents 7.0.1 (MIT, Andrey Sitnik). See LICENSE in this
 * directory. Rebuild with:
 *   npm install weq8@0.2.2 esbuild
 *   echo 'export { WEQ8Runtime } from "weq8"; import "weq8/ui";' > entry.js
 *   npx esbuild entry.js --bundle --format=esm --minify --legal-comments=eof \
 *     --target=es2020 --outfile=weq8.js
 * then recolor the spectrum analyser to match the page (amber instead of purple):
 *   fillStyle   "rgba(30, 30, 60, 0.7)" -> "rgba(255, 153, 0, 0.16)"
 *   strokeStyle "rgb(155, 155, 255)"    -> "rgba(255, 204, 0, 0.85)"
 */
function N(i){return i==="lowshelf12"||i==="lowshelf24"||i==="highshelf12"||i==="highshelf24"||i==="peaking12"||i==="peaking24"}function W(i){return i!=="noop"}function St(i){return i==="lowpass12"||i==="lowpass24"||i==="highpass12"||i==="highpass24"||i==="bandpass12"||i==="bandpass24"||i==="peaking12"||i==="peaking24"||i==="notch12"||i==="notch24"}function M(i){switch(i){case"lowpass12":case"lowpass24":return"lowpass";case"highpass12":case"highpass24":return"highpass";case"bandpass12":case"bandpass24":return"bandpass";case"lowshelf12":case"lowshelf24":return"lowshelf";case"highshelf12":case"highshelf24":return"highshelf";case"peaking12":case"peaking24":return"peaking";case"notch12":case"notch24":return"notch"}}function k(i){switch(i){case"noop":return 0;case"lowpass12":case"highpass12":case"bandpass12":case"lowshelf12":case"highshelf12":case"peaking12":case"notch12":return 1;case"lowpass24":case"highpass24":case"bandpass24":case"lowshelf24":case"highshelf24":case"peaking24":case"notch24":return 2}}function H(i,t,e){let s=Math.log10(t),n=Math.log10(e);return(Math.log10(_(i,t,e))-s)/(n-s)}function U(i,t,e){let s=Math.log10(t),n=Math.log10(e);return _(Math.pow(10,i*(n-s)+s),t,e)}function _(i,t,e){return Math.min(Math.max(i,t),e)}function Et(i,t=!1){return i>=1e3&&!t?(i/1e3).toFixed(2):i.toFixed(0)}function Ct(i,t=!1){return i>=1e3&&!t?"kHz":"Hz"}var Yt=()=>({events:{},emit(i,...t){let e=this.events[i]||[];for(let s=0,n=e.length;s<n;s++)e[s](...t)},on(i,t){var e;return(e=this.events[i])!=null&&e.push(t)||(this.events[i]=[t]),()=>{var s;this.events[i]=(s=this.events[i])==null?void 0:s.filter(n=>t!==n)}}}),Jt=["lowpass12","lowpass24","highpass12","highpass24","bandpass12","bandpass24","lowshelf12","lowshelf24","highshelf12","highshelf24","peaking12","peaking24","notch12","notch24"],Zt=[{type:"lowshelf12",frequency:30,gain:0,Q:.7,bypass:!1},{type:"peaking12",frequency:200,gain:0,Q:.7,bypass:!1},{type:"peaking12",frequency:1e3,gain:0,Q:.7,bypass:!1},{type:"highshelf12",frequency:5e3,gain:0,Q:.7,bypass:!1},{type:"noop",frequency:350,gain:0,Q:1,bypass:!1},{type:"noop",frequency:350,gain:0,Q:1,bypass:!1},{type:"noop",frequency:350,gain:0,Q:1,bypass:!1},{type:"noop",frequency:350,gain:0,Q:1,bypass:!1}],tt=class{constructor(t,e=Zt,s=Jt){this.audioCtx=t,this.spec=e,this.supportedFilterTypes=s,this.filterbank=[],this.input=t.createGain(),this.output=t.createGain(),this.buildFilterChain(e),this.emitter=Yt()}connect(t){this.output.connect(t)}disconnect(t){this.output.disconnect(t)}on(t,e){return this.emitter.on(t,e)}setFilterType(t,e){var s;if(e==="noop"&&this.spec[t].type!=="noop"&&!this.spec[t].bypass?this.disconnectFilter(t):e!=="noop"&&this.spec[t].type==="noop"&&!this.spec[t].bypass&&this.connectFilter(t,e),this.spec[t].type=e,e!=="noop"&&!this.spec[t].bypass){let n=(s=this.filterbank.find(r=>r.idx===t))==null?void 0:s.filters;if(!n)throw new Error("Assertion failed: No filters in filterbank");for(let r of n)r.type=M(e);let o=k(e);for(;n.length>o;){let r=n.length-1,l=n[r],a=n[r-1],h=this.getNextInChain(t);l.disconnect(),a.disconnect(l),a.connect(h),n.splice(r,1)}for(;n.length<o;){let r=this.audioCtx.createBiquadFilter();r.type=M(e),r.frequency.value=this.spec[t].frequency,r.Q.value=this.spec[t].Q,r.gain.value=this.spec[t].gain;let l=n[n.length-1],a=this.getNextInChain(t);l.disconnect(a),l.connect(r),r.connect(a),n.push(r)}}this.emitter.emit("filtersChanged",this.spec)}toggleBypass(t,e){e&&!this.spec[t].bypass&&this.spec[t].type!=="noop"?this.disconnectFilter(t):!e&&this.spec[t].bypass&&this.spec[t].type!=="noop"&&this.connectFilter(t,this.spec[t].type),this.spec[t].bypass=e,this.emitter.emit("filtersChanged",this.spec)}disconnectFilter(t){var e;let s=(e=this.filterbank.find(r=>r.idx===t))==null?void 0:e.filters;if(!s)throw new Error("Assertion failed: No filters in filterbank when disconnecting filter. Was it connected?");let n=this.getPreviousInChain(t),o=this.getNextInChain(t);n.disconnect(s[0]),s[s.length-1].disconnect(o),n.connect(o),this.filterbank=this.filterbank.filter(r=>r.idx!==t)}connectFilter(t,e){let s=Array.from({length:k(e)},()=>{let r=this.audioCtx.createBiquadFilter();return r.type=M(e),r.frequency.value=this.spec[t].frequency,r.Q.value=this.spec[t].Q,r.gain.value=this.spec[t].gain,r}),n=this.getPreviousInChain(t),o=this.getNextInChain(t);n.disconnect(o),n.connect(s[0]);for(let r=0;r<s.length-1;r++)s[r].connect(s[r+1]);s[s.length-1].connect(o),this.filterbank.push({idx:t,filters:s})}setFilterFrequency(t,e){this.spec[t].frequency=e;let s=this.filterbank.find(n=>n.idx===t);if(s)for(let n of s.filters)n.frequency.value=e;this.emitter.emit("filtersChanged",this.spec)}setFilterQ(t,e){this.spec[t].Q=e;let s=this.filterbank.find(n=>n.idx===t);if(s)for(let n of s.filters)n.Q.value=e;this.emitter.emit("filtersChanged",this.spec)}setFilterGain(t,e){this.spec[t].gain=e;let s=this.filterbank.find(n=>n.idx===t);if(s)for(let n of s.filters)n.gain.value=e;this.emitter.emit("filtersChanged",this.spec)}getFrequencyResponse(t,e,s,n,o){let r=this.filterbank.find(l=>l.idx===t);return r?(r.filters[e].getFrequencyResponse(s,n,o),!0):!1}buildFilterChain(t){this.filterbank=[];for(let e=0;e<t.length;e++){let s=t[e];if(s.type==="noop"||s.bypass)continue;let n=Array.from({length:k(s.type)},()=>{let o=this.audioCtx.createBiquadFilter();return o.type=M(s.type),o.frequency.value=s.frequency,o.Q.value=s.Q,o.gain.value=s.gain,o});this.filterbank.push({idx:e,filters:n})}if(this.filterbank.length===0)this.input.connect(this.output);else for(let e=0;e<this.filterbank.length;e++){let{filters:s}=this.filterbank[e];e===0?this.input.connect(s[0]):this.filterbank[e-1].filters[this.filterbank[e-1].filters.length-1].connect(s[0]);for(let n=0;n<s.length-1;n++)s[n].connect(s[n+1]);e===this.filterbank.length-1&&s[s.length-1].connect(this.output)}}getPreviousInChain(t){let e=this.input,s=-1;for(let n of this.filterbank)n.idx<t&&n.idx>s&&(e=n.filters[n.filters.length-1],s=n.idx);return e}getNextInChain(t){let e=this.output,s=this.spec.length;for(let n of this.filterbank)n.idx>t&&n.idx<s&&(e=n.filters[0],s=n.idx);return e}};var G=window,X=G.ShadowRoot&&(G.ShadyCSS===void 0||G.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,et=Symbol(),kt=new WeakMap,O=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==et)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(X&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=kt.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&kt.set(e,t))}return t}toString(){return this.cssText}},qt=i=>new O(typeof i=="string"?i:i+"",void 0,et),D=(i,...t)=>{let e=i.length===1?i[0]:t.reduce((s,n,o)=>s+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+i[o+1],i[0]);return new O(e,i,et)},st=(i,t)=>{X?i.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet):t.forEach(e=>{let s=document.createElement("style"),n=G.litNonce;n!==void 0&&s.setAttribute("nonce",n),s.textContent=e.cssText,i.appendChild(s)})},K=X?i=>i:i=>i instanceof CSSStyleSheet?(t=>{let e="";for(let s of t.cssRules)e+=s.cssText;return qt(e)})(i):i;var it,Y=window,Rt=Y.trustedTypes,te=Rt?Rt.emptyScript:"",Ft=Y.reactiveElementPolyfillSupport,rt={toAttribute(i,t){switch(t){case Boolean:i=i?te:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,t){let e=i;switch(t){case Boolean:e=i!==null;break;case Number:e=i===null?null:Number(i);break;case Object:case Array:try{e=JSON.parse(i)}catch{e=null}}return e}},Pt=(i,t)=>t!==i&&(t==t||i==i),nt={attribute:!0,type:String,converter:rt,reflect:!1,hasChanged:Pt},ot="finalized",m=class extends HTMLElement{constructor(){super(),this._$Ei=new Map,this.isUpdatePending=!1,this.hasUpdated=!1,this._$El=null,this._$Eu()}static addInitializer(t){var e;this.finalize(),((e=this.h)!==null&&e!==void 0?e:this.h=[]).push(t)}static get observedAttributes(){this.finalize();let t=[];return this.elementProperties.forEach((e,s)=>{let n=this._$Ep(s,e);n!==void 0&&(this._$Ev.set(n,s),t.push(n))}),t}static createProperty(t,e=nt){if(e.state&&(e.attribute=!1),this.finalize(),this.elementProperties.set(t,e),!e.noAccessor&&!this.prototype.hasOwnProperty(t)){let s=typeof t=="symbol"?Symbol():"__"+t,n=this.getPropertyDescriptor(t,s,e);n!==void 0&&Object.defineProperty(this.prototype,t,n)}}static getPropertyDescriptor(t,e,s){return{get(){return this[e]},set(n){let o=this[t];this[e]=n,this.requestUpdate(t,o,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)||nt}static finalize(){if(this.hasOwnProperty(ot))return!1;this[ot]=!0;let t=Object.getPrototypeOf(this);if(t.finalize(),t.h!==void 0&&(this.h=[...t.h]),this.elementProperties=new Map(t.elementProperties),this._$Ev=new Map,this.hasOwnProperty("properties")){let e=this.properties,s=[...Object.getOwnPropertyNames(e),...Object.getOwnPropertySymbols(e)];for(let n of s)this.createProperty(n,e[n])}return this.elementStyles=this.finalizeStyles(this.styles),!0}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let n of s)e.unshift(K(n))}else t!==void 0&&e.push(K(t));return e}static _$Ep(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}_$Eu(){var t;this._$E_=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$Eg(),this.requestUpdate(),(t=this.constructor.h)===null||t===void 0||t.forEach(e=>e(this))}addController(t){var e,s;((e=this._$ES)!==null&&e!==void 0?e:this._$ES=[]).push(t),this.renderRoot!==void 0&&this.isConnected&&((s=t.hostConnected)===null||s===void 0||s.call(t))}removeController(t){var e;(e=this._$ES)===null||e===void 0||e.splice(this._$ES.indexOf(t)>>>0,1)}_$Eg(){this.constructor.elementProperties.forEach((t,e)=>{this.hasOwnProperty(e)&&(this._$Ei.set(e,this[e]),delete this[e])})}createRenderRoot(){var t;let e=(t=this.shadowRoot)!==null&&t!==void 0?t:this.attachShadow(this.constructor.shadowRootOptions);return st(e,this.constructor.elementStyles),e}connectedCallback(){var t;this.renderRoot===void 0&&(this.renderRoot=this.createRenderRoot()),this.enableUpdating(!0),(t=this._$ES)===null||t===void 0||t.forEach(e=>{var s;return(s=e.hostConnected)===null||s===void 0?void 0:s.call(e)})}enableUpdating(t){}disconnectedCallback(){var t;(t=this._$ES)===null||t===void 0||t.forEach(e=>{var s;return(s=e.hostDisconnected)===null||s===void 0?void 0:s.call(e)})}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$EO(t,e,s=nt){var n;let o=this.constructor._$Ep(t,s);if(o!==void 0&&s.reflect===!0){let r=(((n=s.converter)===null||n===void 0?void 0:n.toAttribute)!==void 0?s.converter:rt).toAttribute(e,s.type);this._$El=t,r==null?this.removeAttribute(o):this.setAttribute(o,r),this._$El=null}}_$AK(t,e){var s;let n=this.constructor,o=n._$Ev.get(t);if(o!==void 0&&this._$El!==o){let r=n.getPropertyOptions(o),l=typeof r.converter=="function"?{fromAttribute:r.converter}:((s=r.converter)===null||s===void 0?void 0:s.fromAttribute)!==void 0?r.converter:rt;this._$El=o,this[o]=l.fromAttribute(e,r.type),this._$El=null}}requestUpdate(t,e,s){let n=!0;t!==void 0&&(((s=s||this.constructor.getPropertyOptions(t)).hasChanged||Pt)(this[t],e)?(this._$AL.has(t)||this._$AL.set(t,e),s.reflect===!0&&this._$El!==t&&(this._$EC===void 0&&(this._$EC=new Map),this._$EC.set(t,s))):n=!1),!this.isUpdatePending&&n&&(this._$E_=this._$Ej())}async _$Ej(){this.isUpdatePending=!0;try{await this._$E_}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){var t;if(!this.isUpdatePending)return;this.hasUpdated,this._$Ei&&(this._$Ei.forEach((n,o)=>this[o]=n),this._$Ei=void 0);let e=!1,s=this._$AL;try{e=this.shouldUpdate(s),e?(this.willUpdate(s),(t=this._$ES)===null||t===void 0||t.forEach(n=>{var o;return(o=n.hostUpdate)===null||o===void 0?void 0:o.call(n)}),this.update(s)):this._$Ek()}catch(n){throw e=!1,this._$Ek(),n}e&&this._$AE(s)}willUpdate(t){}_$AE(t){var e;(e=this._$ES)===null||e===void 0||e.forEach(s=>{var n;return(n=s.hostUpdated)===null||n===void 0?void 0:n.call(s)}),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$Ek(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$E_}shouldUpdate(t){return!0}update(t){this._$EC!==void 0&&(this._$EC.forEach((e,s)=>this._$EO(s,this[s],e)),this._$EC=void 0),this._$Ek()}updated(t){}firstUpdated(t){}};m[ot]=!0,m.elementProperties=new Map,m.elementStyles=[],m.shadowRootOptions={mode:"open"},Ft?.({ReactiveElement:m}),((it=Y.reactiveElementVersions)!==null&&it!==void 0?it:Y.reactiveElementVersions=[]).push("1.6.3");var at,J=window,q=J.trustedTypes,Tt=q?q.createPolicy("lit-html",{createHTML:i=>i}):void 0,ht="$lit$",x=`lit$${(Math.random()+"").slice(9)}$`,Dt="?"+x,ee=`<${Dt}>`,E=document,z=()=>E.createComment(""),L=i=>i===null||typeof i!="object"&&typeof i!="function",Qt=Array.isArray,se=i=>Qt(i)||typeof i?.[Symbol.iterator]=="function",lt=`[ 	
\f\r]`,Q=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,It=/-->/g,Nt=/>/g,A=RegExp(`>|${lt}(?:([^\\s"'>=/]+)(${lt}*=${lt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Mt=/'/g,Ht=/"/g,zt=/^(?:script|style|textarea|title)$/i,Lt=i=>(t,...e)=>({_$litType$:i,strings:t,values:e}),P=Lt(1),gt=Lt(2),b=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Ut=new WeakMap,S=E.createTreeWalker(E,129,null,!1);function Bt(i,t){if(!Array.isArray(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Tt!==void 0?Tt.createHTML(t):t}var ie=(i,t)=>{let e=i.length-1,s=[],n,o=t===2?"<svg>":"",r=Q;for(let l=0;l<e;l++){let a=i[l],h,c,d=-1,u=0;for(;u<a.length&&(r.lastIndex=u,c=r.exec(a),c!==null);)u=r.lastIndex,r===Q?c[1]==="!--"?r=It:c[1]!==void 0?r=Nt:c[2]!==void 0?(zt.test(c[2])&&(n=RegExp("</"+c[2],"g")),r=A):c[3]!==void 0&&(r=A):r===A?c[0]===">"?(r=n??Q,d=-1):c[1]===void 0?d=-2:(d=r.lastIndex-c[2].length,h=c[1],r=c[3]===void 0?A:c[3]==='"'?Ht:Mt):r===Ht||r===Mt?r=A:r===It||r===Nt?r=Q:(r=A,n=void 0);let v=r===A&&i[l+1].startsWith("/>")?" ":"";o+=r===Q?a+ee:d>=0?(s.push(h),a.slice(0,d)+ht+a.slice(d)+x+v):a+x+(d===-2?(s.push(void 0),l):v)}return[Bt(i,o+(i[e]||"<?>")+(t===2?"</svg>":"")),s]},B=class i{constructor({strings:t,_$litType$:e},s){let n;this.parts=[];let o=0,r=0,l=t.length-1,a=this.parts,[h,c]=ie(t,e);if(this.el=i.createElement(h,s),S.currentNode=this.el.content,e===2){let d=this.el.content,u=d.firstChild;u.remove(),d.append(...u.childNodes)}for(;(n=S.nextNode())!==null&&a.length<l;){if(n.nodeType===1){if(n.hasAttributes()){let d=[];for(let u of n.getAttributeNames())if(u.endsWith(ht)||u.startsWith(x)){let v=c[r++];if(d.push(u),v!==void 0){let Kt=n.getAttribute(v.toLowerCase()+ht).split(x),j=/([.?@])?(.*)/.exec(v);a.push({type:1,index:o,name:j[2],strings:Kt,ctor:j[1]==="."?dt:j[1]==="?"?pt:j[1]==="@"?ut:F})}else a.push({type:6,index:o})}for(let u of d)n.removeAttribute(u)}if(zt.test(n.tagName)){let d=n.textContent.split(x),u=d.length-1;if(u>0){n.textContent=q?q.emptyScript:"";for(let v=0;v<u;v++)n.append(d[v],z()),S.nextNode(),a.push({type:2,index:++o});n.append(d[u],z())}}}else if(n.nodeType===8)if(n.data===Dt)a.push({type:2,index:o});else{let d=-1;for(;(d=n.data.indexOf(x,d+1))!==-1;)a.push({type:7,index:o}),d+=x.length-1}o++}}static createElement(t,e){let s=E.createElement("template");return s.innerHTML=t,s}};function R(i,t,e=i,s){var n,o,r,l;if(t===b)return t;let a=s!==void 0?(n=e._$Co)===null||n===void 0?void 0:n[s]:e._$Cl,h=L(t)?void 0:t._$litDirective$;return a?.constructor!==h&&((o=a?._$AO)===null||o===void 0||o.call(a,!1),h===void 0?a=void 0:(a=new h(i),a._$AT(i,e,s)),s!==void 0?((r=(l=e)._$Co)!==null&&r!==void 0?r:l._$Co=[])[s]=a:e._$Cl=a),a!==void 0&&(t=R(i,a._$AS(i,t.values),a,s)),t}var ct=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){var e;let{el:{content:s},parts:n}=this._$AD,o=((e=t?.creationScope)!==null&&e!==void 0?e:E).importNode(s,!0);S.currentNode=o;let r=S.nextNode(),l=0,a=0,h=n[0];for(;h!==void 0;){if(l===h.index){let c;h.type===2?c=new V(r,r.nextSibling,this,t):h.type===1?c=new h.ctor(r,h.name,h.strings,this,t):h.type===6&&(c=new ft(r,this,t)),this._$AV.push(c),h=n[++a]}l!==h?.index&&(r=S.nextNode(),l++)}return S.currentNode=E,o}v(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}},V=class i{constructor(t,e,s,n){var o;this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=n,this._$Cp=(o=n?.isConnected)===null||o===void 0||o}get _$AU(){var t,e;return(e=(t=this._$AM)===null||t===void 0?void 0:t._$AU)!==null&&e!==void 0?e:this._$Cp}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=R(this,t,e),L(t)?t===p||t==null||t===""?(this._$AH!==p&&this._$AR(),this._$AH=p):t!==this._$AH&&t!==b&&this._(t):t._$litType$!==void 0?this.g(t):t.nodeType!==void 0?this.$(t):se(t)?this.T(t):this._(t)}k(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}$(t){this._$AH!==t&&(this._$AR(),this._$AH=this.k(t))}_(t){this._$AH!==p&&L(this._$AH)?this._$AA.nextSibling.data=t:this.$(E.createTextNode(t)),this._$AH=t}g(t){var e;let{values:s,_$litType$:n}=t,o=typeof n=="number"?this._$AC(t):(n.el===void 0&&(n.el=B.createElement(Bt(n.h,n.h[0]),this.options)),n);if(((e=this._$AH)===null||e===void 0?void 0:e._$AD)===o)this._$AH.v(s);else{let r=new ct(o,this),l=r.u(this.options);r.v(s),this.$(l),this._$AH=r}}_$AC(t){let e=Ut.get(t.strings);return e===void 0&&Ut.set(t.strings,e=new B(t)),e}T(t){Qt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,n=0;for(let o of t)n===e.length?e.push(s=new i(this.k(z()),this.k(z()),this,this.options)):s=e[n],s._$AI(o),n++;n<e.length&&(this._$AR(s&&s._$AB.nextSibling,n),e.length=n)}_$AR(t=this._$AA.nextSibling,e){var s;for((s=this._$AP)===null||s===void 0||s.call(this,!1,!0,e);t&&t!==this._$AB;){let n=t.nextSibling;t.remove(),t=n}}setConnected(t){var e;this._$AM===void 0&&(this._$Cp=t,(e=this._$AP)===null||e===void 0||e.call(this,t))}},F=class{constructor(t,e,s,n,o){this.type=1,this._$AH=p,this._$AN=void 0,this.element=t,this.name=e,this._$AM=n,this.options=o,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=p}get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}_$AI(t,e=this,s,n){let o=this.strings,r=!1;if(o===void 0)t=R(this,t,e,0),r=!L(t)||t!==this._$AH&&t!==b,r&&(this._$AH=t);else{let l=t,a,h;for(t=o[0],a=0;a<o.length-1;a++)h=R(this,l[s+a],e,a),h===b&&(h=this._$AH[a]),r||(r=!L(h)||h!==this._$AH[a]),h===p?t=p:t!==p&&(t+=(h??"")+o[a+1]),this._$AH[a]=h}r&&!n&&this.j(t)}j(t){t===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},dt=class extends F{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===p?void 0:t}},ne=q?q.emptyScript:"",pt=class extends F{constructor(){super(...arguments),this.type=4}j(t){t&&t!==p?this.element.setAttribute(this.name,ne):this.element.removeAttribute(this.name)}},ut=class extends F{constructor(t,e,s,n,o){super(t,e,s,n,o),this.type=5}_$AI(t,e=this){var s;if((t=(s=R(this,t,e,0))!==null&&s!==void 0?s:p)===b)return;let n=this._$AH,o=t===p&&n!==p||t.capture!==n.capture||t.once!==n.once||t.passive!==n.passive,r=t!==p&&(n===p||o);o&&this.element.removeEventListener(this.name,this,n),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){var e,s;typeof this._$AH=="function"?this._$AH.call((s=(e=this.options)===null||e===void 0?void 0:e.host)!==null&&s!==void 0?s:this.element,t):this._$AH.handleEvent(t)}},ft=class{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){R(this,t)}};var Ot=J.litHtmlPolyfillSupport;Ot?.(B,V),((at=J.litHtmlVersions)!==null&&at!==void 0?at:J.litHtmlVersions=[]).push("2.8.0");var Vt=(i,t,e)=>{var s,n;let o=(s=e?.renderBefore)!==null&&s!==void 0?s:t,r=o._$litPart$;if(r===void 0){let l=(n=e?.renderBefore)!==null&&n!==void 0?n:null;o._$litPart$=r=new V(t.insertBefore(z(),l),l,void 0,e??{})}return r._$AI(i),r};var vt,yt;var $=class extends m{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){var t,e;let s=super.createRenderRoot();return(t=(e=this.renderOptions).renderBefore)!==null&&t!==void 0||(e.renderBefore=s.firstChild),s}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Vt(e,this.renderRoot,this.renderOptions)}connectedCallback(){var t;super.connectedCallback(),(t=this._$Do)===null||t===void 0||t.setConnected(!0)}disconnectedCallback(){var t;super.disconnectedCallback(),(t=this._$Do)===null||t===void 0||t.setConnected(!1)}render(){return b}};$.finalized=!0,$._$litElement$=!0,(vt=globalThis.litElementHydrateSupport)===null||vt===void 0||vt.call(globalThis,{LitElement:$});var jt=globalThis.litElementPolyfillSupport;jt?.({LitElement:$});((yt=globalThis.litElementVersions)!==null&&yt!==void 0?yt:globalThis.litElementVersions=[]).push("3.3.3");var mt=i=>t=>typeof t=="function"?((e,s)=>(customElements.define(e,s),s))(i,t):((e,s)=>{let{kind:n,elements:o}=s;return{kind:n,elements:o,finisher(r){customElements.define(e,r)}}})(i,t);var re=(i,t)=>t.kind==="method"&&t.descriptor&&!("value"in t.descriptor)?{...t,finisher(e){e.createProperty(t.key,i)}}:{kind:"field",key:Symbol(),placement:"own",descriptor:{},originalKey:t.key,initializer(){typeof t.initializer=="function"&&(this[t.key]=t.initializer.call(this))},finisher(e){e.createProperty(t.key,i)}},oe=(i,t,e)=>{t.constructor.createProperty(e,i)};function T(i){return(t,e)=>e!==void 0?oe(i,t,e):re(i,t)}function w(i){return T({...i,state:!0})}var C=({finisher:i,descriptor:t})=>(e,s)=>{var n;if(s===void 0){let o=(n=e.originalKey)!==null&&n!==void 0?n:e.key,r=t!=null?{kind:"method",placement:"prototype",key:o,descriptor:t(e.key)}:{...e,key:o};return i!=null&&(r.finisher=function(l){i(l,o)}),r}{let o=e.constructor;t!==void 0&&Object.defineProperty(e,s,t(s)),i?.(o,s)}};function bt(i,t){return C({descriptor:e=>{let s={get(){var n,o;return(o=(n=this.renderRoot)===null||n===void 0?void 0:n.querySelector(i))!==null&&o!==void 0?o:null},enumerable:!0,configurable:!0};if(t){let n=typeof e=="symbol"?Symbol():"__"+e;s.get=function(){var o,r;return this[n]===void 0&&(this[n]=(r=(o=this.renderRoot)===null||o===void 0?void 0:o.querySelector(i))!==null&&r!==void 0?r:null),this[n]}}return s}})}var $t,Qe=(($t=window.HTMLSlotElement)===null||$t===void 0?void 0:$t.prototype.assignedElements)!=null?(i,t)=>i.assignedElements(t):(i,t)=>i.assignedNodes(t).filter(e=>e.nodeType===Node.ELEMENT_NODE);var Wt={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Gt=i=>(...t)=>({_$litDirective$:i,values:t}),Z=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,s){this._$Ct=t,this._$AM=e,this._$Ci=s}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var g=Gt(class extends Z{constructor(i){var t;if(super(i),i.type!==Wt.ATTRIBUTE||i.name!=="class"||((t=i.strings)===null||t===void 0?void 0:t.length)>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(i){return" "+Object.keys(i).filter(t=>i[t]).join(" ")+" "}update(i,[t]){var e,s;if(this.it===void 0){this.it=new Set,i.strings!==void 0&&(this.nt=new Set(i.strings.join(" ").split(/\s/).filter(o=>o!=="")));for(let o in t)t[o]&&!(!((e=this.nt)===null||e===void 0)&&e.has(o))&&this.it.add(o);return this.render(t)}let n=i.element.classList;this.it.forEach(o=>{o in t||(n.remove(o),this.it.delete(o))});for(let o in t){let r=!!t[o];r===this.it.has(o)||!((s=this.nt)===null||s===void 0)&&s.has(o)||(r?(n.add(o),this.it.add(o)):(n.remove(o),this.it.delete(o)))}return b}});function f(i,t,e,s){var n=arguments.length,o=n<3?t:s===null?s=Object.getOwnPropertyDescriptor(t,e):s,r;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")o=Reflect.decorate(i,t,e,s);else for(var l=i.length-1;l>=0;l--)(r=i[l])&&(o=(n<3?r(o):n>3?r(t,e,o):r(t,e))||o);return n>3&&o&&Object.defineProperty(t,e,o),o}var _t=class{constructor(t,e){this.runtime=t,this.canvas=e,this.disposed=!1,this.analyser=t.audioCtx.createAnalyser(),this.analyser.fftSize=8192,this.analyser.smoothingTimeConstant=.5,t.connect(this.analyser),this.analysisData=new Uint8Array(this.analyser.frequencyBinCount);let s=Math.log10(t.audioCtx.sampleRate/2)-1;this.canvas.width=this.canvas.offsetWidth*window.devicePixelRatio,this.canvas.height=this.canvas.offsetHeight*window.devicePixelRatio,this.analysisXs=this.calculateAnalysisXs(s),this.resizeObserver=new ResizeObserver(()=>{this.canvas.width=this.canvas.offsetWidth*window.devicePixelRatio,this.canvas.height=this.canvas.offsetHeight*window.devicePixelRatio,this.analysisXs=this.calculateAnalysisXs(s)}),this.resizeObserver.observe(this.canvas)}calculateAnalysisXs(t){return Array.from(this.analysisData).map((e,s)=>{let n=s/this.analysisData.length*(this.runtime.audioCtx.sampleRate/2);return Math.floor((Math.log10(n)-1)/t*this.canvas.width)})}analyse(){let t=()=>{this.disposed||(this.analyser.getByteFrequencyData(this.analysisData),this.draw(),requestAnimationFrame(t))};requestAnimationFrame(t)}draw(){let t=this.canvas.width,e=this.canvas.height,s=this.canvas.height/255,n=this.canvas.getContext("2d");if(!n)throw new Error("Could not get a canvas context!");n.clearRect(0,0,t,e);let o=new Path2D;o.moveTo(0,e);for(let r=0;r<this.analysisData.length;r++){let l=Math.floor(e-this.analysisData[r]*s);o.lineTo(this.analysisXs[r],l)}o.lineTo(t,e),n.fillStyle="rgba(255, 153, 0, 0.16)",n.fill(o),n.strokeStyle="rgba(255, 204, 0, 0.85)",n.stroke(o)}dispose(){this.disposed=!0,this.analyser.disconnect(),this.resizeObserver.disconnect()}},At=class{constructor(t,e){this.runtime=t,this.canvas=e,this.canvas.width=this.canvas.offsetWidth*window.devicePixelRatio,this.canvas.height=this.canvas.offsetHeight*window.devicePixelRatio,this.frequencies=this.calculateFrequencies(),this.filterMagResponse=new Float32Array(this.frequencies.length),this.filterPhaseResponse=new Float32Array(this.frequencies.length),this.frequencyResponse=new Float32Array(this.frequencies.length),this.resizeObserver=new ResizeObserver(()=>{this.canvas.width=this.canvas.offsetWidth*window.devicePixelRatio,this.canvas.height=this.canvas.offsetHeight*window.devicePixelRatio,this.frequencies=this.calculateFrequencies(),this.filterMagResponse=new Float32Array(this.frequencies.length),this.filterPhaseResponse=new Float32Array(this.frequencies.length),this.frequencyResponse=new Float32Array(this.frequencies.length),this.render()}),this.resizeObserver.observe(this.canvas)}dispose(){this.resizeObserver.disconnect()}render(){this.frequencyResponse.fill(1);for(let t=0;t<this.runtime.spec.length;t++)for(let e=0;e<k(this.runtime.spec[t].type);e++)if(this.runtime.getFrequencyResponse(t,e,this.frequencies,this.filterMagResponse,this.filterPhaseResponse))for(let s=0;s<this.frequencyResponse.length;s++)this.frequencyResponse[s]*=this.filterMagResponse[s];this.draw()}draw(){let t=this.canvas.getContext("2d"),e=this.canvas.width,s=this.canvas.height;if(!t)throw new Error("Could not get a canvas context!");t.clearRect(0,0,e,s),t.strokeStyle="#ffffff",t.lineWidth=2,t.beginPath();let n=13,o=-n;for(let r=0;r<this.frequencyResponse.length;r++){let l=this.frequencyResponse[r],a=20*Math.log10(l),h=s-(a-o)/(n-o)*s;r===0?t.moveTo(r,h):t.lineTo(r,h)}t.stroke()}calculateFrequencies(){let t=new Float32Array(this.canvas.width),e=this.runtime.audioCtx.sampleRate/2,s=1,n=Math.log10(e);for(let o=0;o<this.canvas.width;o++){let r=s+o/this.canvas.width*(n-s),l=Math.pow(10,r);t[o]=l}return t}},Xt=D`
  @import url("https://fonts.googleapis.com/css2?family=Inter:wght@500&display=swap");

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  :host {
    background-color: #111;
    color: white;
    --font-stack: "Inter", sans-serif;
    --font-size: 11px;
    --font-weight: 500;
    font-family: var(--font-stack);
    font-size: var(--font-size);
    font-weight: var(--font-weight);
  }
`,ae=[["noop","Add +"],["lowpass12","LP12"],["lowpass24","LP24"],["highpass12","HP12"],["highpass24","HP24"],["lowshelf12","LS12"],["lowshelf24","LS24"],["highshelf12","HS12"],["highshelf24","HS24"],["peaking12","PK12"],["peaking24","PK24"],["notch12","NT12"],["notch24","NT24"]],xt,I=(xt=class extends ${constructor(){super(),this.frequencyInputFocused=!1,this.dragStates={frequency:null,gain:null,Q:null},this.addEventListener("click",()=>this.dispatchEvent(new CustomEvent("select",{composed:!0,bubbles:!0})))}render(){if(!this.runtime||this.index===void 0)return;let i=ae.filter(e=>this.runtime.supportedFilterTypes.includes(e[0])),t=this.runtime.spec[this.index];return P`
      <th>
        <div
          class=${g({chip:!0,disabled:!W(t.type),bypassed:t.bypass})}
        >
          <div
            class=${g({filterNumber:!0,bypassed:t.bypass})}
            @click=${()=>this.toggleBypass()}
          >
            ${this.index+1}
          </div>
          <select
            class=${g({filterTypeSelect:!0,bypassed:t.bypass})}
            @change=${e=>this.setFilterType(e.target.value)}
          >
            ${i.map(([e,s])=>P`<option value=${e} ?selected=${t.type===e}>
                  ${s}
                </option>`)}
          </select>
        </div>
      </th>
      <td>
        <input
          class=${g({frequencyInput:!0,numberInput:!0,bypassed:t.bypass})}
          type="number"
          step="0.1"
          lang="en_EN"
          .value=${Et(t.frequency,this.frequencyInputFocused)}
          ?disabled=${!W(t.type)}
          @focus=${()=>this.frequencyInputFocused=!0}
          @blur=${()=>{this.frequencyInputFocused=!1,this.setFilterFrequency(_(t.frequency,10,this.nyquist))}}
          @input=${e=>this.setFilterFrequency(e.target.valueAsNumber)}
          @pointerdown=${e=>this.startDraggingValue(e,"frequency")}
          @pointerup=${e=>this.stopDraggingValue(e,"frequency")}
          @pointermove=${e=>this.dragValue(e,"frequency")}
        />
        <span
          class=${g({frequencyUnit:!0,disabled:!W(t.type),bypassed:t.bypass})}
          >${Ct(t.frequency,this.frequencyInputFocused)}</span
        >
      </td>
      <td>
        <input
          class=${g({gainInput:!0,numberInput:!0,bypassed:t.bypass})}
          type="number"
          min="-15"
          max="15"
          step="0.1"
          lang="en_EN"
          .value=${t.gain.toFixed(1)}
          ?disabled=${!N(t.type)}
          @input=${e=>this.setFilterGain(e.target.valueAsNumber)}
          @pointerdown=${e=>this.startDraggingValue(e,"gain")}
          @pointerup=${e=>this.stopDraggingValue(e,"gain")}
          @pointermove=${e=>this.dragValue(e,"gain")}
        />
        <span
          class=${g({gainUnit:!0,disabled:!N(t.type),bypassed:t.bypass})}
          >dB</span
        >
      </td>
      <td>
        <input
          class=${g({qInput:!0,numberInput:!0,bypassed:t.bypass})}
          type="number"
          min="0.1"
          max="18"
          step="0.1"
          .value=${t.Q.toFixed(2)}
          ?disabled=${!St(t.type)}
          @input=${e=>this.setFilterQ(e.target.valueAsNumber)}
          @pointerdown=${e=>this.startDraggingValue(e,"Q")}
          @pointerup=${e=>this.stopDraggingValue(e,"Q")}
          @pointermove=${e=>this.dragValue(e,"Q")}
        />
      </td>
    `}get nyquist(){var i,t;return((t=(i=this.runtime)==null?void 0:i.audioCtx.sampleRate)!=null?t:48e3)/2}toggleBypass(){!this.runtime||this.index===void 0||this.runtime.toggleBypass(this.index,!this.runtime.spec[this.index].bypass)}setFilterType(i){!this.runtime||this.index===void 0||this.runtime.setFilterType(this.index,i)}setFilterFrequency(i){!this.runtime||this.index===void 0||isNaN(i)||this.runtime.setFilterFrequency(this.index,i)}setFilterGain(i){!this.runtime||this.index===void 0||isNaN(i)||this.runtime.setFilterGain(this.index,i)}setFilterQ(i){!this.runtime||this.index===void 0||isNaN(i)||this.runtime.setFilterQ(this.index,i)}startDraggingValue(i,t){!this.runtime||this.index===void 0||(i.target.setPointerCapture(i.pointerId),this.dragStates={...this.dragStates,[t]:{pointer:i.pointerId,startY:i.clientY,startValue:this.runtime.spec[this.index][t]}})}stopDraggingValue(i,t){var e;!this.runtime||this.index===void 0||((e=this.dragStates[t])==null?void 0:e.pointer)===i.pointerId&&(i.target.releasePointerCapture(i.pointerId),this.dragStates={...this.dragStates,[t]:null})}dragValue(i,t){if(!this.runtime||this.index===void 0)return;let e=this.dragStates[t];if(e&&e.pointer===i.pointerId){let s=e.startY,n=-(i.clientY-s),o=_(n/150,-1,1);if(t==="frequency"){let r=10,l=this.runtime.audioCtx.sampleRate/2,a=H(e.startValue,r,l),h=U(a+o,r,l);this.runtime.setFilterFrequency(this.index,h)}else if(t==="gain"){let r=o*15;this.runtime.setFilterGain(this.index,_(e.startValue+r,-15,15))}else if(t==="Q"){let r=.1,l=18,a=H(e.startValue,r,l),h=U(a+o,r,l);this.runtime.setFilterQ(this.index,h)}i.target.blur()}}},xt.styles=[Xt,D`
      :host {
        display: grid;
        grid-auto-flow: column;
        grid-template-columns: 60px 60px 50px 40px;
        align-items: center;
        gap: 4px;
        background-color: transparent;
        border-radius: 22px;
        transition: background-color 0.15s ease;
      }
      :host(.selected) {
        background-color: #373737;
      }
      input,
      select {
        padding: 0;
        border: 0;
      }
      input {
        border-bottom: 1px solid transparent;
        transition: border-color 0.15s ease;
      }
      input:focus,
      input:active {
        border-color: white;
      }
      .chip {
        display: inline-grid;
        grid-auto-flow: column;
        gap: 3px;
        height: 20px;
        padding-right: 6px;
        border-radius: 10px;
        background: #373737;
        transition: background-color 0.15s ease;
      }
      :host(.selected) .chip .filterNumber {
        background: #ffcc00;
      }
      .chip.disabled:hover {
        background: #444444;
      }
      .filterNumber {
        cursor: pointer;
        width: 20px;
        height: 20px;
        border-radius: 10px;
        display: grid;
        place-content: center;
        background: white;
        font-weight: var(--font-weight);
        color: black;
        transition: background-color 0.15s ease;
      }
      .chip.disabled .filterNumber {
        background: transparent;
        color: white;
      }
      .chip.bypassed .filterNumber {
        background: #7d7d7d;
        color: black;
      }
      .filterTypeSelect {
        width: 30px;
        appearance: none;
        outline: none;
        background-color: transparent;
        color: white;
        cursor: pointer;
        text-align: center;
        font-family: var(--font-stack);
        font-size: var(--font-size);
        font-weight: var(--font-weight);
      }
      .filterTypeSelect.bypassed {
        color: #7d7d7d;
      }
      .chip.disabled .filterTypeSelect {
        pointer-events: all;
      }
      .frequencyInput {
        width: 28px;
      }
      .gainInput {
        width: 26px;
      }
      .qInput {
        width: 30px;
      }
      .numberInput {
        appearance: none;
        outline: none;
        background-color: transparent;
        color: white;
        text-align: right;
        -moz-appearance: textfield;
        font-family: var(--font-stack);
        font-size: var(--font-size);
        font-weight: var(--font-weight);
        touch-action: none;
      }
      .numberInput:disabled,
      .disabled {
        color: #7d7d7d;
        pointer-events: none;
      }
      .bypassed {
        color: #7d7d7d;
      }
      .numberInput::-webkit-inner-spin-button,
      .numberInput::-webkit-outer-spin-button {
        -webkit-appearance: none !important;
        margin: 0 !important;
      }
    `],xt);f([T({attribute:!1})],I.prototype,"runtime",void 0);f([T()],I.prototype,"index",void 0);f([w()],I.prototype,"frequencyInputFocused",void 0);f([w()],I.prototype,"dragStates",void 0);I=f([mt("weq8-ui-filter-row")],I);var wt,y=(wt=class extends ${constructor(){super(),this.gridXs=[],this.dragStates={},this.selectedFilterIdx=-1,this.addEventListener("click",i=>{i.composedPath()[0]===this&&(this.selectedFilterIdx=-1)})}updated(i){var t,e;if(i.has("runtime")&&((t=this.analyser)==null||t.dispose(),(e=this.frequencyResponse)==null||e.dispose(),this.runtime&&this.analyserCanvas&&this.frequencyResponseCanvas)){this.analyser=new _t(this.runtime,this.analyserCanvas),this.analyser.analyse(),this.frequencyResponse=new At(this.runtime,this.frequencyResponseCanvas),this.frequencyResponse.render();let s=[],n=this.runtime.audioCtx.sampleRate/2,o=Math.floor(Math.log10(n));for(let r=0;r<o;r++){let l=Math.pow(10,r+1);for(let a=1;a<10;a++){let h=l*a;if(h>n)break;s.push((Math.log10(h)-1)/(Math.log10(n)-1)*100)}}this.gridXs=s,this.runtime.on("filtersChanged",()=>{var r,l,a;(r=this.frequencyResponse)==null||r.render(),this.requestUpdate();for(let h of Array.from((a=(l=this.shadowRoot)==null?void 0:l.querySelectorAll("weq8-ui-filter-row"))!=null?a:[]))h.requestUpdate()})}}render(){var i;return P`
      <table class="filters">
        <thead>
          <tr>
            <th class="headerFilter">Filter</th>
            <th>Freq</th>
            <th>Gain</th>
            <th>Q</th>
          </tr>
        </thead>
        <tbody>
          ${Array.from({length:8}).map((t,e)=>P`<weq8-ui-filter-row
                class="${g({selected:this.selectedFilterIdx===e})}"
                .runtime=${this.runtime}
                .index=${e}
                @select=${s=>{var n;this.selectedFilterIdx=((n=this.runtime)==null?void 0:n.spec[e].type)==="noop"?-1:e,s.stopPropagation()}}
              />`)}
        </tbody>
      </table>
      <div class="visualisation">
        <svg
          viewBox="0 0 100 10"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          ${this.gridXs.map(this.renderGridX)}
          ${[12,6,0,-6,-12].map(this.renderGridY)}
        </svg>
        <canvas class="analyser"></canvas>
        <canvas
          class="frequencyResponse"
          @click=${()=>this.selectedFilterIdx=-1}
        ></canvas>
        ${(i=this.runtime)==null?void 0:i.spec.map((t,e)=>t.type==="noop"?void 0:this.renderFilterHandle(t,e))}
      </div>
    `}renderGridX(i){return gt`<line
      class="grid-x"
      x1=${i}
      y1="0"
      x2=${i}
      y2="10"
    />`}renderGridY(i){let t=(i+15)/30*10;return gt`<line
      class="grid-y"
      x1="0"
      y1=${t}
      x2="100"
      y2=${t}
    />`}renderFilterHandle(i,t){var e,s,n,o;if(!this.runtime)return;let r=this.runtime.spec[t].type,l=(s=(e=this.analyserCanvas)==null?void 0:e.offsetWidth)!=null?s:0,a=(o=(n=this.analyserCanvas)==null?void 0:n.offsetHeight)!=null?o:0,h=H(i.frequency,10,this.runtime.audioCtx.sampleRate/2)*l,c=a-(i.gain+15)/30*a;return N(r)||(c=a-H(i.Q,.1,18)*a),P`<div
      class="filter-handle-positioner"
      style="transform: translate(${h}px,${c}px)"
      @pointerdown=${d=>this.startDraggingFilterHandle(d,t)}
      @pointerup=${d=>this.stopDraggingFilterHandle(d,t)}
      @pointermove=${d=>this.dragFilterHandle(d,t)}
    >
      <div
        class="${g({"filter-handle":!0,bypassed:i.bypass,selected:t===this.selectedFilterIdx})}"
      >
        ${t+1}
      </div>
    </div>`}startDraggingFilterHandle(i,t){i.target.setPointerCapture(i.pointerId),this.dragStates={...this.dragStates,[t]:i.pointerId},this.selectedFilterIdx=t,i.preventDefault()}stopDraggingFilterHandle(i,t){this.dragStates[t]===i.pointerId&&(i.target.releasePointerCapture(i.pointerId),this.dragStates={...this.dragStates,[t]:null})}dragFilterHandle(i,t){var e,s;if(this.runtime&&this.dragStates[t]===i.pointerId){let n=this.runtime.spec[t].type,o=(s=(e=this.frequencyResponseCanvas)==null?void 0:e.getBoundingClientRect())!=null?s:{left:0,top:0,width:0,height:0},r=i.clientX-o.left,l=i.clientY-o.top,a=U(r/o.width,10,this.runtime.audioCtx.sampleRate/2);this.runtime.setFilterFrequency(t,a);let h=1-l/o.height;if(N(n)){let c=_(h*30-15,-15,15);this.runtime.setFilterGain(t,c)}else{let c=U(h,.1,18);this.runtime.setFilterQ(t,c)}}}},wt.styles=[Xt,D`
      :host {
        display: flex;
        flex-direction: row;
        align-items: stretch;
        gap: 10px;
        min-width: 600px;
        min-height: 200px;
        padding: 20px;
        border-radius: 8px;
        overflow: hidden;
        background: #202020;
        border: 1px solid #373737;
      }
      .filters {
        display: inline-grid;
        grid-auto-flow: row;
        gap: 4px;
      }
      .filters tbody,
      .filters tr {
        display: contents;
      }
      .filters thead {
        display: grid;
        grid-auto-flow: column;
        grid-template-columns: 60px 60px 50px 40px;
        align-items: center;
        gap: 4px;
      }
      .filters thead th {
        display: grid;
        place-content: center;
        height: 20px;
        border-radius: 10px;
        font-weight: var(--font-weight);
        border: 1px solid #373737;
      }
      .filters thead th.headerFilter {
        text-align: left;
        padding-left: 18px;
        border: none;
      }
      .visualisation {
        flex: 1;
        position: relative;
        border: 1px solid #373737;
      }
      canvas,
      svg {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
      }
      svg {
        overflow: visible;
      }
      .grid-x,
      .grid-y {
        stroke: #333;
        stroke-width: 1;
        vector-effect: non-scaling-stroke;
      }
      .filter-handle-positioner {
        position: absolute;
        top: 0;
        left: 0;
        width: 30px;
        height: 30px;
        touch-action: none;
      }
      .filter-handle {
        position: absolute;
        top: 0;
        left: 0;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background-color: #fff;
        color: black;
        transform: translate(-50%, -50%);
        display: flex;
        justify-content: center;
        align-items: center;
        user-select: none;
        cursor: grab;
        transition: background-color 0.15s ease;
      }
      .filter-handle.selected {
        background: #ffcc00;
      }
      .filter-handle.bypassed {
        background: #7d7d7d;
      }
    `],wt);f([T({attribute:!1})],y.prototype,"runtime",void 0);f([w()],y.prototype,"analyser",void 0);f([w()],y.prototype,"frequencyResponse",void 0);f([w()],y.prototype,"gridXs",void 0);f([w()],y.prototype,"dragStates",void 0);f([w()],y.prototype,"selectedFilterIdx",void 0);f([bt(".analyser")],y.prototype,"analyserCanvas",void 0);f([bt(".frequencyResponse")],y.prototype,"frequencyResponseCanvas",void 0);y=f([mt("weq8-ui")],y);export{tt as WEQ8Runtime};
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/lit-html.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/decorators/custom-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/decorators/property.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/decorators/state.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/decorators/base.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/decorators/event-options.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/decorators/query.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/decorators/query-all.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/decorators/query-async.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/decorators/query-assigned-elements.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/decorators/query-assigned-nodes.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directive.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directives/class-map.js:
  (**
   * @license
   * Copyright 2018 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
