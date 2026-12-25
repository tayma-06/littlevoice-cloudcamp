function Xb(n,e){for(var t=0;t<e.length;t++){const s=e[t];if(typeof s!="string"&&!Array.isArray(s)){for(const r in s)if(r!=="default"&&!(r in n)){const a=Object.getOwnPropertyDescriptor(s,r);a&&Object.defineProperty(n,r,a.get?a:{enumerable:!0,get:()=>s[r]})}}}return Object.freeze(Object.defineProperty(n,Symbol.toStringTag,{value:"Module"}))}function Yb(n){return n&&n.__esModule&&Object.prototype.hasOwnProperty.call(n,"default")?n.default:n}function xl(n){if(Object.prototype.hasOwnProperty.call(n,"__esModule"))return n;var e=n.default;if(typeof e=="function"){var t=function s(){var r=!1;try{r=this instanceof s}catch{}return r?Reflect.construct(e,arguments,this.constructor):e.apply(this,arguments)};t.prototype=e.prototype}else t={};return Object.defineProperty(t,"__esModule",{value:!0}),Object.keys(n).forEach(function(s){var r=Object.getOwnPropertyDescriptor(n,s);Object.defineProperty(t,s,r.get?r:{enumerable:!0,get:function(){return n[s]}})}),t}const Qb=1e-7,Zb=1e-4;class bl{constructor(e,t){this.backend=e,this.dataMover=t,this.data=new WeakMap,this.dataIdsCount=0}get(e){return this.data.has(e)||this.dataMover.moveData(this.backend,e),this.data.get(e)}set(e,t){this.dataIdsCount++,this.data.set(e,t)}has(e){return this.data.has(e)}delete(e){return this.dataIdsCount--,this.data.delete(e)}numDataIds(){return this.dataIdsCount}}class Xo{refCount(e){return mt("refCount")}incRef(e){return mt("incRef")}timerAvailable(){return!0}time(e){return mt("time")}read(e){return mt("read")}readSync(e){return mt("readSync")}readToGPU(e,t){return mt("readToGPU")}numDataIds(){return mt("numDataIds")}disposeData(e,t){return mt("disposeData")}write(e,t,s){return mt("write")}move(e,t,s,r,a){return mt("move")}createTensorFromGPUData(e,t,s){return mt("createTensorFromGPUData")}memory(){return mt("memory")}floatPrecision(){return mt("floatPrecision")}epsilon(){return this.floatPrecision()===32?Qb:Zb}dispose(){return mt("dispose")}}function mt(n){throw new Error(`'${n}' not yet implemented or not found in the registry. This kernel may not be supported by the tfjs backend you have chosen`)}function jh(n){let e=n.length,t=0;for(;e>0;)t=Math.random()*e|0,e--,un(n,e,t)}function Jb(n,e){if(n.length!==e.length)throw new Error(`Array sizes must match to be shuffled together First array length was ${n.length}Second array length was ${e.length}`);let t=n.length,s=0;for(;t>0;)s=Math.random()*t|0,t--,un(n,t,s),un(e,t,s)}function On(n,e,t){return Math.max(n,Math.min(e,t))}function Yo(n){return n%2===0?n:n+1}function un(n,e,t){const s=n[e];n[e]=n[t],n[t]=s}function qh(n){let e=0;for(let t=0;t<n.length;t++)e+=n[t];return e}function e0(n,e){const t=Math.random();return e*t+(1-t)*n}function t0(n,e){let t=0;for(let s=0;s<n.length;s++){const r=Number(n[s])-Number(e[s]);t+=r*r}return t}function S(n,e){if(!n)throw new Error(typeof e=="string"?e:e())}function Qe(n,e,t=""){S(we(n,e),()=>t+` Shapes ${n} and ${e} must match`)}function bs(n){S(n!=null,()=>"The input to the tensor constructor must be a non-null value.")}function M(n){if(n.length===0)return 1;let e=n[0];for(let t=1;t<n.length;t++)e*=n[t];return e}function n0(n){return n.length===0}function Kh(n,e){if(n===e)return!0;if(n==null||e==null||n.length!==e.length)return!1;for(let t=0;t<n.length;t++)if(n[t]!==null&&e[t]!==null&&n[t]!==e[t])return!1;return!0}function we(n,e){if(n===e)return!0;if(n==null||e==null||n.length!==e.length)return!1;for(let t=0;t<n.length;t++)if(n[t]!==e[t])return!1;return!0}function cs(n){return n%1===0}function s0(n){if(Math.tanh!=null)return Math.tanh(n);if(n===1/0)return 1;if(n===-1/0)return-1;{const e=Math.exp(2*n);return(e-1)/(e+1)}}function ko(n){const e=Math.ceil(Math.sqrt(n));return[e,Math.ceil(n/e)]}function r0(n){const e=new Uint32Array(n);for(let t=0;t<n;++t)e[t]=t;return jh(e),e}function as(n,e){return e<=n.length?n:n+" ".repeat(e-n.length)}function Du(n,e=r=>0,t,s){return new Promise((r,a)=>{let o=0;const i=()=>{if(n()){r();return}o++;const c=e(o);if(t!=null&&o>=t){a();return}s!=null?s(i,c):setTimeout(i,c)};i()})}function wl(n,e){let t=1,s=-1;for(let a=0;a<n.length;++a)if(n[a]>=0)t*=n[a];else if(n[a]===-1){if(s!==-1)throw Error(`Shapes can only have 1 implicit size. Found -1 at dim ${s} and dim ${a}`);s=a}else if(n[a]<0)throw Error(`Shapes can not be < 0. Found ${n[a]} at dim ${a}`);if(s===-1){if(e>0&&e!==t)throw Error(`Size(${e}) must match the product of shape ${n}`);return n}if(t===0)throw Error(`Cannot infer the missing size in [${n}] when there are 0 elements`);if(e%t!==0)throw Error(`The implicit shape can't be a fractional number. Got ${e} / ${t}`);const r=n.slice();return r[s]=e/t,r}function fe(n,e){const t=e.length;return n=n==null?e.map((s,r)=>r):[].concat(n),S(n.every(s=>s>=-t&&s<t),()=>`All values in axis param must be in range [-${t}, ${t}) but got axis ${n}`),S(n.every(s=>cs(s)),()=>`All values in axis param must be integers but got axis ${n}`),n.map(s=>s<0?t+s:s)}function yn(n,e){const t=[],s=[],r=e!=null&&Array.isArray(e)&&e.length===0,a=e==null||r?null:fe(e,n).sort();let o=0;for(let i=0;i<n.length;++i){if(a!=null){if(a[o]===i&&n[i]!==1)throw new Error(`Can't squeeze axis ${i} since its dim '${n[i]}' is not 1`);(a[o]==null||a[o]>i)&&n[i]===1&&(t.push(n[i]),s.push(i)),a[o]<=i&&o++}n[i]!==1&&(t.push(n[i]),s.push(i))}return{newShape:t,keptDims:s}}function He(n,e){return Pe(n,e)}function Pe(n,e){let t=null;if(n==null||n==="float32")t=new Float32Array(e);else if(n==="int32")t=new Int32Array(e);else if(n==="bool")t=new Uint8Array(e);else if(n==="string")t=new Array(e);else throw new Error(`Unknown data type ${n}`);return t}function Xh(n,e){for(let t=0;t<n.length;t++){const s=n[t];if(isNaN(s)||!isFinite(s))throw Error(`A tensor of type ${e} being uploaded contains ${s}.`)}}function Yh(n){return n==="bool"||n==="complex64"||n==="float32"||n==="int32"||n==="string"}function $l(n,e){return!(e==="complex64"||e==="float32"&&n!=="complex64"||e==="int32"&&n!=="float32"&&n!=="complex64"||e==="bool"&&n==="bool")}function fr(n){if(n==="float32"||n==="int32")return 4;if(n==="complex64")return 8;if(n==="bool")return 1;throw new Error(`Unknown dtype ${n}`)}function Qh(n){if(n==null)return 0;let e=0;return n.forEach(t=>e+=t.length),e}function jt(n){return typeof n=="string"||n instanceof String}function Zh(n){return typeof n=="boolean"}function Jh(n){return typeof n=="number"}function ws(n){return Array.isArray(n)?ws(n[0]):n instanceof Float32Array?"float32":n instanceof Int32Array||n instanceof Uint8Array||n instanceof Uint8ClampedArray?"int32":Jh(n)?"float32":jt(n)?"string":Zh(n)?"bool":"float32"}function Dn(n){return!!(n&&n.constructor&&n.call&&n.apply)}function Eo(n,e){for(let t=e;t<n;++t)if(n%t===0)return t;return n}function ne(n){const e=n.length;if(e<2)return[];const t=new Array(e-1);t[e-2]=n[e-1];for(let s=e-3;s>=0;--s)t[s]=t[s+1]*n[s+1];return t}function ef(n,e,t,s=!1){const r=new Array;if(e.length===1){const a=e[0]*(s?2:1);for(let o=0;o<a;o++)r[o]=t[n+o]}else{const a=e[0],o=e.slice(1),i=o.reduce((c,u)=>c*u)*(s?2:1);for(let c=0;c<a;c++)r[c]=ef(n+c*i,o,t,s)}return r}function kt(n,e,t=!1){if(n.length===0)return e[0];const s=n.reduce((r,a)=>r*a)*(t?2:1);if(s===0)return[];if(s!==e.length)throw new Error(`[${n}] does not match the input size ${e.length}${t?" for a complex tensor":""}.`);return ef(0,n,e,t)}function tf(n,e){if(Array.isArray(n))return n;if(e==="float32")return n instanceof Float32Array?n:new Float32Array(n);if(e==="int32")return n instanceof Int32Array?n:new Int32Array(n);if(e==="bool"||e==="string")return Uint8Array.from(new Int32Array(n));throw new Error(`Unknown dtype ${e}`)}function Qo(n,e){const t=Ye(n,e);for(let s=0;s<t.length;s++)t[s]=1;return t}function Ye(n,e){if(e==null||e==="float32"||e==="complex64")return new Float32Array(n);if(e==="int32")return new Int32Array(n);if(e==="bool")return new Uint8Array(n);throw new Error(`Unknown data type ${e}`)}function vl(n,e){const t=n.reduce((s,r)=>s*r,1);if(e==null||e==="float32")return kt(n,new Float32Array(t));if(e==="int32")return kt(n,new Int32Array(t));if(e==="bool")return kt(n,new Uint8Array(t));throw new Error(`Unknown data type ${e}`)}function Nt(n){n.forEach(e=>{S(Number.isInteger(e)&&e>=0,()=>`Tensor must have a shape comprised of positive integers but got shape [${n}].`)})}function Wt(n,e,t){if(e===0)return 0;if(e===1)return n[0];let s=n[n.length-1];for(let r=0;r<n.length-1;++r)s+=t[r]*n[r];return s}function $s(n,e,t){if(e===0)return[];if(e===1)return[n];const s=new Array(e);for(let r=0;r<s.length-1;++r)s[r]=Math.floor(n/t[r]),n-=s[r]*t[r];return s[s.length-1]=n,s}function Fn(n){return n&&n.then&&typeof n.then=="function"}const Ap="tfjsflags";class nf{constructor(e){this.global=e,this.flags={},this.flagRegistry={},this.urlFlags={},this.getQueryParams=a0,this.populateURLFlags()}setPlatform(e,t){this.platform!=null&&(L().getBool("IS_TEST")||L().getBool("PROD")||console.warn(`Platform ${this.platformName} has already been set. Overwriting the platform with ${e}.`)),this.platformName=e,this.platform=t}registerFlag(e,t,s){if(this.flagRegistry[e]={evaluationFn:t,setHook:s},this.urlFlags[e]!=null){const r=this.urlFlags[e];L().getBool("IS_TEST")||L().getBool("PROD")||console.warn(`Setting feature override from URL ${e}: ${r}.`),this.set(e,r)}}async getAsync(e){return e in this.flags?this.flags[e]:(this.flags[e]=await this.evaluateFlag(e),this.flags[e])}get(e){if(e in this.flags)return this.flags[e];const t=this.evaluateFlag(e);if(Fn(t))throw new Error(`Flag ${e} cannot be synchronously evaluated. Please use getAsync() instead.`);return this.flags[e]=t,this.flags[e]}getNumber(e){return this.get(e)}getBool(e){return this.get(e)}getString(e){return this.get(e)}getFlags(){return this.flags}get features(){return this.flags}set(e,t){if(this.flagRegistry[e]==null)throw new Error(`Cannot set flag ${e} as it has not been registered.`);this.flags[e]=t,this.flagRegistry[e].setHook!=null&&this.flagRegistry[e].setHook(t)}evaluateFlag(e){if(this.flagRegistry[e]==null)throw new Error(`Cannot evaluate flag '${e}': no evaluation function found.`);return this.flagRegistry[e].evaluationFn()}setFlags(e){this.flags=Object.assign({},e)}reset(){this.flags={},this.urlFlags={},this.populateURLFlags()}populateURLFlags(){if(typeof this.global>"u"||typeof this.global.location>"u"||typeof this.global.location.search>"u")return;const e=this.getQueryParams(this.global.location.search);Ap in e&&e[Ap].split(",").forEach(s=>{const[r,a]=s.split(":");this.urlFlags[r]=i0(r,a)})}}function a0(n){const e={};return n.replace(/[?&]([^=?&]+)(?:=([^&]*))?/g,(t,...s)=>(o0(e,s[0],s[1]),s.join("="))),e}function o0(n,e,t){n[decodeURIComponent(e)]=decodeURIComponent(t||"")}function i0(n,e){const t=e.toLowerCase();return t==="true"||t==="false"?t==="true":`${+t}`===t?+t:e}function L(){return Nl}let Nl=null;function c0(n){Nl=n}let bu;function sf(){if(bu==null){let n;if(typeof window<"u")n=window;else if(typeof global<"u")n=global;else if(typeof process<"u")n=process;else if(typeof self<"u")n=self;else throw new Error("Could not find a global object");bu=n}return bu}function u0(){const n=sf();return n._tfGlobals==null&&(n._tfGlobals=new Map),n._tfGlobals}function Cl(n,e){const t=u0();if(t.has(n))return t.get(n);{const s=e();return t.set(n,s),t.get(n)}}const Zo="Abs",Dr="Acos",Fr="Acosh",qs="Add",Jo="AddN",ei="All",ti="Any",ni="ArgMax",si="ArgMin",Pr="Asin",Lr="Asinh",Vr="Atan",Br="Atanh",Mr="Atan2",ri="AvgPool",Sl="AvgPoolGrad",ai="AvgPool3D",Il="AvgPool3DGrad",oi="BatchMatMul",ii="BatchToSpaceND",ci="Bincount",Wr="BitwiseAnd",l0="BroadcastTo",ui="BroadcastArgs",zr="Cast",Ur="Ceil",Gr="ClipByValue",li="Complex",di="ComplexAbs",pi="Concat",hi="Conv2D",fi="Conv2DBackpropFilter",mi="Conv2DBackpropInput",gi="Conv3D",Tl="Conv3DBackpropFilterV2",yi="Conv3DBackpropInputV2",Hr="Cos",jr="Cosh",xi="Cumprod",bi="Cumsum",wi="CropAndResize",$i="DenseBincount",vi="DepthToSpace",Ni="DepthwiseConv2dNative",Ci="DepthwiseConv2dNativeBackpropFilter",Si="DepthwiseConv2dNativeBackpropInput",Ii="Diag",Ti="Dilation2D",Fu="Dilation2DBackpropInput",Pu="Dilation2DBackpropFilter",ki="Draw",qr="RealDiv",Ei="Einsum",Kr="Elu",kl="EluGrad",Xr="Erf",Yr="Equal",Qr="Exp",Ri="ExpandDims",Zr="Expm1",_i="FFT",Ai="Fill",Oi="FlipLeftRight",Jr="Floor",ea="FloorDiv",Di="FusedBatchNorm",Fi="GatherV2",Pi="GatherNd",ta="Greater",na="GreaterEqual",sa="Identity",Li="IFFT",Vi="Imag",ra="IsFinite",aa="IsInf",oa="IsNan",Bi="LeakyRelu",ia="Less",ca="LessEqual",Mi="LinSpace",ua="Log",la="Log1p",da="LogicalAnd",pa="LogicalNot",ha="LogicalOr",d0="LogicalXor",p0="LogSoftmax",h0="LowerBound",Wi="LRN",El="LRNGrad",f0="MatrixBandPart",zi="Max",fa="Maximum",Ui="MaxPool",Rl="MaxPoolGrad",Gi="MaxPool3D",_l="MaxPool3DGrad",Hi="MaxPoolWithArgmax",ji="Mean",qi="Min",ma="Minimum",Ki="MirrorPad",ga="Mod",Xi="Multinomial",ya="Multiply",Yi="Neg",xa="NotEqual",Qi="NonMaxSuppressionV3",Zi="NonMaxSuppressionV4",Ji="NonMaxSuppressionV5",ec="OnesLike",tc="OneHot",nc="Pack",sc="PadV2",m0="Pool",ba="Pow",rc="Prelu",ac="Prod",oc="RaggedGather",ic="RaggedRange",cc="RaggedTensorToTensor",uc="Range",lc="Real",wa="Reciprocal",$a="Relu",dc="Reshape",pc="ResizeNearestNeighbor",Al="ResizeNearestNeighborGrad",hc="ResizeBilinear",Ol="ResizeBilinearGrad",va="Relu6",fc="Reverse",Na="Round",Ca="Rsqrt",mc="ScatterNd",gc="TensorScatterUpdate",yc="SearchSorted",xc="Select",Sa="Selu",bc="Slice",Ia="Sin",Ta="Sinh",ka="Sign",Ea="Sigmoid",Ra="Softplus",_a="Sqrt",wc="Sum",$c="SpaceToBatchND",vc="SplitV",Nc="Softmax",Cc="SparseFillEmptyRows",Sc="SparseReshape",Ic="SparseSegmentMean",Tc="SparseSegmentSum",kc="SparseToDense",Aa="SquaredDifference",Dl="Square",Oa="StaticRegexReplace",Ec="StridedSlice",Rc="StringNGrams",_c="StringSplit",Ac="StringToHashBucketFast",Da="Sub",Fa="Tan",Pa="Tanh",La="Tile",Oc="TopK",Dc="Transform",Es="Transpose",Fc="Unique",Pc="Unpack",Lc="UnsortedSegmentSum",g0="UpperBound",Vc="ZerosLike",Va="Step",Ro="FromPixels",Bc="RotateWithOffset",mr="_FusedMatMul",gr="FusedConv2D",yr="FusedDepthwiseConv2D";function St(...n){L().getBool("IS_TEST")||L().getBool("PROD")||console.warn(...n)}function y0(...n){L().getBool("IS_TEST")||L().getBool("PROD")||console.log(...n)}const Fs=Cl("kernelRegistry",()=>new Map),xr=Cl("gradRegistry",()=>new Map);function br(n,e){const t=Fl(n,e);return Fs.get(t)}function Lu(n){return xr.get(n)}function _o(n){const e=Fs.entries(),t=[];for(;;){const{done:s,value:r}=e.next();if(s)break;const[a,o]=r,[i]=a.split("_");i===n&&t.push(o)}return t}function Mc(n){const{kernelName:e,backendName:t}=n,s=Fl(e,t);Fs.has(s)&&St(`The kernel '${e}' for backend '${t}' is already registered`),Fs.set(s,n)}function x0(n){const{kernelName:e}=n;xr.has(e)&&L().getBool("DEBUG")&&St(`Overriding the gradient for '${e}'`),xr.set(e,n)}function b0(n,e){const t=Fl(n,e);if(!Fs.has(t))throw new Error(`The kernel '${n}' for backend '${e}' is not registered`);Fs.delete(t)}function w0(n){if(!xr.has(n))throw new Error(`The gradient '${n}' for backend is not registered`);xr.delete(n)}function $0(n,e){_o(n).forEach(s=>{const r=Object.assign({},s,{backendName:e});Mc(r)})}function Fl(n,e){return`${e}_${n}`}function rf(n){return n instanceof Float32Array||n instanceof Int32Array||n instanceof Uint8Array||n instanceof Uint8ClampedArray}var wu,Op;function v0(){if(Op)return wu;Op=1,wu=e;var n=null;try{n=new WebAssembly.Instance(new WebAssembly.Module(new Uint8Array([0,97,115,109,1,0,0,0,1,13,2,96,0,1,127,96,4,127,127,127,127,1,127,3,7,6,0,1,1,1,1,1,6,6,1,127,1,65,0,11,7,50,6,3,109,117,108,0,1,5,100,105,118,95,115,0,2,5,100,105,118,95,117,0,3,5,114,101,109,95,115,0,4,5,114,101,109,95,117,0,5,8,103,101,116,95,104,105,103,104,0,0,10,191,1,6,4,0,35,0,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,126,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,127,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,128,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,129,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,130,34,4,66,32,135,167,36,0,32,4,167,11])),{}).exports}catch{}function e(T,v,O){this.low=T|0,this.high=v|0,this.unsigned=!!O}e.prototype.__isLong__,Object.defineProperty(e.prototype,"__isLong__",{value:!0});function t(T){return(T&&T.__isLong__)===!0}e.isLong=t;var s={},r={};function a(T,v){var O,D,F;return v?(T>>>=0,(F=0<=T&&T<256)&&(D=r[T],D)?D:(O=i(T,(T|0)<0?-1:0,!0),F&&(r[T]=O),O)):(T|=0,(F=-128<=T&&T<128)&&(D=s[T],D)?D:(O=i(T,T<0?-1:0,!1),F&&(s[T]=O),O))}e.fromInt=a;function o(T,v){if(isNaN(T))return v?x:y;if(v){if(T<0)return x;if(T>=f)return E}else{if(T<=-g)return R;if(T+1>=g)return I}return T<0?o(-T,v).neg():i(T%h|0,T/h|0,v)}e.fromNumber=o;function i(T,v,O){return new e(T,v,O)}e.fromBits=i;var c=Math.pow;function u(T,v,O){if(T.length===0)throw Error("empty string");if(T==="NaN"||T==="Infinity"||T==="+Infinity"||T==="-Infinity")return y;if(typeof v=="number"?(O=v,v=!1):v=!!v,O=O||10,O<2||36<O)throw RangeError("radix");var D;if((D=T.indexOf("-"))>0)throw Error("interior hyphen");if(D===0)return u(T.substring(1),v,O).neg();for(var F=o(c(O,8)),P=y,V=0;V<T.length;V+=8){var z=Math.min(8,T.length-V),B=parseInt(T.substring(V,V+z),O);if(z<8){var W=o(c(O,z));P=P.mul(W).add(o(B))}else P=P.mul(F),P=P.add(o(B))}return P.unsigned=v,P}e.fromString=u;function l(T,v){return typeof T=="number"?o(T,v):typeof T=="string"?u(T,v):i(T.low,T.high,typeof v=="boolean"?v:T.unsigned)}e.fromValue=l;var d=65536,p=1<<24,h=d*d,f=h*h,g=f/2,m=a(p),y=a(0);e.ZERO=y;var x=a(0,!0);e.UZERO=x;var $=a(1);e.ONE=$;var w=a(1,!0);e.UONE=w;var N=a(-1);e.NEG_ONE=N;var I=i(-1,2147483647,!1);e.MAX_VALUE=I;var E=i(-1,-1,!0);e.MAX_UNSIGNED_VALUE=E;var R=i(0,-2147483648,!1);e.MIN_VALUE=R;var k=e.prototype;return k.toInt=function(){return this.unsigned?this.low>>>0:this.low},k.toNumber=function(){return this.unsigned?(this.high>>>0)*h+(this.low>>>0):this.high*h+(this.low>>>0)},k.toString=function(v){if(v=v||10,v<2||36<v)throw RangeError("radix");if(this.isZero())return"0";if(this.isNegative())if(this.eq(R)){var O=o(v),D=this.div(O),F=D.mul(O).sub(this);return D.toString(v)+F.toInt().toString(v)}else return"-"+this.neg().toString(v);for(var P=o(c(v,6),this.unsigned),V=this,z="";;){var B=V.div(P),W=V.sub(B.mul(P)).toInt()>>>0,U=W.toString(v);if(V=B,V.isZero())return U+z;for(;U.length<6;)U="0"+U;z=""+U+z}},k.getHighBits=function(){return this.high},k.getHighBitsUnsigned=function(){return this.high>>>0},k.getLowBits=function(){return this.low},k.getLowBitsUnsigned=function(){return this.low>>>0},k.getNumBitsAbs=function(){if(this.isNegative())return this.eq(R)?64:this.neg().getNumBitsAbs();for(var v=this.high!=0?this.high:this.low,O=31;O>0&&(v&1<<O)==0;O--);return this.high!=0?O+33:O+1},k.isZero=function(){return this.high===0&&this.low===0},k.eqz=k.isZero,k.isNegative=function(){return!this.unsigned&&this.high<0},k.isPositive=function(){return this.unsigned||this.high>=0},k.isOdd=function(){return(this.low&1)===1},k.isEven=function(){return(this.low&1)===0},k.equals=function(v){return t(v)||(v=l(v)),this.unsigned!==v.unsigned&&this.high>>>31===1&&v.high>>>31===1?!1:this.high===v.high&&this.low===v.low},k.eq=k.equals,k.notEquals=function(v){return!this.eq(v)},k.neq=k.notEquals,k.ne=k.notEquals,k.lessThan=function(v){return this.comp(v)<0},k.lt=k.lessThan,k.lessThanOrEqual=function(v){return this.comp(v)<=0},k.lte=k.lessThanOrEqual,k.le=k.lessThanOrEqual,k.greaterThan=function(v){return this.comp(v)>0},k.gt=k.greaterThan,k.greaterThanOrEqual=function(v){return this.comp(v)>=0},k.gte=k.greaterThanOrEqual,k.ge=k.greaterThanOrEqual,k.compare=function(v){if(t(v)||(v=l(v)),this.eq(v))return 0;var O=this.isNegative(),D=v.isNegative();return O&&!D?-1:!O&&D?1:this.unsigned?v.high>>>0>this.high>>>0||v.high===this.high&&v.low>>>0>this.low>>>0?-1:1:this.sub(v).isNegative()?-1:1},k.comp=k.compare,k.negate=function(){return!this.unsigned&&this.eq(R)?R:this.not().add($)},k.neg=k.negate,k.add=function(v){t(v)||(v=l(v));var O=this.high>>>16,D=this.high&65535,F=this.low>>>16,P=this.low&65535,V=v.high>>>16,z=v.high&65535,B=v.low>>>16,W=v.low&65535,U=0,H=0,q=0,j=0;return j+=P+W,q+=j>>>16,j&=65535,q+=F+B,H+=q>>>16,q&=65535,H+=D+z,U+=H>>>16,H&=65535,U+=O+V,U&=65535,i(q<<16|j,U<<16|H,this.unsigned)},k.subtract=function(v){return t(v)||(v=l(v)),this.add(v.neg())},k.sub=k.subtract,k.multiply=function(v){if(this.isZero())return y;if(t(v)||(v=l(v)),n){var O=n.mul(this.low,this.high,v.low,v.high);return i(O,n.get_high(),this.unsigned)}if(v.isZero())return y;if(this.eq(R))return v.isOdd()?R:y;if(v.eq(R))return this.isOdd()?R:y;if(this.isNegative())return v.isNegative()?this.neg().mul(v.neg()):this.neg().mul(v).neg();if(v.isNegative())return this.mul(v.neg()).neg();if(this.lt(m)&&v.lt(m))return o(this.toNumber()*v.toNumber(),this.unsigned);var D=this.high>>>16,F=this.high&65535,P=this.low>>>16,V=this.low&65535,z=v.high>>>16,B=v.high&65535,W=v.low>>>16,U=v.low&65535,H=0,q=0,j=0,X=0;return X+=V*U,j+=X>>>16,X&=65535,j+=P*U,q+=j>>>16,j&=65535,j+=V*W,q+=j>>>16,j&=65535,q+=F*U,H+=q>>>16,q&=65535,q+=P*W,H+=q>>>16,q&=65535,q+=V*B,H+=q>>>16,q&=65535,H+=D*U+F*W+P*B+V*z,H&=65535,i(j<<16|X,H<<16|q,this.unsigned)},k.mul=k.multiply,k.divide=function(v){if(t(v)||(v=l(v)),v.isZero())throw Error("division by zero");if(n){if(!this.unsigned&&this.high===-2147483648&&v.low===-1&&v.high===-1)return this;var O=(this.unsigned?n.div_u:n.div_s)(this.low,this.high,v.low,v.high);return i(O,n.get_high(),this.unsigned)}if(this.isZero())return this.unsigned?x:y;var D,F,P;if(this.unsigned){if(v.unsigned||(v=v.toUnsigned()),v.gt(this))return x;if(v.gt(this.shru(1)))return w;P=x}else{if(this.eq(R)){if(v.eq($)||v.eq(N))return R;if(v.eq(R))return $;var V=this.shr(1);return D=V.div(v).shl(1),D.eq(y)?v.isNegative()?$:N:(F=this.sub(v.mul(D)),P=D.add(F.div(v)),P)}else if(v.eq(R))return this.unsigned?x:y;if(this.isNegative())return v.isNegative()?this.neg().div(v.neg()):this.neg().div(v).neg();if(v.isNegative())return this.div(v.neg()).neg();P=y}for(F=this;F.gte(v);){D=Math.max(1,Math.floor(F.toNumber()/v.toNumber()));for(var z=Math.ceil(Math.log(D)/Math.LN2),B=z<=48?1:c(2,z-48),W=o(D),U=W.mul(v);U.isNegative()||U.gt(F);)D-=B,W=o(D,this.unsigned),U=W.mul(v);W.isZero()&&(W=$),P=P.add(W),F=F.sub(U)}return P},k.div=k.divide,k.modulo=function(v){if(t(v)||(v=l(v)),n){var O=(this.unsigned?n.rem_u:n.rem_s)(this.low,this.high,v.low,v.high);return i(O,n.get_high(),this.unsigned)}return this.sub(this.div(v).mul(v))},k.mod=k.modulo,k.rem=k.modulo,k.not=function(){return i(~this.low,~this.high,this.unsigned)},k.and=function(v){return t(v)||(v=l(v)),i(this.low&v.low,this.high&v.high,this.unsigned)},k.or=function(v){return t(v)||(v=l(v)),i(this.low|v.low,this.high|v.high,this.unsigned)},k.xor=function(v){return t(v)||(v=l(v)),i(this.low^v.low,this.high^v.high,this.unsigned)},k.shiftLeft=function(v){return t(v)&&(v=v.toInt()),(v&=63)===0?this:v<32?i(this.low<<v,this.high<<v|this.low>>>32-v,this.unsigned):i(0,this.low<<v-32,this.unsigned)},k.shl=k.shiftLeft,k.shiftRight=function(v){return t(v)&&(v=v.toInt()),(v&=63)===0?this:v<32?i(this.low>>>v|this.high<<32-v,this.high>>v,this.unsigned):i(this.high>>v-32,this.high>=0?0:-1,this.unsigned)},k.shr=k.shiftRight,k.shiftRightUnsigned=function(v){if(t(v)&&(v=v.toInt()),v&=63,v===0)return this;var O=this.high;if(v<32){var D=this.low;return i(D>>>v|O<<32-v,O>>>v,this.unsigned)}else return v===32?i(O,0,this.unsigned):i(O>>>v-32,0,this.unsigned)},k.shru=k.shiftRightUnsigned,k.shr_u=k.shiftRightUnsigned,k.toSigned=function(){return this.unsigned?i(this.low,this.high,!1):this},k.toUnsigned=function(){return this.unsigned?this:i(this.low,this.high,!0)},k.toBytes=function(v){return v?this.toBytesLE():this.toBytesBE()},k.toBytesLE=function(){var v=this.high,O=this.low;return[O&255,O>>>8&255,O>>>16&255,O>>>24,v&255,v>>>8&255,v>>>16&255,v>>>24]},k.toBytesBE=function(){var v=this.high,O=this.low;return[v>>>24,v>>>16&255,v>>>8&255,v&255,O>>>24,O>>>16&255,O>>>8&255,O&255]},e.fromBytes=function(v,O,D){return D?e.fromBytesLE(v,O):e.fromBytesBE(v,O)},e.fromBytesLE=function(v,O){return new e(v[0]|v[1]<<8|v[2]<<16|v[3]<<24,v[4]|v[5]<<8|v[6]<<16|v[7]<<24,O)},e.fromBytesBE=function(v,O){return new e(v[4]<<24|v[5]<<16|v[6]<<8|v[7],v[0]<<24|v[1]<<16|v[2]<<8|v[3],O)},wu}var af=v0();const of=Yb(af),N0=Xb({__proto__:null,default:of},[af]);const Jn=of||N0;function Ba(n){return Jn.fromString(n,!0,16)}const cf=Ba("c3a5c85c97cb3127"),Zn=Ba("b492b66fbe98f273"),ot=Ba("9ae16a3b2f90404f");function Vu(n){return n.xor(n.shru(47))}function uf(n,e,t){const s=n.slice(e,e+t);return Jn.fromBytes(Array.from(s),!0,!0)}function Se(n,e){return uf(n,e,8)}function Dp(n,e){return uf(n,e,4)}function Ue(n,e){return e===0?n:n.shru(e).or(n.shl(64-e))}function An(n,e,t=Ba("9ddfea08eb382d69")){let s=n.xor(e).mul(t);s=s.xor(s.shru(47));let r=e.xor(s).mul(t);return r=r.xor(r.shru(47)),r=r.mul(t),r}function C0(n,e,t,s,r,a){r=r.add(n),a=Ue(a.add(r).add(s),21);const o=r;return r=r.add(e),r=r.add(t),a=a.add(Ue(r,44)),[r.add(s),a.add(o)]}function ao(n,e,t,s){return C0(Se(n,e),Se(n,e+8),Se(n,e+16),Se(n,e+24),t,s)}function S0(n,e=n.length){if(e>=8){const t=ot.add(e*2),s=Se(n,0).add(ot),r=Se(n,e-8),a=Ue(r,37).mul(t).add(s),o=Ue(s,25).add(r).mul(t);return An(a,o,t)}if(e>=4){const t=ot.add(e*2),s=Dp(n,0);return An(s.shl(3).add(e),Dp(n,e-4),t)}if(e>0){const t=n[0],s=n[e>>1],r=n[e-1],a=t+(s<<8),o=e+(r<<2);return Vu(ot.mul(a).xor(cf.mul(o))).mul(ot)}return ot}function I0(n,e=n.length){const t=ot.add(e*2),s=Se(n,0).mul(Zn),r=Se(n,8),a=Se(n,e-8).mul(t),o=Se(n,e-16).mul(ot);return An(Ue(s.add(r),43).add(Ue(a,30)).add(o),s.add(Ue(r.add(ot),18)).add(a),t)}function T0(n,e=n.length){const t=ot.add(e*2),s=Se(n,0).mul(ot),r=Se(n,8),a=Se(n,e-8).mul(t),o=Se(n,e-16).mul(ot),i=Ue(s.add(r),43).add(Ue(a,30)).add(o),c=An(i,s.add(Ue(r.add(ot),18)).add(a),t),u=Se(n,16).mul(t),l=Se(n,24),d=i.add(Se(n,e-32)).mul(t),p=c.add(Se(n,e-24)).mul(t);return An(Ue(u.add(l),43).add(Ue(d,30)).add(p),u.add(Ue(l.add(s),18)).add(d),t)}function lf(n,e=n.length){const t=Jn.fromNumber(81,!0);if(e<=32)return e<=16?S0(n,e):I0(n,e);if(e<=64)return T0(n,e);let s=t,r=t.mul(Zn).add(113),a=Vu(r.mul(ot).add(113)).mul(ot),o=[Jn.UZERO,Jn.UZERO],i=[Jn.UZERO,Jn.UZERO];s=s.mul(ot).add(Se(n,0));let c=0;const u=(e-1>>6)*64,l=u+(e-1&63)-63;do s=Ue(s.add(r).add(o[0]).add(Se(n,c+8)),37).mul(Zn),r=Ue(r.add(o[1]).add(Se(n,c+48)),42).mul(Zn),s=s.xor(i[1]),r=r.add(o[0]).add(Se(n,c+40)),a=Ue(a.add(i[0]),33).mul(Zn),o=ao(n,c,o[1].mul(Zn),s.add(i[0])),i=ao(n,c+32,a.add(i[1]),r.add(Se(n,c+16))),[a,s]=[s,a],c+=64;while(c!==u);const d=Zn.add(a.and(255).shl(1));return c=l,i[0]=i[0].add(e-1&63),o[0]=o[0].add(i[0]),i[0]=i[0].add(o[0]),s=Ue(s.add(r).add(o[0]).add(Se(n,c+8)),37).mul(d),r=Ue(r.add(o[1]).add(Se(n,c+48)),42).mul(d),s=s.xor(i[1].mul(9)),r=r.add(o[0].mul(9).add(Se(n,c+40))),a=Ue(a.add(i[0]),33).mul(d),o=ao(n,c,o[1].mul(d),s.add(i[0])),i=ao(n,c+32,a.add(i[1]),r.add(Se(n,c+16))),[a,s]=[s,a],An(An(o[0],i[0],d).add(Vu(r).mul(cf)).add(a),An(o[1],i[1],d).add(s),d)}function xn(n,e){return e==="string"?Kt(n):Wn([n],e)}function k0(n,e){return n instanceof Float32Array&&e==="float32"||n instanceof Int32Array&&e==="int32"||n instanceof Uint8Array&&e==="bool"}function Wn(n,e){if(e==="string")throw new Error("Cannot convert a string[] to a TypedArray");if(Array.isArray(n)&&(n=Yt(n)),L().getBool("DEBUG")&&Xh(n,e),k0(n,e))return n;if(e==null||e==="float32"||e==="complex64")return new Float32Array(n);if(e==="int32")return new Int32Array(n);if(e==="bool"){const t=new Uint8Array(n.length);for(let s=0;s<t.length;++s)Math.round(n[s])!==0&&(t[s]=1);return t}else throw new Error(`Unknown data type ${e}`)}function bt(){return L().platform.now()}function E0(n,e){return L().platform.fetch(n,e)}function Kt(n,e="utf-8"){return e=e||"utf-8",L().platform.encode(n,e)}function hn(n,e="utf-8"){return e=e||"utf-8",L().platform.decode(n,e)}function Ge(n){return L().platform.isTypedArray!=null?L().platform.isTypedArray(n):rf(n)}function Yt(n,e=[],t=!1){if(e==null&&(e=[]),typeof n=="boolean"||typeof n=="number"||typeof n=="string"||Fn(n)||n==null||Ge(n)&&t)e.push(n);else if(Array.isArray(n)||Ge(n))for(let s=0;s<n.length;++s)Yt(n[s],e,t);else{let s=-1;for(const r of Object.keys(n))/^([1-9]+[0-9]*|0)$/.test(r)&&(s=Math.max(s,Number(r)));for(let r=0;r<=s;r++)Yt(n[r],e,t)}return e}const R0=Object.freeze(Object.defineProperty({__proto__:null,arraysEqual:we,arraysEqualWithNull:Kh,assert:S,assertNonNegativeIntegerDimensions:Nt,assertNonNull:bs,assertShapesMatch:Qe,bytesFromStringArray:Qh,bytesPerElement:fr,checkConversionForErrors:Xh,clamp:On,computeStrides:ne,convertBackendValuesAndArrayBuffer:tf,createScalarValue:xn,createShuffledIndices:r0,decodeString:hn,distSquared:t0,encodeString:Kt,fetch:E0,fingerPrint64:lf,flatten:Yt,getArrayFromDType:Pe,getTypedArrayFromDType:He,hasEncodingLoss:$l,hexToLong:Ba,indexToLoc:$s,inferDtype:ws,inferFromImplicitShape:wl,isBoolean:Zh,isFunction:Dn,isInt:cs,isNumber:Jh,isPromise:Fn,isScalarShape:n0,isString:jt,isTypedArray:Ge,isValidDtype:Yh,locToIndex:Wt,makeOnesTypedArray:Qo,makeZerosNestedTypedArray:vl,makeZerosTypedArray:Ye,nearestDivisor:Eo,nearestLargerEven:Yo,now:bt,parseAxisParam:fe,randUniform:e0,repeatedTry:Du,rightPad:as,shuffle:jh,shuffleCombo:Jb,sizeFromShape:M,sizeToSquarishShape:ko,squeezeShape:yn,sum:qh,swap:un,tanh:s0,toNestedArray:kt,toTypedArray:Wn},Symbol.toStringTag,{value:"Module"}));class _0{constructor(e,t){this.backendTimer=e,this.logger=t,t==null&&(this.logger=new O0)}profileKernel(e,t,s){let r;const a=()=>{r=s()};let o;const i=bt();if(this.backendTimer.timerAvailable())o=this.backendTimer.time(a);else{a();for(const u of r)u.dataSync();o=Promise.resolve({kernelMs:bt()-i})}if(L().getBool("CHECK_COMPUTATION_FOR_ERRORS"))for(let u=0;u<r.length;u++){const l=r[u];l.data().then(d=>{A0(d,l.dtype,e)})}return{kernelName:e,outputs:r,inputs:t,timeMs:o.then(u=>u.kernelMs),extraInfo:o.then(u=>u.getExtraProfileInfo!=null?u.getExtraProfileInfo():"")}}logKernelProfile(e){const{kernelName:t,outputs:s,timeMs:r,inputs:a,extraInfo:o}=e;s.forEach(i=>{Promise.all([i.data(),r,o]).then(c=>{this.logger.logKernelProfile(t,i,c[0],c[1],a,c[2])})})}}function A0(n,e,t){if(e!=="float32")return!1;for(let s=0;s<n.length;s++){const r=n[s];if(isNaN(r)||!isFinite(r))return console.warn(`Found ${r} in the result of '${t}'`),!0}return!1}class O0{logKernelProfile(e,t,s,r,a,o){const i=typeof r=="number"?as(`${r}ms`,9):r.error,c=as(e,25),u=t.rank,l=t.size,d=as(t.shape.toString(),14);let p="";for(const h in a){const f=a[h];if(f!=null){const g=f.shape||t.shape,m=g.length;p+=`${h}: ${m}D ${m>0?g:""} `}}console.log(`%c${c}	%c${i}	%c${u}D ${d}	%c${l}	%c${p}	%c${o}`,"font-weight:bold","color:red","color:blue","color: orange","color: green","color: steelblue")}}function D0(n,e,t){const s={},r={};for(let c=0;c<e.length;c++)s[e[c].id]=!0;for(let c=0;c<n.length;c++){const u=n[c],l=u.inputs;for(const d in l){const p=l[d];let h=!1;for(let f=0;f<e.length;f++)if(s[p.id]){u.outputs.forEach(g=>s[g.id]=!0),h=!0,r[u.id]=!0;break}if(h)break}}const a={};a[t.id]=!0;const o={};for(let c=n.length-1;c>=0;c--){const u=n[c],l=u.inputs;for(let d=0;d<u.outputs.length;d++)if(a[u.outputs[d].id]){for(const p in l)a[l[p].id]=!0,o[u.id]=!0;break}}const i=[];for(let c=0;c<n.length;c++){const u=n[c];if(r[u.id]&&o[u.id]){const l={};for(const p in u.inputs){const h=u.inputs[p];s[h.id]&&(l[p]=h)}const d=Object.assign({},u);d.inputs=l,d.outputs=u.outputs,i.push(d)}}return i}function F0(n,e,t,s){for(let r=e.length-1;r>=0;r--){const a=e[r],o=[];if(a.outputs.forEach(c=>{const u=n[c.id];u!=null?o.push(u):o.push(null)}),a.gradient==null)throw new Error(`Cannot compute gradient: gradient function not found for ${a.kernelName}.`);const i=a.gradient(o);for(const c in a.inputs){if(!(c in i))throw new Error(`Cannot backprop through input ${c}. Available gradients found: ${Object.keys(i)}.`);const u=t(()=>i[c]());if(u.dtype!=="float32")throw new Error(`Error in gradient for op ${a.kernelName}. The gradient of input ${c} must have 'float32' dtype, but has '${u.dtype}'`);const l=a.inputs[c];if(!we(u.shape,l.shape))throw new Error(`Error in gradient for op ${a.kernelName}. The gradient of input '${c}' has shape '${u.shape}', which does not match the shape of the input '${l.shape}'`);if(n[l.id]==null)n[l.id]=u;else{const d=n[l.id];n[l.id]=s(d,u),d.dispose()}}}}const Fp=20,or=3,$u=7;function P0(n,e,t,s){const r=ne(e),a=L0(n,e,t,r),o=e.length,i=yo(n,e,t,r,a),c=["Tensor"];return s&&(c.push(`  dtype: ${t}`),c.push(`  rank: ${o}`),c.push(`  shape: [${e}]`),c.push("  values:")),c.push(i.map(u=>"    "+u).join(`
`)),c.join(`
`)}function L0(n,e,t,s){const r=M(e),a=s[s.length-1],o=new Array(a).fill(0),i=e.length,c=t==="complex64"?ur(n):n;if(i>1)for(let u=0;u<r/a;u++){const l=u*a;for(let d=0;d<a;d++)o[d]=Math.max(o[d],cr(c[l+d],0,t).length)}return o}function cr(n,e,t){let s;return Array.isArray(n)?s=`${parseFloat(n[0].toFixed($u))} + ${parseFloat(n[1].toFixed($u))}j`:jt(n)?s=`'${n}'`:t==="bool"?s=df(n):s=parseFloat(n.toFixed($u)).toString(),as(s,e)}function df(n){return n===0?"false":"true"}function yo(n,e,t,s,r,a=!0){const o=t==="complex64"?2:1,i=e[0],c=e.length;if(c===0){if(t==="complex64"){const g=ur(n);return[cr(g[0],0,t)]}return t==="bool"?[df(n[0])]:[n[0].toString()]}if(c===1){if(i>Fp){const m=or*o;let y=Array.from(n.slice(0,m)),x=Array.from(n.slice((i-or)*o,i*o));return t==="complex64"&&(y=ur(y),x=ur(x)),["["+y.map(($,w)=>cr($,r[w],t)).join(", ")+", ..., "+x.map(($,w)=>cr($,r[i-or+w],t)).join(", ")+"]"]}return["["+(t==="complex64"?ur(n):Array.from(n)).map((m,y)=>cr(m,r[y],t)).join(", ")+"]"]}const u=e.slice(1),l=s.slice(1),d=s[0]*o,p=[];if(i>Fp){for(let g=0;g<or;g++){const m=g*d,y=m+d;p.push(...yo(n.slice(m,y),u,t,l,r,!1))}p.push("...");for(let g=i-or;g<i;g++){const m=g*d,y=m+d;p.push(...yo(n.slice(m,y),u,t,l,r,g===i-1))}}else for(let g=0;g<i;g++){const m=g*d,y=m+d;p.push(...yo(n.slice(m,y),u,t,l,r,g===i-1))}const h=c===2?",":"";p[0]="["+(i>0?p[0]+h:"");for(let g=1;g<p.length-1;g++)p[g]=" "+p[g]+h;let f=`,
`;for(let g=2;g<c;g++)f+=`
`;return p[p.length-1]=" "+p[p.length-1]+"]"+(a?"":f),p}function ur(n){const e=[];for(let t=0;t<n.length;t+=2)e.push([n[t],n[t+1]]);return e}class Me{constructor(e,t,s){if(this.dtype=t,this.shape=e.slice(),this.size=M(e),s!=null){const r=s.length;S(r===this.size,()=>`Length of values '${r}' does not match the size inferred by the shape '${this.size}'.`)}if(t==="complex64")throw new Error("complex64 dtype TensorBuffers are not supported. Please create a TensorBuffer for the real and imaginary parts separately and call tf.complex(real, imag).");this.values=s||Pe(t,this.size),this.strides=ne(e)}set(e,...t){t.length===0&&(t=[0]),S(t.length===this.rank,()=>`The number of provided coordinates (${t.length}) must match the rank (${this.rank})`);const s=this.locToIndex(t);this.values[s]=e}get(...e){e.length===0&&(e=[0]);let t=0;for(const r of e){if(r<0||r>=this.shape[t]){const a=`Requested out of range element at ${e}.   Buffer shape=${this.shape}`;throw new Error(a)}t++}let s=e[e.length-1];for(let r=0;r<e.length-1;++r)s+=this.strides[r]*e[r];return this.values[s]}locToIndex(e){if(this.rank===0)return 0;if(this.rank===1)return e[0];let t=e[e.length-1];for(let s=0;s<e.length-1;++s)t+=this.strides[s]*e[s];return t}indexToLoc(e){if(this.rank===0)return[];if(this.rank===1)return[e];const t=new Array(this.shape.length);for(let s=0;s<t.length-1;++s)t[s]=Math.floor(e/this.strides[s]),e-=t[s]*this.strides[s];return t[t.length-1]=e,t}get rank(){return this.shape.length}toTensor(){return Vt().makeTensor(this.values,this.shape,this.dtype)}}let Vt=null,Ts=null;function V0(n){Vt=n}function B0(n){Ts=n}class Fe{constructor(e,t,s,r){this.kept=!1,this.isDisposedInternal=!1,this.shape=e.slice(),this.dtype=t||"float32",this.size=M(e),this.strides=ne(e),this.dataId=s,this.id=r,this.rankType=this.rank<5?this.rank.toString():"higher"}get rank(){return this.shape.length}async buffer(){const e=await this.data();return Ts.buffer(this.shape,this.dtype,e)}bufferSync(){return Ts.buffer(this.shape,this.dtype,this.dataSync())}async array(){const e=await this.data();return kt(this.shape,e,this.dtype==="complex64")}arraySync(){return kt(this.shape,this.dataSync(),this.dtype==="complex64")}async data(){this.throwIfDisposed();const e=Vt().read(this.dataId);if(this.dtype==="string"){const t=await e;try{return t.map(s=>hn(s))}catch{throw new Error("Failed to decode the string bytes into utf-8. To get the original bytes, call tensor.bytes().")}}return e}dataToGPU(e){return this.throwIfDisposed(),Vt().readToGPU(this.dataId,e)}dataSync(){this.throwIfDisposed();const e=Vt().readSync(this.dataId);if(this.dtype==="string")try{return e.map(t=>hn(t))}catch{throw new Error("Failed to decode the string bytes into utf-8. To get the original bytes, call tensor.bytes().")}return e}async bytes(){this.throwIfDisposed();const e=await Vt().read(this.dataId);return this.dtype==="string"?e:new Uint8Array(e.buffer)}dispose(){this.isDisposed||(this.kerasMask&&this.kerasMask.dispose(),Vt().disposeTensor(this),this.isDisposedInternal=!0)}get isDisposed(){return this.isDisposedInternal}throwIfDisposed(){if(this.isDisposed)throw new Error("Tensor is disposed.")}print(e=!1){return Ts.print(this,e)}clone(){return this.throwIfDisposed(),Ts.clone(this)}toString(e=!1){const t=this.dataSync();return P0(t,this.shape,this.dtype,e)}cast(e){return this.throwIfDisposed(),Ts.cast(this,e)}variable(e=!0,t,s){return this.throwIfDisposed(),Vt().makeVariable(this,e,t,s)}}Object.defineProperty(Fe,Symbol.hasInstance,{value:n=>!!n&&n.data!=null&&n.dataSync!=null&&n.throwIfDisposed!=null});function pf(){return Cl("Tensor",()=>Fe)}pf();class wr extends Fe{constructor(e,t,s,r){super(e.shape,e.dtype,e.dataId,r),this.trainable=t,this.name=s}assign(e){if(e.dtype!==this.dtype)throw new Error(`dtype of the new value (${e.dtype}) and previous value (${this.dtype}) must match`);if(!we(e.shape,this.shape))throw new Error(`shape of the new value (${e.shape}) and previous value (${this.shape}) must match`);Vt().disposeTensor(this),this.dataId=e.dataId,Vt().incRef(this,null)}dispose(){Vt().disposeVariable(this),this.isDisposedInternal=!0}}Object.defineProperty(wr,Symbol.hasInstance,{value:n=>n instanceof Fe&&n.assign!=null&&n.assign instanceof Function});var Bu;(function(n){n.R0="R0",n.R1="R1",n.R2="R2",n.R3="R3",n.R4="R4",n.R5="R5",n.R6="R6"})(Bu||(Bu={}));var Mu;(function(n){n.float32="float32",n.int32="int32",n.bool="int32",n.complex64="complex64"})(Mu||(Mu={}));var Wu;(function(n){n.float32="float32",n.int32="int32",n.bool="bool",n.complex64="complex64"})(Wu||(Wu={}));var zu;(function(n){n.float32="float32",n.int32="float32",n.bool="float32",n.complex64="complex64"})(zu||(zu={}));var Uu;(function(n){n.float32="complex64",n.int32="complex64",n.bool="complex64",n.complex64="complex64"})(Uu||(Uu={}));const M0={float32:zu,int32:Mu,bool:Wu,complex64:Uu};function pt(n,e){if(n==="string"||e==="string"){if(n==="string"&&e==="string")return"string";throw new Error(`Can not upcast ${n} with ${e}`)}return M0[n][e]}function Wc(n){return pt(n,"int32")}function hf(n){return n!=null&&typeof n=="object"&&"texture"in n&&n.texture instanceof WebGLTexture}function ff(n){return typeof GPUBuffer<"u"&&n!=null&&typeof n=="object"&&"buffer"in n&&n.buffer instanceof GPUBuffer}function Oe(n,e){if(n.dtype===e.dtype)return[n,e];const t=pt(n.dtype,e.dtype);return[n.cast(t),e.cast(t)]}function mf(n,e){S(n.dtype===e.dtype,()=>`The dtypes of the first(${n.dtype}) and second(${e.dtype}) input must match`)}function W0(n,e){return e.some(t=>t.id===n.id)}function Pl(n){const e=[];return gf(n,e,new Set),e}function gf(n,e,t){if(n==null)return;if(n instanceof Fe){e.push(n);return}if(!z0(n))return;const s=n;for(const r in s){const a=s[r];t.has(a)||(t.add(a),gf(a,e,t))}}function z0(n){return Array.isArray(n)||typeof n=="object"}const U0=Object.freeze(Object.defineProperty({__proto__:null,assertTypesMatch:mf,getTensorsInContainer:Pl,isTensorInList:W0,makeTypesMatch:Oe},Symbol.toStringTag,{value:"Module"}));function vu(n){return n.kernelName!=null}class Pp{constructor(){this.registeredVariables={},this.nextTapeNodeId=0,this.numBytes=0,this.numTensors=0,this.numStringTensors=0,this.numDataBuffers=0,this.gradientDepth=0,this.kernelDepth=0,this.scopeStack=[],this.numDataMovesStack=[],this.nextScopeId=0,this.tensorInfo=new WeakMap,this.profiling=!1,this.activeProfile={newBytes:0,newTensors:0,peakBytes:0,kernels:[],result:null,get kernelNames(){return Array.from(new Set(this.kernels.map(e=>e.name)))}}}dispose(){for(const e in this.registeredVariables)this.registeredVariables[e].dispose()}}class Ps{constructor(e){this.ENV=e,this.registry={},this.registryFactory={},this.pendingBackendInitId=0,this.state=new Pp}async ready(){if(this.pendingBackendInit!=null)return this.pendingBackendInit.then(()=>{});if(this.backendInstance!=null)return;const e=this.getSortedBackends();for(let t=0;t<e.length;t++){const s=e[t];if(await this.initializeBackend(s).success){await this.setBackend(s);return}}throw new Error("Could not initialize any backends, all backend initializations failed.")}get backend(){if(this.pendingBackendInit!=null)throw new Error(`Backend '${this.backendName}' has not yet been initialized. Make sure to await tf.ready() or await tf.setBackend() before calling other methods`);if(this.backendInstance==null){const{name:e,asyncInit:t}=this.initializeBackendsAndReturnBest();if(t)throw new Error(`The highest priority backend '${e}' has not yet been initialized. Make sure to await tf.ready() or await tf.setBackend() before calling other methods`);this.setBackend(e)}return this.backendInstance}backendNames(){return Object.keys(this.registryFactory)}findBackend(e){if(!(e in this.registry))if(e in this.registryFactory){const{asyncInit:t}=this.initializeBackend(e);if(t)return null}else return null;return this.registry[e]}findBackendFactory(e){return e in this.registryFactory?this.registryFactory[e].factory:null}registerBackend(e,t,s=1){return e in this.registryFactory?(St(`${e} backend was already registered. Reusing existing backend factory.`),!1):(this.registryFactory[e]={factory:t,priority:s},!0)}async setBackend(e){if(this.registryFactory[e]==null)throw new Error(`Backend name '${e}' not found in registry`);if(this.backendName=e,this.registry[e]==null){this.backendInstance=null;const{success:t,asyncInit:s}=this.initializeBackend(e);if(!(s?await t:t))return!1}return this.backendInstance=this.registry[e],this.setupRegisteredKernels(),this.profiler=new _0(this.backendInstance),!0}setupRegisteredKernels(){_o(this.backendName).forEach(t=>{t.setupFunc!=null&&t.setupFunc(this.backendInstance)})}disposeRegisteredKernels(e){_o(e).forEach(s=>{s.disposeFunc!=null&&s.disposeFunc(this.registry[e])})}initializeBackend(e){const t=this.registryFactory[e];if(t==null)throw new Error(`Cannot initialize backend ${e}, no registration found.`);try{const s=t.factory();if(s&&!(s instanceof Xo)&&typeof s.then=="function"){const r=++this.pendingBackendInitId,a=s.then(o=>r<this.pendingBackendInitId?!1:(this.registry[e]=o,this.pendingBackendInit=null,!0)).catch(o=>(r<this.pendingBackendInitId||(this.pendingBackendInit=null,St(`Initialization of backend ${e} failed`),St(o.stack||o.message)),!1));return this.pendingBackendInit=a,{success:a,asyncInit:!0}}else return this.registry[e]=s,{success:!0,asyncInit:!1}}catch(s){return St(`Initialization of backend ${e} failed`),St(s.stack||s.message),{success:!1,asyncInit:!1}}}removeBackend(e){if(!(e in this.registryFactory))throw new Error(`${e} backend not found in registry`);this.backendName===e&&this.pendingBackendInit!=null&&this.pendingBackendInitId++,e in this.registry&&(this.disposeRegisteredKernels(e),this.registry[e].dispose(),delete this.registry[e]),delete this.registryFactory[e],this.backendName===e&&(this.pendingBackendInit=null,this.backendName=null,this.backendInstance=null)}getSortedBackends(){if(Object.keys(this.registryFactory).length===0)throw new Error("No backend found in registry.");return Object.keys(this.registryFactory).sort((e,t)=>this.registryFactory[t].priority-this.registryFactory[e].priority)}initializeBackendsAndReturnBest(){const e=this.getSortedBackends();for(let t=0;t<e.length;t++){const s=e[t],{success:r,asyncInit:a}=this.initializeBackend(s);if(a||r)return{name:s,asyncInit:a}}throw new Error("Could not initialize any backends, all backend initializations failed.")}moveData(e,t){const s=this.state.tensorInfo.get(t),r=s.backend,a=this.readSync(t),o=r.refCount(t);r.disposeData(t,!0),s.backend=e,e.move(t,a,s.shape,s.dtype,o),this.shouldCheckForMemLeaks()&&this.state.numDataMovesStack[this.state.numDataMovesStack.length-1]++}tidy(e,t){let s=null;if(t==null){if(typeof e!="function")throw new Error("Please provide a function to tidy()");t=e}else{if(typeof e!="string"&&!(e instanceof String))throw new Error("When calling with two arguments, the first argument to tidy() must be a string");if(typeof t!="function")throw new Error("When calling with two arguments, the 2nd argument to tidy() must be a function");s=e}let r;return this.scopedRun(()=>this.startScope(s),()=>this.endScope(r),()=>(r=t(),r instanceof Promise&&console.error("Cannot return a Promise inside of tidy."),r))}scopedRun(e,t,s){e();try{const r=s();return t(),r}catch(r){throw t(),r}}nextTensorId(){return Ps.nextTensorId++}nextVariableId(){return Ps.nextVariableId++}clone(e){const t=A.runKernel(sa,{x:e}),s={x:e},r=o=>({x:()=>{const i="float32",c={x:o},u={dtype:i};return A.runKernel(zr,c,u)}}),a=[];return this.addTapeNode(this.state.activeScope.name,s,[t],r,a,{}),t}runKernel(e,t,s){if(this.backendName==null&&this.backend,!(br(e,this.backendName)!=null))throw new Error(`Kernel '${e}' not registered for backend '${this.backendName}'`);return this.runKernelFunc({kernelName:e,inputs:t,attrs:s})}shouldCheckForMemLeaks(){return this.ENV.getBool("IS_TEST")}checkKernelForMemLeak(e,t,s){const r=this.backend.numDataIds();let a=0;s.forEach(c=>{a+=c.dtype==="complex64"?3:1});const o=this.state.numDataMovesStack[this.state.numDataMovesStack.length-1],i=r-t-a-o;if(i>0)throw new Error(`Backend '${this.backendName}' has an internal memory leak (${i} data ids) after running '${e}'`)}runKernelFunc(e){let t,s=[];const r=this.isTapeOn(),a=this.state.numBytes,o=this.state.numTensors;this.shouldCheckForMemLeaks()&&this.state.numDataMovesStack.push(0);let i;this.backendName==null&&this.backend;let c;const u=vu(e)?e.kernelName:this.state.activeScope!=null?this.state.activeScope.name:"";if(vu(e)){const{kernelName:f,inputs:g,attrs:m}=e;this.backendName==null&&this.backend;const y=br(f,this.backendName);S(y!=null,()=>`Cannot find registered kernel '${f}' for backend '${this.backendName}'`),i=()=>{const x=this.backend.numDataIds();c=y.kernelFunc({inputs:g,attrs:m,backend:this.backend});const $=Array.isArray(c)?c:[c];this.shouldCheckForMemLeaks()&&this.checkKernelForMemLeak(f,x,$);const w=$.map(N=>N.rank!=null?N:this.makeTensorFromTensorInfo(N));if(r){const N=this.getTensorsForGradient(f,g,w);s=this.saveTensorsForBackwardMode(N)}return w}}else{const{forwardFunc:f}=e,g=m=>{r&&(s=m.map(y=>this.keep(this.clone(y))))};i=()=>{const m=this.backend.numDataIds();c=this.tidy(()=>f(this.backend,g));const y=Array.isArray(c)?c:[c];return this.shouldCheckForMemLeaks()&&this.checkKernelForMemLeak(u,m,y),y}}const{inputs:l,attrs:d}=e,p=vu(e)?null:e.backwardsFunc;let h;return this.scopedRun(()=>this.state.kernelDepth++,()=>this.state.kernelDepth--,()=>{!this.ENV.getBool("DEBUG")&&!this.state.profiling?t=i():(h=this.profiler.profileKernel(u,l,()=>i()),this.ENV.getBool("DEBUG")&&this.profiler.logKernelProfile(h),t=h.outputs)}),r&&this.addTapeNode(u,l,t,p,s,d),this.state.profiling&&this.state.activeProfile.kernels.push({name:u,bytesAdded:this.state.numBytes-a,totalBytesSnapshot:this.state.numBytes,tensorsAdded:this.state.numTensors-o,totalTensorsSnapshot:this.state.numTensors,inputShapes:Object.keys(l).map(f=>l[f]!=null?l[f].shape:null),outputShapes:t.map(f=>f.shape),kernelTimeMs:h.timeMs,extraInfo:h.extraInfo}),Array.isArray(c)?t:t[0]}saveTensorsForBackwardMode(e){return e.map(s=>this.keep(this.clone(s)))}getTensorsForGradient(e,t,s){const r=Lu(e);if(r!=null){const a=r.inputsToSave||[],o=r.outputsToSave||[];let i;r.saveAllInputs?(S(Array.isArray(t),()=>"saveAllInputs is true, expected inputs to be an array."),i=Object.keys(t).map(u=>t[u])):i=a.map(u=>t[u]);const c=s.filter((u,l)=>o[l]);return i.concat(c)}return[]}makeTensor(e,t,s,r){if(e==null)throw new Error("Values passed to engine.makeTensor() are null");s=s||"float32",r=r||this.backend;let a=e;s==="string"&&jt(e[0])&&(a=e.map(c=>Kt(c)));const o=r.write(a,t,s),i=new Fe(t,s,o,this.nextTensorId());if(this.trackTensor(i,r),s==="string"){const c=this.state.tensorInfo.get(o),u=Qh(a);this.state.numBytes+=u-c.bytes,c.bytes=u}return i}makeTensorFromDataId(e,t,s,r){s=s||"float32";const a={dataId:e,shape:t,dtype:s};return this.makeTensorFromTensorInfo(a,r)}makeTensorFromTensorInfo(e,t){const{dataId:s,shape:r,dtype:a}=e,o=new Fe(r,a,s,this.nextTensorId());return this.trackTensor(o,t),o}makeVariable(e,t=!0,s,r){s=s||this.nextVariableId().toString(),r!=null&&r!==e.dtype&&(e=e.cast(r));const a=new wr(e,t,s,this.nextTensorId());if(this.state.registeredVariables[a.name]!=null)throw new Error(`Variable with name ${a.name} was already registered`);return this.state.registeredVariables[a.name]=a,this.incRef(a,this.backend),a}trackTensor(e,t){this.state.numTensors++,e.dtype==="string"&&this.state.numStringTensors++;let s=0;e.dtype!=="complex64"&&e.dtype!=="string"&&(s=e.size*fr(e.dtype)),this.state.numBytes+=s,this.state.tensorInfo.has(e.dataId)||(this.state.numDataBuffers++,this.state.tensorInfo.set(e.dataId,{backend:t||this.backend,dtype:e.dtype,shape:e.shape,bytes:s})),e instanceof wr||this.track(e)}incRef(e,t){this.trackTensor(e,t),this.backend.incRef(e.dataId)}removeDataId(e,t){this.state.tensorInfo.has(e)&&this.state.tensorInfo.get(e).backend===t&&(this.state.tensorInfo.delete(e),this.state.numDataBuffers--)}disposeTensor(e){if(!this.state.tensorInfo.has(e.dataId))return;const t=this.state.tensorInfo.get(e.dataId);if(this.state.numTensors--,e.dtype==="string"&&(this.state.numStringTensors--,this.state.numBytes-=t.bytes),e.dtype!=="complex64"&&e.dtype!=="string"){const s=e.size*fr(e.dtype);this.state.numBytes-=s}t.backend.disposeData(e.dataId)&&this.removeDataId(e.dataId,t.backend)}disposeVariables(){for(const e in this.state.registeredVariables){const t=this.state.registeredVariables[e];this.disposeVariable(t)}}disposeVariable(e){this.disposeTensor(e),this.state.registeredVariables[e.name]!=null&&delete this.state.registeredVariables[e.name]}memory(){const e=this.backend.memory();return e.numTensors=this.state.numTensors,e.numDataBuffers=this.state.numDataBuffers,e.numBytes=this.state.numBytes,this.state.numStringTensors>0&&(e.unreliable=!0,e.reasons==null&&(e.reasons=[]),e.reasons.push("Memory usage by string tensors is approximate (2 bytes per character)")),e}async profile(e){this.state.profiling=!0;const t=this.state.numBytes,s=this.state.numTensors;this.state.activeProfile.kernels=[],this.state.activeProfile.result=await e(),this.state.profiling=!1,this.state.activeProfile.peakBytes=Math.max(...this.state.activeProfile.kernels.map(r=>r.totalBytesSnapshot)),this.state.activeProfile.newBytes=this.state.numBytes-t,this.state.activeProfile.newTensors=this.state.numTensors-s;for(const r of this.state.activeProfile.kernels)r.kernelTimeMs=await r.kernelTimeMs,r.extraInfo=await r.extraInfo;return this.state.activeProfile}isTapeOn(){return this.state.gradientDepth>0&&this.state.kernelDepth===0}addTapeNode(e,t,s,r,a,o){const i={id:this.state.nextTapeNodeId++,kernelName:e,inputs:t,outputs:s,saved:a},c=Lu(e);c!=null&&(r=c.gradFunc),r!=null&&(i.gradient=u=>(u=u.map((l,d)=>{if(l==null){const p=s[d],h=Ye(p.size,p.dtype);return this.makeTensor(h,p.shape,p.dtype)}return l}),r(u.length>1?u:u[0],a,o))),this.state.activeTape.push(i)}keep(e){return e.kept=!0,e}startTape(){this.state.gradientDepth===0&&(this.state.activeTape=[]),this.state.gradientDepth++}endTape(){this.state.gradientDepth--}startScope(e){const t={track:[],name:"unnamed scope",id:this.state.nextScopeId++};e&&(t.name=e),this.state.scopeStack.push(t),this.state.activeScope=t}endScope(e){const t=Pl(e),s=new Set(t.map(a=>a.id));for(let a=0;a<this.state.activeScope.track.length;a++){const o=this.state.activeScope.track[a];!o.kept&&!s.has(o.id)&&o.dispose()}const r=this.state.scopeStack.pop();this.state.activeScope=this.state.scopeStack.length===0?null:this.state.scopeStack[this.state.scopeStack.length-1],t.forEach(a=>{!a.kept&&a.scopeId===r.id&&this.track(a)})}gradients(e,t,s,r=!1){if(S(t.length>0,()=>"gradients() received an empty list of xs."),s!=null&&s.dtype!=="float32")throw new Error(`dy must have 'float32' dtype, but has '${s.dtype}'`);const a=this.scopedRun(()=>this.startTape(),()=>this.endTape(),()=>this.tidy("forward",e));S(a instanceof Fe,()=>"The result y returned by f() must be a tensor.");const o=D0(this.state.activeTape,t,a);if(!r&&o.length===0&&t.length>0)throw new Error("Cannot compute gradient of y=f(x) with respect to x. Make sure that the f you passed encloses all operations that lead from x to y.");return this.tidy("backward",()=>{const i={};i[a.id]=s??G0(a.shape),F0(i,o,u=>this.tidy(u),H0);const c=t.map(u=>i[u.id]);return this.state.gradientDepth===0&&(this.state.activeTape.forEach(u=>{for(const l of u.saved)l.dispose()}),this.state.activeTape=null),{value:a,grads:c}})}customGrad(e){return S(Dn(e),()=>"The f passed in customGrad(f) must be a function."),(...t)=>{S(t.every(i=>i instanceof Fe),()=>"The args passed in customGrad(f)(x1, x2,...) must all be tensors");let s;const r={};t.forEach((i,c)=>{r[c]=i});const a=(i,c)=>(s=e(...t,c),S(s.value instanceof Fe,()=>"The function f passed in customGrad(f) must return an object where `obj.value` is a tensor"),S(Dn(s.gradFunc),()=>"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function."),s.value),o=(i,c)=>{const u=s.gradFunc(i,c),l=Array.isArray(u)?u:[u];S(l.length===t.length,()=>"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function that returns the same number of tensors as inputs passed to f(...)."),S(l.every(p=>p instanceof Fe),()=>"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function that returns a list of only tensors.");const d={};return l.forEach((p,h)=>{d[h]=()=>p}),d};return this.runKernelFunc({forwardFunc:a,backwardsFunc:o,inputs:r})}}readSync(e){return this.state.tensorInfo.get(e).backend.readSync(e)}read(e){return this.state.tensorInfo.get(e).backend.read(e)}readToGPU(e,t){return this.state.tensorInfo.get(e).backend.readToGPU(e,t)}async time(e){const t=bt(),s=await this.backend.time(e);return s.wallMs=bt()-t,s}track(e){return this.state.activeScope!=null&&(e.scopeId=this.state.activeScope.id,this.state.activeScope.track.push(e)),e}get registeredVariables(){return this.state.registeredVariables}reset(){this.pendingBackendInitId++,this.state.dispose(),this.ENV.reset(),this.state=new Pp;for(const e in this.registry)this.disposeRegisteredKernels(e),this.registry[e].dispose(),delete this.registry[e];this.backendName=null,this.backendInstance=null,this.pendingBackendInit=null}}Ps.nextTensorId=0;Ps.nextVariableId=0;function G0(n){const e=Qo(M(n),"float32");return A.makeTensor(e,n,"float32")}function yf(){const n=sf();if(n._tfengine==null){const e=new nf(n);n._tfengine=new Ps(e)}return c0(n._tfengine.ENV),V0(()=>n._tfengine),n._tfengine}const A=yf();function H0(n,e){const t={a:n,b:e};return A.runKernel(qs,t)}function j0(){return typeof navigator<"u"&&navigator!=null}let Gu;function q0(n){Gu=n}function Ll(n){if(Gu!==void 0)return Gu;if(n||j0()){if(n||(n=navigator),n.product==="ReactNative")return!0;const e=n.userAgent||n.vendor||(typeof window<"u"?window.opera:"");if(!e){const t=n;return t.userAgentData&&t.userAgentData.mobile}return/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(e)||/1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(e.substr(0,4))}return!1}function Vl(){return typeof window<"u"&&window.document!=null||typeof WorkerGlobalScope<"u"}const K0=Object.freeze(Object.defineProperty({__proto__:null,isBrowser:Vl,isMobile:Ll,mockIsMobile:q0},Symbol.toStringTag,{value:"Module"}));const ht=L();ht.registerFlag("DEBUG",()=>!1,n=>{n&&console.warn("Debugging mode is ON. The output of every math call will be downloaded to CPU and checked for NaNs. This significantly impacts performance.")});ht.registerFlag("IS_BROWSER",()=>Vl());ht.registerFlag("IS_NODE",()=>typeof process<"u"&&typeof process.versions<"u"&&typeof process.versions.node<"u");ht.registerFlag("IS_CHROME",()=>typeof navigator<"u"&&navigator!=null&&navigator.userAgent!=null&&/Chrome/.test(navigator.userAgent)&&/Google Inc/.test(navigator.vendor));ht.registerFlag("IS_SAFARI",()=>typeof navigator<"u"&&navigator!=null&&navigator.userAgent!=null&&/Safari/.test(navigator.userAgent)&&/Apple/.test(navigator.vendor));ht.registerFlag("PROD",()=>!1);ht.registerFlag("TENSORLIKE_CHECK_SHAPE_CONSISTENCY",()=>ht.getBool("DEBUG"));ht.registerFlag("DEPRECATION_WARNINGS_ENABLED",()=>!0);ht.registerFlag("IS_TEST",()=>!1);ht.registerFlag("CHECK_COMPUTATION_FOR_ERRORS",()=>ht.getBool("DEBUG"));ht.registerFlag("WRAP_TO_IMAGEBITMAP",()=>!1);ht.registerFlag("CANVAS2D_WILL_READ_FREQUENTLY_FOR_GPU",()=>!1);ht.registerFlag("USE_SETTIMEOUTCUSTOM",()=>!1);function Qt(n,e){let t=n;if(Ge(n))return e==="string"?[]:[n.length];if(hf(n)){const r=n.channels||"RGBA";return[n.height,n.width*r.length]}else if(ff(n))return[n.buffer.size/(e==null?4:fr(e))];if(!Array.isArray(n))return[];const s=[];for(;Array.isArray(t)||Ge(t)&&e!=="string";)s.push(t.length),t=t[0];return Array.isArray(n)&&L().getBool("TENSORLIKE_CHECK_SHAPE_CONSISTENCY")&&xf(n,s,[]),s}function xf(n,e,t){if(t=t||[],!Array.isArray(n)&&!Ge(n)){S(e.length===0,()=>`Element arr[${t.join("][")}] is a primitive, but should be an array/TypedArray of ${e[0]} elements`);return}S(e.length>0,()=>`Element arr[${t.join("][")}] should be a primitive, but is an array of ${n.length} elements`),S(n.length===e[0],()=>`Element arr[${t.join("][")}] should have ${e[0]} elements, but has ${n.length} elements`);const s=e.slice(1);for(let r=0;r<n.length;++r)xf(n[r],s,t.concat(r))}function Lp(n,e,t,s){if(n!=="string_or_numeric"){if(n==null)throw new Error("Expected dtype cannot be null.");if(n!=="numeric"&&n!==e||n==="numeric"&&e==="string")throw new Error(`Argument '${t}' passed to '${s}' must be ${n} tensor, but got ${e} tensor`)}}function C(n,e,t,s="numeric"){if(n instanceof pf())return Lp(s,n.dtype,e,t),n;let r=ws(n);if(r!=="string"&&["bool","int32","float32"].indexOf(s)>=0&&(r=s),Lp(s,r,e,t),n==null||!Ge(n)&&!Array.isArray(n)&&typeof n!="number"&&typeof n!="boolean"&&typeof n!="string"){const c=n==null?"null":n.constructor.name;throw new Error(`Argument '${e}' passed to '${t}' must be a Tensor or TensorLike, but got '${c}'`)}const a=Qt(n,r);!Ge(n)&&!Array.isArray(n)&&(n=[n]);const i=r!=="string"?Wn(n,r):Yt(n,[],!0);return A.makeTensor(i,a,r)}function $r(n,e,t,s="numeric"){if(!Array.isArray(n))throw new Error(`Argument ${e} passed to ${t} must be a \`Tensor[]\` or \`TensorLike[]\``);return n.map((a,o)=>C(a,`${e}[${o}]`,t,s))}const Bl="__op";function _(n){const e=Object.keys(n);if(e.length!==1)throw new Error(`Please provide an object with a single key (operation name) mapping to a function. Got an object with ${e.length} keys.`);let t=e[0];const s=n[t];t.endsWith("_")&&(t=t.substring(0,t.length-1)),t=t+Bl;const r=(...a)=>{A.startScope(t);try{const o=s(...a);return Fn(o)&&console.error("Cannot return a Promise inside of tidy."),A.endScope(o),o}catch(o){throw A.endScope(null),o}};return Object.defineProperty(r,"name",{value:t,configurable:!0}),r}function X0(n,e){const t=C(n,"real","complex"),s=C(e,"imag","complex");Qe(t.shape,s.shape,`real and imag shapes, ${t.shape} and ${s.shape}, must match in call to tf.complex().`);const r={real:t,imag:s};return A.runKernel(li,r)}const fn=_({complex_:X0});function zn(n,e,t,s){if(s==null)s=ws(n);else if(s==="complex64")throw new Error("Cannot construct a complex64 tensor directly. Please use tf.complex(real, imag).");if(ff(n)||hf(n)){if(s!=="float32"&&s!=="int32")throw new Error(`Creating tensor from GPU data only supports 'float32'|'int32' dtype, while the dtype is ${s}.`);return A.backend.createTensorFromGPUData(n,e||t,s)}if(!Ge(n)&&!Array.isArray(n)&&typeof n!="number"&&typeof n!="boolean"&&typeof n!="string")throw new Error("values passed to tensor(values) must be a number/boolean/string or an array of numbers/booleans/strings, or a TypedArray");if(e!=null){Nt(e);const r=M(e),a=M(t);S(r===a,()=>`Based on the provided shape, [${e}], the tensor should have ${r} values but has ${a}`);for(let o=0;o<t.length;++o){const i=t[o],c=o===t.length-1?i!==M(e.slice(o)):!0;S(t[o]===e[o]||!c,()=>`Error creating a new Tensor. Inferred shape (${t}) does not match the provided shape (${e}). `)}}return!Ge(n)&&!Array.isArray(n)&&(n=[n]),e=e||t,n=s!=="string"?Wn(n,s):Yt(n,[],!0),A.makeTensor(n,e,s)}function zt(n,e,t){const s=Qt(n,t);return zn(n,e,s,t)}const us={float32:4,float16:2,int32:4,uint16:2,uint8:1,bool:1,complex64:8};class Ht{static join(e){return new Ht(e).slice()}constructor(e){if(this.shards=[],this.previousShardIndex=0,e==null||(e instanceof Array||(e=[e]),e=e.map(s=>Ge(s)?s.buffer:s),e.length===0))return;this.bufferUniformSize=e[0].byteLength;let t=0;for(let s=0;s<e.length;s++){const r=e[s];s!==e.length-1&&r.byteLength!==this.bufferUniformSize&&(this.bufferUniformSize=void 0);const a=t+r.byteLength;this.shards.push({buffer:r,start:t,end:a}),t=a}this.shards.length===0&&(this.byteLength=0),this.byteLength=this.shards[this.shards.length-1].end}slice(e=0,t=this.byteLength){if(this.shards.length===0)return new ArrayBuffer(0);if(e=isNaN(Number(e))?0:e,t=isNaN(Number(t))?0:t,e=Math.max(0,e),t=Math.min(this.byteLength,t),t<=e)return new ArrayBuffer(0);const s=this.findShardForByte(e);if(s===-1)throw new Error(`Could not find start shard for byte ${e}`);const r=t-e,a=new ArrayBuffer(r),o=new Uint8Array(a);let i=0;for(let c=s;c<this.shards.length;c++){const u=this.shards[c],d=e+i-u.start,p=i,f=Math.min(t,u.end)-u.start,g=new Uint8Array(u.buffer,d,f-d);if(o.set(g,p),i+=g.length,t<u.end)break}return a}findShardForByte(e){if(this.shards.length===0||e<0||e>=this.byteLength)return-1;if(this.bufferUniformSize!=null)return this.previousShardIndex=Math.floor(e/this.bufferUniformSize),this.previousShardIndex;function t(r){return e<r.start?-1:e>=r.end?1:0}if(t(this.shards[this.previousShardIndex])===0)return this.previousShardIndex;const s=Y0(this.shards,t);return s===-1?-1:(this.previousShardIndex=s,this.previousShardIndex)}}function Y0(n,e){let t=0,s=n.length;for(;t<=s;){const r=Math.floor((s-t)/2)+t,a=e(n[r]);if(a===0)return r;a<0?s=r:t=r+1}return-1}function Q0(){L().set("PROD",!0)}function Z0(){L().set("DEBUG",!0)}function J0(){L().set("DEPRECATION_WARNINGS_ENABLED",!1),console.warn("TensorFlow.js deprecation warnings have been disabled.")}function e1(n){L().getBool("DEPRECATION_WARNINGS_ENABLED")&&console.warn(n+" You can disable deprecation warnings with tf.disableDeprecationWarnings().")}function t1(){A.disposeVariables()}function Lt(){return A}function n1(){return A.memory()}function s1(n){return A.profile(n)}function me(n,e){return A.tidy(n,e)}function ut(n){Pl(n).forEach(t=>t.dispose())}function Mt(n){return A.keep(n)}function r1(n){return A.time(n)}function Hu(n){return A.setBackend(n)}function bf(){return A.ready()}function wf(){return A.backendName}function a1(n){A.removeBackend(n)}function o1(n){return A.findBackend(n)}function i1(n){return A.findBackendFactory(n)}function Ml(n,e,t=1){return A.registerBackend(n,e,t)}function $f(){return A.backend}function c1(n,e){L().setPlatform(n,e)}const Pn=4;async function u1(n,e){const t=[],s=[],r=Array.isArray(n)?n.map(o=>o.name):Object.keys(n);for(let o=0;o<r.length;++o){const i=r[o],c=Array.isArray(n)?n[o].tensor:n[i];if(c.dtype!=="float32"&&c.dtype!=="int32"&&c.dtype!=="bool"&&c.dtype!=="string"&&c.dtype!=="complex64")throw new Error(`Unsupported dtype in weight '${i}': ${c.dtype}`);const u={name:i,shape:c.shape,dtype:c.dtype};if(c.dtype==="string"){const l=new Promise(async d=>{const p=await c.bytes(),h=p.reduce((m,y)=>m+y.length,0)+Pn*p.length,f=new Uint8Array(h);let g=0;for(let m=0;m<p.length;m++){const y=p[m],x=new Uint8Array(new Uint32Array([y.length]).buffer);f.set(x,g),g+=Pn,f.set(y,g),g+=y.length}d(f)});s.push(l)}else s.push(c.data());e!=null&&(u.group=e),t.push(u)}const a=await Promise.all(s);return{data:p1(a),specs:t}}function vf(n,e){const t=new Ht(n),s={};let r=0;for(const a of e){const o=l1(a,(i,c)=>t.slice(r+i,r+c));s[a.name]=Nf(a,t.slice(r,r+o)),r+=o}return s}function l1(n,e){const t=M(n.shape);let s;if("quantization"in n){const r=n.quantization;s=us[r.dtype]}else if(n.dtype==="string"){let r=0;for(let a=0;a<t;a++)r+=Pn+new Uint32Array(e(r,r+Pn))[0];return r}else s=us[n.dtype];return t*s}async function d1(n,e){const t=M(n.shape);let s;if("quantization"in n){const r=n.quantization;s=us[r.dtype]}else if(n.dtype==="string"){let r=0;for(let a=0;a<t;a++)r+=Pn+new Uint32Array(await e(r,r+Pn))[0];return r}else s=us[n.dtype];return t*s}function Nf(n,e){const t=n.name,s=n.dtype,r=n.shape,a=M(r);let o,i=0;if("quantization"in n){const c=n.quantization;if(c.dtype==="uint8"||c.dtype==="uint16"){if(!("min"in c&&"scale"in c))throw new Error(`Weight ${n.name} with quantization ${c.dtype} doesn't have corresponding metadata min and scale.`)}else if(c.dtype==="float16"){if(s!=="float32")throw new Error(`Weight ${n.name} is quantized with ${c.dtype} which only supports weights of type float32 not ${s}.`)}else throw new Error(`Weight ${n.name} has unknown quantization dtype ${c.dtype}. Supported quantization dtypes are: 'uint8', 'uint16', and 'float16'.`);const u=us[c.dtype],l=c.dtype==="uint8"?new Uint8Array(e):new Uint16Array(e);if(s==="float32")if(c.dtype==="uint8"||c.dtype==="uint16"){o=new Float32Array(l.length);for(let d=0;d<l.length;d++){const p=l[d];o[d]=p*c.scale+c.min}}else if(c.dtype==="float16")o=b1()(l);else throw new Error(`Unsupported quantization type ${c.dtype} for weight type float32.`);else if(s==="int32"){if(c.dtype!=="uint8"&&c.dtype!=="uint16")throw new Error(`Unsupported quantization type ${c.dtype} for weight type int32.`);o=new Int32Array(l.length);for(let d=0;d<l.length;d++){const p=l[d];o[d]=Math.round(p*c.scale+c.min)}}else throw new Error(`Unsupported dtype in weight '${t}': ${s}`);i+=a*u}else if(s==="string"){const c=M(n.shape);o=[];for(let u=0;u<c;u++){const l=new Uint32Array(e.slice(i,i+Pn))[0];i+=Pn;const d=new Uint8Array(e.slice(i,i+l));o.push(d),i+=l}}else{const c=us[s];if(s==="float32")o=new Float32Array(e);else if(s==="int32")o=new Int32Array(e);else if(s==="bool")o=new Uint8Array(e);else if(s==="complex64"){o=new Float32Array(e);const u=new Float32Array(o.length/2),l=new Float32Array(o.length/2);for(let f=0;f<u.length;f++)u[f]=o[f*2],l[f]=o[f*2+1];const d=zt(u,r,"float32"),p=zt(l,r,"float32"),h=fn(d,p);return d.dispose(),p.dispose(),h}else throw new Error(`Unsupported dtype in weight '${t}': ${s}`);i+=a*c}return zt(o,r,s)}async function Vp(n,e,t){let s=new Uint8Array(e);for(;s.byteLength<t;){const{done:r,value:a}=await n.read();if(r&&a==null){const i=t-s.byteLength;throw new Error(`Reader is done but ${i} bytes are still expected`)}const o=new Uint8Array(s.length+a.byteLength);o.set(s,0),o.set(new Uint8Array(a),s.length),s=o}return s.buffer}async function Cf(n,e){const t={},s=n.getReader();let r=new ArrayBuffer(0);for(const a of e){const o=await d1(a,async(u,l)=>(r=await Vp(s,r,l),r.slice(u,l)));r=await Vp(s,r,o);const i=r.slice(0,o);r=r.slice(o);const c=Nf(a,i);if(t[a.name]=c,wf()==="webgpu"){const u=$f();"uploadToGPU"in u&&M(c.shape)>=L().get("WEBGPU_CPU_HANDOFF_SIZE_THRESHOLD")&&u.uploadToGPU(c.dataId)}}return t}function p1(n){if(n===null)throw new Error(`Invalid input value: ${JSON.stringify(n)}`);let e=0;const t=[];n.forEach(a=>{if(e+=a.byteLength,t.push(a.byteLength===a.buffer.byteLength?a:new a.constructor(a)),!(a instanceof Float32Array||a instanceof Int32Array||a instanceof Uint8Array))throw new Error(`Unsupported TypedArray subtype: ${a.constructor.name}`)});const s=new Uint8Array(e);let r=0;return t.forEach(a=>{s.set(new Uint8Array(a.buffer),r),r+=a.byteLength}),s.buffer}const Wl=typeof Buffer<"u"&&(typeof Blob>"u"||typeof atob>"u"||typeof btoa>"u");function Bp(n){return Wl?Buffer.byteLength(n,"utf8"):new Blob([n]).size}function h1(n){if(Wl)return Buffer.from(n).toString("base64");const e=new Uint8Array(n);let t="";for(let s=0,r=e.length;s<r;s++)t+=String.fromCharCode(e[s]);return btoa(t)}function f1(n){if(Wl){const s=Buffer.from(n,"base64");return s.buffer.slice(s.byteOffset,s.byteOffset+s.byteLength)}const e=atob(n),t=new Uint8Array(e.length);for(let s=0;s<e.length;++s)t.set([e.charCodeAt(s)],s);return t.buffer}function m1(n){return Ht.join(n)}function Mp(n){for(n=n.trim();n.endsWith("/");)n=n.slice(0,n.length-1);const t=n.split("/");return t[t.length-1]}function Sf(n,e){const t={modelTopology:n.modelTopology,format:n.format,generatedBy:n.generatedBy,convertedBy:n.convertedBy,weightsManifest:e};return n.signature!=null&&(t.signature=n.signature),n.userDefinedMetadata!=null&&(t.userDefinedMetadata=n.userDefinedMetadata),n.modelInitializer!=null&&(t.modelInitializer=n.modelInitializer),n.initializerSignature!=null&&(t.initializerSignature=n.initializerSignature),n.trainingConfig!=null&&(t.trainingConfig=n.trainingConfig),t}function zl(n,e,t){const s={modelTopology:n.modelTopology,format:n.format,generatedBy:n.generatedBy,convertedBy:n.convertedBy};if(n.trainingConfig!=null&&(s.trainingConfig=n.trainingConfig),n.weightsManifest!=null){if(!e)throw new Error("modelJSON has weightsManifest but weightSpecs is null");if(!t)throw new Error("modelJSON has weightsManifest but weightData is null");s.weightSpecs=e,s.weightData=t}return n.signature!=null&&(s.signature=n.signature),n.userDefinedMetadata!=null&&(s.userDefinedMetadata=n.userDefinedMetadata),n.modelInitializer!=null&&(s.modelInitializer=n.modelInitializer),n.initializerSignature!=null&&(s.initializerSignature=n.initializerSignature),s}async function Ul(n,e){let t,s;return n.weightsManifest!=null&&([t,s]=await e(n.weightsManifest)),zl(n,t,s)}function Ma(n){if(n.modelTopology instanceof ArrayBuffer)throw new Error("Expected JSON model topology, received ArrayBuffer.");return{dateSaved:new Date,modelTopologyType:"JSON",modelTopologyBytes:n.modelTopology==null?0:Bp(JSON.stringify(n.modelTopology)),weightSpecsBytes:n.weightSpecs==null?0:Bp(JSON.stringify(n.weightSpecs)),weightDataBytes:n.weightData==null?0:new Ht(n.weightData).byteLength}}function Ao(n){const e=[];for(const t of n)e.push(...t.weights);return e}function g1(){const n=t=>{let s=t<<13,r=0;for(;(s&8388608)===0;)r-=8388608,s<<=1;return s&=-8388609,r+=947912704,s|r},e=new Uint32Array(2048);e[0]=0;for(let t=1;t<1024;t++)e[t]=n(t);for(let t=1024;t<2048;t++)e[t]=939524096+(t-1024<<13);return e}function y1(){const n=new Uint32Array(64);n[0]=0,n[31]=1199570944,n[32]=2147483648,n[63]=3347054592;for(let e=1;e<31;e++)n[e]=e<<23;for(let e=33;e<63;e++)n[e]=2147483648+(e-32<<23);return n}function x1(){const n=new Uint32Array(64);for(let e=0;e<64;e++)n[e]=1024;return n[0]=n[32]=0,n}function b1(){const n=g1(),e=y1(),t=x1();return s=>{const r=new ArrayBuffer(4*s.length),a=new Uint32Array(r);for(let o=0;o<s.length;o++){const i=s[o],c=n[t[i>>10]+(i&1023)]+e[i>>10];a[o]=c}return new Float32Array(r)}}class Ae{constructor(){this.saveRouters=[],this.loadRouters=[]}static getInstance(){return Ae.instance==null&&(Ae.instance=new Ae),Ae.instance}static registerSaveRouter(e){Ae.getInstance().saveRouters.push(e)}static registerLoadRouter(e){Ae.getInstance().loadRouters.push(e)}static getSaveHandlers(e){return Ae.getHandlers(e,"save")}static getLoadHandlers(e,t){return Ae.getHandlers(e,"load",t)}static getHandlers(e,t,s){const r=[];return(t==="load"?Ae.getInstance().loadRouters:Ae.getInstance().saveRouters).forEach(o=>{const i=o(e,s);i!==null&&r.push(i)}),r}}const w1=n=>Ae.registerSaveRouter(n),$1=n=>Ae.registerLoadRouter(n),v1=n=>Ae.getSaveHandlers(n),N1=(n,e)=>Ae.getLoadHandlers(n,e);const ju="tensorflowjs",qu=1,ss="models_store",En="model_info_store";function If(){if(!L().getBool("IS_BROWSER"))throw new Error("Failed to obtain IndexedDB factory because the current environmentis not a web browser.");const n=typeof window>"u"?self:window,e=n.indexedDB||n.mozIndexedDB||n.webkitIndexedDB||n.msIndexedDB||n.shimIndexedDB;if(e==null)throw new Error("The current browser does not appear to support IndexedDB.");return e}function Ku(n){const e=n.result;e.createObjectStore(ss,{keyPath:"modelPath"}),e.createObjectStore(En,{keyPath:"modelPath"})}class ls{constructor(e){if(this.indexedDB=If(),e==null||!e)throw new Error("For IndexedDB, modelPath must not be null, undefined or empty.");this.modelPath=e}async save(e){if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserLocalStorage.save() does not support saving model topology in binary formats yet.");return this.databaseAction(this.modelPath,e)}async load(){return this.databaseAction(this.modelPath)}databaseAction(e,t){return new Promise((s,r)=>{const a=this.indexedDB.open(ju,qu);a.onupgradeneeded=()=>Ku(a),a.onsuccess=()=>{const o=a.result;if(t==null){const i=o.transaction(ss,"readonly"),u=i.objectStore(ss).get(this.modelPath);u.onsuccess=()=>{if(u.result==null)return o.close(),r(new Error(`Cannot find model with path '${this.modelPath}' in IndexedDB.`));s(u.result.modelArtifacts)},u.onerror=l=>(o.close(),r(u.error)),i.oncomplete=()=>o.close()}else{t.weightData=Ht.join(t.weightData);const i=Ma(t),c=o.transaction(En,"readwrite");let u=c.objectStore(En),l;try{l=u.put({modelPath:this.modelPath,modelArtifactsInfo:i})}catch(p){return r(p)}let d;l.onsuccess=()=>{d=o.transaction(ss,"readwrite");const p=d.objectStore(ss);let h;try{h=p.put({modelPath:this.modelPath,modelArtifacts:t,modelArtifactsInfo:i})}catch(f){return r(f)}h.onsuccess=()=>s({modelArtifactsInfo:i}),h.onerror=f=>{u=c.objectStore(En);const g=u.delete(this.modelPath);g.onsuccess=()=>(o.close(),r(h.error)),g.onerror=m=>(o.close(),r(h.error))}},l.onerror=p=>(o.close(),r(l.error)),c.oncomplete=()=>{d==null?o.close():d.oncomplete=()=>o.close()}}},a.onerror=o=>r(a.error)})}}ls.URL_SCHEME="indexeddb://";const Tf=n=>L().getBool("IS_BROWSER")&&!Array.isArray(n)&&n.startsWith(ls.URL_SCHEME)?C1(n.slice(ls.URL_SCHEME.length)):null;Ae.registerSaveRouter(Tf);Ae.registerLoadRouter(Tf);function C1(n){return new ls(n)}function S1(n){return n.startsWith(ls.URL_SCHEME)?n.slice(ls.URL_SCHEME.length):n}class I1{constructor(){this.indexedDB=If()}async listModels(){return new Promise((e,t)=>{const s=this.indexedDB.open(ju,qu);s.onupgradeneeded=()=>Ku(s),s.onsuccess=()=>{const r=s.result,a=r.transaction(En,"readonly"),i=a.objectStore(En).getAll();i.onsuccess=()=>{const c={};for(const u of i.result)c[u.modelPath]=u.modelArtifactsInfo;e(c)},i.onerror=c=>(r.close(),t(i.error)),a.oncomplete=()=>r.close()},s.onerror=r=>t(s.error)})}async removeModel(e){return e=S1(e),new Promise((t,s)=>{const r=this.indexedDB.open(ju,qu);r.onupgradeneeded=()=>Ku(r),r.onsuccess=()=>{const a=r.result,o=a.transaction(En,"readwrite"),i=o.objectStore(En),c=i.get(e);let u;c.onsuccess=()=>{if(c.result==null)return a.close(),s(new Error(`Cannot find model with path '${e}' in IndexedDB.`));{const l=i.delete(e),d=()=>{u=a.transaction(ss,"readwrite");const h=u.objectStore(ss).delete(e);h.onsuccess=()=>t(c.result.modelArtifactsInfo),h.onerror=f=>s(c.error)};l.onsuccess=d,l.onerror=p=>(d(),a.close(),s(c.error))}},c.onerror=l=>(a.close(),s(c.error)),o.oncomplete=()=>{u==null?a.close():u.oncomplete=()=>a.close()}},r.onerror=a=>s(r.error)})}}const ln="/",ks="tensorflowjs_models",kf="info",T1="model_topology",k1="weight_specs",E1="weight_data",R1="model_metadata";function Ef(n){return{info:[ks,n,kf].join(ln),topology:[ks,n,T1].join(ln),weightSpecs:[ks,n,k1].join(ln),weightData:[ks,n,E1].join(ln),modelMetadata:[ks,n,R1].join(ln)}}function Rf(n){for(const e of Object.values(n))window.localStorage.removeItem(e)}function _1(n){const e=n.split(ln);if(e.length<3)throw new Error(`Invalid key format: ${n}`);return e.slice(1,e.length-1).join(ln)}function A1(n){return n.startsWith(ds.URL_SCHEME)?n.slice(ds.URL_SCHEME.length):n}class ds{constructor(e){if(!L().getBool("IS_BROWSER")||typeof window>"u"||typeof window.localStorage>"u")throw new Error("The current environment does not support local storage.");if(this.LS=window.localStorage,e==null||!e)throw new Error("For local storage, modelPath must not be null, undefined or empty.");this.modelPath=e,this.keys=Ef(this.modelPath)}async save(e){if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserLocalStorage.save() does not support saving model topology in binary formats yet.");{const t=JSON.stringify(e.modelTopology),s=JSON.stringify(e.weightSpecs),r=Ma(e),a=Ht.join(e.weightData);try{this.LS.setItem(this.keys.info,JSON.stringify(r)),this.LS.setItem(this.keys.topology,t),this.LS.setItem(this.keys.weightSpecs,s),this.LS.setItem(this.keys.weightData,h1(a));const o={format:e.format,generatedBy:e.generatedBy,convertedBy:e.convertedBy,signature:e.signature!=null?e.signature:void 0,userDefinedMetadata:e.userDefinedMetadata!=null?e.userDefinedMetadata:void 0,modelInitializer:e.modelInitializer!=null?e.modelInitializer:void 0,initializerSignature:e.initializerSignature!=null?e.initializerSignature:void 0,trainingConfig:e.trainingConfig!=null?e.trainingConfig:void 0};return this.LS.setItem(this.keys.modelMetadata,JSON.stringify(o)),{modelArtifactsInfo:r}}catch{throw Rf(this.keys),new Error(`Failed to save model '${this.modelPath}' to local storage: size quota being exceeded is a possible cause of this failure: modelTopologyBytes=${r.modelTopologyBytes}, weightSpecsBytes=${r.weightSpecsBytes}, weightDataBytes=${r.weightDataBytes}.`)}}}async load(){const e=JSON.parse(this.LS.getItem(this.keys.info));if(e==null)throw new Error(`In local storage, there is no model with name '${this.modelPath}'`);if(e.modelTopologyType!=="JSON")throw new Error("BrowserLocalStorage does not support loading non-JSON model topology yet.");const t={},s=JSON.parse(this.LS.getItem(this.keys.topology));if(s==null)throw new Error(`In local storage, the topology of model '${this.modelPath}' is missing.`);t.modelTopology=s;const r=JSON.parse(this.LS.getItem(this.keys.weightSpecs));if(r==null)throw new Error(`In local storage, the weight specs of model '${this.modelPath}' are missing.`);t.weightSpecs=r;const a=this.LS.getItem(this.keys.modelMetadata);if(a!=null){const i=JSON.parse(a);t.format=i.format,t.generatedBy=i.generatedBy,t.convertedBy=i.convertedBy,i.signature!=null&&(t.signature=i.signature),i.userDefinedMetadata!=null&&(t.userDefinedMetadata=i.userDefinedMetadata),i.modelInitializer!=null&&(t.modelInitializer=i.modelInitializer),i.initializerSignature!=null&&(t.initializerSignature=i.initializerSignature),i.trainingConfig!=null&&(t.trainingConfig=i.trainingConfig)}const o=this.LS.getItem(this.keys.weightData);if(o==null)throw new Error(`In local storage, the binary weight values of model '${this.modelPath}' are missing.`);return t.weightData=f1(o),t}}ds.URL_SCHEME="localstorage://";const _f=n=>L().getBool("IS_BROWSER")&&!Array.isArray(n)&&n.startsWith(ds.URL_SCHEME)?O1(n.slice(ds.URL_SCHEME.length)):null;Ae.registerSaveRouter(_f);Ae.registerLoadRouter(_f);function O1(n){return new ds(n)}class D1{constructor(){S(L().getBool("IS_BROWSER"),()=>"Current environment is not a web browser"),S(typeof window>"u"||typeof window.localStorage<"u",()=>"Current browser does not appear to support localStorage"),this.LS=window.localStorage}async listModels(){const e={},t=ks+ln,s=ln+kf;for(let r=0;r<this.LS.length;++r){const a=this.LS.key(r);if(a.startsWith(t)&&a.endsWith(s)){const o=_1(a);e[o]=JSON.parse(this.LS.getItem(a))}}return e}async removeModel(e){e=A1(e);const t=Ef(e);if(this.LS.getItem(t.info)==null)throw new Error(`Cannot find model at path '${e}'`);const s=JSON.parse(this.LS.getItem(t.info));return Rf(t),s}}const Rs="://";class at{constructor(){this.managers={}}static getInstance(){return at.instance==null&&(at.instance=new at),at.instance}static registerManager(e,t){S(e!=null,()=>"scheme must not be undefined or null."),e.endsWith(Rs)&&(e=e.slice(0,e.indexOf(Rs))),S(e.length>0,()=>"scheme must not be an empty string.");const s=at.getInstance();S(s.managers[e]==null,()=>`A model store manager is already registered for scheme '${e}'.`),s.managers[e]=t}static getManager(e){const t=at.getInstance().managers[e];if(t==null)throw new Error(`Cannot find model manager for scheme '${e}'`);return t}static getSchemes(){return Object.keys(at.getInstance().managers)}}function xo(n){if(n.indexOf(Rs)===-1)throw new Error(`The url string provided does not contain a scheme. Supported schemes are: ${at.getSchemes().join(",")}`);return{scheme:n.split(Rs)[0],path:n.split(Rs)[1]}}async function Af(n,e,t=!1){S(n!==e,()=>`Old path and new path are the same: '${n}'`);const s=Ae.getLoadHandlers(n);S(s.length>0,()=>`Copying failed because no load handler is found for source URL ${n}.`),S(s.length<2,()=>`Copying failed because more than one (${s.length}) load handlers for source URL ${n}.`);const r=s[0],a=Ae.getSaveHandlers(e);S(a.length>0,()=>`Copying failed because no save handler is found for destination URL ${e}.`),S(a.length<2,()=>`Copying failed because more than one (${s.length}) save handlers for destination URL ${e}.`);const o=a[0],i=xo(n).scheme,c=xo(n).path,u=i===xo(n).scheme,l=await r.load();t&&u&&await at.getManager(i).removeModel(c);const d=await o.save(l);return t&&!u&&await at.getManager(i).removeModel(c),d.modelArtifactsInfo}async function F1(){const n=at.getSchemes(),e={};for(const t of n){const s=await at.getManager(t).listModels();for(const r in s){const a=t+Rs+r;e[a]=s[r]}}return e}async function P1(n){const e=xo(n);return at.getManager(e.scheme).removeModel(e.path)}async function L1(n,e){return Af(n,e,!1)}async function V1(n,e){return Af(n,e,!0)}class B1{constructor(){this.messageName="setTimeoutCustom",this.functionRefs=[],this.handledMessageCount=0,this.hasEventListener=!1}fetch(e,t){return fetch(e,t)}now(){return performance.now()}encode(e,t){if(t!=="utf-8"&&t!=="utf8")throw new Error(`Browser's encoder only supports utf-8, but got ${t}`);return this.textEncoder==null&&(this.textEncoder=new TextEncoder),this.textEncoder.encode(e)}decode(e,t){return new TextDecoder(t).decode(e)}setTimeoutCustom(e,t){if(typeof window>"u"||!L().getBool("USE_SETTIMEOUTCUSTOM")){setTimeout(e,t);return}this.functionRefs.push(e),setTimeout(()=>{window.postMessage({name:this.messageName,index:this.functionRefs.length-1},"*")},t),this.hasEventListener||(this.hasEventListener=!0,window.addEventListener("message",s=>{if(s.source===window&&s.data.name===this.messageName){s.stopPropagation();const r=this.functionRefs[s.data.index];r(),this.handledMessageCount++,this.handledMessageCount===this.functionRefs.length&&(this.functionRefs=[],this.handledMessageCount=0)}},!0))}isTypedArray(e){return rf(e)}}if(L().get("IS_BROWSER")){L().setPlatform("browser",new B1);try{at.registerManager(ds.URL_SCHEME,new D1)}catch{}try{at.registerManager(ls.URL_SCHEME,new I1)}catch{}}const M1={importFetch:()=>require("node-fetch")};let Nu;class W1{constructor(){this.util=require("util"),this.textEncoder=new this.util.TextEncoder}fetch(e,t){return L().global.fetch!=null?L().global.fetch(e,t):(Nu==null&&(Nu=M1.importFetch()),Nu(e,t))}now(){const e=process.hrtime();return e[0]*1e3+e[1]/1e6}encode(e,t){if(t!=="utf-8"&&t!=="utf8")throw new Error(`Node built-in encoder only supports utf-8, but got ${t}`);return this.textEncoder.encode(e)}decode(e,t){return e.length===0?"":new this.util.TextDecoder(t).decode(e)}isTypedArray(e){return this.util.types.isFloat32Array(e)||this.util.types.isInt32Array(e)||this.util.types.isUint8Array(e)||this.util.types.isUint8ClampedArray(e)}}L().get("IS_NODE")&&!L().get("IS_BROWSER")&&L().setPlatform("node",new W1);function ie(n,e="float32",t){return e=e||"float32",Nt(n),new Me(n,e,t)}function z1(n,e){const t=C(n,"x","cast");if(!Yh(e))throw new Error(`Failed to cast to unknown dtype ${e}`);if(e==="string"&&t.dtype!=="string"||e!=="string"&&t.dtype==="string")throw new Error("Only strings can be casted to strings");const s={x:t},r={dtype:e};return A.runKernel(zr,s,r)}const ke=_({cast_:z1});function U1(n){const t={x:C(n,"x","clone","string_or_numeric")};return A.runKernel(sa,t)}const dn=_({clone_:U1});function Gl(n,e=!1){console.log(n.toString(e))}yf();const G1={buffer:ie,cast:ke,clone:dn,print:Gl};B0(G1);function H1(n,e){let t=C(n,"a","add"),s=C(e,"b","add");[t,s]=Oe(t,s);const r={a:t,b:s};return A.runKernel(qs,r)}const oe=_({add_:H1});function j1(n,e){let t=C(n,"a","floorDiv"),s=C(e,"b","floorDiv");[t,s]=Oe(t,s);const r={a:t,b:s};return A.runKernel(ea,r)}const Hl=_({floorDiv_:j1});function q1(n,e){let t=C(n,"a","div"),s=C(e,"b","div");if([t,s]=Oe(t,s),t.dtype==="int32"&&s.dtype==="int32")return Hl(t,s);const r={a:t,b:s},a={};return A.runKernel(qr,r,a)}const Te=_({div_:q1});function K1(n,e){let t=C(n,"a","mul"),s=C(e,"b","mul");[t,s]=Oe(t,s);const r={a:t,b:s};return A.runKernel(ya,r)}const Q=_({mul_:K1});function X1(n){const e=C(n,"x","abs");if(e.dtype==="complex64"){const t={x:e};return A.runKernel(di,t)}else{const t={x:e};return A.runKernel(Zo,t)}}const xt=_({abs_:X1});function Y1(n){const t={x:C(n,"x","acos")};return A.runKernel(Dr,t)}const Of=_({acos_:Y1});function Q1(n){const t={x:C(n,"x","acosh")};return A.runKernel(Fr,t)}const Df=_({acosh_:Q1});function Z1(n){S(Array.isArray(n),()=>"The argument passed to tf.addN() must be a list of tensors"),S(n.length>=1,()=>`Must pass at least one tensor to tf.addN(), but got ${n.length}`);const e=n.map((r,a)=>C(r,`tensors${a}`,"addN")),t=e[0];e.forEach(r=>{if(r.dtype!==t.dtype)throw new Error("All tensors passed to tf.addN() must have the same dtype")}),e.forEach(r=>{if(!we(r.shape,t.shape))throw new Error("All tensors passed to tf.addN() must have the same shape")});const s=e;return A.runKernel(Jo,s)}const Ff=_({addN_:Z1});function J1(n,e=null,t=!1){const r={x:C(n,"x","all","bool")},a={axis:e,keepDims:t};return A.runKernel(ei,r,a)}const Pf=_({all_:J1});function ew(n,e=null,t=!1){const r={x:C(n,"x","any","bool")},a={axis:e,keepDims:t};return A.runKernel(ti,r,a)}const Lf=_({any_:ew});function tw(n,e=0){const s={x:C(n,"x","argMax")},r={axis:e};return A.runKernel(ni,s,r)}const Vf=_({argMax_:tw});function nw(n,e=0){const s={x:C(n,"x","argMin")},r={axis:e};return A.runKernel(si,s,r)}const Bf=_({argMin_:nw});function sw(n){const t={x:C(n,"x","asin")};return A.runKernel(Pr,t)}const Mf=_({asin_:sw});function rw(n){const t={x:C(n,"x","asinh")};return A.runKernel(Lr,t)}const Wf=_({asinh_:rw});function aw(n){const t={x:C(n,"x","atan")};return A.runKernel(Vr,t)}const zf=_({atan_:aw});function ow(n,e){let t=C(n,"a","atan2"),s=C(e,"b","atan2");[t,s]=Oe(t,s);const r={a:t,b:s};return A.runKernel(Mr,r)}const Uf=_({atan2_:ow});function iw(n){const t={x:C(n,"x","atanh")};return A.runKernel(Br,t)}const Gf=_({atanh_:iw});function Wa(n,e,t,s,r="NHWC",a){const o=n[3],i=[...e,o],c=wn(r);return je(n,i,t,a,s,null,null,c)}function Ot(n,e,t,s,r,a,o="channelsLast"){const[i,c]=vr(e);let u;if(o==="channelsLast")u=[i,c,n[3],n[3]];else if(o==="channelsFirst")u=[i,c,n[1],n[1]];else throw new Error(`Unknown dataFormat ${o}`);return je(n,u,t,s,r,a,!1,o)}function bn(n,e,t,s,r,a,o="NDHWC"){const[i,c,u]=Xu(e);let l,d;if(o==="NDHWC")d="channelsLast",l=[i,c,u,n[4],n[4]];else if(o==="NCDHW")d="channelsFirst",l=[i,c,u,n[1],n[1]];else throw new Error(`Unknown dataFormat ${o}`);return Un(n,l,t,s,r,!1,d,a)}function je(n,e,t,s,r,a,o=!1,i="channelsLast"){let[c,u,l,d]=[-1,-1,-1,-1];if(i==="channelsLast")[c,u,l,d]=n;else if(i==="channelsFirst")[c,d,u,l]=n;else throw new Error(`Unknown dataFormat ${i}`);const[p,h,,f]=e,[g,m]=vr(t),[y,x]=vr(s),$=_s(p,y),w=_s(h,x),{padInfo:N,outHeight:I,outWidth:E}=lw(r,u,l,g,m,$,w,a,i),R=o?f*d:f;let k;return i==="channelsFirst"?k=[c,R,I,E]:i==="channelsLast"&&(k=[c,I,E,R]),{batchSize:c,dataFormat:i,inHeight:u,inWidth:l,inChannels:d,outHeight:I,outWidth:E,outChannels:R,padInfo:N,strideHeight:g,strideWidth:m,filterHeight:p,filterWidth:h,effectiveFilterHeight:$,effectiveFilterWidth:w,dilationHeight:y,dilationWidth:x,inShape:n,outShape:k,filterShape:e}}function Un(n,e,t,s,r,a=!1,o="channelsLast",i){let[c,u,l,d,p]=[-1,-1,-1,-1,-1];if(o==="channelsLast")[c,u,l,d,p]=n;else if(o==="channelsFirst")[c,p,u,l,d]=n;else throw new Error(`Unknown dataFormat ${o}`);const[h,f,g,,m]=e,[y,x,$]=Xu(t),[w,N,I]=Xu(s),E=_s(h,w),R=_s(f,N),k=_s(g,I),{padInfo:T,outDepth:v,outHeight:O,outWidth:D}=dw(r,u,l,d,y,x,$,E,R,k,i),F=a?m*p:m;let P;return o==="channelsFirst"?P=[c,F,v,O,D]:o==="channelsLast"&&(P=[c,v,O,D,F]),{batchSize:c,dataFormat:o,inDepth:u,inHeight:l,inWidth:d,inChannels:p,outDepth:v,outHeight:O,outWidth:D,outChannels:F,padInfo:T,strideDepth:y,strideHeight:x,strideWidth:$,filterDepth:h,filterHeight:f,filterWidth:g,effectiveFilterDepth:E,effectiveFilterHeight:R,effectiveFilterWidth:k,dilationDepth:w,dilationHeight:N,dilationWidth:I,inShape:n,outShape:P,filterShape:e}}function cw(n,e,t,s,r){s==null&&(s=jl(n,e,t));const a=n[0],o=n[1],i=Nr((a-e+2*s)/t+1,r),c=Nr((o-e+2*s)/t+1,r);return[i,c]}function uw(n,e,t,s,r,a){r==null&&(r=jl(n,e[0],s[0]));const o=[0,0,0,t];for(let i=0;i<3;i++)n[i]+2*r>=e[i]&&(o[i]=Nr((n[i]-e[i]+2*r)/s[i]+1,a));return o}function jl(n,e,t,s=1){const r=_s(e,s);return Math.floor((n[0]*(t-1)-t+r)/2)}function vr(n){return typeof n=="number"?[n,n,n]:n.length===2?[n[0],n[1],1]:n}function Xu(n){return typeof n=="number"?[n,n,n]:n}function _s(n,e){return e<=1?n:n+(n-1)*(e-1)}function lw(n,e,t,s,r,a,o,i,c){let u,l,d;if(typeof n=="number"){u={top:n,bottom:n,left:n,right:n,type:n===0?"VALID":"NUMBER"};const h=cw([e,t],a,s,n,i);l=h[0],d=h[1]}else if(n==="same"){l=Math.ceil(e/s),d=Math.ceil(t/r);const p=Math.max(0,(l-1)*s+a-e),h=Math.max(0,(d-1)*r+o-t),f=Math.floor(p/2),g=p-f,m=Math.floor(h/2),y=h-m;u={top:f,bottom:g,left:m,right:y,type:"SAME"}}else if(n==="valid")u={top:0,bottom:0,left:0,right:0,type:"VALID"},l=Math.ceil((e-a+1)/s),d=Math.ceil((t-o+1)/r);else if(typeof n=="object"){const p=c==="channelsLast"?n[1][0]:n[2][0],h=c==="channelsLast"?n[1][1]:n[2][1],f=c==="channelsLast"?n[2][0]:n[3][0],g=c==="channelsLast"?n[2][1]:n[3][1];u={top:p,bottom:h,left:f,right:g,type:p===0&&h===0&&f===0&&g===0?"VALID":"EXPLICIT"},l=Nr((e-a+p+h)/s+1,i),d=Nr((t-o+f+g)/r+1,i)}else throw Error(`Unknown padding parameter: ${n}`);return{padInfo:u,outHeight:l,outWidth:d}}function dw(n,e,t,s,r,a,o,i,c,u,l){let d,p,h,f;if(n==="valid"&&(n=0),typeof n=="number"){d={top:n,bottom:n,left:n,right:n,front:n,back:n,type:n===0?"VALID":"NUMBER"};const m=uw([e,t,s,1],[i,c,u],1,[r,a,o],n,l);p=m[0],h=m[1],f=m[2]}else if(n==="same"){p=Math.ceil(e/r),h=Math.ceil(t/a),f=Math.ceil(s/o);const g=(p-1)*r+i-e,m=(h-1)*a+c-t,y=(f-1)*o+u-s,x=Math.floor(g/2),$=g-x,w=Math.floor(m/2),N=m-w,I=Math.floor(y/2),E=y-I;d={top:w,bottom:N,left:I,right:E,front:x,back:$,type:"SAME"}}else throw Error(`Unknown padding parameter: ${n}`);return{padInfo:d,outDepth:p,outHeight:h,outWidth:f}}function Nr(n,e){if(!e)return Math.trunc(n);switch(e){case"round":return Math.round(n);case"ceil":return Math.ceil(n);case"floor":return Math.floor(n);default:throw new Error(`Unknown roundingMode ${e}`)}}function Cr(n){const[e,t,s]=vr(n);return e===1&&t===1&&s===1}function st(n,e){return Cr(n)||Cr(e)}function ps(n){return vr(n).every(e=>e>0)}function wn(n){if(n==="NHWC")return"channelsLast";if(n==="NCHW")return"channelsFirst";throw new Error(`Unknown dataFormat ${n}`)}function Dt(n,e,t){if(t!=null){if(typeof e=="string")throw Error(`Error in ${n}: pad must be an integer when using dimRoundingMode ${t} but got pad ${e}.`);if(typeof e=="number")S(cs(e),()=>`Error in ${n}: pad must be an integer when using dimRoundingMode ${t} but got pad ${e}.`);else if(typeof e=="object")e.forEach(s=>{s.forEach(r=>{S(cs(r),()=>`Error in ${n}: pad must be an integer when using dimRoundingMode ${t} but got pad ${r}.`)})});else throw Error(`Error in ${n}: Unknown padding parameter: ${e}`)}}function pw(n,e){const s={x:C(n,"x","reshape","string_or_numeric")},r={shape:e};return A.runKernel(dc,s,r)}const G=_({reshape_:pw});function hw(n,e,t,s,r){const a=C(n,"x","avgPool","float32"),o=1;S(st(t,o),()=>`Error in avgPool: Either strides or dilations must be 1. Got strides ${t} and dilations '${o}'`);let i=a,c=!1;a.rank===3&&(c=!0,i=G(a,[1,a.shape[0],a.shape[1],a.shape[2]])),S(i.rank===4,()=>`Error in avgPool: x must be rank 4 but got rank ${i.rank}.`),Dt("avgPool",s,r);const u={x:i},l={filterSize:e,strides:t,pad:s,dimRoundingMode:r};let d=A.runKernel(ri,u,l);return d=ke(d,a.dtype),c?G(d,[d.shape[1],d.shape[2],d.shape[3]]):d}const ql=_({avgPool_:hw});function fw(n,e,t,s,r,a="NDHWC"){const o=C(n,"x","avgPool3d","float32");let i=o,c=!1;o.rank===4&&(c=!0,i=G(o,[1,o.shape[0],o.shape[1],o.shape[2],o.shape[3]])),S(i.rank===5,()=>`Error in avgPool3d: x must be rank 5 but got rank ${i.rank}.`),S(a==="NDHWC",()=>`Error in avgPool3d: Only NDHWC is currently supported, but got dataFormat of ${a}`),S(typeof t=="number"&&t>0||Array.isArray(t)&&t[0]>0&&t[1]>0&&t[2]>0,()=>`Error in avgPool3d: Stride must be > 0, but got '${t}'`),Dt("avgPool3d",s,r);const u={x:i},l={filterSize:e,strides:t,pad:s,dimRoundingMode:r,dataFormat:a};let d=A.runKernel(ai,u,l);return d=ke(d,i.dtype),c?G(d,[d.shape[1],d.shape[2],d.shape[3],d.shape[4]]):d}const Hf=_({avgPool3d_:fw});function mw(n,e=0){S(n.length>=1,()=>"Pass at least one tensor to concat");const t=$r(n,"tensors","concat","string_or_numeric");if(t[0].dtype==="complex64"&&t.forEach(a=>{if(a.dtype!=="complex64")throw new Error(`Cannot concatenate complex64 tensors with a tensor
          with dtype ${a.dtype}. `)}),t.length===1)return dn(t[0]);const s=t,r={axis:e};return A.runKernel(pi,s,r)}const nt=_({concat_:mw});function gw(n,e,t=!1,s=!1){let r=C(n,"a","matMul"),a=C(e,"b","matMul");[r,a]=Oe(r,a);const o={a:r,b:a},i={transposeA:t,transposeB:s};return A.runKernel(oi,o,i)}const ge=_({matMul_:gw});function yw(n){const t={x:C(n,"x","sigmoid","float32")};return A.runKernel(Ea,t)}const os=_({sigmoid_:yw});function xw(n,e,t){const s=C(n,"x","slice","string_or_numeric");if(s.rank===0)throw new Error("Slicing scalar is not possible");const r={x:s},a={begin:e,size:t};return A.runKernel(bc,r,a)}const ve=_({slice_:xw});function bw(n){const t={x:C(n,"x","tanh","float32")};return A.runKernel(Pa,t)}const Oo=_({tanh_:bw});function ww(n,e,t,s,r,a){const o=C(n,"forgetBias","basicLSTMCell"),i=C(e,"lstmKernel","basicLSTMCell"),c=C(t,"lstmBias","basicLSTMCell"),u=C(s,"data","basicLSTMCell"),l=C(r,"c","basicLSTMCell"),d=C(a,"h","basicLSTMCell"),p=nt([u,d],1),h=ge(p,i),f=oe(h,c),g=f.shape[0],m=f.shape[1]/4,y=[g,m],x=ve(f,[0,0],y),$=ve(f,[0,m],y),w=ve(f,[0,m*2],y),N=ve(f,[0,m*3],y),I=oe(Q(os(x),Oo($)),Q(l,os(oe(o,w)))),E=Q(Oo(I),os(N));return[I,E]}const jf=_({basicLSTMCell_:ww});function $w(n,e,t){const s=C(n,"x","batchToSpaceND"),r=e.reduce((i,c)=>i*c);S(s.rank>=1+e.length,()=>`input rank is ${s.rank} but should be > than blockShape.length ${e.length}`),S(t.length===e.length,()=>`crops.length is ${t.length} but should be equal to blockShape.length  ${e.length}`),S(s.shape[0]%r===0,()=>`input tensor batch is ${s.shape[0]} but is not divisible by the product of the elements of blockShape ${e.join(" * ")} === ${r}`);const a={x:s},o={blockShape:e,crops:t};return A.runKernel(ii,a,o)}const Kl=_({batchToSpaceND_:$w});function vw(n){let e;return n.rank===0||n.rank===1?e=G(n,[1,1,1,n.size]):n.rank===2?e=G(n,[1,1,n.shape[0],n.shape[1]]):n.rank===3?e=G(n,[1,n.shape[0],n.shape[1],n.shape[2]]):e=n,e}function Nw(n,e,t,s,r,a){a==null&&(a=.001);const o=C(n,"x","batchNorm"),i=C(e,"mean","batchNorm"),c=C(t,"variance","batchNorm");let u;r!=null&&(u=C(r,"scale","batchNorm"));let l;s!=null&&(l=C(s,"offset","batchNorm")),S(i.rank===c.rank,()=>"Batch normalization gradient requires mean and variance to have equal ranks."),S(l==null||i.rank===l.rank,()=>"Batch normalization gradient requires mean and offset to have equal ranks."),S(u==null||i.rank===u.rank,()=>"Batch normalization gradient requires mean and scale to have equal ranks.");const p={x:vw(o),scale:u,offset:l,mean:i,variance:c},h={varianceEpsilon:a},f=A.runKernel(Di,p,h);return G(f,o.shape)}const za=_({batchNorm_:Nw});function Cw(n,e,t,s,r,a){const o=C(n,"x","batchNorm"),i=C(e,"mean","batchNorm"),c=C(t,"variance","batchNorm");let u;r!=null&&(u=C(r,"scale","batchNorm"));let l;return s!=null&&(l=C(s,"offset","batchNorm")),S(o.rank===2,()=>`Error in batchNorm2D: x must be rank 2 but got rank ${o.rank}.`),S(i.rank===2||i.rank===1,()=>`Error in batchNorm2D: mean must be rank 2 or rank 1 but got rank ${i.rank}.`),S(c.rank===2||c.rank===1,()=>`Error in batchNorm2D: variance must be rank 2 or rank 1 but got rank ${c.rank}.`),u!=null&&S(u.rank===2||u.rank===1,()=>`Error in batchNorm2D: scale must be rank 2 or rank 1 but got rank ${u.rank}.`),l!=null&&S(l.rank===2||l.rank===1,()=>`Error in batchNorm2D: offset must be rank 2 or rank 1 but got rank ${l.rank}.`),za(o,i,c,l,u,a)}const qf=_({batchNorm2d_:Cw});function Sw(n,e,t,s,r,a){const o=C(n,"x","batchNorm"),i=C(e,"mean","batchNorm"),c=C(t,"variance","batchNorm");let u;r!=null&&(u=C(r,"scale","batchNorm"));let l;return s!=null&&(l=C(s,"offset","batchNorm")),S(o.rank===3,()=>`Error in batchNorm3D: x must be rank 3 but got rank ${o.rank}.`),S(i.rank===3||i.rank===1,()=>`Error in batchNorm3D: mean must be rank 3 or rank 1 but got rank ${i.rank}.`),S(c.rank===3||c.rank===1,()=>`Error in batchNorm3D: variance must be rank 3 or rank 1 but got rank ${c.rank}.`),u!=null&&S(u.rank===3||u.rank===1,()=>`Error in batchNorm3D: scale must be rank 3 or rank 1 but got rank ${u.rank}.`),l!=null&&S(l.rank===3||l.rank===1,()=>`Error in batchNorm3D: offset must be rank 3 or rank 1 but got rank ${l.rank}.`),za(o,i,c,l,u,a)}const Kf=_({batchNorm3d_:Sw});function Iw(n,e,t,s,r,a){const o=C(n,"x","batchNorm"),i=C(e,"mean","batchNorm"),c=C(t,"variance","batchNorm");let u;r!=null&&(u=C(r,"scale","batchNorm"));let l;return s!=null&&(l=C(s,"offset","batchNorm")),S(o.rank===4,()=>`Error in batchNorm4D: x must be rank 4 but got rank ${o.rank}.`),S(i.rank===4||i.rank===1,()=>`Error in batchNorm4D: mean must be rank 4 or rank 1 but got rank ${i.rank}.`),S(c.rank===4||c.rank===1,()=>`Error in batchNorm4D: variance must be rank 4 or rank 1 but got rank ${c.rank}.`),u!=null&&S(u.rank===4||u.rank===1,()=>`Error in batchNorm4D: scale must be rank 4 or rank 1 but got rank ${u.rank}.`),l!=null&&S(l.rank===4||l.rank===1,()=>`Error in batchNorm4D: offset must be rank 4 or rank 1 but got rank ${l.rank}.`),za(o,i,c,l,u,a)}const Xf=_({batchNorm4d_:Iw});function Tw(n,e,t){const s=C(n,"x","bincount"),r=C(e,"weights","bincount");S(s.dtype==="int32",()=>`Error in bincount: input dtype must be int32, but got ${s.dtype}`),S(t>=0,()=>`size must be non-negative, but got ${t}.`),S(r.size===s.size||r.size===0,()=>`Error in bincount: weights must have the same size as input or0-length, but got input shape: ${s.shape}, weights shape: ${r.shape}.`);const a={x:s,weights:r},o={size:t};return A.runKernel(ci,a,o)}const Xl=_({bincount_:Tw});function kw(n,e){const t=C(n,"x","bitwiseAnd"),s=C(e,"y","bitwiseAnd");if(!we(t.shape,s.shape))throw new Error(`BitwiseAnd: Tensors must have the same shape. x: ${t.shape}, y: ${s.shape}`);if(t.dtype!=="int32"||s.dtype!=="int32")throw new Error(`BitwiseAnd: Only supports 'int32' values in tensor, found type of x: ${t.dtype} and type of y: ${s.dtype}`);const r={a:t,b:s};return A.runKernel(Wr,r)}const Yf=_({bitwiseAnd_:kw});function Ew(n,e){const t=C(n,"s0","broadcastArgs","int32"),s=C(e,"s1","broadcastArgs","int32");if(t.rank!==1)throw new Error(`broadcastArgs(): first input must be a vector (rank=1). Has rank ${t.rank}`);if(s.rank!==1)throw new Error(`broadcastArgs(): second input must be a vector (rank=1). Has rank ${s.rank}`);const r={s0:t,s1:s};return A.runKernel(ui,r)}const Qf=_({broadcastArgs_:Ew});function Rw(n,e){let t=C(n,"broadcastTo","x");const s=t.shape;if(Nt(e),e.length<t.rank)throw new Error(`broadcastTo(): shape.length=${e.length} < input.rank=${t.rank}.`);if(e.length>t.rank){const u=t.shape.slice();for(;u.length<e.length;)u.unshift(1);t=G(t,u)}const r=t.shape,a=Array.from(e);for(let u=e.length-1;u>=0;u--)if(r[u]===e[u])a[u]=1;else if(t.shape[u]!==1)throw new Error(`broadcastTo(): [${s}] cannot be broadcast to [${e}].`);if(a.map((u,l)=>u>1?l:-1).filter(u=>u>=0).length===0)return dn(t);const i={x:t},c={reps:a};return A.runKernel(La,i,c)}const As=_({broadcastTo_:Rw});function _w(n){const t={x:C(n,"x","ceil","float32")};return A.runKernel(Ur,t)}const Zf=_({ceil_:_w});function Ks(n,e,t){Nt(n),t=t||ws(e);const s={shape:n,value:e,dtype:t};return A.runKernel(Ai,{},s)}function Aw(n,e,t){const s=C(n,"x","clipByValue");if(S(e<=t,()=>`Error in clip: min (${e}) must be less than or equal to max (${t}).`),e===t)return Ks(s.shape,e,s.dtype);const r={x:s},a={clipValueMin:e,clipValueMax:t};return A.runKernel(Gr,r,a)}const Jf=_({clipByValue_:Aw});function Ow(n){return nt(n,0)}const em=_({concat1d_:Ow});function Dw(n,e){return nt(n,e)}const tm=_({concat2d_:Dw});function Fw(n,e){return nt(n,e)}const nm=_({concat3d_:Fw});function Pw(n,e){return nt(n,e)}const sm=_({concat4d_:Pw});function Lw(n,e,t,s,r="NHWC",a=[1,1],o){const i=C(n,"x","conv2d","float32"),c=C(e,"filter","conv2d","float32");let u=i,l=!1;i.rank===3&&(l=!0,u=G(i,[1,i.shape[0],i.shape[1],i.shape[2]])),S(u.rank===4,()=>`Error in conv2d: input must be rank 4, but got rank ${u.rank}.`),S(c.rank===4,()=>`Error in conv2d: filter must be rank 4, but got rank ${c.rank}.`),Dt("conv2d",s,o);const d=r==="NHWC"?u.shape[3]:u.shape[1];S(d===c.shape[2],()=>`Error in conv2d: depth of input (${d}) must match input depth for filter ${c.shape[2]}.`),S(st(t,a),()=>`Error in conv2D: Either strides or dilations must be 1. Got strides ${t} and dilations '${a}'`),S(ps(a),()=>"Error in conv2D: Dilated rates should be larger than 0."),S(ps(t),()=>"Error in conv2D: Strides should be larger than 0.");const p={x:u,filter:c},h={strides:t,pad:s,dataFormat:r,dilations:a,dimRoundingMode:o},f=A.runKernel(hi,p,h);return l?G(f,[f.shape[1],f.shape[2],f.shape[3]]):f}const Ua=_({conv2d_:Lw});function Vw(n,e,t,s,r="NWC",a=1,o){const i=C(n,"x","conv1d"),c=C(e,"filter","conv1d");let u=i,l=!1;i.rank===2&&(l=!0,u=G(i,[1,i.shape[0],i.shape[1]])),S(u.rank===3,()=>`Error in conv1d: input must be rank 3, but got rank ${u.rank}.`),S(c.rank===3,()=>`Error in conv1d: filter must be rank 3, but got rank ${c.rank}.`),Dt("conv1d",s,o),S(u.shape[2]===c.shape[1],()=>`Error in conv1d: depth of input (${u.shape[2]}) must match input depth for filter ${c.shape[1]}.`),S(st(t,a),()=>`Error in conv1D: Either stride or dilation must be 1. Got stride ${t} and dilation '${a}'`),S(ps(a),()=>"Error in conv1D: Dilated rates should be larger than 0."),S(ps(t),()=>"Error in conv1D: Stride should be larger than 0."),S(r==="NWC",()=>`Error in conv1d: got dataFormat of ${r} but only NWC is currently supported.`);const d=G(c,[1,c.shape[0],c.shape[1],c.shape[2]]),p=G(u,[u.shape[0],1,u.shape[1],u.shape[2]]),m=Ua(p,d,[1,t],s,"NHWC",[1,a],o);return l?G(m,[m.shape[2],m.shape[3]]):G(m,[m.shape[0],m.shape[2],m.shape[3]])}const rm=_({conv1d_:Vw});function Bw(n,e,t,s,r,a="NHWC",o){S(n.length===e.rank,()=>`Length of inShape (${n.length}) and rank of dy (${e.rank}) must match`);let i=n,c=e,u=!1;e.rank===3&&(u=!0,c=G(e,[1,e.shape[0],e.shape[1],e.shape[2]]),i=[1,n[0],n[1],n[2]]),S(i.length===4,()=>`Error in conv2dDerInput: inShape must be length 4, but got length ${i.length}.`),S(c.rank===4,()=>`Error in conv2dDerInput: dy must be rank 4, but got rank ${c.rank}`),S(t.rank===4,()=>`Error in conv2dDerInput: filter must be rank 4, but got rank ${t.rank}`);const l=a==="NHWC"?i[3]:i[1],d=a==="NHWC"?c.shape[3]:c.shape[1];S(l===t.shape[2],()=>`Error in conv2dDerInput: depth of input (${l}) must match input depth for filter ${t.shape[2]}.`),S(d===t.shape[3],()=>`Error in conv2dDerInput: depth of output (${d}) must match output depth for filter ${t.shape[3]}.`),Dt("conv2dDerInput",r,o);const p={dy:c,filter:t},h={strides:s,pad:r,dataFormat:a,dimRoundingMode:o,inputShape:i},f=A.runKernel(mi,p,h);return u?G(f,[f.shape[1],f.shape[2],f.shape[3]]):f}const am=_({conv2DBackpropInput_:Bw});function Mw(n,e,t,s,r,a){const o=C(n,"x","conv2dTranspose"),i=C(e,"filter","conv2dTranspose");return am(t,o,i,s,r,"NHWC",a)}const om=_({conv2dTranspose_:Mw});function Ww(n,e,t,s,r="NDHWC",a=[1,1,1]){const o=C(n,"x","conv3d"),i=C(e,"filter","conv3d");let c=o,u=!1;o.rank===4&&(u=!0,c=G(o,[1,o.shape[0],o.shape[1],o.shape[2],o.shape[3]])),S(c.rank===5,()=>`Error in conv3d: input must be rank 5, but got rank ${c.rank}.`),S(i.rank===5,()=>`Error in conv3d: filter must be rank 5, but got rank ${i.rank}.`),S(c.shape[4]===i.shape[3],()=>`Error in conv3d: depth of input (${c.shape[4]}) must match input depth for filter ${i.shape[3]}.`),S(st(t,a),()=>`Error in conv3D: Either strides or dilations must be 1. Got strides ${t} and dilations '${a}'`),S(r==="NDHWC",()=>`Error in conv3d: got dataFormat of ${r} but only NDHWC is currently supported.`),S(ps(a),()=>"Error in conv3D: Dilated rates should be larger than 0."),S(ps(t),()=>"Error in conv3D: Strides should be larger than 0.");const l={x:c,filter:i},d={strides:t,pad:s,dataFormat:r,dilations:a},p=A.runKernel(gi,l,d);return u?G(p,[p.shape[1],p.shape[2],p.shape[3],p.shape[4]]):p}const im=_({conv3d_:Ww});function zw(n,e,t,s,r){S(n.length===e.rank,()=>`Length of inShape (${n.length}) and rank of dy (${e.rank}) must match`);let a=n,o=e,i=!1;e.rank===4&&(i=!0,o=G(e,[1,e.shape[0],e.shape[1],e.shape[2],e.shape[3]]),a=[1,n[0],n[1],n[2],n[3]]);const c=a[4],u=o.shape[4];S(a.length===5,()=>`Error in conv3dDerInput: inShape must be length 5, but got length ${a.length}.`),S(o.rank===5,()=>`Error in conv3dDerInput: dy must be rank 5, but got rank ${o.rank}`),S(t.rank===5,()=>`Error in conv3dDerInput: filter must be rank 5, but got rank ${t.rank}`),S(c===t.shape[3],()=>`Error in conv3dDerInput: depth of input (${c}) must match input depth for filter ${t.shape[3]}.`),S(u===t.shape[4],()=>`Error in conv3dDerInput: depth of output (${u}) must match output depth for filter ${t.shape[4]}.`);const l={dy:o,filter:t},d={pad:r,strides:s,inputShape:a},p=A.runKernel(yi,l,d);return i?G(p,[p.shape[1],p.shape[2],p.shape[3],p.shape[4]]):p}const Uw=_({conv3DBackpropInput_:zw});function Gw(n,e,t,s,r){const a=C(n,"x","conv3dTranspose"),o=C(e,"filter","conv3dTranspose");return Uw(t,a,o,s,r)}const cm=_({conv3dTranspose_:Gw});function Hw(n){const t={x:C(n,"x","cos","float32")};return A.runKernel(Hr,t)}const um=_({cos_:Hw});function jw(n){const t={x:C(n,"x","cosh","float32")};return A.runKernel(jr,t)}const lm=_({cosh_:jw});function qw(n,e=0,t=!1,s=!1){const a={x:C(n,"x","cumprod")},o={axis:e,exclusive:t,reverse:s};return A.runKernel(xi,a,o)}const dm=_({cumprod_:qw});function Kw(n,e=0,t=!1,s=!1){const a={x:C(n,"x","cumsum")},o={axis:e,exclusive:t,reverse:s};return A.runKernel(bi,a,o)}const pm=_({cumsum_:Kw});function Xw(n,e,t,s=!1){const r=C(n,"x","denseBincount"),a=C(e,"weights","denseBincount");S(r.dtype==="int32",()=>`Error in denseBincount: input dtype must be int32, but got ${r.dtype}`),S(r.rank<=2,()=>`Error in denseBincount: input must be at most rank 2, but got rank ${r.rank}.`),S(t>=0,()=>`size must be non-negative, but got ${t}.`),S(a.size===r.size||a.size===0,()=>`Error in denseBincount: weights must have the same shape as x or 0-length, but got x shape: ${r.shape}, weights shape: ${a.shape}.`);const o={x:r,weights:a},i={size:t,binaryOutput:s};return A.runKernel($i,o,i)}const hm=_({denseBincount_:Xw});function Yw(n,e,t="NHWC"){const s=C(n,"x","depthToSpace","float32"),r=t==="NHWC"?s.shape[1]:s.shape[2],a=t==="NHWC"?s.shape[2]:s.shape[3],o=t==="NHWC"?s.shape[3]:s.shape[1];S(e>1,()=>`blockSize should be > 1 for depthToSpace, but was: ${e}`),S(r*e>=0,()=>`Negative dimension size caused by overflow when multiplying
    ${r} and ${e}  for depthToSpace with input shape
    ${s.shape}`),S(a*e>=0,()=>`Negative dimension size caused by overflow when multiplying
    ${a} and ${e} for depthToSpace with input shape
        ${s.shape}`),S(o%(e*e)===0,()=>`Dimension size must be evenly divisible by ${e*e} but is ${o} for depthToSpace with input shape ${s.shape}`);const i={x:s},c={blockSize:e,dataFormat:t};return A.runKernel(vi,i,c)}const fm=_({depthToSpace_:Yw});function Qw(n,e,t,s,r="NHWC",a=[1,1],o){const i=C(n,"x","depthwiseConv2d","float32"),c=C(e,"filter","depthwiseConv2d","float32");let u=i,l=!1;i.rank===3&&(l=!0,u=G(i,[1,i.shape[0],i.shape[1],i.shape[2]])),S(u.rank===4,()=>`Error in depthwiseConv2d: input must be rank 4, but got rank ${u.rank}.`),S(c.rank===4,()=>`Error in depthwiseConv2d: filter must be rank 4, but got rank ${c.rank}.`);const d=r==="NHWC"?u.shape[3]:u.shape[1];S(d===c.shape[2],()=>`Error in depthwiseConv2d: number of input channels (${d}) must match the inChannels dimension in filter ${c.shape[2]}.`),Dt("depthwiseConv2d",s,o);const p={x:u,filter:c},h={strides:t,pad:s,dataFormat:r,dilations:a,dimRoundingMode:o},f=A.runKernel(Ni,p,h);return l?G(f,[f.shape[1],f.shape[2],f.shape[3]]):f}const zc=_({depthwiseConv2d_:Qw});function Zw(n){const t={x:C(n,"x","diag")};return A.runKernel(Ii,t)}const mm=_({diag_:Zw});function Jw(n,e,t,s,r=[1,1],a="NHWC"){const o=C(n,"x","dilation2d"),i=C(e,"filter","dilation2d");S(o.rank===3||o.rank===4,()=>`Error in dilation2d: input must be rank 3 or 4, but got rank ${o.rank}.`),S(i.rank===3,()=>`Error in dilation2d: filter must be rank 3, but got rank ${i.rank}.`),S(a==="NHWC",()=>`Error in dilation2d: Only NHWC is currently supported, but got dataFormat of ${a}`);let c=o,u=!1;o.rank===3&&(c=G(o,[1,o.shape[0],o.shape[1],o.shape[2]]),u=!0),S(c.shape[3]===i.shape[2],()=>`Error in dilation2d:  input and filter must have the same depth: ${c.shape[3]} vs ${i.shape[2]}`);const l={x:c,filter:i},d={strides:t,pad:s,dilations:r},p=A.runKernel(Ti,l,d);return u?G(p,[p.shape[1],p.shape[2],p.shape[3]]):p}const gm=_({dilation2d_:Jw});function hs(n,e){const t=n.length,s=[];for(let r=0;r<t;r++){const a=t-1-r,o=n[a]||1;(e[e.length-1-r]||1)>1&&o===1&&s.unshift(a)}return s}function Yl(n,e){const t=[];for(let s=0;s<e.length;s++){const r=n[n.length-s-1],a=e.length-s-1,o=e[a];(r==null||r===1&&o>1)&&t.unshift(a)}return t}function de(n,e){const t=Math.max(n.length,e.length),s=new Array(t);for(let r=0;r<t;r++){let a=n[n.length-r-1];a==null&&(a=1);let o=e[e.length-r-1];if(o==null&&(o=1),a===1)s[t-r-1]=o;else if(o===1)s[t-r-1]=a;else if(a!==o){const i=`Operands could not be broadcast together with shapes ${n} and ${e}.`;throw Error(i)}else s[t-r-1]=a}return s}const e$=Object.freeze(Object.defineProperty({__proto__:null,assertAndGetBroadcastShape:de,getBroadcastDims:hs,getReductionAxes:Yl},Symbol.toStringTag,{value:"Module"}));function t$(n,e){let t=C(n,"a","equal","string_or_numeric"),s=C(e,"b","equal","string_or_numeric");[t,s]=Oe(t,s),de(t.shape,s.shape);const r={a:t,b:s};return A.runKernel(Yr,r)}const Ql=_({equal_:t$});function n$(n,e,t){const s=C(e,"a","where"),r=C(t,"b","where"),a=C(n,"condition","where","bool"),o=de(de(a.shape,s.shape),r.shape),i=As(a,o),c=As(s,o),u=As(r,o),l={condition:i,t:c,e:u};return A.runKernel(xc,l)}const pn=_({where_:n$});function s$(n){const t={x:C(n,"x","zerosLike")};return A.runKernel(Vc,t)}const $t=_({zerosLike_:s$});function r$(n,e){let t=C(n,"a","div"),s=C(e,"b","div");[t,s]=Oe(t,s);const r=Te(t,s),a=$t(r),o=Ql(s,a);return pn(o,a,r)}const ym=_({divNoNan_:r$});function a$(n,e){const t=C(n,"t1","dot"),s=C(e,"t2","dot");S((t.rank===1||t.rank===2)&&(s.rank===1||s.rank===2),()=>`Error in dot: inputs must all be rank 1 or 2, but got ranks ${t.rank} and ${s.rank}.`);const r=t.rank===1?t.size:t.shape[1],a=s.rank===1?s.size:s.shape[0];if(S(r===a,()=>`Error in dot: inner dimensions of inputs must match, but got ${r} and ${a}.`),t.rank===1&&s.rank===1){const o=G(t,[1,-1]),i=G(s,[-1,1]),c=ge(o,i);return G(c,[])}else if(t.rank===1&&s.rank===2){const o=G(t,[1,-1]),i=G(s,[s.shape[0],s.shape[1]]),c=ge(o,i);return G(c,[c.size])}else if(t.rank===2&&s.rank===1){const o=G(s,[-1,1]),i=ge(t,o);return G(i,[i.size])}else{const o=G(s,[s.shape[0],s.shape[1]]);return ge(t,o)}}const xm=_({dot_:a$});function o$(n,...e){const t=e.map((r,a)=>C(r,`tensors${a}`,"einsum")),s={equation:n};return A.runKernel(Ei,t,s)}const es=_({einsum_:o$});function i$(n){const t={x:C(n,"x","elu","float32")};return A.runKernel(Kr,t)}const Zl=_({elu_:i$});function c$(n,e){const t=C(n,"x","ensureShape","string_or_numeric");if(!Kh(t.shape,e))throw new Error(`EnsureShape: Shape of tensor ${t.shape} is not compatible with expected shape ${e}`);return n}const bm=_({ensureShape_:c$});function u$(n){let e=C(n,"x","erf");S(e.dtype==="int32"||e.dtype==="float32",()=>"Input dtype must be `int32` or `float32`."),e.dtype==="int32"&&(e=ke(e,"float32"));const t={x:e};return A.runKernel(Xr,t)}const wm=_({erf_:u$});function Jl(n,e){for(let t=0;t<n.length;++t)if(n[n.length-t-1]!==e-1-t)return!1;return!0}function $m(n,e,t){const s=n.length+e.length,r=[];let a=0,o=0;for(let i=0;i<s;i++)t.indexOf(i)===-1?r.push(n[a++]):r.push(e[o++]);return r}function Ze(n,e){const t=[],s=n.length;for(let a=0;a<s;a++)e.indexOf(a)===-1&&t.push(n[a]);const r=e.map(a=>n[a]);return[t,r]}function We(n,e){const t=e.map(s=>1);return $m(n,t,e)}function Je(n,e,t){S(Jl(e,t),()=>`${n} supports only inner-most axes for now. Got axes ${e} and rank-${t} input.`)}function Le(n,e){if(Jl(n,e))return null;const t=[];for(let s=0;s<e;++s)n.indexOf(s)===-1&&t.push(s);return n.forEach(s=>t.push(s)),t}function Ga(n){return n.map((e,t)=>[t,e]).sort((e,t)=>e[1]-t[1]).map(e=>e[0])}function Ve(n,e){const t=[];for(let s=e-n;s<e;++s)t.push(s);return t}function l$(n,e=null,t=!1){const r={x:C(n,"x","max")},a={reductionIndices:e,keepDims:t};return A.runKernel(zi,r,a)}const is=_({max_:l$});function d$(n,e=null,t=!1){const r={x:C(n,"x","min")},a={axis:e,keepDims:t};return A.runKernel(qi,r,a)}const Do=_({min_:d$});function p$(n,e){let t=C(n,"base","pow"),s=C(e,"exp","pow");[t,s]=Oe(t,s);const r={a:t,b:s};return A.runKernel(ba,r)}const Ls=_({pow_:p$});function pe(n,e){if((Ge(n)&&e!=="string"||Array.isArray(n))&&e!=="complex64")throw new Error("Error creating a new Scalar: value must be a primitive (number|boolean|string)");if(e==="string"&&Ge(n)&&!(n instanceof Uint8Array))throw new Error("When making a scalar from encoded string, the value must be `Uint8Array`.");return zn(n,[],[],e)}function h$(n){const t={x:C(n,"x","sqrt","float32")};return A.runKernel(_a,t)}const Zt=_({sqrt_:h$});function f$(n){const e=C(n,"x","square"),t={};return A.runKernel("Square",{x:e},t)}const At=_({square_:f$});function m$(n,e=null,t=!1){let s=C(n,"x","sum");s.dtype==="bool"&&(s=ke(s,"int32"));const r={x:s},a={axis:e,keepDims:t};return A.runKernel(wc,r,a)}const Ie=_({sum_:m$});function g$(n,e="euclidean",t=null,s=!1){n=C(n,"x","norm");const r=vm(n,e,t);let a=r.shape;if(s){const o=fe(t,n.shape);a=We(r.shape,o)}return G(r,a)}function vm(n,e,t=null){if(n.rank===0)return xt(n);if(n.rank!==1&&t===null)return vm(G(n,[-1]),e,t);if(n.rank===1||typeof t=="number"||Array.isArray(t)&&t.length===1){if(e===1)return Ie(xt(n),t);if(e===1/0)return is(xt(n),t);if(e===-1/0)return Do(xt(n),t);if(e==="euclidean"||e===2)return Zt(Ie(Ls(xt(n),pe(2,"int32")),t));throw new Error(`Error in norm: invalid ord value: ${e}`)}if(Array.isArray(t)&&t.length===2){if(e===1)return is(Ie(xt(n),t[0]),t[1]-1);if(e===1/0)return is(Ie(xt(n),t[1]),t[0]);if(e===-1/0)return Do(Ie(xt(n),t[1]),t[0]);if(e==="fro"||e==="euclidean")return Zt(Ie(At(n),t));throw new Error(`Error in norm: invalid ord value: ${e}`)}throw new Error(`Error in norm: invalid axis: ${t}`)}const Ha=_({norm_:g$});function y$(n,e=null,t=!1){return Ha(n,"euclidean",e,t)}const Nm=_({euclideanNorm_:y$});function x$(n){const t={x:C(n,"x","exp")};return A.runKernel(Qr,t)}const Ln=_({exp_:x$});function b$(n,e=0){const t=C(n,"x","expandDims","string_or_numeric");S(e<=t.rank,()=>"Axis must be <= rank of the tensor");const s={input:t},r={dim:e};return A.runKernel(Ri,s,r)}const an=_({expandDims_:b$});function w$(n){const t={x:C(n,"x","expm1")};return A.runKernel(Zr,t)}const Cm=_({expm1_:w$});function $$(n,e){const t=C(n,"x","tile","string_or_numeric");S(t.rank===e.length,()=>`Error in transpose: rank of input ${t.rank} must match length of reps ${e}.`);const s={x:t},r={reps:e};return A.runKernel(La,s,r)}const Os=_({tile_:$$});function v$(n,e,t,s="float32"){e==null&&(e=n);const r=ie([n,e],s),a=n<=e?n:e;for(let i=0;i<a;++i)r.set(1,i,i);const o=G(r.toTensor(),[n,e]);if(t==null)return o;if(t.length===1)return Os(an(o,0),[t[0],1,1]);if(t.length===2)return Os(an(an(o,0),0),[t[0],t[1],1,1]);if(t.length===3)return Os(an(an(an(o,0),0),0),[t[0],t[1],t[2],1,1]);throw new Error(`eye() currently supports only 1D and 2D batchShapes, but received ${t.length}D.`)}const ed=_({eye_:v$});function N$(n){const t={x:C(n,"x","floor","float32")};return A.runKernel(Jr,t)}const td=_({floor_:N$});function C$(n,e,t=0,s=0){const r=C(n,"x","gather"),a=C(e,"indices","gather","int32"),o={x:r,indices:a},i={axis:t,batchDims:s};return A.runKernel(Fi,o,i)}const nd=_({gather_:C$});function S$(n,e){let t=C(n,"a","greater","string_or_numeric"),s=C(e,"b","greater","string_or_numeric");[t,s]=Oe(t,s),de(t.shape,s.shape);const r={a:t,b:s};return A.runKernel(ta,r)}const ja=_({greater_:S$});function I$(n,e){let t=C(n,"a","greaterEqual","string_or_numeric"),s=C(e,"b","greaterEqual","string_or_numeric");[t,s]=Oe(t,s),de(t.shape,s.shape);const r={a:t,b:s};return A.runKernel(na,r)}const sd=_({greaterEqual_:I$});function T$(n){const t={input:C(n,"input","imag")};return A.runKernel(Vi,t)}const qa=_({imag_:T$});function k$(n){const t={x:C(n,"x","isFinite")};return A.runKernel(ra,t)}const Sm=_({isFinite_:k$});function E$(n){const t={x:C(n,"x","isInf")};return A.runKernel(aa,t)}const Im=_({isInf_:E$});function R$(n){const t={x:C(n,"x","isNaN")};return A.runKernel(oa,t)}const Tm=_({isNaN_:R$});function _$(n,e=.2){const s={x:C(n,"x","leakyRelu")},r={alpha:e};return A.runKernel(Bi,s,r)}const rd=_({leakyRelu_:_$});function A$(n,e){let t=C(n,"a","less","string_or_numeric"),s=C(e,"b","less","string_or_numeric");[t,s]=Oe(t,s),de(t.shape,s.shape);const r={a:t,b:s};return A.runKernel(ia,r)}const Fo=_({less_:A$});function O$(n,e){let t=C(n,"a","lessEqual","string_or_numeric"),s=C(e,"b","lessEqual","string_or_numeric");[t,s]=Oe(t,s),de(t.shape,s.shape);const r={a:t,b:s};return A.runKernel(ca,r)}const Uc=_({lessEqual_:O$});function km(n,e,t){if(t<=0)throw new Error("The number of values should be positive.");const s={start:n,stop:e,num:t};return A.runKernel(Mi,{},s)}function D$(n,e=5,t=1,s=1,r=.5){const a=C(n,"x","localResponseNormalization");S(a.rank===4||a.rank===3,()=>`Error in localResponseNormalization: x must be rank 3 or 4 but got
               rank ${a.rank}.`),S(cs(e),()=>`Error in localResponseNormalization: depthRadius must be an integer but got depthRadius ${e}.`);let o=a,i=!1;a.rank===3&&(i=!0,o=G(a,[1,a.shape[0],a.shape[1],a.shape[2]]));const c={x:o},u={depthRadius:e,bias:t,alpha:s,beta:r},l=A.runKernel(Wi,c,u);return i?G(l,[l.shape[1],l.shape[2],l.shape[3]]):l}const Em=_({localResponseNormalization_:D$});function F$(n){const t={x:C(n,"x","log","float32")};return A.runKernel(ua,t)}const Vs=_({log_:F$});function P$(n){const t={x:C(n,"x","log1p")};return A.runKernel(la,t)}const ad=_({log1p_:P$});function L$(n){return S(Dn(n),()=>"The f passed in grad(f) must be a function"),(e,t)=>{const s=C(e,"x","tf.grad","string_or_numeric"),r=t!=null?C(t,"dy","tf.grad"):null;return A.tidy(()=>{const{value:a,grads:o}=A.gradients(()=>n(s),[s],r);return r!=null&&Qe(a.shape,r.shape,"The shape of dy passed in grad(f)(x, dy) must match the shape returned by f(x)"),Gc(o),o[0]})}}function V$(n){return S(Dn(n),()=>"The f passed in grads(f) must be a function"),(e,t)=>{S(Array.isArray(e),()=>"The args passed in grads(f)(args) must be an array of `Tensor`s or `TensorLike`s");const s=$r(e,"args","tf.grads","string_or_numeric"),r=t!=null?C(t,"dy","tf.grads"):null;return A.tidy(()=>{const{value:a,grads:o}=A.gradients(()=>n(...s),s,r);return r!=null&&Qe(a.shape,r.shape,"The shape of dy passed in grads(f)([x1,...], dy) must match the shape returned by f([x1,...])"),Gc(o),o})}}function B$(n){return S(Dn(n),()=>"The f passed in valueAndGrad(f) must be a function"),(e,t)=>{S(e instanceof Fe,()=>"The x passed in valueAndGrad(f)(x) must be a tensor"),S(t==null||t instanceof Fe,()=>"The dy passed in valueAndGrad(f)(x, dy) must be a tensor");const{grads:s,value:r}=A.gradients(()=>n(e),[e],t);return Gc(s),{grad:s[0],value:r}}}function M$(n){return S(Dn(n),()=>"The f passed in valueAndGrads(f) must be a function"),(e,t)=>{S(Array.isArray(e)&&e.every(r=>r instanceof Fe),()=>"The args passed in valueAndGrads(f)(args) must be array of tensors"),S(t==null||t instanceof Fe,()=>"The dy passed in valueAndGrads(f)(args, dy) must be a tensor");const s=A.gradients(()=>n(...e),e,t);return t!=null&&Qe(s.value.shape,t.shape,"The shape of dy passed in valueAndGrads(f)([x1,...], dy) must match the shape returned by f([x1,...])"),Gc(s.grads),s}}function Rm(n,e){S(Dn(n),()=>"The f passed in variableGrads(f) must be a function"),S(e==null||Array.isArray(e)&&e.every(u=>u instanceof wr),()=>"The varList passed in variableGrads(f, varList) must be an array of variables");const t=e!=null;if(!t){e=[];for(const u in A.registeredVariables)e.push(A.registeredVariables[u])}const s=t?e.filter(u=>!u.trainable):null,r=e.length;e=e.filter(u=>u.trainable),S(e.length>0,()=>`variableGrads() expects at least one of the input variables to be trainable, but none of the ${r} variables is trainable.`);const a=!0,{value:o,grads:i}=A.gradients(n,e,null,a);S(i.some(u=>u!=null),()=>"Cannot find a connection between any variable and the result of the loss function y=f(x). Please make sure the operations that use variables are inside the function f passed to minimize()."),S(o.rank===0,()=>`The f passed in variableGrads(f) must return a scalar, but it returned a rank-${o.rank} tensor`);const c={};return e.forEach((u,l)=>{i[l]!=null&&(c[u.name]=i[l])}),s?.forEach(u=>c[u.name]=null),{value:o,grads:c}}function Jt(n){return A.customGrad(n)}function Gc(n){if(n.filter(t=>t==null).length>0)throw new Error(`Cannot compute gradient of y=f(x) with respect to x. Make sure that
    the f you passed encloses all operations that lead from x to y.`)}function W$(n){const t={x:C(n,"x","neg")};return A.runKernel(Yi,t)}const Ut=_({neg_:W$});function z$(n){const t={x:C(n,"x","softplus")};return A.runKernel(Ra,t)}const od=_({softplus_:z$});function U$(n){const e=C(n,"x","logSigmoid");return Jt(s=>({value:Ut(od(Ut(s))),gradFunc:o=>Q(o,os(Ut(s)))}))(e)}const _m=_({logSigmoid_:U$});function G$(n,e){let t=C(n,"a","sub"),s=C(e,"b","sub");[t,s]=Oe(t,s);const r={a:t,b:s};return A.runKernel(Da,r)}const le=_({sub_:G$});function H$(n,e=-1){const t=C(n,"logits","logSoftmax");if(e===-1&&(e=t.rank-1),e!==t.rank-1)throw Error(`Log Softmax along a non-last dimension is not yet supported. Logits was rank ${t.rank} and axis was ${e}`);return Jt((r,a)=>{const i=is(r,e,!0),c=le(r,i),u=le(ke(c,"float32"),Vs(Ie(Ln(c),e,!0)));return a([u]),{value:u,gradFunc:(d,p)=>{const[h]=p,f=!0,g=Ln(h);return le(d,Q(Ie(d,e,f),g))}}})(t)}const Am=_({logSoftmax_:H$});function j$(n,e=null,t=!1){const s=C(n,"x","logSumExp"),r=fe(e,s.shape),a=is(s,r,!0),o=le(s,a),i=Ln(o),c=Ie(i,r),u=Vs(c),l=oe(G(a,u.shape),u);if(t){const d=We(l.shape,r);return G(l,d)}return l}const id=_({logSumExp_:j$});function q$(n,e){const t=C(n,"a","logicalAnd","bool"),s=C(e,"b","logicalAnd","bool");de(t.shape,s.shape);const r={a:t,b:s};return A.runKernel(da,r)}const Sr=_({logicalAnd_:q$});function K$(n){const t={x:C(n,"x","logicalNot","bool")};return A.runKernel(pa,t)}const cd=_({logicalNot_:K$});function X$(n,e){const t=C(n,"a","logicalOr","bool"),s=C(e,"b","logicalOr","bool");de(t.shape,s.shape);const r={a:t,b:s};return A.runKernel(ha,r)}const ud=_({logicalOr_:X$});function Y$(n,e){const t=C(n,"a","logicalXor","bool"),s=C(e,"b","logicalXor","bool");return de(t.shape,s.shape),Sr(ud(n,e),cd(Sr(n,e)))}const Om=_({logicalXor_:Y$});const oo=2147483648;function Q$(n,e,t="left"){const s=C(n,"sortedSequence","searchSorted"),r=C(e,"values","searchSorted"),a=s.shape[s.shape.length-1],o=r.shape[r.shape.length-1],i=G(s,[-1,a]),c=G(r,[-1,o]);if(i.rank<2)throw new Error("Sorted input argument must be at least 2-dimensional");if(i.shape[0]!==c.shape[0])throw new Error("Leading dimension of 'sortedSequence' and 'values' must match.");if(M(c.shape)>=oo)throw new Error(`values tensor size must less than ${oo}`);if(i.shape[1]>=oo)throw new Error(`trailing dim_size must less than ${oo} for int32 output type, was ${i.shape[1]}`);const u={sortedSequence:i,values:c},l={side:t};return A.runKernel(yc,u,l)}const Hc=_({searchSorted_:Q$});function Dm(n,e){return Hc(n,e,"left")}function Z$(n,e,t,s,r){const a=C(n,"x","maxPool"),o=1;let i=a,c=!1;a.rank===3&&(c=!0,i=G(a,[1,a.shape[0],a.shape[1],a.shape[2]])),S(i.rank===4,()=>`Error in maxPool: input must be rank 4 but got rank ${i.rank}.`),S(st(t,o),()=>`Error in maxPool: Either strides or dilations must be 1. Got strides ${t} and dilations '${o}'`),Dt("maxPool",s,r);const u={x:i},l={filterSize:e,strides:t,pad:s,dimRoundingMode:r},d=A.runKernel(Ui,u,l);return c?G(d,[d.shape[1],d.shape[2],d.shape[3]]):d}const ld=_({maxPool_:Z$});function J$(n,e=[1,1,1],t,s,r,a="NDHWC"){const o=C(n,"x","maxPool3d");let i=o,c=!1;o.rank===4&&(c=!0,i=G(o,[1,o.shape[0],o.shape[1],o.shape[2],o.shape[3]])),S(i.rank===5,()=>`Error in maxPool3d: x must be rank 5 but got rank ${i.rank}.`),S(a==="NDHWC",()=>`Error in maxPool3d: Only NDHWC is currently supported, but got dataFormat of ${a}`),Dt("maxPool3d",s,r);const u={x:i},l={filterSize:e,strides:t,pad:s,dimRoundingMode:r,dataFormat:a},d=A.runKernel(Gi,u,l);return c?G(d,[d.shape[1],d.shape[2],d.shape[3],d.shape[4]]):d}const Fm=_({maxPool3d_:J$});function ev(n,e,t,s,r=!1){const o={x:C(n,"x","maxPoolWithArgmax")},i={filterSize:e,strides:t,pad:s,includeBatchInIndex:r},c=A.runKernel(Hi,o,i);return{result:c[0],indexes:c[1]}}const Pm=_({maxPoolWithArgmax_:ev});function tv(n,e){let t=C(n,"a","maximum"),s=C(e,"b","maximum");[t,s]=Oe(t,s),t.dtype==="bool"&&(t=ke(t,"int32"),s=ke(s,"int32")),de(t.shape,s.shape);const r={a:t,b:s};return A.runKernel(fa,r)}const dd=_({maximum_:tv});function nv(n,e=null,t=!1){const r={x:C(n,"x","mean")},a={axis:e,keepDims:t};return A.runKernel(ji,r,a)}const Ir=_({mean_:nv});function Vn(n,e="float32"){if(Nt(n),e==="complex64"){const s=Vn(n,"float32"),r=Vn(n,"float32");return fn(s,r)}const t=Ye(M(n),e);return A.makeTensor(t,n,e)}function Rn(n,e="float32"){if(Nt(n),e==="complex64"){const s=Rn(n,"float32"),r=Vn(n,"float32");return fn(s,r)}const t=Qo(M(n),e);return A.makeTensor(t,n,e)}function Lm(n,e,{indexing:t="xy"}={}){if(t!=="xy"&&t!=="ij")throw new TypeError(`${t} is not a valid third argument to meshgrid`);if(n===void 0)return[];let s=C(n,"x","meshgrid",n instanceof Fe?n.dtype:"float32");if(e===void 0)return[s];let r=C(e,"y","meshgrid",e instanceof Fe?e.dtype:"float32");const a=M(s.shape),o=M(r.shape);return t==="xy"?(s=G(s,[1,-1]),r=G(r,[-1,1]),[ge(Rn([o,1],s.dtype),s),ge(r,Rn([1,a],r.dtype))]):(s=G(s,[-1,1]),r=G(r,[1,-1]),[ge(s,Rn([1,o],s.dtype)),ge(Rn([a,1],r.dtype),r)])}function sv(n,e){let t=C(n,"a","minimum"),s=C(e,"b","minimum");[t,s]=Oe(t,s),t.dtype==="bool"&&(t=ke(t,"int32"),s=ke(s,"int32")),de(t.shape,s.shape);const r={a:t,b:s};return A.runKernel(ma,r)}const Tr=_({minimum_:sv});function rv(n,e,t){S(t==="reflect"||t==="symmetric",()=>`Invalid mode. Mode must be either reflect or symmetric. Got ${t}.`);const s=C(n,"x","mirrorPad");if(s.rank===0)throw new Error("mirrorPad(scalar) is not defined. Pass non-scalar to mirrorPad");S(e.length===s.rank,()=>`Padding doesn't match input. Must be ${s.rank}. Got ${e.length}.`);const r=t==="reflect"?1:0;for(let i=0;i<s.rank;i++)S(e[i].length===2,()=>"Invalid number of paddings. Must be length of 2 each."),S(e[i][0]>=0&&e[i][0]<=s.shape[i]-r&&e[i][1]>=0&&e[i][1]<=s.shape[i]-r,()=>`Padding in dimension ${i} cannot be greater than or equal to ${s.shape[i]-r} or less than 0 for input of shape ${s.shape}`);const a={paddings:e,mode:t},o={x:s};return A.runKernel(Ki,o,a)}const Vm=_({mirrorPad_:rv});function av(n,e){let t=C(n,"a","mod"),s=C(e,"b","mod");[t,s]=Oe(t,s);const r={a:t,b:s};return A.runKernel(ga,r)}const Bm=_({mod_:av});function ov(n,e=null,t=!1){n=C(n,"x","moments");const s=fe(e,n.shape),r=Ir(n,s,t);let a=r.shape;t||(a=We(r.shape,s));const o=At(le(ke(n,"float32"),G(r,a))),i=Ir(o,s,t);return{mean:r,variance:i}}const Mm=_({moments_:ov});function iv(n,e,t,s){const r=C(e,"data","multiRNNCell"),a=$r(t,"c","multiRNNCell"),o=$r(s,"h","multiRNNCell");let i=r;const c=[];for(let d=0;d<n.length;d++){const p=n[d](i,a[d],o[d]);c.push(p[0]),c.push(p[1]),i=p[1]}const u=[],l=[];for(let d=0;d<c.length;d+=2)u.push(c[d]),l.push(c[d+1]);return[u,l]}const Wm=_({multiRNNCell_:iv});function cv(n,e,t,s=!1){const r=C(n,"logits","multinomial"),a=r.size,o=r.rank;if(a<2)throw new Error(`Error in multinomial: you need at least 2 outcomes, but got ${a}.`);if(o>2)throw new Error(`Rank of probabilities must be 1 or 2, but is ${o}`);t=t||Math.random();const c={logits:o===1?G(r,[1,-1]):r},u={numSamples:e,seed:t,normalized:s},l=A.runKernel(Xi,c,u);return o===1?G(l,[l.size]):l}const zm=_({multinomial_:cv});function uv(n,e){let t=C(n,"a","notEqual","string_or_numeric"),s=C(e,"b","notEqual","string_or_numeric");[t,s]=Oe(t,s),de(t.shape,s.shape);const r={a:t,b:s};return A.runKernel(xa,r)}const pd=_({notEqual_:uv});function lv(n,e,t=1,s=0,r="int32"){if(e<2)throw new Error(`Error in oneHot: depth must be >=2, but it is ${e}`);const o={indices:C(n,"indices","oneHot","int32")},i={dtype:r,depth:e,onValue:t,offValue:s};return A.runKernel(tc,o,i)}const Po=_({oneHot_:lv});function dv(n){const t={x:C(n,"x","onesLike")};return A.runKernel(ec,t)}const Um=_({onesLike_:dv});function pv(n,e){const t=C(n,"v1","outerProduct"),s=C(e,"v2","outerProduct");S(t.rank===1&&s.rank===1,()=>`Error in outerProduct: inputs must be rank 1, but got ranks ${t.rank} and ${s.rank}.`);const r=G(t,[-1,1]),a=G(s,[1,-1]);return ge(r,a)}const Gm=_({outerProduct_:pv});function hv(n,e,t=0){const s=C(n,"x","pad");if(s.rank===0)throw new Error("pad(scalar) is not defined. Pass non-scalar to pad");const r={paddings:e,constantValue:t},a={x:s};return A.runKernel(sc,a,r)}const Xs=_({pad_:hv});function fv(n,e,t=0){return S(e.length===2,()=>"Invalid number of paddings. Must be length of 2."),Xs(n,[e],t)}const Hm=_({pad1d_:fv});function mv(n,e,t=0){return S(e.length===2&&e[0].length===2&&e[1].length===2,()=>"Invalid number of paddings. Must be length of 2 each."),Xs(n,e,t)}const jm=_({pad2d_:mv});function gv(n,e,t=0){return S(e.length===3&&e[0].length===2&&e[1].length===2&&e[2].length===2,()=>"Invalid number of paddings. Must be length of 2 each."),Xs(n,e,t)}const qm=_({pad3d_:gv});function yv(n,e,t=0){return S(e.length===4&&e[0].length===2&&e[1].length===2&&e[2].length===2&&e[3].length===2,()=>"Invalid number of paddings. Must be length of 2 each."),Xs(n,e,t)}const Km=_({pad4d_:yv});function xv(n,e,t){const s=C(n,"x","spaceToBatchND");S(s.rank>=1+e.length,()=>`input rank ${s.rank} should be > than [blockShape] ${e.length}`),S(t.length===e.length,()=>`paddings.shape[0] ${t.length} must be equal to [blockShape] ${e.length}`),S(s.shape.reduce((o,i,c)=>c>0&&c<=e.length?o&&(i+t[c-1][0]+t[c-1][1])%e[c-1]===0:o,!0),()=>`input spatial dimensions ${s.shape.slice(1)} with paddings ${t.toString()} must be divisible by blockShapes ${e.toString()}`);const r={x:s},a={blockShape:e,paddings:t};return A.runKernel($c,r,a)}const hd=_({spaceToBatchND_:xv});function bv(n,e,t,s,r,a,o){r==null&&(r=[1,1]),a==null&&(a=1),s===0&&(s="valid");const i=C(n,"x","maxPool");let c=i,u=!1;i.rank===3&&(u=!0,c=G(i,[1,i.shape[0],i.shape[1],i.shape[2]])),S(st(a,r),()=>`Error in pool: Either strides or dilations must be 1. Got strides ${a} and dilations '${r}'`);const l=Ot(c.shape,e,a,r,s),d=[l.dilationHeight,l.dilationWidth];let p;s==="same"?p=$v([l.filterHeight,l.filterWidth],d):p=[[0,0],[0,0]];const h=d[0]===1&&d[1]===1,[f,g]=wv([l.inHeight,l.inWidth],d,p),m=h?s:"valid",y=h?c:hd(c,d,f),$=(t==="avg"?()=>ql(y,e,a,m,o):()=>ld(y,e,a,m,o))(),w=h?$:Kl($,d,g);return u?G(w,[w.shape[1],w.shape[2],w.shape[3]]):w}function wv(n,e,t){const s=t.map(l=>l[0]),r=t.map(l=>l[1]),a=n.concat(s,r),o=e.map((l,d)=>(l-a[d]%l)%l),i=r.map((l,d)=>l+o[d]),c=e.map((l,d)=>[s[d],i[d]]),u=e.map((l,d)=>[0,o[d]]);return[c,u]}function $v(n,e){const s=n.map((o,i)=>o+(o-1)*(e[i]-1)).map(o=>o-1),r=s.map(o=>Math.floor(o/2)),a=s.map((o,i)=>o-r[i]);return s.map((o,i)=>[r[i],a[i]])}const Xm=_({pool_:bv});function vv(n,e){const t=C(n,"x","prelu"),s=C(e,"alpha","prelu"),r={x:t,alpha:s};return A.runKernel(rc,r)}const fd=_({prelu_:vv});function Nv(n,e=null,t=!1){let s=C(n,"x","prod");s.dtype==="bool"&&(s=ke(s,"int32"));const r={x:s},a={axis:e,keepDims:t};return A.runKernel(ac,r,a)}const Ym=_({prod_:Nv});function Cv(n,e,t,s){const r=n.map((l,d)=>C(l,`tensors${d}`,"raggedGather","int32")),a=C(e,"paramsDenseValues","raggedGather"),o=C(t,"indices","raggedGather","int32"),i={paramsNestedSplits:r,paramsDenseValues:a,indices:o},c={outputRaggedRank:s},u=A.runKernel(oc,i,c);return{outputNestedSplits:u.slice(0,u.length-1),outputDenseValues:u[u.length-1]}}const Qm=_({raggedGather_:Cv});function Sv(n,e,t){const s=C(n,"starts","raggedRange"),r=C(e,"limits","raggedRange",s.dtype),a=C(t,"deltas","raggedRange",s.dtype),o={starts:s,limits:r,deltas:a},i=A.runKernel(ic,o);return{rtNestedSplits:i[0],rtDenseValues:i[1]}}const Zm=_({raggedRange_:Sv});function Iv(n,e,t,s,r){const a=C(n,"shape","raggedTensorToTensor","int32"),o=C(e,"values","raggedTensorToTensor"),i=C(t,"defaultValue","raggedTensorToTensor",o.dtype),c=s.map((d,p)=>C(d,`tensors${p}`,"raggedTensorToTensor","int32")),u={shape:a,values:o,defaultValue:i,rowPartitionTensors:c},l={rowPartitionTypes:r};return A.runKernel(cc,u,l)}const Jm=_({raggedTensorToTensor_:Iv});function Tv(n,e,t){Nt(n);const s=M(n);let r=null;if(t==null||t==="float32")r=new Float32Array(s);else if(t==="int32")r=new Int32Array(s);else if(t==="bool")r=new Uint8Array(s);else throw new Error(`Unknown data type ${t}`);for(let a=0;a<s;a++)r[a]=e();return A.makeTensor(r,n,t)}const eg=_({rand_:Tv});var bo={exports:{}},kv=bo.exports,Wp;function Ev(){return Wp||(Wp=1,(function(n){(function(e,t,s){function r(c){var u=this,l=i();u.next=function(){var d=2091639*u.s0+u.c*23283064365386963e-26;return u.s0=u.s1,u.s1=u.s2,u.s2=d-(u.c=d|0)},u.c=1,u.s0=l(" "),u.s1=l(" "),u.s2=l(" "),u.s0-=l(c),u.s0<0&&(u.s0+=1),u.s1-=l(c),u.s1<0&&(u.s1+=1),u.s2-=l(c),u.s2<0&&(u.s2+=1),l=null}function a(c,u){return u.c=c.c,u.s0=c.s0,u.s1=c.s1,u.s2=c.s2,u}function o(c,u){var l=new r(c),d=u&&u.state,p=l.next;return p.int32=function(){return l.next()*4294967296|0},p.double=function(){return p()+(p()*2097152|0)*11102230246251565e-32},p.quick=p,d&&(typeof d=="object"&&a(d,l),p.state=function(){return a(l,{})}),p}function i(){var c=4022871197,u=function(l){l=String(l);for(var d=0;d<l.length;d++){c+=l.charCodeAt(d);var p=.02519603282416938*c;c=p>>>0,p-=c,p*=c,c=p>>>0,p-=c,c+=p*4294967296}return(c>>>0)*23283064365386963e-26};return u}t&&t.exports?t.exports=o:this.alea=o})(kv,n)})(bo)),bo.exports}var wo={exports:{}},Rv=wo.exports,zp;function _v(){return zp||(zp=1,(function(n){(function(e,t,s){function r(i){var c=this,u="";c.x=0,c.y=0,c.z=0,c.w=0,c.next=function(){var d=c.x^c.x<<11;return c.x=c.y,c.y=c.z,c.z=c.w,c.w^=c.w>>>19^d^d>>>8},i===(i|0)?c.x=i:u+=i;for(var l=0;l<u.length+64;l++)c.x^=u.charCodeAt(l)|0,c.next()}function a(i,c){return c.x=i.x,c.y=i.y,c.z=i.z,c.w=i.w,c}function o(i,c){var u=new r(i),l=c&&c.state,d=function(){return(u.next()>>>0)/4294967296};return d.double=function(){do var p=u.next()>>>11,h=(u.next()>>>0)/4294967296,f=(p+h)/(1<<21);while(f===0);return f},d.int32=u.next,d.quick=d,l&&(typeof l=="object"&&a(l,u),d.state=function(){return a(u,{})}),d}t&&t.exports?t.exports=o:this.xor128=o})(Rv,n)})(wo)),wo.exports}var $o={exports:{}},Av=$o.exports,Up;function Ov(){return Up||(Up=1,(function(n){(function(e,t,s){function r(i){var c=this,u="";c.next=function(){var d=c.x^c.x>>>2;return c.x=c.y,c.y=c.z,c.z=c.w,c.w=c.v,(c.d=c.d+362437|0)+(c.v=c.v^c.v<<4^(d^d<<1))|0},c.x=0,c.y=0,c.z=0,c.w=0,c.v=0,i===(i|0)?c.x=i:u+=i;for(var l=0;l<u.length+64;l++)c.x^=u.charCodeAt(l)|0,l==u.length&&(c.d=c.x<<10^c.x>>>4),c.next()}function a(i,c){return c.x=i.x,c.y=i.y,c.z=i.z,c.w=i.w,c.v=i.v,c.d=i.d,c}function o(i,c){var u=new r(i),l=c&&c.state,d=function(){return(u.next()>>>0)/4294967296};return d.double=function(){do var p=u.next()>>>11,h=(u.next()>>>0)/4294967296,f=(p+h)/(1<<21);while(f===0);return f},d.int32=u.next,d.quick=d,l&&(typeof l=="object"&&a(l,u),d.state=function(){return a(u,{})}),d}t&&t.exports?t.exports=o:this.xorwow=o})(Av,n)})($o)),$o.exports}var vo={exports:{}},Dv=vo.exports,Gp;function Fv(){return Gp||(Gp=1,(function(n){(function(e,t,s){function r(i){var c=this;c.next=function(){var l=c.x,d=c.i,p,h;return p=l[d],p^=p>>>7,h=p^p<<24,p=l[d+1&7],h^=p^p>>>10,p=l[d+3&7],h^=p^p>>>3,p=l[d+4&7],h^=p^p<<7,p=l[d+7&7],p=p^p<<13,h^=p^p<<9,l[d]=h,c.i=d+1&7,h};function u(l,d){var p,h=[];if(d===(d|0))h[0]=d;else for(d=""+d,p=0;p<d.length;++p)h[p&7]=h[p&7]<<15^d.charCodeAt(p)+h[p+1&7]<<13;for(;h.length<8;)h.push(0);for(p=0;p<8&&h[p]===0;++p);for(p==8?h[7]=-1:h[p],l.x=h,l.i=0,p=256;p>0;--p)l.next()}u(c,i)}function a(i,c){return c.x=i.x.slice(),c.i=i.i,c}function o(i,c){i==null&&(i=+new Date);var u=new r(i),l=c&&c.state,d=function(){return(u.next()>>>0)/4294967296};return d.double=function(){do var p=u.next()>>>11,h=(u.next()>>>0)/4294967296,f=(p+h)/(1<<21);while(f===0);return f},d.int32=u.next,d.quick=d,l&&(l.x&&a(l,u),d.state=function(){return a(u,{})}),d}t&&t.exports?t.exports=o:this.xorshift7=o})(Dv,n)})(vo)),vo.exports}var No={exports:{}},Pv=No.exports,Hp;function Lv(){return Hp||(Hp=1,(function(n){(function(e,t,s){function r(i){var c=this;c.next=function(){var l=c.w,d=c.X,p=c.i,h,f;return c.w=l=l+1640531527|0,f=d[p+34&127],h=d[p=p+1&127],f^=f<<13,h^=h<<17,f^=f>>>15,h^=h>>>12,f=d[p]=f^h,c.i=p,f+(l^l>>>16)|0};function u(l,d){var p,h,f,g,m,y=[],x=128;for(d===(d|0)?(h=d,d=null):(d=d+"\0",h=0,x=Math.max(x,d.length)),f=0,g=-32;g<x;++g)d&&(h^=d.charCodeAt((g+32)%d.length)),g===0&&(m=h),h^=h<<10,h^=h>>>15,h^=h<<4,h^=h>>>13,g>=0&&(m=m+1640531527|0,p=y[g&127]^=h+m,f=p==0?f+1:0);for(f>=128&&(y[(d&&d.length||0)&127]=-1),f=127,g=512;g>0;--g)h=y[f+34&127],p=y[f=f+1&127],h^=h<<13,p^=p<<17,h^=h>>>15,p^=p>>>12,y[f]=h^p;l.w=m,l.X=y,l.i=f}u(c,i)}function a(i,c){return c.i=i.i,c.w=i.w,c.X=i.X.slice(),c}function o(i,c){i==null&&(i=+new Date);var u=new r(i),l=c&&c.state,d=function(){return(u.next()>>>0)/4294967296};return d.double=function(){do var p=u.next()>>>11,h=(u.next()>>>0)/4294967296,f=(p+h)/(1<<21);while(f===0);return f},d.int32=u.next,d.quick=d,l&&(l.X&&a(l,u),d.state=function(){return a(u,{})}),d}t&&t.exports?t.exports=o:this.xor4096=o})(Pv,n)})(No)),No.exports}var Co={exports:{}},Vv=Co.exports,jp;function Bv(){return jp||(jp=1,(function(n){(function(e,t,s){function r(i){var c=this,u="";c.next=function(){var d=c.b,p=c.c,h=c.d,f=c.a;return d=d<<25^d>>>7^p,p=p-h|0,h=h<<24^h>>>8^f,f=f-d|0,c.b=d=d<<20^d>>>12^p,c.c=p=p-h|0,c.d=h<<16^p>>>16^f,c.a=f-d|0},c.a=0,c.b=0,c.c=-1640531527,c.d=1367130551,i===Math.floor(i)?(c.a=i/4294967296|0,c.b=i|0):u+=i;for(var l=0;l<u.length+20;l++)c.b^=u.charCodeAt(l)|0,c.next()}function a(i,c){return c.a=i.a,c.b=i.b,c.c=i.c,c.d=i.d,c}function o(i,c){var u=new r(i),l=c&&c.state,d=function(){return(u.next()>>>0)/4294967296};return d.double=function(){do var p=u.next()>>>11,h=(u.next()>>>0)/4294967296,f=(p+h)/(1<<21);while(f===0);return f},d.int32=u.next,d.quick=d,l&&(typeof l=="object"&&a(l,u),d.state=function(){return a(u,{})}),d}t&&t.exports?t.exports=o:this.tychei=o})(Vv,n)})(Co)),Co.exports}var So={exports:{}};const Mv={},Wv=Object.freeze(Object.defineProperty({__proto__:null,default:Mv},Symbol.toStringTag,{value:"Module"})),zv=xl(Wv);var Uv=So.exports,qp;function Gv(){return qp||(qp=1,(function(n){(function(e,t,s){var r=256,a=6,o=52,i="random",c=s.pow(r,a),u=s.pow(2,o),l=u*2,d=r-1,p;function h(w,N,I){var E=[];N=N==!0?{entropy:!0}:N||{};var R=y(m(N.entropy?[w,$(t)]:w??x(),3),E),k=new f(E),T=function(){for(var v=k.g(a),O=c,D=0;v<u;)v=(v+D)*r,O*=r,D=k.g(1);for(;v>=l;)v/=2,O/=2,D>>>=1;return(v+D)/O};return T.int32=function(){return k.g(4)|0},T.quick=function(){return k.g(4)/4294967296},T.double=T,y($(k.S),t),(N.pass||I||function(v,O,D,F){return F&&(F.S&&g(F,k),v.state=function(){return g(k,{})}),D?(s[i]=v,O):v})(T,R,"global"in N?N.global:this==s,N.state)}function f(w){var N,I=w.length,E=this,R=0,k=E.i=E.j=0,T=E.S=[];for(I||(w=[I++]);R<r;)T[R]=R++;for(R=0;R<r;R++)T[R]=T[k=d&k+w[R%I]+(N=T[R])],T[k]=N;(E.g=function(v){for(var O,D=0,F=E.i,P=E.j,V=E.S;v--;)O=V[F=d&F+1],D=D*r+V[d&(V[F]=V[P=d&P+O])+(V[P]=O)];return E.i=F,E.j=P,D})(r)}function g(w,N){return N.i=w.i,N.j=w.j,N.S=w.S.slice(),N}function m(w,N){var I=[],E=typeof w,R;if(N&&E=="object")for(R in w)try{I.push(m(w[R],N-1))}catch{}return I.length?I:E=="string"?w:w+"\0"}function y(w,N){for(var I=w+"",E,R=0;R<I.length;)N[d&R]=d&(E^=N[d&R]*19)+I.charCodeAt(R++);return $(N)}function x(){try{var w;return p&&(w=p.randomBytes)?w=w(r):(w=new Uint8Array(r),(e.crypto||e.msCrypto).getRandomValues(w)),$(w)}catch{var N=e.navigator,I=N&&N.plugins;return[+new Date,e,I,e.screen,$(t)]}}function $(w){return String.fromCharCode.apply(0,w)}if(y(s.random(),t),n.exports){n.exports=h;try{p=zv}catch{}}else s["seed"+i]=h})(typeof self<"u"?self:Uv,[],Math)})(So)),So.exports}var Cu,Kp;function Hv(){if(Kp)return Cu;Kp=1;var n=Ev(),e=_v(),t=Ov(),s=Fv(),r=Lv(),a=Bv(),o=Gv();return o.alea=n,o.xor128=e,o.xorwow=t,o.xorshift7=s,o.xor4096=r,o.tychei=a,Cu=o,Cu}var jc=Hv();const jv=.001,tg=.1;function qv(n,e,t){return t==null&&(t=md()),Yu(n,e,(s,r)=>gd(s,r,t))}function md(){return A.backend.floatPrecision()===32?jv:tg}function Yu(n,e,t){let s=!0;if((Ge(n)||Ge(e))&&(s=!1),Ge(n)&&Ge(e)&&(s=!0),s){const o=n.constructor.name,i=e.constructor.name;if(o!==i)throw new Error(`Arrays are of different type. Actual: ${o}. Expected: ${i}`)}if(Array.isArray(n)&&Array.isArray(e)){const o=Qt(n),i=Qt(e);if(!we(o,i))throw new Error(`Arrays have different shapes. Actual: [${o}]. Expected: [${i}]`)}const r=Ge(n)?n:Yt(n),a=Ge(e)?e:Yt(e);if(r.length!==a.length)throw new Error(`Arrays have different lengths actual: ${r.length} vs expected: ${a.length}.
Actual:   ${r}.
Expected: ${a}.`);for(let o=0;o<a.length;++o){const i=r[o],c=a[o];if(!t(i,c))throw new Error(`Arrays differ: actual[${o}] = ${i}, expected[${o}] = ${c}.
Actual:   ${r}.
Expected: ${a}.`)}typeof expect<"u"&&expect().nothing()}function Kv(n,e){n().then(()=>e.fail(),()=>e()),typeof expect<"u"&&expect().nothing()}function Xv(n,e){const t=typeof e=="string"||typeof e=="number"||typeof e=="boolean"?[e]:e;return jt(n)||jt(n[0])||jt(e)||jt(e[0])?Yu(n,t,(s,r)=>s==r):Yu(n,e,(s,r)=>gd(s,r,0))}function Yv(n,e,t){if(t==null&&(t=md()),!gd(n,e,t))throw new Error(`Numbers differ: actual === ${n}, expected === ${e}`);typeof expect<"u"&&expect().nothing()}function gd(n,e,t){return!isFinite(n)&&!isFinite(e)?!0:!(isNaN(n)||isNaN(e)||Math.abs(n-e)>t)}function Qv(n,e,t){for(let s=0;s<n.length;s++)if(n[s]<e||n[s]>t)throw new Error(`Value out of range:${n[s]} low: ${e}, high: ${t}`)}function Zv(n,e){const t=new Float32Array(n),s=new Float32Array(e);if(t.length!==s.length)throw new Error(`Expected ArrayBuffer to be of length ${s.length}, but it was ${t.length}`);for(let r=0;r<s.length;r++)if(t[r]!==s[r])throw new Error(`Expected ArrayBuffer value at ${r} to be ${s[r]} but got ${t[r]} instead`)}function ng(n){for(let e=0;e<n.length;e++){const t=n[e];Array.isArray(t)?ng(t):n[e]=Kt(t)}return n}function Jv(n){const e=document.createElement("video");return"playsInline"in e&&(e.playsInline=!0),e.muted=!0,e.loop=!0,e.style.position="fixed",e.style.left="0px",e.style.top="0px",e.preload="auto",e.appendChild(n),new Promise(t=>{e.addEventListener("loadeddata",s=>t(e)),e.load()})}async function eN(n){await n.play(),"requestVideoFrameCallback"in n&&await new Promise(e=>{n.requestVideoFrameCallback(e)})}const tN=Object.freeze(Object.defineProperty({__proto__:null,TEST_EPSILON_FLOAT16:tg,createVideoElement:Jv,encodeStrings:ng,expectArrayBuffersEqual:Zv,expectArraysClose:qv,expectArraysEqual:Xv,expectNumbersClose:Yv,expectPromiseToFail:Kv,expectValuesInRange:Qv,play:eN,testEpsilon:md},Symbol.toStringTag,{value:"Module"}));class yd{constructor(e,t,s,r,a){this.mean=e,this.stdDev=t,this.dtype=s,this.nextVal=NaN,this.truncated=r,this.truncated&&(this.upper=this.mean+this.stdDev*2,this.lower=this.mean-this.stdDev*2);const o=a||Math.random();this.random=jc.alea(o.toString())}nextValue(){if(!isNaN(this.nextVal)){const r=this.nextVal;return this.nextVal=NaN,r}let e,t,s=!1;for(;!s;){let r,a,o;do r=2*this.random()-1,a=2*this.random()-1,o=r*r+a*a;while(o>=1||o===0);const i=Math.sqrt(-2*Math.log(o)/o);e=this.mean+this.stdDev*r*i,t=this.mean+this.stdDev*a*i,(!this.truncated||this.isValidTruncated(e))&&(s=!0)}return(!this.truncated||this.isValidTruncated(t))&&(this.nextVal=this.convertValue(t)),this.convertValue(e)}convertValue(e){return this.dtype==null||this.dtype==="float32"?e:Math.round(e)}isValidTruncated(e){return e<=this.upper&&e>=this.lower}}class nN{constructor(e,t,s,r){this.alpha=e,this.beta=1/t,this.dtype=s;const a=r||Math.random();this.randu=jc.alea(a.toString()),this.randn=new yd(0,1,s,!1,this.randu()),e<1?this.d=e+2/3:this.d=e-1/3,this.c=1/Math.sqrt(9*this.d)}nextValue(){let e,t,s,r,a,o;for(;;){do r=this.randn.nextValue(),o=1+this.c*r;while(o<=0);if(o*=o*o,e=r*r,t=1-.331*e*e,s=.5*e+this.d*(1-o+Math.log(o)),a=this.randu(),a<t||Math.log(a)<s)break}return o=1/this.beta*this.d*o,this.alpha<1&&(o*=Math.pow(this.randu(),1/this.alpha)),this.convertValue(o)}convertValue(e){return this.dtype==="float32"?e:Math.round(e)}}class sN{constructor(e=0,t=1,s,r){if(this.canReturnFloat=()=>this.dtype==null||this.dtype==="float32",this.min=e,this.range=t-e,this.dtype=s,r==null&&(r=Math.random()),typeof r=="number"&&(r=r.toString()),!this.canReturnFloat()&&this.range<=1)throw new Error(`The difference between ${e} - ${t} <= 1 and dtype is not float`);this.random=jc.alea(r)}convertValue(e){return this.canReturnFloat()?e:Math.round(e)}nextValue(){return this.convertValue(this.min+this.range*this.random())}}function rN(n,e,t=1,s="float32",r){if(Nt(n),t==null&&(t=1),s==null&&(s="float32"),s!=="float32"&&s!=="int32")throw new Error(`Unsupported data type ${s}`);const a=new nN(e,t,s,r),o=ie(n,s);for(let i=0;i<o.values.length;i++)o.values[i]=a.nextValue();return o.toTensor()}const sg=_({randomGamma_:rN});function aN(n,e=0,t=1,s,r){if(Nt(n),s!=null&&s==="bool")throw new Error(`Unsupported data type ${s}`);const a=new yd(e,t,s,!1,r),o=ie(n,s);for(let i=0;i<o.values.length;i++)o.values[i]=a.nextValue();return o.toTensor()}const xd=_({randomNormal_:aN});function oN(n,e,t){if(e!=null&&e==="bool")throw new Error(`Unsupported data type ${e}`);return xd(n,0,1,e,t)}const rg=_({randomStandardNormal_:oN});function iN(n,e=0,t=1,s="float32",r){Nt(n);const a=ie(n,s),o=new sN(e,t,null,r);for(let i=0;i<a.values.length;i++)a.values[i]=o.nextValue();return a.toTensor()}const qc=_({randomUniform_:iN});function cN(n,e,t,s){return qc(n,e,t,"int32",s)}const ag=_({randomUniformInt_:cN});function Bs(n,e,t=1,s="float32"){if(t===0)throw new Error("Cannot have a step of zero");const r={start:n,stop:e,step:t,dtype:s};return A.runKernel(uc,{},r)}function uN(n){const t={input:C(n,"input","real")};return A.runKernel(lc,t)}const Ms=_({real_:uN});function lN(n){const t={x:C(n,"x","reciprocal")};return A.runKernel(wa,t)}const og=_({reciprocal_:lN});function dN(n){const t={x:C(n,"x","relu")};return A.runKernel($a,t)}const Ka=_({relu_:dN});function pN(n){const t={x:C(n,"x","relu6")};return A.runKernel(va,t)}const bd=_({relu6_:pN});function hN(n,e){const s={x:C(n,"x","reverse")},r={dims:e};return A.runKernel(fc,s,r)}const Bn=_({reverse_:hN});function fN(n){const e=C(n,"x","reverse");return S(e.rank===1,()=>`Error in reverse1D: x must be rank 1 but got rank ${e.rank}.`),Bn(e,0)}const ig=_({reverse1d_:fN});function mN(n,e){const t=C(n,"x","reverse");return S(t.rank===2,()=>`Error in reverse2D: x must be rank 2 but got rank ${t.rank}.`),Bn(t,e)}const cg=_({reverse2d_:mN});function gN(n,e){const t=C(n,"x","reverse");return S(t.rank===3,()=>`Error in reverse3D: x must be rank 3 but got rank ${t.rank}.`),Bn(t,e)}const ug=_({reverse3d_:gN});function yN(n,e){const t=C(n,"x","reverse");return S(t.rank===4,()=>`Error in reverse4D: x must be rank 4 but got rank ${t.rank}.`),Bn(t,e)}const lg=_({reverse4d_:yN});function xN(n){const t={x:C(n,"x","round")};return A.runKernel(Na,t)}const wd=_({round_:xN});function bN(n){const t={x:C(n,"x","rsqrt","float32")};return A.runKernel(Ca,t)}const dg=_({rsqrt_:bN});function wN(n){const t={x:C(n,"x","selu")};return A.runKernel(Sa,t)}const pg=_({selu_:wN});function $N(n,e,t,s,r,a=[1,1],o="NHWC"){const i=C(n,"x","separableConv2d"),c=C(e,"depthwiseFilter","separableConv2d"),u=C(t,"pointwiseFilter","separableConv2d");let l=i,d=!1;if(i.rank===3&&(d=!0,l=G(i,[1,i.shape[0],i.shape[1],i.shape[2]])),o==="NCHW")throw new Error("separableConv2d currently does not support dataFormat NCHW; only NHWC is supported");S(l.rank===4,()=>`Error in separableConv2d: input must be rank 4, but got rank ${l.rank}.`),S(c.rank===4,()=>`Error in separableConv2d: depthwise filter must be rank 4, but got rank ${c.rank}.`),S(u.rank===4,()=>`Error in separableConv2d: pointwise filter must be rank 4, but got rank ${c.rank}.`),S(u.shape[0]===1,()=>`Error in separableConv2d: the first dimension of pointwise filter  must be 1, but got ${u.shape[0]}.`),S(u.shape[1]===1,()=>`Error in separableConv2d: the second dimension of pointwise filter must be 1, but got ${u.shape[1]}.`);const p=c.shape[2],h=c.shape[3];S(u.shape[2]===p*h,()=>`Error in separableConv2d: the third dimension of pointwise filter must be ${p*h}, but got ${u.shape[2]}.`);const f=zc(l,c,s,r,o,a),m=Ua(f,u,1,"valid",o);return d?G(m,[m.shape[1],m.shape[2],m.shape[3]]):m}const hg=_({separableConv2d_:$N});async function vN(n,e){const t=C(n,"x","setdiff1d"),s=C(e,"y","setdiff1d");S(t.dtype===s.dtype,()=>`x and y should have the same dtype, but got x (${t.dtype}) and y (${s.dtype}).`),S(t.rank===1,()=>`x should be 1D tensor, but got x (${t.shape}).`),S(s.rank===1,()=>`y should be 1D tensor, but got y (${s.shape}).`);const r=await t.data(),a=await s.data(),o=new Set(a);let i=0;for(let l=0;l<r.length;l++)o.has(r[l])||i++;const c=new Me([i],t.dtype),u=new Me([i],"int32");for(let l=0,d=0;l<r.length;l++)o.has(r[l])||(c.values[d]=r[l],u.values[d]=l,d++);return[c.toTensor(),u.toTensor()]}const fg=vN;function NN(n){const t={x:C(n,"x","sign")};return A.runKernel(ka,t)}const mg=_({sign_:NN});function CN(n){const t={x:C(n,"x","sin","float32")};return A.runKernel(Ia,t)}const gg=_({sin_:CN});function SN(n){const t={x:C(n,"x","sinh")};return A.runKernel(Ta,t)}const yg=_({sinh_:SN});function IN(n,e,t){const s=C(n,"x","slice1d");return S(s.rank===1,()=>`slice1d expects a rank-1 tensor, but got a rank-${s.rank} tensor`),ve(s,[e],[t])}const xg=_({slice1d_:IN});function TN(n,e,t){const s=C(n,"x","slice2d");return S(s.rank===2,()=>`slice2d expects a rank-2 tensor, but got a rank-${s.rank} tensor`),ve(s,e,t)}const bg=_({slice2d_:TN});function kN(n,e,t){const s=C(n,"x","slice3d");return S(s.rank===3,()=>`slice3d expects a rank-3 tensor, but got a rank-${s.rank} tensor`),ve(s,e,t)}const wg=_({slice3d_:kN});function EN(n,e,t){const s=C(n,"x","slice4d");return S(s.rank===4,()=>`slice4d expects a rank-4 tensor, but got a rank-${s.rank} tensor`),ve(s,e,t)}const $g=_({slice4d_:EN});function RN(n,e=-1){const t=C(n,"logits","softmax","float32");if(e===-1&&(e=t.rank-1),e!==t.rank-1)throw Error(`Softmax along a non-last dimension is not yet supported. Logits was rank ${t.rank} and dim was ${e}`);const s={logits:t},r={dim:e};return A.runKernel(Nc,s,r)}const vg=_({softmax_:RN});function _N(n){S(n.dtype==="complex64",()=>`The dtype for tf.spectral.fft() must be complex64 but got ${n.dtype}.`);const e={input:n};return A.runKernel(_i,e)}const Kc=_({fft_:_N});function AN(n){S(n.dtype==="complex64",()=>`The dtype for tf.spectral.ifft() must be complex64 but got ${n.dtype}.`);const e={input:n};return A.runKernel(Li,e)}const kr=_({ifft_:AN});function ON(n){const e=n.shape[n.shape.length-1],t=n.size/e;let s;if(e<=2){const r=G(n,[t,e]);s=kr(r)}else{const r=[t,2*(e-1)],a=G(Ms(n),[t,e]),o=G(qa(n),[t,e]),i=Bn(ve(a,[0,1],[t,e-2]),1),c=Q(Bn(ve(o,[0,1],[t,e-2]),1),pe(-1)),u=nt([a,i],1),l=nt([o,c],1),d=G(fn(u,l),[r[0],r[1]]);s=kr(d)}if(s=Ms(s),n.rank===3&&n.shape[0]!==0){const r=s,a=n.shape[0];s=G(s,[a,s.shape[0]/a,s.shape[1]]),r.dispose()}return s}const $d=_({irfft_:ON});function DN(n,e,t=0){const r={x:C(n,"x","split")},a={numOrSizeSplits:e,axis:t};return A.runKernel(vc,r,a)}const Ws=_({split_:DN});function FN(n,e){S(n.dtype==="float32",()=>`The dtype for rfft() must be real value but got ${n.dtype}`);let t=n.shape[n.shape.length-1];const s=n.size/t;let r;if(e!=null&&e<t){const f=n.shape.map(m=>0),g=n.shape.map(m=>m);g[n.shape.length-1]=e,r=ve(n,f,g),t=e}else if(e!=null&&e>t){const f=n.shape.map(g=>g);f[n.shape.length-1]=e-t,r=nt([n,Vn(f)],n.shape.length-1),t=e}else r=n;const a=$t(r),o=G(fn(r,a),[s,t]),i=Kc(o),c=Math.floor(t/2)+1,u=Ms(i),l=qa(i),d=Ws(u,[c,t-c],u.shape.length-1),p=Ws(l,[c,t-c],l.shape.length-1),h=r.shape.slice();return h[r.shape.length-1]=c,G(fn(d[0],p[0]),h)}const Xc=_({rfft_:FN});function PN(n,e){let t=C(n,"a","squaredDifference"),s=C(e,"b","squaredDifference");[t,s]=Oe(t,s),de(t.shape,s.shape);const r={a:t,b:s},a={};return A.runKernel(Aa,r,a)}const vd=_({squaredDifference_:PN});function LN(n,e){const t=C(n,"x","squeeze","string_or_numeric");return G(t,yn(t.shape,e).newShape)}const Yc=_({squeeze_:LN});function VN(n,e=0){const t=$r(n,"tensors","stack","string_or_numeric");S(t.length>=1,()=>"Pass at least one tensor to tf.stack"),t.length>0&&S(e<=t[0].rank,()=>"Axis must be <= rank of the tensor");const s=t,r={axis:e};return A.runKernel(nc,s,r)}const en=_({stack_:VN});function BN(n,e=0){const s={x:C(n,"x","step")},r={alpha:e};return A.runKernel(Va,s,r)}const Nd=_({step_:BN});function MN(n,e,t,s,r=0,a=0,o=0,i=0,c=0){const l={x:C(n,"x","stridedSlice","string_or_numeric")},d={begin:e,end:t,strides:s,beginMask:r,endMask:a,ellipsisMask:o,newAxisMask:i,shrinkAxisMask:c};return A.runKernel(Ec,l,d)}const Ng=_({stridedSlice_:MN});function WN(n){const t={x:C(n,"x","tan","float32")};return A.runKernel(Fa,t)}const Cg=_({tan_:WN});function It(n,e){bs(n);const t=Qt(n,e);if(t.length!==1)throw new Error("tensor1d() requires values to be a flat/TypedArray");return zn(n,null,t,e)}function Ds(n,e,t){if(bs(n),e!=null&&e.length!==2)throw new Error("tensor2d() requires shape to have two numbers");const s=Qt(n,t);if(s.length!==2&&s.length!==1)throw new Error("tensor2d() requires values to be number[][] or flat/TypedArray");if(s.length===1&&e==null)throw new Error("tensor2d() requires shape to be provided when `values` are a flat/TypedArray");return zn(n,e,s,t)}function Cd(n,e,t){if(bs(n),e!=null&&e.length!==3)throw new Error("tensor3d() requires shape to have three numbers");const s=Qt(n,t);if(s.length!==3&&s.length!==1)throw new Error("tensor3d() requires values to be number[][][] or flat/TypedArray");if(s.length===1&&e==null)throw new Error("tensor3d() requires shape to be provided when `values` are a flat array");return zn(n,e,s,t)}function Sg(n,e,t){if(bs(n),e!=null&&e.length!==4)throw new Error("tensor4d() requires shape to have four numbers");const s=Qt(n,t);if(s.length!==4&&s.length!==1)throw new Error("tensor4d() requires values to be number[][][][] or flat/TypedArray");if(s.length===1&&e==null)throw new Error("tensor4d() requires shape to be provided when `values` are a flat array");return zn(n,e,s,t)}function Ig(n,e,t){if(bs(n),e!=null&&e.length!==5)throw new Error("tensor5d() requires shape to have five numbers");const s=Qt(n,t);if(s.length!==5&&s.length!==1)throw new Error("tensor5d() requires values to be number[][][][][] or flat/TypedArray");if(s.length===1&&e==null)throw new Error("tensor5d() requires shape to be provided when `values` are a flat array");return zn(n,e,s,t)}function Tg(n,e,t){if(bs(n),e!=null&&e.length!==6)throw new Error("tensor6d() requires shape to have six numbers");const s=Qt(n,t);if(s.length!==6&&s.length!==1)throw new Error("tensor6d() requires values to be number[][][][][][] or flat/TypedArray");if(s.length===1&&e==null)throw new Error("tensor6d() requires shape to be provided when `values` are a flat array");return e=e||s,zn(n,e,s,t)}function Sd(n,e,t){const s=e.rank>1?e.shape[e.rank-1]:1,r=e.rank>1?e.rank-1:1,a=`Must have updates.shape = indices.shape[:batchDim] + shape[sliceDim:], got updates.shape: ${t.shape}, indices.shape: ${e.shape}, shape: ${n}, sliceDim: ${s}, and batchDim: ${r}.`;if(t.rank<r)throw new Error(a+` update.rank < ${r}. `);if(n.length<s+(t.rank-r))throw new Error(a+` Output shape length < ${s+(t.rank-r)}`);if(t.rank!==r+n.length-s)throw new Error(a+` update.rank != ${r+n.length-s}`);for(let o=0;o<r;++o)if(t.shape[o]!==e.shape[o])throw new Error(a+` updates.shape[${o}] (${t.shape[o]}) != indices.shape[${o}] (${e.shape[o]}).`);for(let o=0;o<t.rank-r;++o)if(t.shape[o+r]!==n[o+s])throw new Error(a+` updates.shape[${o+r}] (${t.shape[o+r]}) != shape[${o+r}] (${n[o+r]})`)}function Qc(n,e,t){if(e.rank<1)throw new Error(`tf.scatterND() expects the indices to be rank 1 or higher, but the rank was ${e.rank}.`);if(n.rank<1)throw new Error(`tf.scatterND() expects the updates to be rank 1 or higher, but the rank was ${n.rank}.`);if(e.dtype!=="int32")throw new Error(`The dtype of 'indices' should be int32, but got dtype: ${e.dtype}`);if(t.length<1)throw new Error(`Output rank must be greater or equal to 1, but got shape: ${t}`);if(t.length===0){if(e.size===0)throw new Error(`Indices specified for empty output. indices shape: ${e.shape}`);if(n.size===0)throw new Error(`Updates specified for empty output. updates shape: ${n.shape}`)}Sd(t,e,n)}function Gn(n,e,t){const s=e.shape.length,r=s>1?e.shape[s-1]:1,a=t.length;let o=1;for(let d=r;d<a;++d)o*=t[d];const i=r<1?1:r,c=M(e.shape)/i,u=[...ne(t.slice(0,r)),1],l=M(t);return{sliceRank:r,numUpdates:c,sliceSize:o,strides:u,outputSize:l}}const zN=Object.freeze(Object.defineProperty({__proto__:null,calculateShapes:Gn,validateInput:Qc,validateUpdateShape:Sd},Symbol.toStringTag,{value:"Module"}));function UN(n,e,t){const s=C(n,"tensor","tensorScatterupdate"),r=C(e,"indices","tensorScatterupdate","int32"),a=C(t,"updates","tensorScatterupdate");if(Qc(a,r,s.shape),s.dtype!==a.dtype)throw new Error(`tensor and updates must have the same dtype, instead they are ${s.dtype} and ${a.dtype}.`);const o={tensor:s,indices:r,updates:a},i={};return A.runKernel(gc,o,i)}const kg=_({tensorScatterUpdate_:UN});function GN(n,e=1,t=!0){const s=C(n,"x","topk");if(s.rank===0)throw new Error("topk() expects the input to be of rank 1 or higher");const r=s.shape[s.shape.length-1];if(e<0)throw new Error(`'k' passed to topk() must be >= 0 but got ${e}`);if(e>r)throw new Error(`'k' passed to topk() must be <= the last dimension (${r}) but got ${e}`);const a={x:s},o={k:e,sorted:t},[i,c]=A.runKernel(Oc,a,o);return{values:i,indices:c}}const Eg=_({topk_:GN});function HN(n,e=0,t=1,s,r){if(Nt(n),s!=null&&s==="bool")throw new Error("Unsupported data type $ { dtype }");const a=new yd(e,t,s,!0,r),o=ie(n,s);for(let i=0;i<o.values.length;i++)o.values[i]=a.nextValue();return o.toTensor()}const Rg=_({truncatedNormal_:HN});function jN(n,e=0){const t=C(n,"x","unique","string_or_numeric");S(t.rank>0,()=>"The input tensor must be at least 1D");const s={x:t},r={axis:e},[a,o]=A.runKernel(Fc,s,r);return{values:a,indices:o}}const _g=_({unique_:jN});function qN(n,e,t){const s=C(n,"x","unsortedSegmentSum"),r=C(e,"segmentIds","unsortedSegmentSum","int32");S(cs(t),()=>"numSegments must be of dtype int");const a={x:s,segmentIds:r},o={numSegments:t};return A.runKernel(Lc,a,o)}const Ag=_({unsortedSegmentSum_:qN});function KN(n,e=0){const t=C(n,"x","unstack","string_or_numeric");S(e>=-t.shape.length&&e<t.shape.length,()=>`Axis = ${e} is not in [-${t.shape.length}, ${t.shape.length})`);const s={value:t},r={axis:e};return A.runKernel(Pc,s,r)}const Hn=_({unstack_:KN});function Og(n,e){return Hc(n,e,"right")}function Dg(n,e=!0,t,s){return A.makeVariable(n,e,t,s)}function Zc(n,e){const t=[];for(let a=0;a<e.length;a++)e[a]&&t.push(a);const s=ie(n,"int32"),r=ie([t.length,n.length],"int32");for(let a=0;a<t.length;a++){const o=s.indexToLoc(t[a]),i=a*n.length;r.values.set(o,i)}return r.toTensor()}async function XN(n){const e=C(n,"condition","whereAsync","bool"),t=await e.data(),s=Zc(e.shape,t);return n!==e&&e.dispose(),s}const Id=XN;async function YN(n,e,t){const s=C(n,"tensor","boolMask"),r=C(e,"mask","boolMask","bool"),a=t??0,o=r.rank,i=s.shape;S(o>0,()=>"mask cannot be scalar"),Qe(i.slice(a,a+o),r.shape,"mask's shape must match the first K dimensions of tensor's shape,");let c=1;for(let g=a;g<a+o;g++)c*=i[g];const u=i.slice(0,a).concat([c],i.slice(a+o)),l=G(s,u),d=G(r,[-1]),p=await Id(d),h=Yc(p,[1]),f=nd(l,h,a);return n!==s&&s.dispose(),e!==r&&r.dispose(),h.dispose(),l.dispose(),d.dispose(),p.dispose(),f}const Fg=YN;function QN(n,e,t){const s=C(n,"x","transpose");if(e==null&&(e=s.shape.map((o,i)=>i).reverse()),S(s.rank===e.length,()=>`Error in transpose: rank of input ${s.rank} must match length of perm ${e}.`),e.forEach(o=>{S(o>=0&&o<s.rank,()=>`All entries in 'perm' must be between 0 and ${s.rank-1} but got ${e}`)}),s.rank<=1)return s.clone();const r={x:s},a={perm:e};return s.dtype==="complex64"?me(()=>{let o=Ms(s),i=qa(s);return o=A.runKernel(Es,{x:o},a),i=A.runKernel(Es,{x:i},a),t&&(i=Ut(i)),fn(o,i)}):A.runKernel(Es,r,a)}const Er=_({transpose_:QN});function ZN(n,e,t,s,r=!0){const a=C(n,"v","movingAverage"),o=C(e,"x","movingAverage"),i=C(t,"decay","movingAverage");mf(a,o),S(we(a.shape,o.shape),()=>"Shape mismatch in v and x");const c=pe(1),u=le(c,i);let l=Q(le(o,a),u);if(r){S(s!=null,()=>"When using zeroDebias: true, step is required.");const d=C(s,"step","movingAverage");l=Te(l,le(c,Ls(i,d)))}return oe(a,l)}const Pg=_({movingAverage_:ZN});function JN(n,e,t){Nt(t);const s=C(n,"indices","scatterND","int32"),r=C(e,"updates","scatterND");Qc(r,s,t);const a={indices:s,updates:r},o={shape:t};return A.runKernel(mc,a,o)}const Lg=_({scatterND_:JN});function eC(n,e,t,s){if(n.dtype!=="int32")throw new Error(`tf.sparseToDense() expects the indices to be int32 type, but the dtype was ${n.dtype}.`);if(n.rank>2)throw new Error(`sparseIndices should be a scalar, vector, or matrix, but got shape ${n.shape}.`);const r=n.rank>0?n.shape[0]:1,a=n.rank>1?n.shape[1]:1;if(t.length!==a)throw new Error(`outputShape has incorrect number of elements:, ${t.length}, should be: ${a}.`);const o=e.size;if(!(e.rank===0||e.rank===1&&o===r))throw new Error(`sparseValues has incorrect shape ${e.shape}, should be [] or [${r}]`);if(e.dtype!==s.dtype)throw new Error("sparseValues.dtype must match defaultValues.dtype")}function tC(n,e,t,s=0){Nt(t);const r=C(n,"sparseIndices","sparseToDense","int32"),a=C(e,"sparseValues","sparseToDense","string_or_numeric"),o=C(s,"defaultValue","sparseToDense",a.dtype);eC(r,a,t,o);const i={sparseIndices:r,sparseValues:a,defaultValue:o},c={outputShape:t};return A.runKernel(kc,i,c)}const Vg=_({sparseToDense_:tC});function nC(n,e){const t=C(e,"indices","gatherND","int32"),r={params:C(n,"x","gatherND","string_or_numeric"),indices:t};return A.runKernel(Pi,r)}const Bg=_({gatherND_:nC});function sC(n,e){if(e==null)return n.shape.slice();if(we(n.shape,e))return e;if(n.shape.length===e.length){const t=[];for(let s=0;s<n.shape.length;s++)e[s]==null&&n.shape[s]!=null?t.push(n.shape[s]):t.push(e[s]);return t}return e}function rC(n,e,t,s){const r=C(n,"x","dropout");if(S(r.dtype==="float32",()=>`x has to be a floating point tensor since it's going to be scaled, but got a ${r.dtype} tensor instead.`),S(e>=0&&e<1,()=>`rate must be a float in the range [0, 1), but got ${e}.`),e===0)return n instanceof Fe?r.clone():r;const a=sC(r,t),o=1-e,i=Te(td(oe(qc(a,0,1,"float32",s),o)),o);return Q(r,i)}const Mg=_({dropout_:rC});function Td(n){return Math.floor(Math.pow(2,Math.ceil(Math.log(n)/Math.log(2))))}function Jc(n,e,t){const s=1-n%2,r=new Float32Array(n);for(let a=0;a<n;++a){const o=2*Math.PI*a/(n+s-1);r[a]=e-t*Math.cos(o)}return It(r,"float32")}async function aC(n,e,t=1){const s=C(n,"predictions","inTopK"),r=C(e,"targets","inTopK");S(s.rank>1,()=>`inTopK() expects the predictions to be of rank 2 or higher, but got ${s.rank}`),S(s.rank-1===r.rank,()=>`predictions rank should be 1 larger than targets rank, but got predictions rank ${s.rank} and targets rank ${r.rank}`),Qe(s.shape.slice(0,s.shape.length-1),r.shape,"predictions's shape should be align with the targets' shape, except the last dimension.");const a=s.shape[s.shape.length-1];S(t>0&&t<=a,()=>`'k' passed to inTopK() must be > 0 && <= the predictions last dimension (${a}), but got ${t}`);const o=await s.data(),i=await r.data(),[c,u]=[o.length/a,a],l=He("bool",c);for(let d=0;d<c;d++){const p=d*u,h=o.subarray(p,p+u),f=[];for(let g=0;g<h.length;g++)f.push({value:h[g],index:g});f.sort((g,m)=>m.value-g.value),l[d]=0;for(let g=0;g<t;g++)if(f[g].index===i[d]){l[d]=1;break}}return n!==s&&s.dispose(),e!==r&&r.dispose(),zt(l,r.shape,"bool")}const Wg=aC;function oC(n,e,t,s,r,a="NHWC",o){let i=n;n.rank===3&&(i=G(n,[1,n.shape[0],n.shape[1],n.shape[2]]));let c=e;c.rank===3&&(c=G(e,[1,e.shape[0],e.shape[1],e.shape[2]])),S(i.rank===4,()=>`Error in conv2dDerFilter: input must be rank 4, but got shape ${i.shape}.`),S(c.rank===4,()=>`Error in conv2dDerFilter: dy must be rank 4, but got shape ${c.shape}.`),S(t.length===4,()=>`Error in conv2dDerFilter: filterShape must be length 4, but got ${t}.`);const u=a==="NHWC"?i.shape[3]:i.shape[1],l=a==="NHWC"?c.shape[3]:c.shape[1];S(u===t[2],()=>`Error in conv2dDerFilter: depth of input ${u}) must match input depth in filter (${t[2]}.`),S(l===t[3],()=>`Error in conv2dDerFilter: depth of dy (${l}) must match output depth for filter (${t[3]}).`),Dt("conv2dDerFilter",r,o);const d={x:i,dy:c},p={strides:s,pad:r,dataFormat:a,dimRoundingMode:o,filterShape:t};return A.runKernel(fi,d,p)}const iC=_({conv2DBackpropFilter_:oC});function eu(n,e,t){if(t==null||t==="linear")return n;if(t==="relu")return Q(n,Nd(e));throw new Error(`Cannot compute gradient for fused activation ${t}.`)}function tu(n,e){let t=e;const s=Yl(n.shape,e.shape);return s.length>0&&(t=Ie(t,s)),G(t,n.shape)}function nu(n,e,t,s){if(e==="linear")return n;if(e==="relu")return Ka(n);if(e==="elu")return Zl(n);if(e==="relu6")return bd(n);if(e==="prelu")return fd(n,t);if(e==="leakyrelu")return rd(n,s);if(e==="sigmoid")return os(n);throw new Error(`Unknown fused activation ${e}.`)}const su=(n,e)=>!(n>0)||e==="linear";function cC({x:n,filter:e,strides:t,pad:s,dataFormat:r="NHWC",dilations:a=[1,1],dimRoundingMode:o,bias:i,activation:c="linear",preluActivationWeights:u,leakyreluAlpha:l}){if(c=c||"linear",su(A.state.gradientDepth,c)===!1){S(r==="NHWC",()=>`Error in fused conv2d: got dataFormat of ${r} but only NHWC is currently supported for the case of gradient depth is 0 and the activation is not linear.`);let I=Ua(n,e,t,s,r,a,o);return i!=null&&(I=oe(I,i)),nu(I,c,u,l)}const d=C(n,"x","conv2d","float32"),p=C(e,"filter","conv2d","float32");let h=d,f=!1;d.rank===3&&(f=!0,h=G(d,[1,d.shape[0],d.shape[1],d.shape[2]])),S(h.rank===4,()=>`Error in fused conv2d: input must be rank 4, but got rank ${h.rank}.`),S(p.rank===4,()=>`Error in fused conv2d: filter must be rank 4, but got rank ${p.rank}.`),Dt("fused conv2d",s,o);const g=r==="NHWC"?h.shape[3]:h.shape[1];S(p.shape[2]===g,()=>`Error in conv2d: depth of input (${g}) must match input depth for filter ${p.shape[2]}.`),S(st(t,a),()=>`Error in conv2D: Either strides or dilations must be 1. Got strides ${t} and dilations '${a}'`);const m=je(h.shape,p.shape,t,a,s,o);let y;i!=null&&(y=C(i,"bias","fused conv2d"),[y]=Oe(y,d),r==="NHWC"?de(m.outShape,y.shape):(S(y.shape.length<=1,()=>`Error in fused conv2d: only supports scalar or 1-D Tensor bias for NCHW format but got the bias of rank-${y.shape.length}.`),S(y.shape.length===0||y.shape[0]===m.outChannels||y.shape[0]===1,()=>`Error in fused conv2d: bias shape (${y.shape}) is not compatible with the number of output channels (${m.outChannels})`)));let x;if(u!=null){const I=u.shape;if(S(I.length<=1||I.length===3,()=>`Error in fused conv2d: only supports scalar, 1-D Tensor or 3-D Tensor PReLU activation weights but got a tensor of rank-${I.length}.`),I.length===1)S(I[0]===1||I[0]===m.outChannels,()=>`Error in fused conv2d: PReLU activation weights (${I}) is not compatible with the number of output channels (${m.outChannels}).`);else if(I.length===3)try{de(I,m.outShape)}catch{const R=`Error in fused conv2d: PReLU activation weights (${I}) is not compatible with the output shape of the conv2d (${m.outShape}).`;throw Error(R)}x=C(u,"prelu weights","fused conv2d")}const $=(I,E)=>{S(r==="NHWC",()=>`Error in gradient of fused conv2D: got dataFormat of ${r} but only NHWC is currently supported.`);const[R,k,T,v]=E,O=eu(I,T,c);S(Cr(a),()=>`Error in gradient of fused conv2D: dilation rates greater than 1 are not yet supported in gradients. Got dilations '${a}'`);const D=am(k.shape,O,R,t,s),F=iC(k,O,R.shape,t,s),P=[D,F];if(v!=null){const V=tu(v,O);P.push(V)}return P},w={x:h,filter:p,bias:y,preluActivationWeights:x},N={strides:t,pad:s,dataFormat:r,dilations:a,dimRoundingMode:o,activation:c,leakyreluAlpha:l};return i==null?Jt((E,R,k)=>{let T=A.runKernel(gr,w,N);return k([R,E,T]),f&&(T=G(T,[T.shape[1],T.shape[2],T.shape[3]])),{value:T,gradFunc:$}})(h,p):Jt((E,R,k,T)=>{let v=A.runKernel(gr,w,N);return T([R,E,v,k]),f&&(v=G(v,[v.shape[1],v.shape[2],v.shape[3]])),{value:v,gradFunc:$}})(h,p,y)}const uC=_({fusedConv2d_:cC});function lC(n,e,t,s,r,a=[1,1],o){let i=n;n.rank===3&&(i=G(n,[1,n.shape[0],n.shape[1],n.shape[2]]));let c=e;c.rank===3&&(c=G(e,[1,e.shape[0],e.shape[1],e.shape[2]]));const u={x:i,dy:c},l={strides:s,pad:r,dimRoundingMode:o,dilations:a,filterShape:t};return A.runKernel(Ci,u,l)}const dC=_({depthwiseConv2dNativeBackpropFilter_:lC});function pC(n,e,t,s,r,a=[1,1],o){let i=e,c=!1;e.rank===3&&(c=!0,i=G(e,[1,e.shape[0],e.shape[1],e.shape[2]]));const u={dy:i,filter:t},l={strides:s,pad:r,dimRoundingMode:o,dilations:a,inputShape:n},d=A.runKernel(Si,u,l);return c?G(d,[d.shape[1],d.shape[2],d.shape[3]]):d}const hC=_({depthwiseConv2dNativeBackpropInput_:pC});function fC({x:n,filter:e,strides:t,pad:s,dataFormat:r="NHWC",dilations:a=[1,1],dimRoundingMode:o,bias:i,activation:c="linear",preluActivationWeights:u,leakyreluAlpha:l}){if(su(A.state.gradientDepth,c)===!1){let N=zc(n,e,t,s,r,a,o);return i!=null&&(N=oe(N,i)),nu(N,c,u,l)}const d=C(n,"x","depthwiseConv2d","float32"),p=C(e,"filter","depthwiseConv2d","float32");let h=d,f=!1;d.rank===3&&(f=!0,h=G(d,[1,d.shape[0],d.shape[1],d.shape[2]])),S(h.rank===4,()=>`Error in fused depthwiseConv2d: input must be rank 4, but got rank ${h.rank}.`),S(p.rank===4,()=>`Error in fused depthwiseConv2d: filter must be rank 4, but got rank ${p.rank}.`),S(h.shape[3]===p.shape[2],()=>`Error in fused depthwiseConv2d: number of input channels (${h.shape[3]}) must match the inChannels dimension in filter ${p.shape[2]}.`),a==null&&(a=[1,1]),S(st(t,a),()=>`Error in fused depthwiseConv2d: Either strides or dilations must be 1. Got strides ${t} and dilations '${a}'`),Dt("fused depthwiseConv2d",s,o);const g=je(h.shape,p.shape,t,a,s,o,!0);let m;i!=null&&(m=C(i,"bias","fused conv2d"),[m]=Oe(m,d),de(g.outShape,m.shape));let y;u!=null&&(y=C(u,"prelu weights","fused depthwiseConv2d"));const x=(N,I)=>{S(Cr(a),()=>`Error in gradient of fused depthwiseConv2d: dilation rates greater than 1 are not yet supported. Got dilations '${a}'`);const[E,R,k,T]=I,v=eu(N,k,c),O=hC(R.shape,v,E,t,s,a,o),D=dC(R,v,E.shape,t,s,a,o);if(T!=null){const F=tu(m,v);return[O,D,F]}return[O,D]},$={x:h,filter:p,bias:m,preluActivationWeights:y},w={strides:t,pad:s,dataFormat:r,dilations:a,dimRoundingMode:o,activation:c,leakyreluAlpha:l};return i==null?Jt((I,E,R)=>{let k=A.runKernel(yr,$,w);return R([E,I,k]),f&&(k=G(k,[k.shape[1],k.shape[2],k.shape[3]])),{value:k,gradFunc:x}})(h,p):Jt((I,E,R,k)=>{let T=A.runKernel(yr,$,w);return k([E,I,T,R]),f&&(T=G(T,[T.shape[1],T.shape[2],T.shape[3]])),{value:T,gradFunc:x}})(h,p,m)}const mC=_({fusedDepthwiseConv2d_:fC});function gC({a:n,b:e,transposeA:t=!1,transposeB:s=!1,bias:r,activation:a="linear",preluActivationWeights:o,leakyreluAlpha:i=.2}){if(su(A.state.gradientDepth,a)===!1){let v=ge(n,e,t,s);return r!=null&&(v=oe(v,r)),nu(v,a,o,i)}let c=C(n,"a","fused matMul"),u=C(e,"b","fused matMul");[c,u]=Oe(c,u);const l=t?c.shape[c.rank-2]:c.shape[c.rank-1],d=s?u.shape[u.rank-1]:u.shape[u.rank-2],p=t?c.shape[c.rank-1]:c.shape[c.rank-2],h=s?u.shape[u.rank-2]:u.shape[u.rank-1],f=c.shape.slice(0,-2),g=u.shape.slice(0,-2),m=M(f),y=M(g);S(l===d,()=>`Error in fused matMul: inner shapes (${l}) and (${d}) of Tensors with shapes ${c.shape} and ${u.shape} and transposeA=${t} and transposeB=${s} must match.`);const $=de(c.shape.slice(0,-2),u.shape.slice(0,-2)).concat([p,h]),w=t?G(c,[m,l,p]):G(c,[m,p,l]),N=s?G(u,[y,h,d]):G(u,[y,d,h]);let I;r!=null&&(I=C(r,"bias","fused matMul"),[I]=Oe(I,c),de($,I.shape));let E;o!=null&&(E=C(o,"prelu weights","fused matMul"));const R=(v,O)=>{const[D,F,P,V]=O,z=eu(G(v,P.shape),P,a);let B,W;if(!t&&!s?(B=ge(z,F,!1,!0),W=ge(D,z,!0,!1)):!t&&s?(B=ge(z,F,!1,!1),W=ge(z,D,!0,!1)):t&&!s?(B=ge(F,z,!1,!0),W=ge(D,z,!1,!1)):(B=ge(F,z,!0,!0),W=ge(z,D,!0,!0)),r!=null){const U=tu(V,z);return[B,W,U]}else return[B,W]},k={a:w,b:N,bias:I,preluActivationWeights:E},T={transposeA:t,transposeB:s,activation:a,leakyreluAlpha:i};return r==null?Jt((O,D,F)=>{const P=A.runKernel(mr,k,T);return F([O,D,P]),{value:G(P,$),gradFunc:R}})(w,N):Jt((O,D,F,P)=>{const V=A.runKernel(mr,k,T);return P([O,D,V,F]),{value:G(V,$),gradFunc:R}})(w,N,I)}const yC=_({fusedMatMul_:gC});const zg=Object.freeze(Object.defineProperty({__proto__:null,conv2d:uC,depthwiseConv2d:mC,matMul:yC},Symbol.toStringTag,{value:"Module"}));function xC(n){return Jc(n,.54,.46)}const bC=_({hammingWindow_:xC});function wC(n){return Jc(n,.5,.5)}const Ug=_({hannWindow_:wC});function $C(n,e,t,s=!1,r=0){let a=0;const o=[];for(;a+e<=n.size;)o.push(ve(n,a,e)),a+=t;if(s)for(;a<n.size;){const i=a+e-n.size,c=nt([ve(n,a,e-i),Ks([i],r)]);o.push(c),a+=t}return o.length===0?Ds([],[0,e]):G(nt(o),[o.length,e])}const Gg=_({frame_:$C});function vC(n,e,t,s,r=Ug){s==null&&(s=Td(e));const a=Gg(n,e,t),o=Q(a,r(e));return Xc(o,s)}const NC=_({stft_:vC});function CC(n,e,t,s,r="bilinear",a=0){const o=C(n,"image","cropAndResize"),i=C(e,"boxes","cropAndResize","float32"),c=C(t,"boxInd","cropAndResize","int32"),u=i.shape[0];S(o.rank===4,()=>`Error in cropAndResize: image must be rank 4,but got rank ${o.rank}.`),S(i.rank===2&&i.shape[1]===4,()=>`Error in cropAndResize: boxes must be have size [${u},4] but had shape ${i.shape}.`),S(c.rank===1&&c.shape[0]===u,()=>`Error in cropAndResize: boxInd must be have size [${u}] but had shape ${i.shape}.`),S(s.length===2,()=>`Error in cropAndResize: cropSize must be of length 2, but got length ${s.length}.`),S(s[0]>=1&&s[1]>=1,()=>`cropSize must be atleast [1,1], but was ${s}`),S(r==="bilinear"||r==="nearest",()=>`method must be bilinear or nearest, but was ${r}`);const l={image:o,boxes:i,boxInd:c},d={method:r,extrapolationValue:a,cropSize:s};return A.runKernel(wi,l,d)}const SC=_({cropAndResize_:CC});function IC(n){const e=C(n,"image","flipLeftRight","float32");S(e.rank===4,()=>`Error in flipLeftRight: image must be rank 4,but got rank ${e.rank}.`);const t={image:e};return A.runKernel(Oi,t,{})}const TC=_({flipLeftRight_:IC});function kC(n){const e=C(n,"image","grayscaleToRGB"),t=e.rank-1,s=e.shape[t];S(e.rank>=2,()=>`Error in grayscaleToRGB: images must be at least rank 2, but got rank ${e.rank}.`),S(s===1,()=>`Error in grayscaleToRGB: last dimension of a grayscale image should be size 1, but got size ${s}.`);const r=new Array(e.rank);return r.fill(1,0,t),r[t]=3,Os(e,r)}const EC=_({grayscaleToRGB_:kC});function RC(n){const e=C(n,"image","RGBToGrayscale"),t=e.rank-1,s=e.shape[t];S(e.rank>=2,()=>`Error in RGBToGrayscale: images must be at least rank 2, but got rank ${e.rank}.`),S(s===3,()=>`Error in RGBToGrayscale: last dimension of an RGB image should be size 3, but got size ${s}.`);const r=e.dtype,a=ke(e,"float32"),o=It([.2989,.587,.114]);let i;switch(e.rank){case 2:i=es("ij,j->i",a,o);break;case 3:i=es("ijk,k->ij",a,o);break;case 4:i=es("ijkl,l->ijk",a,o);break;case 5:i=es("ijklm,m->ijkl",a,o);break;case 6:i=es("ijklmn,n->ijklm",a,o);break;default:throw new Error("Not a valid tensor rank.")}return i=an(i,-1),ke(i,r)}const _C=_({rgbToGrayscale_:RC});function AC(n,e,t=0,s=.5){const r=C(n,"image","rotateWithOffset","float32");S(r.rank===4,()=>`Error in rotateWithOffset: image must be rank 4,but got rank ${r.rank}.`);const a={image:r},o={radians:e,fillValue:t,center:s};return A.runKernel(Bc,a,o)}const OC=_({rotateWithOffset_:AC});function Ys(n,e,t,s,r,a){s==null&&(s=.5),r==null&&(r=Number.NEGATIVE_INFINITY),a==null&&(a=0);const o=n.shape[0];return t=Math.min(t,o),S(0<=s&&s<=1,()=>`iouThreshold must be in [0, 1], but was '${s}'`),S(n.rank===2,()=>`boxes must be a 2D tensor, but was of rank '${n.rank}'`),S(n.shape[1]===4,()=>`boxes must have 4 columns, but 2nd dimension was ${n.shape[1]}`),S(e.rank===1,()=>"scores must be a 1D tensor"),S(e.shape[0]===o,()=>`scores has incompatible shape with boxes. Expected ${o}, but was ${e.shape[0]}`),S(0<=a&&a<=1,()=>`softNmsSigma must be in [0, 1], but was '${a}'`),{maxOutputSize:t,iouThreshold:s,scoreThreshold:r,softNmsSigma:a}}function DC(n,e,t,s=.5,r=Number.NEGATIVE_INFINITY){const a=C(n,"boxes","nonMaxSuppression","float32"),o=C(e,"scores","nonMaxSuppression","float32"),i=Ys(a,o,t,s,r);t=i.maxOutputSize,s=i.iouThreshold,r=i.scoreThreshold;const c={maxOutputSize:t,iouThreshold:s,scoreThreshold:r};return A.runKernel(Qi,{boxes:a,scores:o},c)}const FC=_({nonMaxSuppression_:DC});function PC(n,e,t){const s=LC(n,e,t),r=s<0?-(s+1):s;n.splice(r,0,e)}function LC(n,e,t){return BC(n,e,t||VC)}function VC(n,e){return n>e?1:n<e?-1:0}function BC(n,e,t){let s=0,r=n.length,a=0,o=!1;for(;s<r;){a=s+(r-s>>>1);const i=t(e,n[a]);i>0?s=a+1:(r=a,o=!i)}return o?s:-s-1}function ru(n,e,t,s,r){return kd(n,e,t,s,r,0)}function au(n,e,t,s,r,a){return kd(n,e,t,s,r,0,!1,a,!0)}function ou(n,e,t,s,r,a){return kd(n,e,t,s,r,a,!0)}function kd(n,e,t,s,r,a,o=!1,i=!1,c=!1){const u=[];for(let m=0;m<e.length;m++)e[m]>r&&u.push({score:e[m],boxIndex:m,suppressBeginIndex:0});u.sort(Xp);const l=a>0?-.5/a:0,d=[],p=[];for(;d.length<t&&u.length>0;){const m=u.pop(),{score:y,boxIndex:x,suppressBeginIndex:$}=m;if(y<r)break;let w=!1;for(let N=d.length-1;N>=$;--N){const I=MC(n,x,d[N]);if(I>=s){w=!0;break}if(m.score=m.score*WC(s,l,I),m.score<=r)break}m.suppressBeginIndex=d.length,w||(m.score===y?(d.push(x),p.push(m.score)):m.score>r&&PC(u,m,Xp))}const h=d.length,f=t-h;i&&f>0&&(d.push(...new Array(f).fill(0)),p.push(...new Array(f).fill(0)));const g={selectedIndices:d};return o&&(g.selectedScores=p),c&&(g.validOutputs=h),g}function MC(n,e,t){const s=n.subarray(e*4,e*4+4),r=n.subarray(t*4,t*4+4),a=Math.min(s[0],s[2]),o=Math.min(s[1],s[3]),i=Math.max(s[0],s[2]),c=Math.max(s[1],s[3]),u=Math.min(r[0],r[2]),l=Math.min(r[1],r[3]),d=Math.max(r[0],r[2]),p=Math.max(r[1],r[3]),h=(i-a)*(c-o),f=(d-u)*(p-l);if(h<=0||f<=0)return 0;const g=Math.max(a,u),m=Math.max(o,l),y=Math.min(i,d),x=Math.min(c,p),$=Math.max(y-g,0)*Math.max(x-m,0);return $/(h+f-$)}function WC(n,e,t){const s=Math.exp(e*t*t);return t<=n?s:0}function Xp(n,e){return n.score-e.score||n.score===e.score&&e.boxIndex-n.boxIndex}async function zC(n,e,t,s=.5,r=Number.NEGATIVE_INFINITY){const a=C(n,"boxes","nonMaxSuppressionAsync"),o=C(e,"scores","nonMaxSuppressionAsync"),i=Ys(a,o,t,s,r);t=i.maxOutputSize,s=i.iouThreshold,r=i.scoreThreshold;const c=await Promise.all([a.data(),o.data()]),u=c[0],l=c[1],{selectedIndices:d}=ru(u,l,t,s,r);return a!==n&&a.dispose(),o!==e&&o.dispose(),It(d,"int32")}const UC=zC;function GC(n,e,t,s=.5,r=Number.NEGATIVE_INFINITY,a=0){const o=C(n,"boxes","nonMaxSuppression"),i=C(e,"scores","nonMaxSuppression"),c=Ys(o,i,t,s,r,a);t=c.maxOutputSize,s=c.iouThreshold,r=c.scoreThreshold,a=c.softNmsSigma;const u={boxes:o,scores:i},l={maxOutputSize:t,iouThreshold:s,scoreThreshold:r,softNmsSigma:a},d=A.runKernel(Ji,u,l);return{selectedIndices:d[0],selectedScores:d[1]}}const HC=_({nonMaxSuppressionWithScore_:GC});async function jC(n,e,t,s=.5,r=Number.NEGATIVE_INFINITY,a=0){const o=C(n,"boxes","nonMaxSuppressionAsync"),i=C(e,"scores","nonMaxSuppressionAsync"),c=Ys(o,i,t,s,r,a);t=c.maxOutputSize,s=c.iouThreshold,r=c.scoreThreshold,a=c.softNmsSigma;const u=await Promise.all([o.data(),i.data()]),l=u[0],d=u[1],{selectedIndices:p,selectedScores:h}=ou(l,d,t,s,r,a);return o!==n&&o.dispose(),i!==e&&i.dispose(),{selectedIndices:It(p,"int32"),selectedScores:It(h)}}const qC=jC;function KC(n,e,t,s=.5,r=Number.NEGATIVE_INFINITY,a=!1){const o=C(n,"boxes","nonMaxSuppression"),i=C(e,"scores","nonMaxSuppression"),c=Ys(o,i,t,s,r,null),u=c.maxOutputSize,l=c.iouThreshold,d=c.scoreThreshold,p={boxes:o,scores:i},h={maxOutputSize:u,iouThreshold:l,scoreThreshold:d,padToMaxOutputSize:a},f=A.runKernel(Zi,p,h);return{selectedIndices:f[0],validOutputs:f[1]}}const XC=_({nonMaxSuppressionPadded_:KC});async function YC(n,e,t,s=.5,r=Number.NEGATIVE_INFINITY,a=!1){const o=C(n,"boxes","nonMaxSuppressionAsync"),i=C(e,"scores","nonMaxSuppressionAsync"),c=Ys(o,i,t,s,r,null),u=c.maxOutputSize,l=c.iouThreshold,d=c.scoreThreshold,[p,h]=await Promise.all([o.data(),i.data()]),{selectedIndices:f,validOutputs:g}=au(p,h,u,l,d,a);return o!==n&&o.dispose(),i!==e&&i.dispose(),{selectedIndices:It(f,"int32"),validOutputs:pe(g,"int32")}}const QC=YC;function ZC(n,e,t=!1,s=!1){const r=C(n,"images","resizeBilinear");S(r.rank===3||r.rank===4,()=>`Error in resizeBilinear: x must be rank 3 or 4, but got rank ${r.rank}.`),S(e.length===2,()=>`Error in resizeBilinear: new shape must 2D, but got shape ${e}.`),S(s===!1||t===!1,()=>"Error in resizeBilinear: If halfPixelCenters is true, alignCorners must be false.");let a=r,o=!1;r.rank===3&&(o=!0,a=G(r,[1,r.shape[0],r.shape[1],r.shape[2]]));const i={images:a},c={alignCorners:t,halfPixelCenters:s,size:e},u=A.runKernel(hc,i,c);return o?G(u,[u.shape[1],u.shape[2],u.shape[3]]):u}const JC=_({resizeBilinear_:ZC});function eS(n,e,t=!1,s=!1){const r=C(n,"images","resizeNearestNeighbor");S(r.rank===3||r.rank===4,()=>`Error in resizeNearestNeighbor: x must be rank 3 or 4, but got rank ${r.rank}.`),S(e.length===2,()=>`Error in resizeNearestNeighbor: new shape must 2D, but got shape ${e}.`),S(r.dtype==="float32"||r.dtype==="int32",()=>"`images` must have `int32` or `float32` as dtype"),S(s===!1||t===!1,()=>"Error in resizeNearestNeighbor: If halfPixelCenters is true, alignCorners must be false.");let a=r,o=!1;r.rank===3&&(o=!0,a=G(r,[1,r.shape[0],r.shape[1],r.shape[2]]));const i={images:a},c={alignCorners:t,halfPixelCenters:s,size:e},u=A.runKernel(pc,i,c);return o?G(u,[u.shape[1],u.shape[2],u.shape[3]]):u}const tS=_({resizeNearestNeighbor_:eS});function nS(n,e="binary",t=!1,s=.5){const r=C(n,"image","threshold"),a=.2989,o=.587,i=.114,c=r.shape[0]*r.shape[1];let u=Q(It([s]),255),l,d,p,h;if(S(r.rank===3,()=>`Error in threshold: image must be rank 3,but got rank ${r.rank}.`),S(r.shape[2]===3||r.shape[2]===1,()=>`Error in threshold: image color channel must be equal to 3 or 1but got ${r.shape[2]}.`),S(r.dtype==="int32"||r.dtype==="float32",()=>`Error in dtype: image dtype must be int32 or float32,but got dtype ${r.dtype}.`),S(e==="otsu"||e==="binary",()=>`Method must be binary or otsu, but was ${e}`),r.shape[2]===3){[l,d,p]=Ws(r,[1,1,1],-1);const m=Q(l,a),y=Q(d,o),x=Q(p,i);h=oe(oe(m,y),x)}else h=n;if(e==="otsu"){const m=Xl(ke(wd(h),"int32"),zt([]),256);u=sS(m,c)}const f=t?Uc(h,u):ja(h,u);return ke(Q(f,255),"int32")}function sS(n,e){let t=It([-1]),s=It([0]),r=It([0]),a,o,i,c,u,l;for(let d=0;d<n.size-1;d++){a=ve(n,0,d+1),o=ve(n,d+1),u=Te(Ie(a),e),l=Te(Ie(o),e);const p=Ie(Q(a,Bs(0,a.size)));i=Te(p,Ie(a));const h=Ks(o.shape,a.size),f=oe(Bs(0,o.size),h),g=Q(o,f);c=Te(Ie(g),Ie(o));const m=le(i,c),y=le(i,c),x=Q(u,l);r=Q(Q(x,m),y);const $=ja(r,s);s=pn($,r,s),t=pn($,It([d]),t)}return t}const rS=_({threshold_:nS});function aS(n,e,t="nearest",s="constant",r=0,a){const o=C(n,"image","transform","float32"),i=C(e,"transforms","transform","float32");S(o.rank===4,()=>`Error in transform: image must be rank 4,but got rank ${o.rank}.`),S(i.rank===2&&(i.shape[0]===o.shape[0]||i.shape[0]===1)&&i.shape[1]===8,()=>"Error in transform: Input transform should be batch x 8 or 1 x 8"),S(a==null||a.length===2,()=>`Error in transform: outputShape must be [height, width] or null, but got ${a}.`);const c={image:o,transforms:i},u={interpolation:t,fillMode:s,fillValue:r,outputShape:a};return A.runKernel(Dc,c,u)}const oS=_({transform_:aS});function iS(n,e,t){const s=C(n,"a","bandPart");S(s.rank>=2,()=>`bandPart(): Rank must be at least 2, got ${s.rank}.`);const r=s.shape,[a,o]=s.shape.slice(-2);let i,c;typeof e=="number"?(S(e%1===0,()=>`bandPart(): numLower must be an integer, got ${e}.`),S(e<=a,()=>`bandPart(): numLower (${e}) must not be greater than the number of rows (${a}).`),i=C(e<0?a:e,"numLower","bandPart")):(S(e.dtype==="int32",()=>"bandPart(): numLower's dtype must be an int32."),i=pn(Fo(e,0),a,Tr(e,a))),typeof t=="number"?(S(t%1===0,()=>`bandPart(): numUpper must be an integer, got ${t}.`),S(t<=o,()=>`bandPart(): numUpper (${t}) must not be greater than the number of columns (${o}).`),c=C(t<0?o:t,"numUpper","bandPart")):(S(t.dtype==="int32",()=>"bandPart(): numUpper's dtype must be an int32."),c=pn(Fo(t,0),o,Tr(t,o)));const u=G(Bs(0,a,1,"int32"),[-1,1]),l=Bs(0,o,1,"int32"),d=le(u,l),p=Sr(Uc(d,i),sd(d,Ut(c))),h=Vn([a,o],s.dtype);return G(en(Hn(G(s,[-1,a,o])).map(f=>pn(p,f,h))),r)}const cS=_({bandPart_:iS});function uS(n){let e;if(Array.isArray(n)){e=!1,S(n!=null&&n.length>0,()=>"Gram-Schmidt process: input must not be null, undefined, or empty");const r=n[0].shape[0];for(let a=1;a<n.length;++a)S(n[a].shape[0]===r,()=>`Gram-Schmidt: Non-unique lengths found in the input vectors: (${n[a].shape[0]} vs. ${r})`)}else e=!0,n=Ws(n,n.shape[0],0).map(r=>Yc(r,[0]));S(n.length<=n[0].shape[0],()=>`Gram-Schmidt: Number of vectors (${n.length}) exceeds number of dimensions (${n[0].shape[0]}).`);const t=[],s=n;for(let r=0;r<n.length;++r)t.push(A.tidy(()=>{let a=s[r];if(r>0)for(let o=0;o<r;++o){const i=Q(Ie(Q(t[o],a)),t[o]);a=le(a,i)}return Te(a,Ha(a,"euclidean"))}));return e?en(t,0):t}const lS=_({gramSchmidt_:uS});function dS(n,e=!1){if(S(n.rank>=2,()=>`qr() requires input tensor to have a rank >= 2, but got rank ${n.rank}`),n.rank===2)return Yp(n,e);{const t=n.shape.slice(0,n.shape.length-2).reduce((c,u)=>c*u),s=Hn(G(n,[t,n.shape[n.shape.length-2],n.shape[n.shape.length-1]]),0),r=[],a=[];s.forEach(c=>{const[u,l]=Yp(c,e);r.push(u),a.push(l)});const o=G(en(r,0),n.shape),i=G(en(a,0),n.shape);return[o,i]}}function Yp(n,e=!1){return A.tidy(()=>{S(n.shape.length===2,()=>`qr2d() requires a 2D Tensor, but got a ${n.shape.length}D Tensor.`);const t=n.shape[0],s=n.shape[1];let r=ed(t),a=dn(n);const o=Ds([[1]],[1,1]);let i=dn(o);const c=t>=s?s:t;for(let u=0;u<c;++u){const l=a,d=i,p=r;[i,a,r]=A.tidy(()=>{const h=ve(a,[u,u],[t-u,1]),f=Ha(h),g=ve(a,[u,u],[1,1]),m=pn(ja(g,0),Ds([[-1]]),Ds([[1]])),y=le(g,Q(m,f)),x=Te(h,y);x.shape[0]===1?i=dn(o):i=nt([o,ve(x,[1,0],[x.shape[0]-1,x.shape[1]])],0);const $=Ut(Te(ge(m,y),f)),w=ve(a,[u,0],[t-u,s]),N=Q($,i),I=Er(i);if(u===0)a=le(w,ge(N,ge(I,w)));else{const k=le(w,ge(N,ge(I,w)));a=nt([ve(a,[0,0],[u,s]),k],0)}const E=Er(N),R=ve(r,[0,u],[t,r.shape[1]-u]);if(u===0)r=le(R,ge(ge(R,i),E));else{const k=le(R,ge(ge(R,i),E));r=nt([ve(r,[0,0],[t,u]),k],1)}return[i,a,r]}),ut([l,d,p])}return!e&&t>s&&(r=ve(r,[0,0],[t,s]),a=ve(a,[0,0],[s,s])),[r,a]})}const pS=_({qr_:dS});var it;(function(n){n[n.NONE=0]="NONE",n[n.MEAN=1]="MEAN",n[n.SUM=2]="SUM",n[n.SUM_BY_NONZERO_WEIGHTS=3]="SUM_BY_NONZERO_WEIGHTS"})(it||(it={}));function hS(n,e,t=it.SUM_BY_NONZERO_WEIGHTS){const s=C(n,"losses","computeWeightedLoss");let r=null;e!=null&&(r=C(e,"weights","computeWeightedLoss"));const a=r==null?s:Q(s,r);if(t===it.NONE)return a;if(t===it.SUM)return Ie(a);if(t===it.MEAN){if(r==null)return Ir(a);{const o=s.size/r.size,i=Te(Ie(a),Ie(r));return o>1?Te(i,pe(o)):i}}if(t===it.SUM_BY_NONZERO_WEIGHTS){if(r==null)return Te(Ie(a),pe(s.size));{const o=Q(r,Rn(s.shape)),i=ke(Ie(pd(o,pe(0))),"float32");return Te(Ie(a),i)}}throw Error(`Unknown reduction: ${t}`)}const $n=_({computeWeightedLoss_:hS});function fS(n,e,t,s=it.SUM_BY_NONZERO_WEIGHTS){const r=C(n,"labels","absoluteDifference"),a=C(e,"predictions","absoluteDifference");let o=null;t!=null&&(o=C(t,"weights","absoluteDifference")),Qe(r.shape,a.shape,"Error in absoluteDifference: ");const i=xt(le(r,a));return $n(i,o,s)}const mS=_({absoluteDifference_:fS});function gS(n,e,t,s,r=it.SUM_BY_NONZERO_WEIGHTS){const a=C(n,"labels","cosineDistance"),o=C(e,"predictions","cosineDistance");let i=null;s!=null&&(i=C(s,"weights","cosineDistance")),Qe(a.shape,o.shape,"Error in cosineDistance: ");const c=pe(1),u=le(c,Ie(Q(a,o),t,!0));return $n(u,i,r)}const yS=_({cosineDistance_:gS});function xS(n,e,t,s=it.SUM_BY_NONZERO_WEIGHTS){let r=C(n,"labels","hingeLoss");const a=C(e,"predictions","hingeLoss");let o=null;t!=null&&(o=C(t,"weights","hingeLoss")),Qe(r.shape,a.shape,"Error in hingeLoss: ");const i=pe(1);r=le(Q(pe(2),r),i);const c=Ka(le(i,Q(r,a)));return $n(c,o,s)}const bS=_({hingeLoss_:xS});function wS(n,e,t,s=1,r=it.SUM_BY_NONZERO_WEIGHTS){const a=C(n,"labels","huberLoss"),o=C(e,"predictions","huberLoss");let i=null;t!=null&&(i=C(t,"weights","huberLoss")),Qe(a.shape,o.shape,"Error in huberLoss: ");const c=pe(s),u=xt(le(o,a)),l=Tr(u,c),d=le(u,l),p=oe(Q(pe(.5),At(l)),Q(c,d));return $n(p,i,r)}const $S=_({huberLoss_:wS});function vS(n,e,t,s=1e-7,r=it.SUM_BY_NONZERO_WEIGHTS){const a=C(n,"labels","logLoss"),o=C(e,"predictions","logLoss");let i=null;t!=null&&(i=C(t,"weights","logLoss")),Qe(a.shape,o.shape,"Error in logLoss: ");const c=pe(1),u=pe(s),l=Ut(Q(a,Vs(oe(o,u)))),d=Q(le(c,a),Vs(oe(le(c,o),u))),p=le(l,d);return $n(p,i,r)}const NS=_({logLoss_:vS});function CS(n,e,t,s=it.SUM_BY_NONZERO_WEIGHTS){const r=C(n,"labels","meanSquaredError"),a=C(e,"predictions","meanSquaredError");let o=null;t!=null&&(o=C(t,"weights","meanSquaredError")),Qe(r.shape,a.shape,"Error in meanSquaredError: ");const i=vd(r,a);return $n(i,o,s)}const SS=_({meanSquaredError_:CS});function IS(n,e){const t=C(n,"labels","sigmoidCrossEntropyWithLogits"),s=C(e,"logits","sigmoidCrossEntropyWithLogits");Qe(t.shape,s.shape,"Error in sigmoidCrossEntropyWithLogits: ");const r=Ka(s),a=Q(s,t),o=ad(Ln(Ut(xt(s))));return oe(le(r,a),o)}function TS(n,e,t,s=0,r=it.SUM_BY_NONZERO_WEIGHTS){let a=C(n,"multiClassLabels","sigmoidCrossEntropy");const o=C(e,"logits","sigmoidCrossEntropy");let i=null;if(t!=null&&(i=C(t,"weights","sigmoidCrossEntropy")),Qe(a.shape,o.shape,"Error in sigmoidCrossEntropy: "),s>0){const u=pe(s),l=pe(1),d=pe(.5);a=oe(Q(a,le(l,u)),Q(d,u))}const c=IS(a,o);return $n(c,i,r)}const kS=_({sigmoidCrossEntropy_:TS});function ES(n,e,t=-1){if(t===-1&&(t=e.rank-1),t!==e.rank-1)throw Error(`Softmax cross entropy along a non-last dimension is not yet supported. Labels / logits was rank ${e.rank} and dim was ${t}`);return Jt((r,a,o)=>{const c=id(a,[t],!0),u=le(ke(a,"float32"),c);o([r,u]);const l=Ut(Q(u,r));return{value:Ie(l,[t]),gradFunc:(h,f)=>{const[g,m]=f,y=We(h.shape,[t]);return[Q(G(h,y),le(ke(g,"float32"),Ln(m))),Q(G(h,y),le(Ln(m),ke(g,"float32")))]}}})(n,e)}function RS(n,e,t,s=0,r=it.SUM_BY_NONZERO_WEIGHTS){let a=C(n,"onehotLabels","softmaxCrossEntropy");const o=C(e,"logits","softmaxCrossEntropy");let i=null;if(t!=null&&(i=C(t,"weights","softmaxCrossEntropy")),Qe(a.shape,o.shape,"Error in softmaxCrossEntropy: "),s>0){const u=pe(s),l=pe(1),d=pe(a.shape[1]);a=oe(Q(a,le(l,u)),Te(u,d))}const c=ES(a,o);return $n(c,i,r)}const _S=_({softmaxCrossEntropy_:RS});function AS(n,e,t,s){const r=C(n,"indices","sparseFillEmptyRows","int32"),a=C(e,"values","sparseFillEmptyRows"),o=C(t,"denseShape","sparseFillEmptyRows","int32"),i=C(s,"defaultValue","sparseFillEmptyRows",a.dtype);if(r.rank!==2)throw new Error(`Indices should be Tensor2D but received shape
        ${r.shape}`);if(a.rank!==1)throw new Error(`Values should be Tensor1D but received shape ${a.shape}`);if(o.rank!==1)throw new Error(`Dense shape should be Tensor1D but received shape ${o.shape}`);if(i.rank!==0)throw new Error(`Default value should be a scalar but received shape ${i.shape}`);const c={indices:r,values:a,denseShape:o,defaultValue:i},u=A.runKernel(Cc,c);return{outputIndices:u[0],outputValues:u[1],emptyRowIndicator:u[2],reverseIndexMap:u[3]}}const OS=_({sparseFillEmptyRows_:AS});function DS(n,e,t){const s=C(n,"inputIndices","sparseReshape","int32"),r=C(e,"inputShape","sparseReshape","int32"),a=C(t,"newShape","sparseReshape","int32");if(s.rank!==2)throw new Error(`Input indices should be Tensor2D but received shape
        ${s.shape}`);if(r.rank!==1)throw new Error(`Input shape should be Tensor1D but received shape ${r.shape}`);if(a.rank!==1)throw new Error(`New shape should be Tensor1D but received shape ${a.shape}`);const o={inputIndices:s,inputShape:r,newShape:a},i=A.runKernel(Sc,o);return{outputIndices:i[0],outputShape:i[1]}}const FS=_({sparseReshape_:DS});function PS(n,e,t){const s=C(n,"data","sparseSegmentMean"),r=C(e,"indices","sparseSegmentMean","int32"),a=C(t,"segmentIds","sparseSegmentMean","int32");if(s.rank<1)throw new Error("Data should be at least 1 dimensional but received scalar");if(r.rank!==1)throw new Error(`Indices should be Tensor1D but received shape
          ${r.shape}`);if(a.rank!==1)throw new Error(`Segment ids should be Tensor1D but received shape
          ${a.shape}`);const o={data:s,indices:r,segmentIds:a};return A.runKernel(Ic,o)}const LS=_({sparseSegmentMean_:PS});function VS(n,e,t){const s=C(n,"data","sparseSegmentSum"),r=C(e,"indices","sparseSegmentSum","int32"),a=C(t,"segmentIds","sparseSegmentSum","int32");if(s.rank<1)throw new Error("Data should be at least 1 dimensional but received scalar");if(r.rank!==1)throw new Error(`Indices should be Tensor1D but received shape
         ${r.shape}`);if(a.rank!==1)throw new Error(`Segment ids should be Tensor1D but received shape
         ${a.shape}`);const o={data:s,indices:r,segmentIds:a};return A.runKernel(Tc,o)}const BS=_({sparseSegmentSum_:VS});function MS(n,e,t,s,r,a,o,i){const c=C(n,"data","stringNGrams","string");if(c.dtype!=="string")throw new Error("Data must be of datatype string");if(c.shape.length!==1)throw new Error(`Data must be a vector, saw: ${c.shape}`);const u=C(e,"dataSplits","stringNGrams");if(u.dtype!=="int32")throw new Error("Data splits must be of datatype int32");const l={separator:t,nGramWidths:s,leftPad:r,rightPad:a,padWidth:o,preserveShortSequences:i},d={data:c,dataSplits:u},p=A.runKernel(Rc,d,l);return{nGrams:p[0],nGramsSplits:p[1]}}const WS=_({stringNGrams_:MS});function zS(n,e,t=!0){const s=C(n,"input","stringSplit","string"),r=C(e,"delimiter","stringSplit","string");if(s.rank!==1)throw new Error(`Input should be Tensor1D but received shape ${s.shape}`);if(r.rank!==0)throw new Error(`Delimiter should be a scalar but received shape ${r.shape}`);const a={skipEmpty:t},o={input:s,delimiter:r},i=A.runKernel(_c,o,a);return{indices:i[0],values:i[1],shape:i[2]}}const US=_({stringSplit_:zS});function GS(n,e){const t=C(n,"input","stringToHashBucketFast","string"),s={numBuckets:e};if(e<=0)throw new Error("Number of buckets must be at least 1");const r={input:t};return A.runKernel(Ac,r,s)}const HS=_({stringToHashBucketFast_:GS});function jS(n,e,t,s=!0){const r=C(n,"input","staticRegexReplace","string"),a={pattern:e,rewrite:t,replaceGlobal:s};return A.runKernel(Oa,{x:r},a)}const qS=_({staticRegexReplace_:jS});const Hg={fft:Kc,ifft:kr,rfft:Xc,irfft:$d},jg={hammingWindow:bC,hannWindow:Ug,frame:Gg,stft:NC},qg={flipLeftRight:TC,grayscaleToRGB:EC,resizeNearestNeighbor:tS,resizeBilinear:JC,rgbToGrayscale:_C,rotateWithOffset:OC,cropAndResize:SC,nonMaxSuppression:FC,nonMaxSuppressionAsync:UC,nonMaxSuppressionWithScore:HC,nonMaxSuppressionWithScoreAsync:qC,nonMaxSuppressionPadded:XC,nonMaxSuppressionPaddedAsync:QC,threshold:rS,transform:oS},Kg={bandPart:cS,gramSchmidt:lS,qr:pS},Xg={absoluteDifference:mS,computeWeightedLoss:$n,cosineDistance:yS,hingeLoss:bS,huberLoss:$S,logLoss:NS,meanSquaredError:SS,sigmoidCrossEntropy:kS,softmaxCrossEntropy:_S},Yg={sparseFillEmptyRows:OS,sparseReshape:FS,sparseSegmentMean:LS,sparseSegmentSum:BS},Qg={stringNGrams:WS,stringSplit:US,stringToHashBucketFast:HS,staticRegexReplace:qS};const KS=new Map,Qu=new Map;class Zg{getClassName(){return this.constructor.className}static fromConfig(e,t){return new e(t)}}class kn{constructor(){this.classNameMap={}}static getMap(){return kn.instance==null&&(kn.instance=new kn),kn.instance}static register(e){kn.getMap().classNameMap[e.className]=[e,e.fromConfig]}}function Jg(n,e,t){S(n.className!=null,()=>"Class being registered does not have the static className property defined."),S(typeof n.className=="string",()=>"className is required to be a string, but got type "+typeof n.className),S(n.className.length>0,()=>"Class being registered has an empty-string as its className, which is disallowed."),typeof e>"u"&&(e="Custom"),typeof t>"u"&&(t=n.className);const s=t,r=e+">"+s;return kn.register(n),KS.set(r,n),Qu.set(n,r),n}function XS(n){return Qu.has(n)?Qu.get(n):n.className}const YS=Object.freeze(Object.defineProperty({__proto__:null,Serializable:Zg,SerializationMap:kn,getRegisteredName:XS,registerClass:Jg},Symbol.toStringTag,{value:"Module"}));class jn extends Zg{minimize(e,t=!1,s){const{value:r,grads:a}=this.computeGradients(e,s);if(s!=null){const o=s.map(i=>({name:i.name,tensor:a[i.name]}));this.applyGradients(o)}else this.applyGradients(a);return ut(a),t?r:(r.dispose(),null)}get iterations(){return this.iterations_==null&&(this.iterations_=0),this.iterations_}incrementIterations(){this.iterations_=this.iterations+1}computeGradients(e,t){return Rm(e,t)}dispose(){this.iterations_!=null&&ut(this.iterations_)}async saveIterations(){return this.iterations_==null&&(this.iterations_=0),{name:"iter",tensor:pe(this.iterations_,"int32")}}async getWeights(){throw new Error("getWeights() is not implemented for this optimizer yet.")}async setWeights(e){throw new Error(`setWeights() is not implemented for this optimizer class ${this.getClassName()}`)}async extractIterations(e){return this.iterations_=(await e[0].tensor.data())[0],e.slice(1)}}Object.defineProperty(jn,Symbol.hasInstance,{value:n=>n.minimize!=null&&n.computeGradients!=null&&n.applyGradients!=null});class Ed extends jn{static get className(){return"Adadelta"}constructor(e,t,s=null){super(),this.learningRate=e,this.rho=t,this.epsilon=s,this.accumulatedGrads=[],this.accumulatedUpdates=[],s==null&&(this.epsilon=A.backend.epsilon())}applyGradients(e){(Array.isArray(e)?e.map(s=>s.name):Object.keys(e)).forEach((s,r)=>{const a=A.registeredVariables[s],o=!1;this.accumulatedGrads[r]==null&&(this.accumulatedGrads[r]={originalName:`${s}/accum_grad`,variable:me(()=>$t(a).variable(o))}),this.accumulatedUpdates[r]==null&&(this.accumulatedUpdates[r]={originalName:`${s}/accum_var`,variable:me(()=>$t(a).variable(o))});const i=Array.isArray(e)?e[r].tensor:e[s];if(i==null)return;const c=this.accumulatedGrads[r].variable,u=this.accumulatedUpdates[r].variable;me(()=>{const l=oe(Q(c,this.rho),Q(At(i),1-this.rho)),d=Q(Te(Zt(oe(u,this.epsilon)),Zt(oe(c,this.epsilon))),i),p=oe(Q(u,this.rho),Q(At(d),1-this.rho));c.assign(l),u.assign(p);const h=oe(Q(d,-this.learningRate),a);a.assign(h)})}),this.incrementIterations()}dispose(){this.accumulatedUpdates!=null&&(ut(this.accumulatedGrads.map(e=>e.variable)),ut(this.accumulatedUpdates.map(e=>e.variable)))}async getWeights(){const e=[...this.accumulatedGrads,...this.accumulatedUpdates];return[await this.saveIterations()].concat(e.map(t=>({name:t.originalName,tensor:t.variable})))}async setWeights(e){e=await this.extractIterations(e);const t=e.length/2,s=!1;this.accumulatedGrads=e.slice(0,t).map(r=>({originalName:r.name,variable:r.tensor.variable(s)})),this.accumulatedUpdates=e.slice(t,t*2).map(r=>({originalName:r.name,variable:r.tensor.variable(s)}))}getConfig(){return{learningRate:this.learningRate,rho:this.rho,epsilon:this.epsilon}}static fromConfig(e,t){return new e(t.learningRate,t.rho,t.epsilon)}}class Rd extends jn{static get className(){return"Adagrad"}constructor(e,t=.1){super(),this.learningRate=e,this.initialAccumulatorValue=t,this.accumulatedGrads=[]}applyGradients(e){(Array.isArray(e)?e.map(s=>s.name):Object.keys(e)).forEach((s,r)=>{const a=A.registeredVariables[s];this.accumulatedGrads[r]==null&&(this.accumulatedGrads[r]={originalName:`${s}/accumulator`,variable:me(()=>Ks(a.shape,this.initialAccumulatorValue).variable(!1))});const o=Array.isArray(e)?e[r].tensor:e[s];if(o==null)return;const i=this.accumulatedGrads[r].variable;me(()=>{const c=oe(i,At(o));i.assign(c);const u=oe(Q(Te(o,Zt(oe(c,A.backend.epsilon()))),-this.learningRate),a);a.assign(u)})}),this.incrementIterations()}dispose(){this.accumulatedGrads!=null&&ut(this.accumulatedGrads.map(e=>e.variable))}async getWeights(){return[await this.saveIterations()].concat(this.accumulatedGrads.map(e=>({name:e.originalName,tensor:e.variable})))}async setWeights(e){e=await this.extractIterations(e);const t=!1;this.accumulatedGrads=e.map(s=>({originalName:s.name,variable:s.tensor.variable(t)}))}getConfig(){return{learningRate:this.learningRate,initialAccumulatorValue:this.initialAccumulatorValue}}static fromConfig(e,t){return new e(t.learningRate,t.initialAccumulatorValue)}}class _d extends jn{static get className(){return"Adam"}constructor(e,t,s,r=null){super(),this.learningRate=e,this.beta1=t,this.beta2=s,this.epsilon=r,this.accumulatedFirstMoment=[],this.accumulatedSecondMoment=[],me(()=>{this.accBeta1=pe(t).variable(),this.accBeta2=pe(s).variable()}),r==null&&(this.epsilon=A.backend.epsilon())}applyGradients(e){const t=Array.isArray(e)?e.map(s=>s.name):Object.keys(e);me(()=>{const s=le(1,this.accBeta1),r=le(1,this.accBeta2);t.forEach((a,o)=>{const i=A.registeredVariables[a],c=!1;this.accumulatedFirstMoment[o]==null&&(this.accumulatedFirstMoment[o]={originalName:`${a}/m`,variable:me(()=>$t(i).variable(c))}),this.accumulatedSecondMoment[o]==null&&(this.accumulatedSecondMoment[o]={originalName:`${a}/v`,variable:me(()=>$t(i).variable(c))});const u=Array.isArray(e)?e[o].tensor:e[a];if(u==null)return;const l=this.accumulatedFirstMoment[o].variable,d=this.accumulatedSecondMoment[o].variable,p=oe(Q(l,this.beta1),Q(u,1-this.beta1)),h=oe(Q(d,this.beta2),Q(At(u),1-this.beta2)),f=Te(p,s),g=Te(h,r);l.assign(p),d.assign(h);const m=oe(Q(Te(f,oe(Zt(g),this.epsilon)),-this.learningRate),i);i.assign(m)}),this.accBeta1.assign(Q(this.accBeta1,this.beta1)),this.accBeta2.assign(Q(this.accBeta2,this.beta2))}),this.incrementIterations()}dispose(){this.accBeta1.dispose(),this.accBeta2.dispose(),this.accumulatedFirstMoment!=null&&ut(this.accumulatedFirstMoment.map(e=>e.variable)),this.accumulatedSecondMoment!=null&&ut(this.accumulatedSecondMoment.map(e=>e.variable))}async getWeights(){const e=[...this.accumulatedFirstMoment,...this.accumulatedSecondMoment];return[await this.saveIterations()].concat(e.map(t=>({name:t.originalName,tensor:t.variable})))}async setWeights(e){e=await this.extractIterations(e),me(()=>{this.accBeta1.assign(Ls(this.beta1,this.iterations_+1)),this.accBeta2.assign(Ls(this.beta2,this.iterations_+1))});const t=e.length/2,s=!1;this.accumulatedFirstMoment=e.slice(0,t).map(r=>({originalName:r.name,variable:r.tensor.variable(s)})),this.accumulatedSecondMoment=e.slice(t,t*2).map(r=>({originalName:r.name,variable:r.tensor.variable(s)}))}getConfig(){return{learningRate:this.learningRate,beta1:this.beta1,beta2:this.beta2,epsilon:this.epsilon}}static fromConfig(e,t){return new e(t.learningRate,t.beta1,t.beta2,t.epsilon)}}class Ad extends jn{static get className(){return"Adamax"}constructor(e,t,s,r=null,a=0){super(),this.learningRate=e,this.beta1=t,this.beta2=s,this.epsilon=r,this.decay=a,this.accumulatedFirstMoment=[],this.accumulatedWeightedInfNorm=[],me(()=>{this.iteration=pe(0).variable(),this.accBeta1=pe(t).variable()}),r==null&&(this.epsilon=A.backend.epsilon())}applyGradients(e){const t=Array.isArray(e)?e.map(s=>s.name):Object.keys(e);me(()=>{const s=le(1,this.accBeta1),r=Te(-this.learningRate,oe(Q(this.iteration,this.decay),1));t.forEach((a,o)=>{const i=A.registeredVariables[a],c=!1;this.accumulatedFirstMoment[o]==null&&(this.accumulatedFirstMoment[o]={originalName:`${a}/m`,variable:$t(i).variable(c)}),this.accumulatedWeightedInfNorm[o]==null&&(this.accumulatedWeightedInfNorm[o]={originalName:`${a}/v`,variable:$t(i).variable(c)});const u=Array.isArray(e)?e[o].tensor:e[a];if(u==null)return;const l=this.accumulatedFirstMoment[o].variable,d=this.accumulatedWeightedInfNorm[o].variable,p=oe(Q(l,this.beta1),Q(u,1-this.beta1)),h=Q(d,this.beta2),f=xt(u),g=dd(h,f);l.assign(p),d.assign(g);const m=oe(Q(Te(r,s),Te(p,oe(g,this.epsilon))),i);i.assign(m)}),this.iteration.assign(oe(this.iteration,1)),this.accBeta1.assign(Q(this.accBeta1,this.beta1))}),this.incrementIterations()}dispose(){this.accBeta1.dispose(),this.iteration.dispose(),this.accumulatedFirstMoment!=null&&ut(this.accumulatedFirstMoment.map(e=>e.variable)),this.accumulatedWeightedInfNorm!=null&&ut(this.accumulatedWeightedInfNorm.map(e=>e.variable))}async getWeights(){throw new Error("getWeights() is not implemented for Adamax yet.")}async setWeights(e){throw new Error("setWeights() is not implemented for Adamax yet.")}getConfig(){return{learningRate:this.learningRate,beta1:this.beta1,beta2:this.beta2,epsilon:this.epsilon,decay:this.decay}}static fromConfig(e,t){return new e(t.learningRate,t.beta1,t.beta2,t.epsilon,t.decay)}}class iu extends jn{static get className(){return"SGD"}constructor(e){super(),this.learningRate=e,this.setLearningRate(e)}applyGradients(e){(Array.isArray(e)?e.map(s=>s.name):Object.keys(e)).forEach((s,r)=>{const a=Array.isArray(e)?e[r].tensor:e[s];if(a==null)return;const o=A.registeredVariables[s];me(()=>{const i=oe(Q(this.c,a),o);o.assign(i)})}),this.incrementIterations()}setLearningRate(e){this.learningRate=e,this.c!=null&&this.c.dispose(),this.c=Mt(pe(-e))}dispose(){this.c.dispose()}async getWeights(){return[await this.saveIterations()]}async setWeights(e){if(e=await this.extractIterations(e),e.length!==0)throw new Error("SGD optimizer does not have settable weights.")}getConfig(){return{learningRate:this.learningRate}}static fromConfig(e,t){return new e(t.learningRate)}}class Od extends iu{static get className(){return"Momentum"}constructor(e,t,s=!1){super(e),this.learningRate=e,this.momentum=t,this.useNesterov=s,this.accumulations=[],this.m=pe(this.momentum)}applyGradients(e){(Array.isArray(e)?e.map(s=>s.name):Object.keys(e)).forEach((s,r)=>{const a=A.registeredVariables[s];this.accumulations[r]==null&&(this.accumulations[r]={originalName:`${s}/momentum`,variable:me(()=>$t(a).variable(!1))});const o=this.accumulations[r].variable,i=Array.isArray(e)?e[r].tensor:e[s];i!=null&&me(()=>{let c;const u=oe(Q(this.m,o),i);this.useNesterov?c=oe(Q(this.c,oe(i,Q(u,this.m))),a):c=oe(Q(this.c,u),a),o.assign(u),a.assign(c)})}),this.incrementIterations()}dispose(){this.m.dispose(),this.accumulations!=null&&ut(this.accumulations.map(e=>e.variable))}setMomentum(e){this.momentum=e}async getWeights(){return[await this.saveIterations()].concat(this.accumulations.map(e=>({name:e.originalName,tensor:e.variable})))}async setWeights(e){e=await this.extractIterations(e);const t=!1;this.accumulations=e.map(s=>({originalName:s.name,variable:s.tensor.variable(t)}))}getConfig(){return{learningRate:this.learningRate,momentum:this.momentum,useNesterov:this.useNesterov}}static fromConfig(e,t){return new e(t.learningRate,t.momentum,t.useNesterov)}}class Dd extends jn{static get className(){return"RMSProp"}constructor(e,t=.9,s=0,r=null,a=!1){if(super(),this.learningRate=e,this.decay=t,this.momentum=s,this.epsilon=r,this.accumulatedMeanSquares=[],this.accumulatedMoments=[],this.accumulatedMeanGrads=[],this.centered=a,r==null&&(this.epsilon=A.backend.epsilon()),e==null)throw new Error("learningRate for RMSPropOptimizer must be defined.")}applyGradients(e){(Array.isArray(e)?e.map(s=>s.name):Object.keys(e)).forEach((s,r)=>{const a=A.registeredVariables[s],o=!1;this.accumulatedMeanSquares[r]==null&&(this.accumulatedMeanSquares[r]={originalName:`${s}/rms`,variable:me(()=>$t(a).variable(o))}),this.accumulatedMoments[r]==null&&(this.accumulatedMoments[r]={originalName:`${s}/momentum`,variable:me(()=>$t(a).variable(o))}),this.accumulatedMeanGrads[r]==null&&this.centered&&(this.accumulatedMeanGrads[r]={originalName:`${s}/mg`,variable:me(()=>$t(a).variable(o))});const i=Array.isArray(e)?e[r].tensor:e[s];if(i==null)return;const c=this.accumulatedMeanSquares[r].variable,u=this.accumulatedMoments[r].variable;me(()=>{const l=oe(Q(c,this.decay),Q(At(i),1-this.decay));if(this.centered){const d=this.accumulatedMeanGrads[r].variable,p=oe(Q(d,this.decay),Q(i,1-this.decay)),h=Te(Q(i,this.learningRate),Zt(le(l,oe(At(p),this.epsilon)))),f=oe(Q(u,this.momentum),h);c.assign(l),d.assign(p),u.assign(f);const g=le(a,f);a.assign(g)}else{const d=oe(Q(c,this.decay),Q(At(i),1-this.decay)),p=oe(Q(u,this.momentum),Te(Q(i,this.learningRate),Zt(oe(d,this.epsilon))));c.assign(d),u.assign(p);const h=le(a,p);a.assign(h)}})}),this.incrementIterations()}dispose(){this.accumulatedMeanSquares!=null&&ut(this.accumulatedMeanSquares.map(e=>e.variable)),this.accumulatedMeanGrads!=null&&this.centered&&ut(this.accumulatedMeanGrads.map(e=>e.variable)),this.accumulatedMoments!=null&&ut(this.accumulatedMoments.map(e=>e.variable))}async getWeights(){const e=[...this.accumulatedMeanSquares,...this.accumulatedMoments];return this.centered&&e.push(...this.accumulatedMeanGrads),[await this.saveIterations()].concat(e.map(t=>({name:t.originalName,tensor:t.variable})))}async setWeights(e){e=await this.extractIterations(e);const t=this.centered?e.length/3:e.length/2,s=!1;this.accumulatedMeanSquares=e.slice(0,t).map(r=>({originalName:r.name,variable:r.tensor.variable(s)})),this.accumulatedMoments=e.slice(t,t*2).map(r=>({originalName:r.name,variable:r.tensor.variable(s)})),this.centered&&(this.accumulatedMeanGrads=e.slice(t*2,t*3).map(r=>({originalName:r.name,variable:r.tensor.variable(s)})))}getConfig(){return{learningRate:this.learningRate,decay:this.decay,momentum:this.momentum,epsilon:this.epsilon,centered:this.centered}}static fromConfig(e,t){return new e(t.learningRate,t.decay,t.momentum,t.epsilon,t.centered)}}const QS=[Ed,Rd,_d,Ad,Od,Dd,iu];function ZS(){for(const n of QS)Jg(n)}const JS="model",eI=".json",tI=".weights.bin";function Qp(n){return new Promise(e=>setTimeout(e)).then(n)}class fs{constructor(e){if(!L().getBool("IS_BROWSER"))throw new Error("browserDownloads() cannot proceed because the current environment is not a browser.");e.startsWith(fs.URL_SCHEME)&&(e=e.slice(fs.URL_SCHEME.length)),(e==null||e.length===0)&&(e=JS),this.modelJsonFileName=e+eI,this.weightDataFileName=e+tI}async save(e){if(typeof document>"u")throw new Error("Browser downloads are not supported in this environment since `document` is not present");const t=Ht.join(e.weightData),s=window.URL.createObjectURL(new Blob([t],{type:"application/octet-stream"}));if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserDownloads.save() does not support saving model topology in binary formats yet.");{const r=[{paths:["./"+this.weightDataFileName],weights:e.weightSpecs}],a=Sf(e,r),o=window.URL.createObjectURL(new Blob([JSON.stringify(a)],{type:"application/json"})),i=this.modelJsonAnchor==null?document.createElement("a"):this.modelJsonAnchor;if(i.download=this.modelJsonFileName,i.href=o,await Qp(()=>i.dispatchEvent(new MouseEvent("click"))),e.weightData!=null){const c=this.weightDataAnchor==null?document.createElement("a"):this.weightDataAnchor;c.download=this.weightDataFileName,c.href=s,await Qp(()=>c.dispatchEvent(new MouseEvent("click")))}return{modelArtifactsInfo:Ma(e)}}}}fs.URL_SCHEME="downloads://";class nI{constructor(e){if(e==null||e.length<1)throw new Error(`When calling browserFiles, at least 1 file is required, but received ${e}`);this.jsonFile=e[0],this.weightsFiles=e.slice(1)}async load(){return new Promise((e,t)=>{const s=new FileReader;s.onload=r=>{const a=JSON.parse(r.target.result),o=a.modelTopology;if(o==null){t(new Error(`modelTopology field is missing from file ${this.jsonFile.name}`));return}if(a.weightsManifest==null){t(new Error(`weightManifest field is missing from file ${this.jsonFile.name}`));return}if(this.weightsFiles.length===0){e({modelTopology:o});return}const c=Ul(a,u=>this.loadWeights(u));e(c)},s.onerror=r=>t(`Failed to read model topology and weights manifest JSON from file '${this.jsonFile.name}'. BrowserFiles supports loading Keras-style tf.Model artifacts only.`),s.readAsText(this.jsonFile)})}loadWeights(e){const t=[],s=[];for(const o of e)t.push(...o.weights),s.push(...o.paths);const r=this.checkManifestAndWeightFiles(e),a=s.map(o=>this.loadWeightsFile(o,r[o]));return Promise.all(a).then(o=>[t,o])}loadWeightsFile(e,t){return new Promise((s,r)=>{const a=new FileReader;a.onload=o=>{const i=o.target.result;s(i)},a.onerror=o=>r(`Failed to weights data from file of path '${e}'.`),a.readAsArrayBuffer(t)})}checkManifestAndWeightFiles(e){const t=[],s=this.weightsFiles.map(a=>Mp(a.name)),r={};for(const a of e)a.paths.forEach(o=>{const i=Mp(o);if(t.indexOf(i)!==-1)throw new Error(`Duplicate file basename found in weights manifest: '${i}'`);if(t.push(i),s.indexOf(i)===-1)throw new Error(`Weight file with basename '${i}' is not provided.`);r[o]=this.weightsFiles[s.indexOf(i)]});if(t.length!==this.weightsFiles.length)throw new Error(`Mismatch in the number of files in weights manifest (${t.length}) and the number of weight files provided (${this.weightsFiles.length}).`);return r}}const sI=n=>L().getBool("IS_BROWSER")&&!Array.isArray(n)&&n.startsWith(fs.URL_SCHEME)?rI(n.slice(fs.URL_SCHEME.length)):null;Ae.registerSaveRouter(sI);function rI(n="model"){return new fs(n)}function aI(n){return new nI(n)}function Zp(n,e,t,s){o(n),t=t??0,s=s??1,i(t,s);let r=0;const a=c=>(c.then(u=>{const l=t+ ++r/n.length*(s-t);return e(l),u}),c);function o(c){S(c!=null&&Array.isArray(c)&&c.length>0,()=>"promises must be a none empty array")}function i(c,u){S(c>=0&&c<=1,()=>`Progress fraction must be in range [0, 1], but got startFraction ${c}`),S(u>=0&&u<=1,()=>`Progress fraction must be in range [0, 1], but got endFraction ${u}`),S(u>=c,()=>`startFraction must be no more than endFraction, but got startFraction ${c} and endFraction ${u}`)}return Promise.all(n.map(a))}async function ey(n,e){e==null&&(e={});const t=e.fetchFunc==null?L().platform.fetch:e.fetchFunc,s=n.map(d=>t(d,e.requestInit,{isBinary:!0})),i=(e.onProgress==null?await Promise.all(s):await Zp(s,e.onProgress,0,.5)).map(d=>d.arrayBuffer());return e.onProgress==null?await Promise.all(i):await Zp(i,e.onProgress,.5,1)}function oI(n,e){var t;const s=e.fetchFunc==null?L().platform.fetch:e.fetchFunc;let r=0,a;return(t=e.onProgress)===null||t===void 0||t.call(e,0),new ReadableStream({pull:async o=>{for(var i;r<n.length;){a||(a=(await s(n[r],e.requestInit,{isBinary:!0})).body.getReader());const{done:c,value:u}=await a.read();if(c){r++,a=void 0,(i=e.onProgress)===null||i===void 0||i.call(e,r/n.length);continue}o.enqueue(u);return}o.close()}})}async function iI(n,e="",t,s){return ty(o=>ey(o,{requestInit:s}))(n,e,t)}function ty(n){return async(e,t="",s)=>{const r=e.map(()=>!1),a={},o=s!=null?s.map(()=>!1):[],i=[];if(e.forEach((h,f)=>{let g=0;h.weights.forEach(m=>{const y="quantization"in m?m.quantization.dtype:m.dtype,x=us[y]*M(m.shape),$=()=>{r[f]=!0,a[f]==null&&(a[f]=[]),a[f].push({manifestEntry:m,groupOffset:g,sizeBytes:x})};s!=null?s.forEach((w,N)=>{w===m.name&&($(),o[N]=!0)}):$(),i.push(m.name),g+=x})}),!o.every(h=>h)){const h=s.filter((f,g)=>!o[g]);throw new Error(`Could not find weights in manifest with names: ${h.join(", ")}. 
Manifest JSON has weights with names: ${i.join(", ")}.`)}const c=r.reduce((h,f,g)=>(f&&h.push(g),h),[]),u=[];c.forEach(h=>{e[h].paths.forEach(f=>{const g=t+(t.endsWith("/")?"":"/")+f;u.push(g)})});const l=await n(u),d={};let p=0;return c.forEach(h=>{const f=e[h].paths.length,g=new Ht(l.slice(p,p+f));a[h].forEach(y=>{const x=g.slice(y.groupOffset,y.groupOffset+y.sizeBytes),$=vf(x,[y.manifestEntry]);for(const w in $)d[w]=$[w]}),p+=f}),d}}const cI="application/octet-stream",uI="application/json";class Fd{constructor(e,t){if(this.DEFAULT_METHOD="POST",t==null&&(t={}),this.weightPathPrefix=t.weightPathPrefix,this.weightUrlConverter=t.weightUrlConverter,t.fetchFunc!=null?(S(typeof t.fetchFunc=="function",()=>"Must pass a function that matches the signature of `fetch` (see https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)"),this.fetch=t.fetchFunc):this.fetch=L().platform.fetch,S(e!=null&&e.length>0,()=>"URL path for http must not be null, undefined or empty."),Array.isArray(e)&&S(e.length===2,()=>`URL paths for http must have a length of 2, (actual length is ${e.length}).`),this.path=e,t.requestInit!=null&&t.requestInit.body!=null)throw new Error("requestInit is expected to have no pre-existing body, but has one.");this.requestInit=t.requestInit||{},this.loadOptions=t}async save(e){if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserHTTPRequest.save() does not support saving model topology in binary formats yet.");const t=Object.assign({method:this.DEFAULT_METHOD},this.requestInit);t.body=new FormData;const s=[{paths:["./model.weights.bin"],weights:e.weightSpecs}],r=Sf(e,s);if(t.body.append("model.json",new Blob([JSON.stringify(r)],{type:uI}),"model.json"),e.weightData!=null){const o=Ht.join(e.weightData);t.body.append("model.weights.bin",new Blob([o],{type:cI}),"model.weights.bin")}const a=await this.fetch(this.path,t);if(a.ok)return{modelArtifactsInfo:Ma(e),responses:[a]};throw new Error(`BrowserHTTPRequest.save() failed due to HTTP response status ${a.status}.`)}async loadModelJSON(){const e=await this.fetch(this.path,this.requestInit);if(!e.ok)throw new Error(`Request to ${this.path} failed with status code ${e.status}. Please verify this URL points to the model JSON of the model to load.`);let t;try{t=await e.json()}catch{let o=`Failed to parse model JSON of response from ${this.path}.`;throw this.path.endsWith(".pb")?o+=" Your path contains a .pb file extension. Support for .pb models have been removed in TensorFlow.js 1.0 in favor of .json models. You can re-convert your Python TensorFlow model using the TensorFlow.js 1.0 conversion scripts or you can convert your.pb models with the 'pb2json'NPM script in the tensorflow/tfjs-converter repository.":o+=" Please make sure the server is serving valid JSON for this request.",new Error(o)}const s=t.modelTopology,r=t.weightsManifest;if(s==null&&r==null)throw new Error(`The JSON from HTTP path ${this.path} contains neither model topology or manifest for weights.`);return t}async load(){if(this.loadOptions.streamWeights)return this.loadStream();const e=await this.loadModelJSON();return Ul(e,t=>this.loadWeights(t))}async loadStream(){const e=await this.loadModelJSON(),t=await this.getWeightUrls(e.weightsManifest),s=Ao(e.weightsManifest),r=()=>oI(t,this.loadOptions);return Object.assign(Object.assign({},e),{weightSpecs:s,getWeightStream:r})}async getWeightUrls(e){const t=Array.isArray(this.path)?this.path[1]:this.path,[s,r]=lI(t),a=this.weightPathPrefix||s,o=[],i=[];for(const c of e)for(const u of c.paths)this.weightUrlConverter!=null?i.push(this.weightUrlConverter(u)):o.push(a+u+r);return this.weightUrlConverter&&o.push(...await Promise.all(i)),o}async loadWeights(e){const t=await this.getWeightUrls(e),s=Ao(e),r=await ey(t,this.loadOptions);return[s,r]}}Fd.URL_SCHEME_REGEX=/^https?:\/\//;function lI(n){const e=n.lastIndexOf("/"),t=n.lastIndexOf("?"),s=n.substring(0,e),r=t>e?n.substring(t):"";return[s+"/",r]}function Zu(n){return n.match(Fd.URL_SCHEME_REGEX)!=null}const ny=(n,e)=>{if(typeof fetch>"u"&&(e==null||e.fetchFunc==null))return null;{let t=!0;if(Array.isArray(n)?t=n.every(s=>Zu(s)):t=Zu(n),t)return Pd(n,e)}return null};Ae.registerSaveRouter(ny);Ae.registerLoadRouter(ny);function Pd(n,e){return new Fd(n,e)}function dI(n,e){return Pd(n,e)}class Su{constructor(e){this.modelArtifacts=e}load(){return this.modelArtifacts}}class sy{constructor(e){this.saveHandler=e}save(e){return this.saveHandler(e)}}class pI{constructor(e){e.load&&(this.load=()=>Promise.resolve(e.load())),e.save&&(this.save=t=>Promise.resolve(e.save(t)))}}function hI(n,e,t,s){const r=arguments;return new pI(Lo(...r))}function Lo(n,e,t,s){return arguments.length===1?n.modelTopology!=null||n.weightSpecs!=null?new Su(n):(console.warn("Please call tf.io.fromMemory() with only one argument. The argument should be of type ModelArtifacts. The multi-argument signature of tf.io.fromMemory() has been deprecated and will be removed in a future release."),new Su({modelTopology:n})):(console.warn("Please call tf.io.fromMemory() with only one argument. The argument should be of type ModelArtifacts. The multi-argument signature of tf.io.fromMemory() has been deprecated and will be removed in a future release."),new Su({modelTopology:n,weightSpecs:e,weightData:t,trainingConfig:s}))}function fI(n){return new sy(n)}function mI(n){return new sy(n)}const Ld=Object.freeze(Object.defineProperty({__proto__:null,CompositeArrayBuffer:Ht,browserFiles:aI,browserHTTPRequest:dI,concatenateArrayBuffers:m1,copyModel:L1,decodeWeights:vf,decodeWeightsStream:Cf,encodeWeights:u1,fromMemory:hI,fromMemorySync:Lo,getLoadHandlers:N1,getModelArtifactsForJSON:Ul,getModelArtifactsForJSONSync:zl,getModelArtifactsInfoForJSON:Ma,getSaveHandlers:v1,getWeightSpecs:Ao,http:Pd,isHTTPScheme:Zu,listModels:F1,loadWeights:iI,moveModel:V1,registerLoadRouter:$1,registerSaveRouter:w1,removeModel:P1,weightsLoaderFactory:ty,withSaveHandler:fI,withSaveHandlerSync:mI},Symbol.toStringTag,{value:"Module"}));function gI(n,e,t){const s=C(n,"labels","confusionMatrix"),r=C(e,"predictions","confusionMatrix");S(t==null||t>0&&Number.isInteger(t),()=>`If provided, numClasses must be a positive integer, but got ${t}`),S(s.rank===1,()=>`Expected the rank of labels to be 1, but got ${s.rank}`),S(r.rank===1,()=>`Expected the rank of predictions to be 1, but got ${r.rank}`),S(s.shape[0]===r.shape[0],()=>`Mismatch in the number of examples: ${s.shape[0]} vs. ${r.shape[0]}. Labels and predictions should have the same number of elements.`),S(t>0&&Number.isInteger(t),()=>`numClasses is required to be a positive integer, but got ${t}`);const a=Po(ke(s,"int32"),t),o=Po(ke(r,"int32"),t),i=Er(a),c=ge(i,o);return ke(c,"int32")}const yI=_({confusionMatrix_:gI});const xI=Object.freeze(Object.defineProperty({__proto__:null,confusionMatrix:yI},Symbol.toStringTag,{value:"Module"}));let Yn,Jp=!1;function ry(n,e=3){if(e>4)throw new Error("Cannot construct Tensor with more than 4 channels from pixels.");if(n==null)throw new Error("pixels passed to tf.browser.fromPixels() can not be null");let t=!1,s=!1,r=!1,a=!1,o=!1,i=!1;if(n.data instanceof Uint8Array)t=!0;else if(typeof ImageData<"u"&&n instanceof ImageData)s=!0;else if(typeof HTMLVideoElement<"u"&&n instanceof HTMLVideoElement)r=!0;else if(typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement)a=!0;else if(n.getContext!=null)o=!0;else if(typeof ImageBitmap<"u"&&n instanceof ImageBitmap)i=!0;else throw new Error(`pixels passed to tf.browser.fromPixels() must be either an HTMLVideoElement, HTMLImageElement, HTMLCanvasElement, ImageData in browser, or OffscreenCanvas, ImageData in webworker or {data: Uint32Array, width: number, height: number}, but was ${n.constructor.name}`);if(br(Ro,A.backendName)!=null){const f={pixels:n},g={numChannels:e};return A.runKernel(Ro,f,g)}const[u,l]=r?[n.videoWidth,n.videoHeight]:[n.width,n.height];let d;if(o)d=n.getContext("2d").getImageData(0,0,u,l).data;else if(s||t)d=n.data;else if(a||r||i){if(Yn==null)if(typeof document>"u")if(typeof OffscreenCanvas<"u"&&typeof OffscreenCanvasRenderingContext2D<"u")Yn=new OffscreenCanvas(1,1).getContext("2d");else throw new Error("Cannot parse input in current context. Reason: OffscreenCanvas Context2D rendering is not supported.");else Yn=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});Yn.canvas.width=u,Yn.canvas.height=l,Yn.drawImage(n,0,0,u,l),d=Yn.getImageData(0,0,u,l).data}let p;if(e===4)p=new Int32Array(d);else{const f=u*l;p=new Int32Array(f*e);for(let g=0;g<f;g++)for(let m=0;m<e;++m)p[g*e+m]=d[g*4+m]}return Cd(p,[l,u,e],"int32")}function bI(n){return n!=null&&n.data instanceof Uint8Array}function wI(){return typeof window<"u"&&typeof ImageBitmap<"u"&&window.hasOwnProperty("createImageBitmap")}function $I(n){return n!=null&&n.width!==0&&n.height!==0}function vI(n){return wI()&&!(n instanceof ImageBitmap)&&$I(n)&&!bI(n)}async function NI(n,e=3){let t=null;if(L().getBool("WRAP_TO_IMAGEBITMAP")&&vI(n)){let s;try{s=await createImageBitmap(n,{premultiplyAlpha:"none"})}catch{s=null}s!=null&&s.width===n.width&&s.height===n.height?t=s:t=n}else t=n;return ry(t,e)}function ay(n){if(n.rank!==2&&n.rank!==3)throw new Error(`toPixels only supports rank 2 or 3 tensors, got rank ${n.rank}.`);const e=n.rank===2?1:n.shape[2];if(e>4||e===2)throw new Error(`toPixels only supports depth of size 1, 3 or 4 but got ${e}`);if(n.dtype!=="float32"&&n.dtype!=="int32")throw new Error(`Unsupported type for toPixels: ${n.dtype}. Please use float32 or int32 tensors.`)}function CI(n){const e=n?.alpha||1;if(e>1||e<0)throw new Error(`Alpha value ${e} is suppoed to be in range [0 - 1].`)}async function SI(n,e){let t=C(n,"img","toPixels");if(!(n instanceof Fe)){const u=t;t=ke(u,"int32"),u.dispose()}ay(t);const[s,r]=t.shape.slice(0,2),a=t.rank===2?1:t.shape[2],o=await t.data(),i=t.dtype==="float32"?255:1,c=new Uint8ClampedArray(r*s*4);for(let u=0;u<s*r;++u){const l=[0,0,0,255];for(let p=0;p<a;p++){const h=o[u*a+p];if(t.dtype==="float32"){if(h<0||h>1)throw new Error(`Tensor values for a float32 Tensor must be in the range [0 - 1] but encountered ${h}.`)}else if(t.dtype==="int32"&&(h<0||h>255))throw new Error(`Tensor values for a int32 Tensor must be in the range [0 - 255] but encountered ${h}.`);a===1?(l[0]=h*i,l[1]=h*i,l[2]=h*i):l[p]=h*i}const d=u*4;c[d+0]=Math.round(l[0]),c[d+1]=Math.round(l[1]),c[d+2]=Math.round(l[2]),c[d+3]=Math.round(l[3])}if(e!=null){Jp||br(ki,A.backendName)!=null&&(console.warn("tf.browser.toPixels is not efficient to draw tensor on canvas. Please try tf.browser.draw instead."),Jp=!0),e.width=r,e.height=s;const u=e.getContext("2d"),l=new ImageData(c,r,s);u.putImageData(l,0,0)}return t!==n&&t.dispose(),c}function II(n,e,t){let s=C(n,"img","draw");if(!(n instanceof Fe)){const o=s;s=ke(o,"int32"),o.dispose()}ay(s),CI(t?.imageOptions);const r={image:s},a={canvas:e,options:t};A.runKernel(ki,r,a)}const TI=_({fromPixels_:ry}),kI=Object.freeze(Object.defineProperty({__proto__:null,draw:II,fromPixels:TI,fromPixelsAsync:NI,toPixels:SI},Symbol.toStringTag,{value:"Module"}));function cu(n,e){const t=n.shape.length,s=e.shape.length;if(t<1)throw new Error(`tf.gatherND() expects the input to be rank 1 or higher, but the rank was ${t}.`);if(s<1)throw new Error(`tf.gatherND() expects the indices to be rank 1 or higher, but the rank was ${s}.`);if(e.dtype!=="int32")throw new Error(`tf.gatherND() expects the indices to be int32 type, but the dtype was ${e.dtype}.`);if(e.shape[s-1]>t)throw new Error(`index innermost dimension length must be <= tensor rank; saw: ${e.shape[s-1]} vs. ${t}`);if(M(n.shape)===0)throw new Error(`Requested more than 0 entries, but input is empty. Input shape: ${n.shape}.`);const r=e.shape,a=r[r.length-1];let o=1;for(let d=0;d<r.length-1;++d)o*=r[d];const i=n.shape,c=r.slice();c.pop();let u=1;for(let d=a;d<t;++d)u*=i[d],c.push(i[d]);const l=[...ne(n.shape).map(d=>d/u),1].slice(0,a);return[c,o,u,l]}const EI=Object.freeze(Object.defineProperty({__proto__:null,prepareAndValidate:cu},Symbol.toStringTag,{value:"Module"}));const Ju=-2,RI=-1;function Vd(n,e,t){const s=n.shape.length;S(s===e.length,()=>`Error in slice${s}D: Length of begin ${e} must match the rank of the array (${s}).`),S(s===t.length,()=>`Error in slice${s}D: Length of size ${t} must match the rank of the array (${s}).`);for(let r=0;r<s;++r)S(e[r]+t[r]<=n.shape[r],()=>`Error in slice${s}D: begin[${r}] + size[${r}] (${e[r]+t[r]}) would overflow input.shape[${r}] (${n.shape[r]})`)}function _I(n){const e=[];let t=0;for(;n>0;)n&1&&e.push(t),n/=2,t++;return e}function Bd(n,e,t){const s=[];for(let r=0;r<n.length;r++)s[r]=Math.ceil((e[r]-n[r])/t[r]);return s}function oy(n,e,t,s){const r=[...n];for(let a=r.length;a<s.length;a++)r.push(1);for(let a=0;a<t;a++)a===0?r[e]=1:(r.splice(e,0,1),r.pop());return r}function iy(n,e,t){return t<=n?t:t-(e-1)}function cy(n,e){const t=[];for(let s=0;s<n;s++)t.push(e+s);return t}function AI(n,e,t,s,r,a,o,i,c){const u=n.length;let l=new Array(u),d=new Array(u),p=new Array(u);if(e.length&&t>0){const h=e[0],f=t+1;l=uy(o,h,f,s,n),d=ly(i,h,f,r,n),p=oy(a,h,f,n)}else for(let h=0;h<u;h++)l[h]=py(o,s,a,n,h,c),d[h]=hy(i,r,a,n,h,c),p[h]=dy(a,h,c);return{begin:l,end:d,strides:p}}function uy(n,e,t,s,r){const a=[...r],o=cy(t,e);for(let i=0;i<a.length;i++)if(o.indexOf(i)>-1)a[i]=0;else{const c=iy(e,t,i);let u=s[c];n&1<<c&&(u=0),a[i]=u}return a}function ly(n,e,t,s,r){const a=[...r],o=cy(t,e);for(let i=0;i<a.length;i++)if(o.indexOf(i)>-1)a[i]=Number.MAX_SAFE_INTEGER;else{const c=iy(e,t,i);let u=s[c];n&1<<c&&(u=Number.MAX_SAFE_INTEGER),a[i]=u}for(let i=0;i<a.length;i++){const c=r[i];a[i]<0&&(a[i]+=c),a[i]=On(0,a[i],r[i])}return a}function dy(n,e,t){let s=n[e];return(t&1<<e||s==null)&&(s=1),s}function py(n,e,t,s,r,a){let o=e[r];const i=t[r]||1;(n&1<<r||a&1<<r||o==null)&&(i>0?o=Number.MIN_SAFE_INTEGER:o=Number.MAX_SAFE_INTEGER);const c=s[r];return o<0&&(o+=c),o=On(0,o,c-1),o}function hy(n,e,t,s,r,a){let o=e[r];const i=t[r]||1;(n&1<<r||a&1<<r||o==null)&&(i>0?o=Number.MAX_SAFE_INTEGER:o=Number.MIN_SAFE_INTEGER);const c=s[r];return o<0&&(o+=c),i>0?o=On(0,o,c):o=On(-1,o,c-1),o}function Md(n,e,t){let s=t.length;for(let r=0;r<t.length;r++)if(t[r]>1){s=r;break}for(let r=s+1;r<t.length;r++)if(e[r]>0||t[r]!==n[r])return!1;return!0}function Wd(n,e){let t=n.length>0?n[n.length-1]:1;for(let s=0;s<n.length-1;s++)t+=n[s]*e[s];return t}function zd(n,e,t){let s;const r=n.shape.length;typeof e=="number"?s=[e,...new Array(r-1).fill(0)]:e.length<r?s=e.concat(new Array(r-e.length).fill(0)):s=e.slice(),s.forEach(o=>{S(o!==-1,()=>"slice() does not support negative begin indexing.")});let a;return t==null?a=new Array(r).fill(-1):typeof t=="number"?a=[t,...new Array(r-1).fill(-1)]:t.length<r?a=t.concat(new Array(r-t.length).fill(-1)):a=t,a=a.map((o,i)=>o>=0?o:(S(o===-1,()=>`Negative size values should be exactly -1 but got ${o} for the slice() size at index ${i}.`),n.shape[i]-s[i])),[s,a]}function Ud(n,e,t,s,r,a,o,i,c){let u;if(s==null?(u=new Array(e.length),u.fill(1)):u=s,o!=null&&(o&o-1)!==0)throw new Error("Multiple ellipses in slice is not allowed.");let l=!1;const d={dims:u.length,numAddAxisAfterEllipsis:0,begin:e.slice(),end:t.slice(),strides:u.slice(),beginMask:r,endMask:a,ellipsisMask:o,newAxisMask:i,shrinkAxisMask:c};for(let $=0;$<d.dims;$++)l&&(1<<$&i)!==0&&d.numAddAxisAfterEllipsis++,1<<$&o&&(l=!0);l||(d.ellipsisMask|=1<<d.dims,d.dims++);const p={dims:n.length,beginMask:0,endMask:0,beginValid:!1,endValid:!1};OI(d,p);let h=!0,f=!0,g=!0;const m=[],y=[];for(let $=0;$<n.length;++$){if(p.strides[$]===0)throw Error(`strides[${$}] must be non-zero`);const w=!!(p.shrinkAxisMask&1<<$),N=n[$];if(N===-1){m.push(w?1:-1);continue}const I=[p.beginMask&1<<$,p.endMask&1<<$],E=[p.strides[$]>0?0:-1,p.strides[$]>0?N:N-1];if(w&&p.strides[$]<=0)throw Error("only stride 1 allowed on non-range indexing.");g=g&&p.strides[$]===1;const R=!!(p.beginMask&1<<$&&p.endMask&1<<$);if(p.beginValid&&p.endValid){if(w){const O=p.begin[$]<0?N+p.begin[$]:p.begin[$];if(p.begin[$]=O,p.end[$]=p.begin[$]+1,O<0||O>=N)throw Error(`slice index ${p.begin[$]} of dimension ${$} out of bounds.`)}else p.begin[$]=eh(p.begin[$],0,p.strides[$],N,I,E),p.end[$]=eh(p.end[$],1,p.strides[$],N,I,E);const v=p.strides[$]===1&&p.begin[$]===0&&p.end[$]===N;h=h&&v,f=f&&($===0&&p.strides[$]===1||v)}else h=h&&p.strides[$]===1&&R,f=f&&($===0&&p.strides[$]===1||R);let k,T=!1;if(p.beginValid&&p.endValid?(k=p.end[$]-p.begin[$],T=!0):w?(k=1,T=!0):R&&N>=0&&(p.strides[$]<0?k=-N:k=N,T=!0),T){let v;k===0||k<0!=p.strides[$]<0?v=0:v=Math.trunc(k/p.strides[$])+(k%p.strides[$]!==0?1:0),m.push(v)}else m.push(-1)}for(let $=0;$<p.finalShapeGatherIndices.length;++$){const w=p.finalShapeGatherIndices[$];w>=0?y.push(m[w]):w===Ju&&y.push(1)}return{finalShapeSparse:y.filter(($,w)=>p.finalShapeGatherIndices[w]!==Ju),finalShape:y,isIdentity:h,sliceDim0:f,isSimpleSlice:g,begin:p.begin,end:p.end,strides:p.strides}}function OI(n,e){e.beginMask=0,e.endMask=0,e.shrinkAxisMask=0;let t=0;e.beginValid=n.begin!=null,e.endValid=n.end!=null,e.begin=new Array(e.dims),e.end=new Array(e.dims),e.strides=new Array(e.dims),e.finalShapeGatherIndices=[],e.finalShapeGatherIndicesSparse=[],e.inputShapeGatherIndicesSparse=new Array(e.dims);for(let s=0;s<n.dims;s++)if(1<<s&n.ellipsisMask){const r=Math.min(e.dims-(n.dims-s)+1+n.numAddAxisAfterEllipsis,e.dims);for(;t<r;t++)e.begin[t]=0,e.end[t]=0,e.strides[t]=1,e.beginMask|=1<<t,e.endMask|=1<<t,e.finalShapeGatherIndices.push(t),e.finalShapeGatherIndicesSparse.push(-1),e.inputShapeGatherIndicesSparse[t]=s}else if(1<<s&n.newAxisMask)e.finalShapeGatherIndices.push(Ju),e.finalShapeGatherIndicesSparse.push(-1);else{if(t===e.begin.length)throw Error(`Index out of range using input dim ${t}; input has only ${e.dims} dims, ${e.begin.length}.`);n.begin!=null&&(e.begin[t]=n.begin[s]),n.end!=null&&(e.end[t]=n.end[s]),e.strides[t]=n.strides[s],n.beginMask&1<<s&&(e.beginMask|=1<<t),n.endMask&1<<s&&(e.endMask|=1<<t),n.shrinkAxisMask&1<<s?(e.finalShapeGatherIndices.push(RI),e.finalShapeGatherIndicesSparse.push(-1),e.shrinkAxisMask|=1<<t):(e.finalShapeGatherIndices.push(t),e.finalShapeGatherIndicesSparse.push(s)),e.inputShapeGatherIndicesSparse[t]=s,t++}}function eh(n,e,t,s,r,a){if(r[e])return t>0?a[e]:a[e+1&1];{const o=n<0?s+n:n;return o<a[0]?a[0]:o>a[1]?a[1]:o}}const fy=Object.freeze(Object.defineProperty({__proto__:null,assertParamsValid:Vd,computeFlatOffset:Wd,computeOutShape:Bd,getNormalizedAxes:AI,isSliceContinous:Md,maskToAxes:_I,parseSliceParams:zd,sliceInfo:Ud,startForAxis:py,startIndicesWithElidedDims:uy,stopForAxis:hy,stopIndicesWithElidedDims:ly,stridesForAxis:dy,stridesWithElidedDims:oy},Symbol.toStringTag,{value:"Module"}));const DI="4.22.0";class my{static sgd(e){return new iu(e)}static momentum(e,t,s=!1){return new Od(e,t,s)}static rmsprop(e,t=.9,s=0,r=null,a=!1){return new Dd(e,t,s,r,a)}static adam(e=.001,t=.9,s=.999,r=null){return new _d(e,t,s,r)}static adadelta(e=.001,t=.95,s=null){return new Ed(e,t,s)}static adamax(e=.002,t=.9,s=.999,r=null,a=0){return new Ad(e,t,s,r,a)}static adagrad(e,t=.1){return new Rd(e,t)}}const FI=my;const PI=typeof requestAnimationFrame<"u"?requestAnimationFrame:typeof setImmediate<"u"?setImmediate:n=>n();function gy(){return new Promise(n=>PI(()=>n()))}function Gd(n,e){const t=n[0].length;n.forEach((r,a)=>{S(r.length===t,()=>`Error in concat${t}D: rank of tensors[${a}] must be the same as the rank of the rest (${t})`)}),S(e>=0&&e<t,()=>`Error in concat${t}D: axis must be between 0 and ${t-1}.`);const s=n[0];n.forEach((r,a)=>{for(let o=0;o<t;o++)S(o===e||r[o]===s[o],()=>`Error in concat${t}D: Shape of tensors[${a}] (${r}) does not match the shape of the rest (${s}) along the non-concatenated axis ${a}.`)})}function Xt(n,e){const t=n[0].slice();for(let s=1;s<n.length;s++)t[e]+=n[s][e];return t}var Bt;(function(n){n[n.FIRST_DIM_SIZE=0]="FIRST_DIM_SIZE",n[n.VALUE_ROWIDS=1]="VALUE_ROWIDS",n[n.ROW_LENGTHS=2]="ROW_LENGTHS",n[n.ROW_SPLITS=3]="ROW_SPLITS",n[n.ROW_LIMITS=4]="ROW_LIMITS",n[n.ROW_STARTS=5]="ROW_STARTS"})(Bt||(Bt={}));function yy(n,e,t){let s=new Array;if(t==null&&e==null)return s;if(e==null)for(;s.length<n+t.length;)s.push(-1);else s=e.slice();if(t==null)return s;if(n+t.length!==s.length)throw new Error(`rt input.shape and shape=${e} are incompatible: rt input.rank = ${n+t.length}, but shape.rank = ${s.length}`);for(let r=1;r<t.length;++r){const a=t[r],o=s[s.length-t.length+r],i=s[o];if(a>=0)if(i>=0){if(i!==a)throw new Error(`rt input.shape and shape=${e} are incompatible: rt input.shape[${r+n}] = ${a} but shape[${r+n}] = ${i}`)}else s[o]=a}return s}function xy(n){const e={FIRST_DIM_SIZE:Bt.FIRST_DIM_SIZE,VALUE_ROWIDS:Bt.VALUE_ROWIDS,ROW_LENGTHS:Bt.ROW_LENGTHS,ROW_SPLITS:Bt.ROW_SPLITS,ROW_LIMITS:Bt.ROW_LIMITS,ROW_STARTS:Bt.ROW_STARTS},t=[];for(const s of n)if(s in e)t.push(e[s]);else break;return t}function by(n){return n.length===0?0:n[0]===Bt.FIRST_DIM_SIZE?n.length-1:n.length}function wy(n,e){if(n==null||e==null)return;const t=n.length,s=e.length;if(t>=s)throw new Error(`defaultValue.shape=${n} and ragged tensor flatValues.shape=${e}, are incompatible: defaultValue.rank = ${t} must be less than ragged tensor input flatValues.rank = ${s})`);for(let r=0;r<Math.min(t,s-1);++r){const a=n[r],o=e[r+1];if(a>=0&&o>=0&&a!==1&&a!==o)throw new Error(`defaultValue.shape=${n}, and ragged tensor input flatValues.shape=${e} are incompatible: defaultValue.shape[${r-n.length}] = ${a} but ragged tensor input.flatValues.shape[${r-n.length}] = ${o}`)}}const Hd=30;function uu(n){return n<=Hd?n:Eo(n,Math.floor(Math.sqrt(n)))}function jd(n,e,t){const s=t*(typeof n=="number"?n:n[0]),r=e*(typeof n=="number"?n:n[1]);return[s,r]}function Xa(n,e,t,s=!0){let r=[];if(s)r=r.concat(e.slice(0)),r.push(n[0]/t),r=r.concat(n.slice(1));else{r=r.concat(n[0]);const a=e.length;for(let o=0;o<a;++o)r=r.concat([n[o+1]/e[o],e[o]]);r=r.concat(n.slice(a+1))}return r}function Ya(n,e,t=!0){const s=[];if(t){s.push(e);for(let r=e+1;r<n;++r)r<=2*e?(s.push(r),s.push(r-(e+1))):s.push(r)}else{const r=[],a=[];for(let o=1;o<n;++o)o>=e*2+1||o%2===1?a.push(o):r.push(o);s.push(...r),s.push(0),s.push(...a)}return s}function Qa(n,e,t,s=!0){const r=[];s?r.push(n[0]/t):r.push(n[0]*t);for(let a=1;a<n.length;++a)a<=e.length?s?r.push(e[a-1]*n[a]):r.push(n[a]/e[a-1]):r.push(n[a]);return r}function qd(n,e){const t=[0];for(let s=0;s<e;++s)t.push(n[s][0]);return t}function Kd(n,e,t){const s=n.slice(0,1);for(let r=0;r<t;++r)s.push(n[r+1]-e[r][0]-e[r][1]);return s}const Xd=1.7580993408473768,Yd=1.0507009873554805;const Qd=.3275911,Zd=.254829592,Jd=-.284496736,ep=1.421413741,tp=-1.453152027,np=1.061405429;function mn(n,e){if(n.length!==e.length)throw new Error(`Cannot merge real and imag arrays of different lengths. real:${n.length}, imag: ${e.length}.`);const t=new Float32Array(n.length*2);for(let s=0;s<t.length;s+=2)t[s]=n[s/2],t[s+1]=e[s/2];return t}function $y(n){const e=new Float32Array(n.length/2),t=new Float32Array(n.length/2);for(let s=0;s<n.length;s+=2)e[s/2]=n[s],t[s/2]=n[s+1];return{real:e,imag:t}}function vy(n){const e=Math.ceil(n.length/4),t=new Float32Array(e),s=new Float32Array(e);for(let r=0;r<n.length;r+=4)t[Math.floor(r/4)]=n[r],s[Math.floor(r/4)]=n[r+1];return{real:t,imag:s}}function Ny(n){const e=Math.floor(n.length/4),t=new Float32Array(e),s=new Float32Array(e);for(let r=2;r<n.length;r+=4)t[Math.floor(r/4)]=n[r],s[Math.floor(r/4)]=n[r+1];return{real:t,imag:s}}function sp(n,e){const t=n[e*2],s=n[e*2+1];return{real:t,imag:s}}function Cy(n,e,t,s){n[s*2]=e,n[s*2+1]=t}function Sy(n,e){const t=new Float32Array(n/2),s=new Float32Array(n/2);for(let r=0;r<Math.ceil(n/2);r++){const a=(e?2:-2)*Math.PI*(r/n);t[r]=Math.cos(a),s[r]=Math.sin(a)}return{real:t,imag:s}}function Iy(n,e,t){const s=(t?2:-2)*Math.PI*(n/e),r=Math.cos(s),a=Math.sin(s);return{real:r,imag:a}}const Iu="->",LI=/->/g,th=",",nh="...";function rp(n,e){n=n.replace(/\s/g,"");const t=(n.length-n.replace(LI,"").length)/Iu.length;if(t<1)throw new Error("Equations without an arrow are not supported.");if(t>1)throw new Error(`Equation must contain exactly one arrow ("${Iu}").`);const[s,r]=n.split(Iu);S(s.indexOf(nh)===-1,()=>`The ellipsis notation ("${nh}") is not supported yet.`);const a=s.split(th),o=a.length;if(e!==o)throw new Error(`Expected ${o} input tensors, received ${e}`);if(o>2)throw new Error("Support for more than 2 input tensors is not implemented yet.");const i=[];for(let p=0;p<r.length;++p){const h=r[p];if(!a.some(f=>f.indexOf(h)!==-1))throw new Error(`Output subscripts contain the label ${h} not present in the input subscripts.`);i.indexOf(h)===-1&&i.push(h)}for(let p=0;p<s.length;++p){const h=s[p];i.indexOf(h)===-1&&h!==th&&i.push(h)}const c=new Array(a.length);for(let p=0;p<o;++p){if(new Set(a[p].split("")).size!==a[p].length)throw new Error(`Found duplicate axes in input component ${a[p]}. Support for duplicate axes in input is not implemented yet.`);c[p]=[];for(let h=0;h<a[p].length;++h)c[p].push(i.indexOf(a[p][h]))}const u=i.length,l=r.length,d=[];for(let p=l;p<u;++p)d.push(p);return{allDims:i,summedDims:d,idDims:c}}function ap(n,e){let t=new Array(n);t.fill(-1);for(let r=0;r<e.length;++r)t[e[r]]=r;const s=[];for(let r=0;r<n;++r)t[r]===-1&&s.push(r);return t=t.filter(r=>r!==-1),{permutationIndices:t,expandDims:s}}function op(n,e,t){const s=new Array(n);for(let r=0;r<t.length;++r){const a=t[r].shape;for(let o=0;o<e[r].length;++o)s[e[r][o]]===void 0?s[e[r][o]]=a[o]:S(s[e[r][o]]===a[o],()=>`Expected dimension ${s[e[r][o]]} at axis ${o} of input shaped ${JSON.stringify(a)}, but got dimension ${a[o]}`)}}function ip(n,e){const t=n,s=[];let r=0;n.length===0&&t.push(-1),r=n.length+1;for(let o=0;o<r;++o)s.push([]);const a=[];for(let o=0;o<t.length;++o){const i=t[o],c=VI(e,i);for(const u of c)a.indexOf(u)===-1&&(s[o].push(u),a.push(u))}return{path:t,steps:s}}function cp(n){return n.every((e,t)=>e===t)}function VI(n,e){const t=[];for(let s=0;s<n.length;++s)(n[s].length===0||n[s].indexOf(e)!==-1||e===-1)&&t.push(s);return t}function up(n,e,t=0){let s=[];if(typeof e=="number")S(n.shape[t]%e===0,()=>"Number of splits must evenly divide the axis."),s=new Array(e).fill(n.shape[t]/e);else{const r=e.reduce((o,i)=>(i===-1&&(o+=1),o),0);S(r<=1,()=>"There should be only one negative value in split array.");const a=e.indexOf(-1);if(a!==-1){const o=e.reduce((i,c)=>c>0?i+c:i);e[a]=n.shape[t]-o}S(n.shape[t]===e.reduce((o,i)=>o+i),()=>"The sum of sizes must match the size of the axis dimension."),s=e}return s}function Ty(n){return`Received SparseTensor with denseShape[0] = 0 but
  indices.shape[0] = ${n}`}function ky(n,e){return`indices(${n}, 0) is invalid: ${e} < 0`}function Ey(n,e,t){return`indices(${n}, 0) is invalid: ${e} >= ${t}`}function Ry(n,e){return`only one output dimension may be -1, not both ${n} and ${e}`}function _y(n,e){return`size ${n} must be non-negative, not ${e}`}function Ay(){return"reshape cannot infer the missing input size for an empty tensor unless all specified input sizes are non-zero"}function Oy(n,e){const t=M(n),s=M(e);return`Input to reshape is a SparseTensor with ${t}
  dense values, but the requested shape requires a multiple of ${s}. inputShape=${n} outputShape= ${e}`}function Dy(n,e){const t=M(n),s=M(e);return`Input to reshape is a tensor with ${t} dense values, but the requested shape has ${s}. inputShape=${n} outputShape=${e}`}function el(){return"segment ids must be >= 0"}function Fy(){return"segment ids are not increasing"}function Py(n,e){return`Segment id ${n} out of range [0, ${e}), possibly because segmentIds input is not sorted.`}function Ly(n,e,t){return`Bad: indices[${n}] == ${e} out of range [0, ${t})`}function Vy(n,e){let t=!1,s;for(n<=Hd?(s=n,t=!0):s=Eo(n,Math.floor(Math.sqrt(n)));!t;)s>e||s===n?t=!0:s=Eo(n,s+1);return s}function By(n,e,t){const s=[],r=n.length;for(let a=0;a<r;a++)a!==e?s.push(n[a]):s.push(t);return s}function lp(n,e,t,s){const r=e.shape.length,a=n.shape.length;if(s!==0&&(s<-r||s>r))throw new Error(`Expect batchDims in the range of [-${r}, ${r}], but got ${s}`);if(s<0&&(s+=r),s>a)throw new Error(`batchDims (${s}) must be less than rank(x) (
    ${a}).`);if(t<s)throw new Error(`batchDims (${s}) must be less than or equal to axis (${t}).`);for(let d=0;d<s;++d)if(n.shape[d]!==e.shape[d])throw new Error(`x.shape[${d}]: ${n.shape[d]} should be equal to indices.shape[${d}]: ${e.shape[d]}.`);const o=n.shape[t],i=[];let c=1,u=1,l=1;for(let d=0;d<s;++d)i.push(n.shape[d]),c*=n.shape[d];for(let d=s;d<t;d++)i.push(n.shape[d]),u*=n.shape[d];for(let d=s;d<r;d++)i.push(e.shape[d]);for(let d=t+1;d<a;d++)i.push(n.shape[d]),l*=n.shape[d];return{batchSize:c,sliceSize:l,outerSize:u,dimSize:o,outputShape:i}}const BI=Object.freeze(Object.defineProperty({__proto__:null,collectGatherOpShapeInfo:lp,computeOutShape:By,segOpComputeOptimalWindowSize:Vy},Symbol.toStringTag,{value:"Module"}));function gn(n){try{return n.map(e=>hn(e))}catch(e){throw new Error(`Failed to decode encoded string bytes into utf-8, error: ${e}`)}}function My(n){return n.map(e=>Kt(e))}const Wy=Object.freeze(Object.defineProperty({__proto__:null,ERF_A1:Zd,ERF_A2:Jd,ERF_A3:ep,ERF_A4:tp,ERF_A5:np,ERF_P:Qd,PARALLELIZE_THRESHOLD:Hd,get RowPartitionType(){return Bt},SELU_SCALE:Yd,SELU_SCALEALPHA:Xd,applyActivation:nu,assertAndGetBroadcastShape:de,assertAxesAreInnerMostDims:Je,assertParamsConsistent:Gd,assignToTypedArray:Cy,axesAreInnerMostDims:Jl,calculateShapes:Gn,checkEinsumDimSizes:op,checkPadOnDimRoundingMode:Dt,combineLocations:$m,combineRaggedTensorToTensorShapes:yy,complexWithEvenIndex:vy,complexWithOddIndex:Ny,computeConv2DInfo:je,computeConv3DInfo:Un,computeDefaultPad:jl,computeDilation2DInfo:Wa,computeOptimalWindowSize:uu,computeOutAndReduceShapes:Ze,computeOutShape:Xt,computePool2DInfo:Ot,computePool3DInfo:bn,convertConv2DDataFormat:wn,decodeEinsumEquation:rp,eitherStridesOrDilationsAreOne:st,expandShapeToKeepDim:We,exponent:Iy,exponents:Sy,fromStringArrayToUint8:My,fromUint8ToStringArray:gn,getAxesPermutation:Le,getBroadcastDims:hs,getComplexWithIndex:sp,getEinsumComputePath:ip,getEinsumPermutation:ap,getFusedBiasGradient:tu,getFusedDyActivation:eu,getImageCenter:jd,getInnerMostAxes:Ve,getPermuted:Ya,getRaggedRank:by,getReductionAxes:Yl,getReshaped:Xa,getReshapedPermuted:Qa,getRowPartitionTypesHelper:xy,getSliceBeginCoords:qd,getSliceSize:Kd,getSparseFillEmptyRowsIndicesDenseShapeMismatch:Ty,getSparseFillEmptyRowsNegativeIndexErrorMessage:ky,getSparseFillEmptyRowsOutOfRangeIndexErrorMessage:Ey,getSparseReshapeEmptyTensorZeroOutputDimErrorMessage:Ay,getSparseReshapeInputOutputMismatchErrorMessage:Dy,getSparseReshapeInputOutputMultipleErrorMessage:Oy,getSparseReshapeMultipleNegativeOneOutputDimErrorMessage:Ry,getSparseReshapeNegativeOutputDimErrorMessage:_y,getSparseSegmentReductionIndicesOutOfRangeErrorMessage:Ly,getSparseSegmentReductionNegativeSegmentIdsErrorMessage:el,getSparseSegmentReductionNonIncreasingSegmentIdsErrorMessage:Fy,getSparseSegmentReductionSegmentIdOutOfRangeErrorMessage:Py,getUndoAxesPermutation:Ga,isIdentityPermutation:cp,log:y0,mergeRealAndImagArrays:mn,prepareAndValidate:cu,prepareSplitSize:up,segment_util:BI,shouldFuse:su,slice_util:fy,splitRealAndImagArrays:$y,stridesOrDilationsArePositive:ps,tupleValuesAreOne:Cr,upcastType:pt,validateDefaultValueShape:wy,validateInput:Qc,validateUpdateShape:Sd,warn:St},Symbol.toStringTag,{value:"Module"}));const MI=Object.freeze(Object.defineProperty({__proto__:null,nonMaxSuppressionV3Impl:ru,nonMaxSuppressionV4Impl:au,nonMaxSuppressionV5Impl:ou,whereImpl:Zc},Symbol.toStringTag,{value:"Module"}));ZS();const WI=Object.freeze(Object.defineProperty({__proto__:null,Abs:Zo,Acos:Dr,Acosh:Fr,AdadeltaOptimizer:Ed,AdagradOptimizer:Rd,AdamOptimizer:_d,AdamaxOptimizer:Ad,Add:qs,AddN:Jo,All:ei,Any:ti,ArgMax:ni,ArgMin:si,Asin:Pr,Asinh:Lr,Atan:Vr,Atan2:Mr,Atanh:Br,AvgPool:ri,AvgPool3D:ai,AvgPool3DGrad:Il,AvgPoolGrad:Sl,BatchMatMul:oi,BatchToSpaceND:ii,Bincount:ci,BitwiseAnd:Wr,BroadcastArgs:ui,BroadcastTo:l0,Cast:zr,Ceil:Ur,ClipByValue:Gr,Complex:li,ComplexAbs:di,Concat:pi,Conv2D:hi,Conv2DBackpropFilter:fi,Conv2DBackpropInput:mi,Conv3D:gi,Conv3DBackpropFilterV2:Tl,Conv3DBackpropInputV2:yi,Cos:Hr,Cosh:jr,CropAndResize:wi,Cumprod:xi,Cumsum:bi,DataStorage:bl,DenseBincount:$i,DepthToSpace:vi,DepthwiseConv2dNative:Ni,DepthwiseConv2dNativeBackpropFilter:Ci,DepthwiseConv2dNativeBackpropInput:Si,Diag:Ii,Dilation2D:Ti,Dilation2DBackpropFilter:Pu,Dilation2DBackpropInput:Fu,Draw:ki,get ENV(){return Nl},Einsum:Ei,Elu:Kr,EluGrad:kl,Environment:nf,Equal:Yr,Erf:Xr,Exp:Qr,ExpandDims:Ri,Expm1:Zr,FFT:_i,Fill:Ai,FlipLeftRight:Oi,Floor:Jr,FloorDiv:ea,FromPixels:Ro,FusedBatchNorm:Di,FusedConv2D:gr,FusedDepthwiseConv2D:yr,GatherNd:Pi,GatherV2:Fi,Greater:ta,GreaterEqual:na,IFFT:Li,Identity:sa,Imag:Vi,IsFinite:ra,IsInf:aa,IsNan:oa,KernelBackend:Xo,LRN:Wi,LRNGrad:El,LeakyRelu:Bi,Less:ia,LessEqual:ca,LinSpace:Mi,Log:ua,Log1p:la,LogSoftmax:p0,LogicalAnd:da,LogicalNot:pa,LogicalOr:ha,LogicalXor:d0,LowerBound:h0,MatrixBandPart:f0,Max:zi,MaxPool:Ui,MaxPool3D:Gi,MaxPool3DGrad:_l,MaxPoolGrad:Rl,MaxPoolWithArgmax:Hi,Maximum:fa,Mean:ji,Min:qi,Minimum:ma,MirrorPad:Ki,Mod:ga,MomentumOptimizer:Od,Multinomial:Xi,Multiply:ya,Neg:Yi,NonMaxSuppressionV3:Qi,NonMaxSuppressionV4:Zi,NonMaxSuppressionV5:Ji,NotEqual:xa,OP_SCOPE_SUFFIX:Bl,OneHot:tc,OnesLike:ec,Optimizer:jn,OptimizerConstructors:my,Pack:nc,PadV2:sc,Pool:m0,Pow:ba,Prelu:rc,Prod:ac,RMSPropOptimizer:Dd,RaggedGather:oc,RaggedRange:ic,RaggedTensorToTensor:cc,Range:uc,get Rank(){return Bu},Real:lc,RealDiv:qr,Reciprocal:wa,get Reduction(){return it},Relu:$a,Relu6:va,Reshape:dc,ResizeBilinear:hc,ResizeBilinearGrad:Ol,ResizeNearestNeighbor:pc,ResizeNearestNeighborGrad:Al,Reverse:fc,RotateWithOffset:Bc,Round:Na,Rsqrt:Ca,SGDOptimizer:iu,ScatterNd:mc,SearchSorted:yc,Select:xc,Selu:Sa,Sigmoid:Ea,Sign:ka,Sin:Ia,Sinh:Ta,Slice:bc,Softmax:Nc,Softplus:Ra,SpaceToBatchND:$c,SparseFillEmptyRows:Cc,SparseReshape:Sc,SparseSegmentMean:Ic,SparseSegmentSum:Tc,SparseToDense:kc,SplitV:vc,Sqrt:_a,Square:Dl,SquaredDifference:Aa,StaticRegexReplace:Oa,Step:Va,StridedSlice:Ec,StringNGrams:Rc,StringSplit:_c,StringToHashBucketFast:Ac,Sub:Da,Sum:wc,Tan:Fa,Tanh:Pa,Tensor:Fe,TensorBuffer:Me,TensorScatterUpdate:gc,Tile:La,TopK:Oc,Transform:Dc,Transpose:Es,Unique:Fc,Unpack:Pc,UnsortedSegmentSum:Lc,UpperBound:g0,Variable:wr,ZerosLike:Vc,_FusedMatMul:mr,abs:xt,acos:Of,acosh:Df,add:oe,addN:Ff,all:Pf,any:Lf,argMax:Vf,argMin:Bf,asin:Mf,asinh:Wf,atan:zf,atan2:Uf,atanh:Gf,avgPool:ql,avgPool3d:Hf,backend:$f,backend_util:Wy,basicLSTMCell:jf,batchNorm:za,batchNorm2d:qf,batchNorm3d:Kf,batchNorm4d:Xf,batchToSpaceND:Kl,bincount:Xl,bitwiseAnd:Yf,booleanMaskAsync:Fg,broadcastArgs:Qf,broadcastTo:As,broadcast_util:e$,browser:kI,buffer:ie,cast:ke,ceil:Zf,clipByValue:Jf,clone:dn,complex:fn,concat:nt,concat1d:em,concat2d:tm,concat3d:nm,concat4d:sm,conv1d:rm,conv2d:Ua,conv2dTranspose:om,conv3d:im,conv3dTranspose:cm,copyRegisteredKernels:$0,cos:um,cosh:lm,cosineWindow:Jc,cumprod:dm,cumsum:pm,customGrad:Jt,denseBincount:hm,deprecationWarn:e1,depthToSpace:fm,depthwiseConv2d:zc,device_util:K0,diag:mm,dilation2d:gm,disableDeprecationWarnings:J0,dispose:ut,disposeVariables:t1,div:Te,divNoNan:ym,dot:xm,dropout:Mg,einsum:es,elu:Zl,enableDebugMode:Z0,enableProdMode:Q0,enclosingPowerOfTwo:Td,engine:Lt,ensureShape:bm,env:L,equal:Ql,erf:wm,euclideanNorm:Nm,exp:Ln,expandDims:an,expm1:Cm,eye:ed,fft:Kc,fill:Ks,findBackend:o1,findBackendFactory:i1,floor:td,floorDiv:Hl,fused:zg,gather:nd,gatherND:Bg,gather_util:EI,getBackend:wf,getGradient:Lu,getKernel:br,getKernelsForBackend:_o,grad:L$,grads:V$,greater:ja,greaterEqual:sd,ifft:kr,imag:qa,image:qg,inTopKAsync:Wg,io:Ld,irfft:$d,isFinite:Sm,isInf:Im,isNaN:Tm,keep:Mt,kernel_impls:MI,leakyRelu:rd,less:Fo,lessEqual:Uc,linalg:Kg,linspace:km,localResponseNormalization:Em,log:Vs,log1p:ad,logSigmoid:_m,logSoftmax:Am,logSumExp:id,logicalAnd:Sr,logicalNot:cd,logicalOr:ud,logicalXor:Om,losses:Xg,lowerBound:Dm,matMul:ge,math:xI,max:is,maxPool:ld,maxPool3d:Fm,maxPoolWithArgmax:Pm,maximum:dd,mean:Ir,memory:n1,meshgrid:Lm,min:Do,minimum:Tr,mirrorPad:Vm,mod:Bm,moments:Mm,movingAverage:Pg,mul:Q,multiRNNCell:Wm,multinomial:zm,neg:Ut,nextFrame:gy,norm:Ha,notEqual:pd,oneHot:Po,ones:Rn,onesLike:Um,op:_,outerProduct:Gm,pad:Xs,pad1d:Hm,pad2d:jm,pad3d:qm,pad4d:Km,pool:Xm,pow:Ls,prelu:fd,print:Gl,prod:Ym,profile:s1,raggedGather:Qm,raggedRange:Zm,raggedTensorToTensor:Jm,rand:eg,randomGamma:sg,randomNormal:xd,randomStandardNormal:rg,randomUniform:qc,randomUniformInt:ag,range:Bs,ready:bf,real:Ms,reciprocal:og,registerBackend:Ml,registerGradient:x0,registerKernel:Mc,relu:Ka,relu6:bd,removeBackend:a1,reshape:G,reverse:Bn,reverse1d:ig,reverse2d:cg,reverse3d:ug,reverse4d:lg,rfft:Xc,round:wd,rsqrt:dg,scalar:pe,scatterND:Lg,scatter_util:zN,searchSorted:Hc,selu:pg,separableConv2d:hg,serialization:YS,setBackend:Hu,setPlatform:c1,setdiff1dAsync:fg,sigmoid:os,sign:mg,signal:jg,sin:gg,sinh:yg,slice:ve,slice1d:xg,slice2d:bg,slice3d:wg,slice4d:$g,slice_util:fy,softmax:vg,softplus:od,spaceToBatchND:hd,sparse:Yg,sparseToDense:Vg,spectral:Hg,split:Ws,sqrt:Zt,square:At,squaredDifference:vd,squeeze:Yc,stack:en,step:Nd,stridedSlice:Ng,string:Qg,sub:le,sum:Ie,sumOutType:Wc,tan:Cg,tanh:Oo,tensor:zt,tensor1d:It,tensor2d:Ds,tensor3d:Cd,tensor4d:Sg,tensor5d:Ig,tensor6d:Tg,tensorScatterUpdate:kg,tensor_util:U0,test_util:tN,tidy:me,tile:Os,time:r1,topk:Eg,train:FI,transpose:Er,truncatedNormal:Rg,unique:_g,unregisterGradient:w0,unregisterKernel:b0,unsortedSegmentSum:Ag,unstack:Hn,upcastType:pt,upperBound:Og,util:R0,valueAndGrad:B$,valueAndGrads:M$,variable:Dg,variableGrads:Rm,version_core:DI,where:pn,whereAsync:Id,zeros:Vn,zerosLike:$t},Symbol.toStringTag,{value:"Module"}));const ts={},io={alpha:!1,antialias:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1,depth:!1,stencil:!1,failIfMajorPerformanceCaveat:!0};function zI(n,e){ts[n]=e}function Gt(n,e){if(!(n in ts)||e!=null){const s=GI(n,e);if(s!==null)ts[n]=s;else return console.log("Could not get context for WebGL version",n),null}const t=ts[n];return t==null||t.isContextLost()?(delete ts[n],Gt(n)):(t.disable(t.DEPTH_TEST),t.disable(t.STENCIL_TEST),t.disable(t.BLEND),t.disable(t.DITHER),t.disable(t.POLYGON_OFFSET_FILL),t.disable(t.SAMPLE_COVERAGE),t.enable(t.SCISSOR_TEST),t.enable(t.CULL_FACE),t.cullFace(t.BACK),ts[n])}function UI(n){if(!L().getBool("IS_SAFARI")&&typeof OffscreenCanvas<"u"&&n===2)return new OffscreenCanvas(300,150);if(typeof document<"u")return document.createElement("canvas");throw new Error("Cannot create a canvas in this context")}function GI(n,e){if(n!==1&&n!==2)throw new Error("Cannot get WebGL rendering context, WebGL is disabled.");const t=e??UI(n);return t.addEventListener("webglcontextlost",s=>{s.preventDefault(),delete ts[n]},!1),L().getBool("SOFTWARE_WEBGL_ENABLED")&&(io.failIfMajorPerformanceCaveat=!1),n===1?t.getContext("webgl",io)||t.getContext("experimental-webgl",io):t.getContext("webgl2",io)}var Rr;(function(n){n[n.DENSE=0]="DENSE",n[n.SHARED_BATCH=1]="SHARED_BATCH"})(Rr||(Rr={}));var Tt;(function(n){n[n.RENDER=0]="RENDER",n[n.UPLOAD=1]="UPLOAD",n[n.PIXELS=2]="PIXELS",n[n.DOWNLOAD=3]="DOWNLOAD"})(Tt||(Tt={}));var Ke;(function(n){n[n.UNPACKED_FLOAT16=0]="UNPACKED_FLOAT16",n[n.UNPACKED_FLOAT32=1]="UNPACKED_FLOAT32",n[n.PACKED_4X1_UNSIGNED_BYTE=2]="PACKED_4X1_UNSIGNED_BYTE",n[n.PACKED_2X2_FLOAT32=3]="PACKED_2X2_FLOAT32",n[n.PACKED_2X2_FLOAT16=4]="PACKED_2X2_FLOAT16"})(Ke||(Ke={}));function Za(n,e){return[e,n]}function HI(n,e){return n*e}function co(n){const e=M(n),t=Math.ceil(e/4);return ko(t)}function Qs(n,e){return[Math.max(1,Math.ceil(e/2)),Math.max(1,Math.ceil(n/2))]}function jI(n,e){const[t,s]=Qs(n,e);return t*s*4}function dp(n,e){const t=n;let s,r,a,o,i,c,u,l,d,p;return L().getNumber("WEBGL_VERSION")===2?(s=t.R32F,r=t.R16F,a=t.RGBA16F,o=t.RGBA32F,i=t.RED,u=4,l=1,d=t.HALF_FLOAT,p=t.FLOAT,c=t.RGBA8):(s=n.RGBA,r=n.RGBA,a=n.RGBA,o=t.RGBA,i=n.RGBA,u=4,l=4,d=e!=null?e.HALF_FLOAT_OES:null,p=n.FLOAT,c=n.RGBA),{internalFormatFloat:s,internalFormatHalfFloat:r,internalFormatPackedHalfFloat:a,internalFormatPackedFloat:o,textureFormatFloat:i,downloadTextureFormat:c,downloadUnpackNumChannels:u,defaultNumChannels:l,textureTypeHalfFloat:d,textureTypeFloat:p}}function Z(n,e){const t=e();return L().getBool("DEBUG")&&qI(n),t}function qI(n){const e=n.getError();if(e!==n.NO_ERROR)throw new Error("WebGL Error: "+QI(n,e))}const KI=596e-10,XI=65504;function YI(n){return!!(L().getBool("WEBGL_RENDER_FLOAT32_ENABLED")||n===0||KI<Math.abs(n)&&Math.abs(n)<XI)}function QI(n,e){switch(e){case n.NO_ERROR:return"NO_ERROR";case n.INVALID_ENUM:return"INVALID_ENUM";case n.INVALID_VALUE:return"INVALID_VALUE";case n.INVALID_OPERATION:return"INVALID_OPERATION";case n.INVALID_FRAMEBUFFER_OPERATION:return"INVALID_FRAMEBUFFER_OPERATION";case n.OUT_OF_MEMORY:return"OUT_OF_MEMORY";case n.CONTEXT_LOST_WEBGL:return"CONTEXT_LOST_WEBGL";default:return`Unknown error code ${e}`}}function uo(n,e){return vn(n,()=>n.getExtension(e),'Extension "'+e+'" not supported on this browser.')}function ZI(n,e){const t=vn(n,()=>n.createShader(n.VERTEX_SHADER),"Unable to create vertex WebGLShader.");if(Z(n,()=>n.shaderSource(t,e)),Z(n,()=>n.compileShader(t)),n.getShaderParameter(t,n.COMPILE_STATUS)===!1)throw console.log(n.getShaderInfoLog(t)),new Error("Failed to compile vertex shader.");return t}function JI(n,e){const t=vn(n,()=>n.createShader(n.FRAGMENT_SHADER),"Unable to create fragment WebGLShader.");if(Z(n,()=>n.shaderSource(t,e)),Z(n,()=>n.compileShader(t)),L().get("ENGINE_COMPILE_ONLY"))return t;if(n.getShaderParameter(t,n.COMPILE_STATUS)===!1)throw zy(e,n.getShaderInfoLog(t)),new Error("Failed to compile fragment shader.");return t}const eT=/ERROR: [0-9]+:([0-9]+):/g;function zy(n,e){const t=eT.exec(e);if(t==null){console.log(`Couldn't parse line number in error: ${e}`),console.log(n);return}const s=+t[1],r=n.split(`
`),a=r.length.toString().length+2,o=r.map((d,p)=>as((p+1).toString(),a)+d);let i=0;for(let d=0;d<o.length;d++)i=Math.max(o[d].length,i);const c=o.slice(0,s-1),u=o.slice(s-1,s),l=o.slice(s);console.log(c.join(`
`)),console.log(e.split(`
`)[0]),console.log(`%c ${as(u[0],i)}`,"border:1px solid red; background-color:#e3d2d2; color:#a61717"),console.log(l.join(`
`))}function tT(n){return vn(n,()=>n.createProgram(),"Unable to create WebGLProgram.")}function nT(n,e){if(Z(n,()=>n.linkProgram(e)),!L().get("ENGINE_COMPILE_ONLY")&&n.getProgramParameter(e,n.LINK_STATUS)===!1)throw console.log(n.getProgramInfoLog(e)),new Error("Failed to link vertex and fragment shaders.")}function Tu(n,e){if(Z(n,()=>n.validateProgram(e)),n.getProgramParameter(e,n.VALIDATE_STATUS)===!1)throw console.log(n.getProgramInfoLog(e)),new Error("Shader program validation failed.")}function sT(n,e){const t=vn(n,()=>n.createBuffer(),"Unable to create WebGLBuffer");return Z(n,()=>n.bindBuffer(n.ARRAY_BUFFER,t)),Z(n,()=>n.bufferData(n.ARRAY_BUFFER,e,n.STATIC_DRAW)),t}function rT(n,e){const t=vn(n,()=>n.createBuffer(),"Unable to create WebGLBuffer");return Z(n,()=>n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t)),Z(n,()=>n.bufferData(n.ELEMENT_ARRAY_BUFFER,e,n.STATIC_DRAW)),t}function aT(n){return vn(n,()=>n.createTexture(),"Unable to create WebGLTexture.")}function oT(n,e){const t=L().getNumber("WEBGL_MAX_TEXTURE_SIZE");if(n<=0||e<=0){const s=`[${n}x${e}]`;throw new Error("Requested texture size "+s+" is invalid.")}if(n>t||e>t){const s=`[${n}x${e}]`,r=`[${t}x${t}]`;throw new Error("Requested texture size "+s+" greater than WebGL maximum on this browser / GPU "+r+".")}}function iT(n){return vn(n,()=>n.createFramebuffer(),"Unable to create WebGLFramebuffer.")}function sh(n,e,t,s,r,a,o){const i=n.getAttribLocation(e,t);return i===-1?!1:(Z(n,()=>n.bindBuffer(n.ARRAY_BUFFER,s)),Z(n,()=>n.vertexAttribPointer(i,r,n.FLOAT,!1,a,o)),Z(n,()=>n.enableVertexAttribArray(i)),!0)}function cT(n,e,t){hT(n,t),Z(n,()=>n.activeTexture(n.TEXTURE0+t)),Z(n,()=>n.bindTexture(n.TEXTURE_2D,e))}function uT(n,e,t){return vn(n,()=>n.getUniformLocation(e,t),'uniform "'+t+'" not present in program.')}function lT(n,e,t){return n.getUniformLocation(e,t)}function dT(n,e,t,s){Z(n,()=>cT(n,e,s)),Z(n,()=>n.uniform1i(t,s))}function ku(n,e,t){Z(n,()=>n.bindFramebuffer(n.FRAMEBUFFER,t)),Z(n,()=>n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,e,0))}function rh(n,e){Z(n,()=>n.bindFramebuffer(n.FRAMEBUFFER,e)),Z(n,()=>n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,null,0))}function lo(n){const e=n.checkFramebufferStatus(n.FRAMEBUFFER);if(e!==n.FRAMEBUFFER_COMPLETE)throw new Error("Error binding framebuffer: "+pT(n,e))}function pT(n,e){switch(e){case n.FRAMEBUFFER_INCOMPLETE_ATTACHMENT:return"FRAMEBUFFER_INCOMPLETE_ATTACHMENT";case n.FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT:return"FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT";case n.FRAMEBUFFER_INCOMPLETE_DIMENSIONS:return"FRAMEBUFFER_INCOMPLETE_DIMENSIONS";case n.FRAMEBUFFER_UNSUPPORTED:return"FRAMEBUFFER_UNSUPPORTED";default:return`unknown error ${e}`}}function vn(n,e,t){const s=Z(n,()=>e());if(s==null)throw new Error(t);return s}function hT(n,e){const t=n.MAX_COMBINED_TEXTURE_IMAGE_UNITS-1,s=e+n.TEXTURE0;if(s<n.TEXTURE0||s>t){const r=`[gl.TEXTURE0, gl.TEXTURE${t}]`;throw new Error(`textureUnit must be in ${r}.`)}}function zs(n,e=2){return M(n.slice(0,n.length-e))}function Us(n){if(n.length===0)throw Error("Cannot get rows and columns of an empty shape array.");return[n.length>1?n[n.length-2]:1,n[n.length-1]]}function po(n){let e=[1,1,1];return n.length===0||n.length===1&&n[0]===1||(e=[zs(n),...Us(n)]),e}function fT(n,e=!1){let t=L().getNumber("WEBGL_MAX_TEXTURE_SIZE"),s=L().getNumber("WEBGL_MAX_SIZE_FOR_NARROW_TEXTURE");s===1/0&&L().getBool("WEBGL_AUTO_SQUARIFY_NARROW_TEXTURE_SHAPE")&&(s=t/2),e&&(t=t*2,s=s*2,n=n.map((i,c)=>c>=n.length-2?Yo(n[c]):n[c]),n.length===1&&(n=[2,n[0]])),n.length!==2&&(n=yn(n).newShape);let r=M(n),a=null;n.length<=1&&r<=t?a=[1,r]:n.length===2&&n[0]<=t&&n[1]<=t?a=n:n.length===3&&n[0]*n[1]<=t&&n[2]<=t?a=[n[0]*n[1],n[2]]:n.length===3&&n[0]<=t&&n[1]*n[2]<=t?a=[n[0],n[1]*n[2]]:n.length===4&&n[0]*n[1]*n[2]<=t&&n[3]<=t?a=[n[0]*n[1]*n[2],n[3]]:n.length===4&&n[0]<=t&&n[1]*n[2]*n[3]<=t&&(a=[n[0],n[1]*n[2]*n[3]]);const o=a!=null&&Math.max(...a)>s&&Math.min(...a)<=(e?2:1)&&Math.min(...a)>0;if(a==null||o)if(e){const i=zs(n);let c=2,u=2;n.length&&([c,u]=Us(n)),r=i*(c/2)*(u/2),a=ko(r).map(l=>l*2)}else a=ko(r);return a}function ho(n){return n%2===0}function Vo(n,e){if(n=n.slice(-2),e=e.slice(-2),we(n,e)||!n.length||!e.length||n[0]===0||n[1]===0||e[0]===0||e[1]===0)return!0;if(n.length!==e.length){const t=n[n.length-1],s=e[e.length-1];if(t===s||ho(t)&&ho(s)&&(n[0]===1||e[0]===1))return!0}return n[1]===e[1]&&ho(n[0])&&ho(e[0])}let Eu,Ru;function mT(n){if(Eu==null){const e=Gt(n);Eu=e.getParameter(e.MAX_TEXTURE_SIZE)}return Eu}function gT(n){if(Ru==null){const e=Gt(n);Ru=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS)}return Math.min(16,Ru)}function yT(n){if(n===0)return 0;let e;const t=Gt(n);return _t(t,"EXT_disjoint_timer_query_webgl2")&&n===2?e=2:_t(t,"EXT_disjoint_timer_query")?e=1:e=0,e}function _t(n,e){return n.getExtension(e)!=null}function ah(n){try{if(Gt(n)!=null)return!0}catch(e){return console.log("Error when getting WebGL context: ",e),!1}return!1}function xT(n){if(n===0)return!1;const e=Gt(n);if(n===1){if(!_t(e,"OES_texture_float"))return!1}else if(!_t(e,"EXT_color_buffer_float"))return!1;return tl(e)}function bT(n){if(n===0)return!1;const e=Gt(n);if(n===1){if(!_t(e,"OES_texture_float")||!_t(e,"WEBGL_color_buffer_float"))return!1}else{if(_t(e,"EXT_color_buffer_float"))return tl(e);const s="EXT_color_buffer_half_float";if(_t(e,s)){const r=e.getExtension(s);return wT(e,r)}return!1}return tl(e)}function tl(n){const e=dp(n),t=n.createTexture();n.bindTexture(n.TEXTURE_2D,t),n.texImage2D(n.TEXTURE_2D,0,e.internalFormatFloat,1,1,0,e.textureFormatFloat,e.textureTypeFloat,null);const a=n.createFramebuffer();n.bindFramebuffer(n.FRAMEBUFFER,a),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,t,0);const o=n.checkFramebufferStatus(n.FRAMEBUFFER)===n.FRAMEBUFFER_COMPLETE;return n.bindTexture(n.TEXTURE_2D,null),n.bindFramebuffer(n.FRAMEBUFFER,null),n.deleteTexture(t),n.deleteFramebuffer(a),o}function wT(n,e){const t=dp(n,e),s=n.createTexture();n.bindTexture(n.TEXTURE_2D,s),n.texImage2D(n.TEXTURE_2D,0,t.internalFormatHalfFloat,1,1,0,t.textureFormatFloat,t.textureTypeHalfFloat,null);const o=n.createFramebuffer();n.bindFramebuffer(n.FRAMEBUFFER,o),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,s,0);const i=n.checkFramebufferStatus(n.FRAMEBUFFER)===n.FRAMEBUFFER_COMPLETE;return n.bindTexture(n.TEXTURE_2D,null),n.bindFramebuffer(n.FRAMEBUFFER,null),n.deleteTexture(s),n.deleteFramebuffer(o),i}function $T(n){return n!==2?!1:Gt(n).fenceSync!=null}function Ja(n,e){Array.isArray(n)||(n=[n]),n.forEach(t=>{t!=null&&S(t.dtype!=="complex64",()=>`${e} does not support complex64 tensors in the WebGL backend.`)})}const te=L();te.registerFlag("HAS_WEBGL",()=>te.getNumber("WEBGL_VERSION")>0);te.registerFlag("WEBGL_VERSION",()=>ah(2)?2:ah(1)?1:0);te.registerFlag("WEBGL_CHECK_NUMERICAL_PROBLEMS",()=>!1);te.registerFlag("WEBGL_BUFFER_SUPPORTED",()=>te.get("WEBGL_VERSION")===2);te.registerFlag("WEBGL_CPU_FORWARD",()=>!0);te.registerFlag("WEBGL_FORCE_F16_TEXTURES",()=>!1);te.registerFlag("WEBGL_PACK",()=>te.getBool("HAS_WEBGL"));te.registerFlag("WEBGL_PACK_NORMALIZATION",()=>te.getBool("WEBGL_PACK"));te.registerFlag("WEBGL_PACK_CLIP",()=>te.getBool("WEBGL_PACK"));te.registerFlag("WEBGL_PACK_DEPTHWISECONV",()=>te.getBool("WEBGL_PACK"));te.registerFlag("WEBGL_PACK_BINARY_OPERATIONS",()=>te.getBool("WEBGL_PACK"));te.registerFlag("WEBGL_PACK_UNARY_OPERATIONS",()=>te.getBool("WEBGL_PACK"));te.registerFlag("WEBGL_PACK_ARRAY_OPERATIONS",()=>te.getBool("WEBGL_PACK"));te.registerFlag("WEBGL_PACK_IMAGE_OPERATIONS",()=>te.getBool("WEBGL_PACK"));te.registerFlag("WEBGL_PACK_REDUCE",()=>te.getBool("WEBGL_PACK"));te.registerFlag("WEBGL_LAZILY_UNPACK",()=>te.getBool("WEBGL_PACK"));te.registerFlag("WEBGL_CONV_IM2COL",()=>te.getBool("WEBGL_PACK"));te.registerFlag("WEBGL_PACK_CONV2DTRANSPOSE",()=>te.getBool("WEBGL_PACK"));te.registerFlag("WEBGL_MAX_TEXTURE_SIZE",()=>mT(te.getNumber("WEBGL_VERSION")));te.registerFlag("WEBGL_MAX_TEXTURES_IN_SHADER",()=>gT(te.getNumber("WEBGL_VERSION")));te.registerFlag("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION",()=>{const n=te.getNumber("WEBGL_VERSION");return n===0?0:yT(n)});te.registerFlag("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE",()=>te.getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")>0&&!Ll());te.registerFlag("WEBGL_RENDER_FLOAT32_CAPABLE",()=>xT(te.getNumber("WEBGL_VERSION")));te.registerFlag("WEBGL_RENDER_FLOAT32_ENABLED",()=>te.getBool("WEBGL_FORCE_F16_TEXTURES")?!1:te.getBool("WEBGL_RENDER_FLOAT32_CAPABLE"));te.registerFlag("WEBGL_DOWNLOAD_FLOAT_ENABLED",()=>bT(te.getNumber("WEBGL_VERSION")));te.registerFlag("WEBGL_FENCE_API_ENABLED",()=>$T(te.getNumber("WEBGL_VERSION")));te.registerFlag("WEBGL_SIZE_UPLOAD_UNIFORM",()=>te.getBool("WEBGL_RENDER_FLOAT32_ENABLED")?4:0);te.registerFlag("WEBGL_DELETE_TEXTURE_THRESHOLD",()=>-1,n=>{if(typeof n!="number")throw new Error(`WEBGL_DELETE_TEXTURE_THRESHOLD must be a number but got ${n}.`);if(n<0&&n!==-1)throw new Error(`WEBGL_DELETE_TEXTURE_THRESHOLD must be -1 (indicating never delete) or at least 0, but got ${n}.`)});te.registerFlag("WEBGL_FLUSH_THRESHOLD",()=>Ll()?1:-1,n=>{if(typeof n!="number")throw new Error(`WEBGL_FLUSH_THRESHOLD must be a number but got ${n}.`);if(n<0&&n!==-1)throw new Error(`WEBGL_FLUSH_THRESHOLD must be -1 (indicating never manual flush) or at least 0, but got ${n}.`)});te.registerFlag("CPU_HANDOFF_SIZE_THRESHOLD",()=>128);te.registerFlag("WEBGL_USE_SHAPES_UNIFORMS",()=>!1);te.registerFlag("TOPK_LAST_DIM_CPU_HANDOFF_SIZE_THRESHOLD",()=>1e5);te.registerFlag("TOPK_K_CPU_HANDOFF_THRESHOLD",()=>128);te.registerFlag("WEBGL_EXP_CONV",()=>!1);te.registerFlag("SOFTWARE_WEBGL_ENABLED",()=>te.getBool("IS_TEST"));te.registerFlag("WEBGL_MAX_SIZE_FOR_NARROW_TEXTURE",()=>1/0);te.registerFlag("WEBGL_AUTO_SQUARIFY_NARROW_TEXTURE_SHAPE",()=>!1);te.registerFlag("WEBGL2_ISNAN_CUSTOM",()=>!1);te.registerFlag("ENGINE_COMPILE_ONLY",()=>!1);function dt(){let n,e,t,s,r,a,o,i,c,u;return L().getNumber("WEBGL_VERSION")===2?(n="#version 300 es",e="in",t="out",s="in",r="texture",a="outputColor",o="out vec4 outputColor;",i=L().getBool("WEBGL2_ISNAN_CUSTOM")?`
      bool isnan_custom(float val) {
        uint floatToUint = floatBitsToUint(val);
        return (floatToUint & 0x7fffffffu) > 0x7f800000u;
      }

      bvec4 isnan_custom(vec4 val) {
        return bvec4(isnan_custom(val.x),
          isnan_custom(val.y), isnan_custom(val.z), isnan_custom(val.w));
      }

      #define isnan(value) isnan_custom(value)
    `:"",c="",u=`
      #define round(value) newRound(value)
      int newRound(float value) {
        return int(floor(value + 0.5));
      }

      ivec4 newRound(vec4 value) {
        return ivec4(floor(value + vec4(0.5)));
      }
    `):(n="",e="attribute",t="varying",s="varying",r="texture2D",a="gl_FragColor",o="",i=`
      #define isnan(value) isnan_custom(value)
      bool isnan_custom(float val) {
        return (val > 0. || val < 1. || val == 0.) ? false : true;
      }
      bvec4 isnan_custom(vec4 val) {
        return bvec4(isnan(val.x), isnan(val.y), isnan(val.z), isnan(val.w));
      }
    `,c=`
      uniform float INFINITY;

      bool isinf(float val) {
        return abs(val) == INFINITY;
      }
      bvec4 isinf(vec4 val) {
        return equal(abs(val), vec4(INFINITY));
      }
    `,u=`
      int round(float value) {
        return int(floor(value + 0.5));
      }

      ivec4 round(vec4 value) {
        return ivec4(floor(value + vec4(0.5)));
      }
    `),{version:n,attribute:e,varyingVs:t,varyingFs:s,texture2D:r,output:a,defineOutput:o,defineSpecialNaN:i,defineSpecialInf:c,defineRound:u}}function vs(n,e,t="index"){const s=ne(e);return s.map((r,a)=>{const o=`int ${n[a]} = ${t} / ${r}`,i=a===s.length-1?`int ${n[a+1]} = ${t} - ${n[a]} * ${r}`:`index -= ${n[a]} * ${r}`;return`${o}; ${i};`}).join("")}function lu(n,e,t="index"){const s=ne(e);return s.map((r,a)=>{const o=`int ${n[a]} = ${t} / outShapeStrides[${a}]`,i=a===s.length-1?`int ${n[a+1]} = ${t} - ${n[a]} * outShapeStrides[${a}]`:`index -= ${n[a]} * outShapeStrides[${a}]`;return`${o}; ${i};`}).join("")}function vT(n,e){const t=n.length,s=n.map(a=>`${e}[${a}]`),r=new Array(t-1);r[t-2]=s[t-1];for(let a=t-3;a>=0;--a)r[a]=`(${r[a+1]} * ${s[a+1]})`;return r}function NT(n,e,t="index"){const s=n.map((a,o)=>o),r=vT(s,e);return r.map((a,o)=>{const i=`int ${n[o]} = ${t} / ${r[o]}`,c=o===r.length-1?`int ${n[o+1]} = ${t} - ${n[o]} * ${r[o]}`:`index -= ${n[o]} * ${r[o]}`;return`${i}; ${c};`}).join("")}function pp(n){const e=ne(n).map(t=>t.toString());return`
  int getFlatIndex(ivec3 coords) {
    return coords.x * ${e[0]} + coords.y * ${e[1]} + coords.z;
  }
`}function hp(){return`
  int getFlatIndex(ivec3 coords) {
    return coords.x * outShapeStrides[0] + coords.y * outShapeStrides[1] + coords.z;
  }
`}const Uy=`
  const float FLOAT_MAX = 1.70141184e38;
  const float FLOAT_MIN = 1.17549435e-38;

  lowp vec4 encode_float(highp float v) {
    if (isnan(v)) {
      return vec4(255, 255, 255, 255);
    }

    highp float av = abs(v);

    if(av < FLOAT_MIN) {
      return vec4(0.0, 0.0, 0.0, 0.0);
    } else if(v > FLOAT_MAX) {
      return vec4(0.0, 0.0, 128.0, 127.0) / 255.0;
    } else if(v < -FLOAT_MAX) {
      return vec4(0.0, 0.0,  128.0, 255.0) / 255.0;
    }

    highp vec4 c = vec4(0,0,0,0);

    highp float e = floor(log2(av));
    highp float m = exp2(fract(log2(av))) - 1.0;

    c[2] = floor(128.0 * m);
    m -= c[2] / 128.0;
    c[1] = floor(32768.0 * m);
    m -= c[1] / 32768.0;
    c[0] = floor(8388608.0 * m);

    highp float ebias = e + 127.0;
    c[3] = floor(ebias / 2.0);
    ebias -= c[3] * 2.0;
    c[2] += floor(ebias) * 128.0;

    c[3] += 128.0 * step(0.0, -v);

    return c / 255.0;
  }
`;const{getBroadcastDims:Gy}=Wy;function CT(n,e,t){const s=[];if(n.forEach(h=>{const f=M(h.shapeInfo.logicalShape);if(h.shapeInfo.isUniform?s.push(`uniform float ${h.name}${f>1?`[${f}]`:""};`):(s.push(`uniform sampler2D ${h.name};`),s.push(`uniform int offset${h.name};`)),t.enableShapeUniforms){const{uniformShape:g}=fp(t.packedInputs,h.shapeInfo.logicalShape,h.shapeInfo.texShape);switch(g.length){case 1:s.push(`uniform int ${h.name}Shape;`);break;case 2:s.push(`uniform ivec2 ${h.name}Shape;`);break;case 3:s.push(`uniform ivec3 ${h.name}Shape;`);break;case 4:s.push(`uniform ivec4 ${h.name}Shape;`);break}s.push(`uniform ivec2 ${h.name}TexShape;`)}}),t.enableShapeUniforms){switch(e.logicalShape.length){case 1:s.push("uniform int outShape;");break;case 2:s.push("uniform ivec2 outShape;"),s.push("uniform int outShapeStrides;");break;case 3:s.push("uniform ivec3 outShape;"),s.push("uniform ivec2 outShapeStrides;");break;case 4:s.push("uniform ivec4 outShape;"),s.push("uniform ivec3 outShapeStrides;");break}s.push("uniform ivec2 outTexShape;")}t.customUniforms&&t.customUniforms.forEach(h=>{s.push(`uniform ${h.type} ${h.name}${h.arrayIndex?`[${h.arrayIndex}]`:""};`)});const r=s.join(`
`),a=n.map(h=>ST(h,e,t.packedInputs,t.enableShapeUniforms)).join(`
`),o=e.texShape,i=dt(),c=kT(i);let u,l,d=_T(i);return e.isPacked?(u=IT(e.logicalShape,o,t.enableShapeUniforms),l=RT(i)):(u=TT(e.logicalShape,o,t.enableShapeUniforms),l=ET(i)),t.packedInputs&&(d+=FT),[d,c,l,r,u,a,t.userCode].join(`
`)}function Zs(n,e=!1){const t=n.shapeInfo.logicalShape;switch(t.length){case 0:return qT(n,e);case 1:return XT(n,e);case 2:return QT(n,e);case 3:return JT(n,e);case 4:return tk(n,e);case 5:return nk(n);case 6:return sk(n);default:throw new Error(`${t.length}-D input sampling is not yet supported`)}}function Hy(n,e){switch(n.shapeInfo.logicalShape.length){case 0:return jT(n);case 1:return KT(n,e);case 2:return YT(n,e);case 3:return ZT(n,e);default:return ek(n,e)}}function ST(n,e,t=!1,s){let r="";t?r+=Hy(n,s):r+=Zs(n,s);const a=n.shapeInfo.logicalShape,o=e.logicalShape;return a.length<=o.length&&(t?r+=rk(n,e):r+=ak(n,e)),r}function IT(n,e,t){switch(n.length){case 0:return jy();case 1:return PT(n,e,t);case 2:return GT(n,e,t);case 3:return VT(n,e,t);default:return MT(n,e,t)}}function TT(n,e,t){switch(n.length){case 0:return jy();case 1:return LT(n,e,t);case 2:return HT(n,e,t);case 3:return BT(n,e,t);case 4:return WT(n,e,t);case 5:return zT(n,e);case 6:return UT(n,e);default:throw new Error(`${n.length}-D output sampling is not yet supported`)}}function kT(n){return`
    float sampleTexture(sampler2D textureSampler, vec2 uv) {
      return ${n.texture2D}(textureSampler, uv).r;
    }
  `}function ET(n){return`
    void setOutput(float val) {
      ${n.output} = vec4(val, 0, 0, 0);
    }
  `}function RT(n){return`
    void setOutput(vec4 val) {
      ${n.output} = val;
    }
  `}function _T(n){return`${n.version}
    precision highp float;
    precision highp int;
    precision highp sampler2D;
    ${n.varyingFs} vec2 resultUV;
    ${n.defineOutput}
    const vec2 halfCR = vec2(0.5, 0.5);

    struct ivec5
    {
      int x;
      int y;
      int z;
      int w;
      int u;
    };

    struct ivec6
    {
      int x;
      int y;
      int z;
      int w;
      int u;
      int v;
    };

    uniform float NAN;
    ${n.defineSpecialNaN}
    ${n.defineSpecialInf}
    ${n.defineRound}

    int imod(int x, int y) {
      return x - y * (x / y);
    }

    int idiv(int a, int b, float sign) {
      int res = a / b;
      int mod = imod(a, b);
      if (sign < 0. && mod != 0) {
        res -= 1;
      }
      return res;
    }

    //Based on the work of Dave Hoskins
    //https://www.shadertoy.com/view/4djSRW
    #define HASHSCALE1 443.8975
    float random(float seed){
      vec2 p = resultUV * seed;
      vec3 p3  = fract(vec3(p.xyx) * HASHSCALE1);
      p3 += dot(p3, p3.yzx + 19.19);
      return fract((p3.x + p3.y) * p3.z);
    }

    ${AT}
    ${OT}
    ${DT}
  `}const AT=`
vec2 uvFromFlat(int texNumR, int texNumC, int index) {
  int texR = index / texNumC;
  int texC = index - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
vec2 packedUVfrom1D(int texNumR, int texNumC, int index) {
  int texelIndex = index / 2;
  int texR = texelIndex / texNumC;
  int texC = texelIndex - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,OT=`
vec2 packedUVfrom2D(int texelsInLogicalRow, int texNumR,
  int texNumC, int row, int col) {
  int texelIndex = (row / 2) * texelsInLogicalRow + (col / 2);
  int texR = texelIndex / texNumC;
  int texC = texelIndex - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,DT=`
vec2 packedUVfrom3D(int texNumR, int texNumC,
    int texelsInBatch, int texelsInLogicalRow, int b,
    int row, int col) {
  int index = b * texelsInBatch + (row / 2) * texelsInLogicalRow + (col / 2);
  int texR = index / texNumC;
  int texC = index - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,FT=`
  float getChannel(vec4 frag, vec2 innerDims) {
    vec2 modCoord = mod(innerDims, 2.);
    return modCoord.x == 0. ?
      (modCoord.y == 0. ? frag.r : frag.g) :
      (modCoord.y == 0. ? frag.b : frag.a);
  }
  float getChannel(vec4 frag, int dim) {
    float modCoord = mod(float(dim), 2.);
    return modCoord == 0. ? frag.r : frag.g;
  }
`;function jy(){return`
    int getOutputCoords() {
      return 0;
    }
  `}function PT(n,e,t){const s=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)];return s[0]===1?t?`
      int getOutputCoords() {
        return 2 * int(resultUV.x * ceil(float(outTexShape[1]) / 2.0));
      }
    `:`
      int getOutputCoords() {
        return 2 * int(resultUV.x * ${s[1]}.0);
      }
    `:s[1]===1?t?`
      int getOutputCoords() {
        return 2 * int(resultUV.y * ceil(float(outTexShape[0]) / 2.0));
      }
    `:`
      int getOutputCoords() {
        return 2 * int(resultUV.y * ${s[0]}.0);
      }
    `:t?`
    int getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      return 2 * (resTexRC.x * packedTexShape[1] + resTexRC.y);
    }
  `:`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${s[0]}, ${s[1]}));
      return 2 * (resTexRC.x * ${s[1]} + resTexRC.y);
    }
  `}function LT(n,e,t){return e[0]===1?t?`
      int getOutputCoords() {
        return int(resultUV.x * float(outTexShape[1]));
      }
    `:`
      int getOutputCoords() {
        return int(resultUV.x * ${e[1]}.0);
      }
    `:e[1]===1?t?`
      int getOutputCoords() {
        return int(resultUV.y * float(outTexShape[0]));
      }
    `:`
      int getOutputCoords() {
        return int(resultUV.y * ${e[0]}.0);
      }
    `:t?`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(outTexShape[0], outTexShape[1]));
      return resTexRC.x * outTexShape[1] + resTexRC.y;
    }
  `:`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${e[0]}, ${e[1]}));
      return resTexRC.x * ${e[1]} + resTexRC.y;
    }
  `}function VT(n,e,t){if(t)return`
    ivec3 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      int texelsInLogicalRow = int(ceil(float(outShape[2]) / 2.0));
      int texelsInBatch = texelsInLogicalRow * int(ceil(float(outShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;

      int b = index / texelsInBatch;
      index -= b * texelsInBatch;

      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec3(b, r, c);
    }
  `;const s=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)],r=Math.ceil(n[2]/2),a=r*Math.ceil(n[1]/2);return`
    ivec3 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${s[0]}, ${s[1]}));
      int index = resTexRC.x * ${s[1]} + resTexRC.y;

      int b = index / ${a};
      index -= b * ${a};

      int r = 2 * (index / ${r});
      int c = imod(index, ${r}) * 2;

      return ivec3(b, r, c);
    }
  `}function BT(n,e,t){if(t)return`
  ivec3 getOutputCoords() {
    ivec2 resTexRC = ivec2(resultUV.yx *
                           vec2(outTexShape[0], outTexShape[1]));
    int index = resTexRC.x * outTexShape[1] + resTexRC.y;
    ${lu(["r","c","d"],n)}
    return ivec3(r, c, d);
  }
`;const s=vs(["r","c","d"],n);return`
    ivec3 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;
      ${s}
      return ivec3(r, c, d);
    }
  `}function MT(n,e,t){if(t)return`
    ivec4 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;

      int texelsInLogicalRow = int(ceil(float(outShape[3]) / 2.0));
      int texelsInBatch = texelsInLogicalRow * int(ceil(float(outShape[2]) / 2.0));
      int texelsInBatchN = texelsInBatch * outShape[1];

      int b2 = index / texelsInBatchN;
      index -= b2 * texelsInBatchN;

      int b = index / texelsInBatch;
      index -= b * texelsInBatch;

      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec4(b2, b, r, c);
    }
  `;const s=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)],r=Math.ceil(n[n.length-1]/2),a=r*Math.ceil(n[n.length-2]/2);let o=a,i="",c="b, r, c";for(let u=2;u<n.length-1;u++)o*=n[n.length-u-1],i=`
      int b${u} = index / ${o};
      index -= b${u} * ${o};
    `+i,c=`b${u}, `+c;return`
    ivec${n.length} getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${s[0]}, ${s[1]}));
      int index = resTexRC.x * ${s[1]} + resTexRC.y;

      ${i}

      int b = index / ${a};
      index -= b * ${a};

      int r = 2 * (index / ${r});
      int c = imod(index, ${r}) * 2;

      return ivec${n.length}(${c});
    }
  `}function WT(n,e,t){if(t)return`
    ivec4 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(outTexShape[0], outTexShape[1]));
      int index = resTexRC.x * outTexShape[1] + resTexRC.y;
      ${lu(["r","c","d","d2"],n)}
      return ivec4(r, c, d, d2);
    }
  `;const s=vs(["r","c","d","d2"],n);return`
    ivec4 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;
      ${s}
      return ivec4(r, c, d, d2);
    }
  `}function zT(n,e){const t=vs(["r","c","d","d2","d3"],n);return`
    ivec5 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx * vec2(${e[0]},
                             ${e[1]}));

      int index = resTexRC.x * ${e[1]} + resTexRC.y;

      ${t}

      ivec5 outShape = ivec5(r, c, d, d2, d3);
      return outShape;
    }
  `}function UT(n,e){const t=vs(["r","c","d","d2","d3","d4"],n);return`
    ivec6 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;

      ${t}

      ivec6 result = ivec6(r, c, d, d2, d3, d4);
      return result;
    }
  `}function GT(n,e,t){const s=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)];if(we(n,e))return t?`
      ivec2 getOutputCoords() {
        ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
        return 2 * ivec2(resultUV.yx * vec2(packedTexShape[0], packedTexShape[1]));
      }
    `:`
      ivec2 getOutputCoords() {
        return 2 * ivec2(resultUV.yx * vec2(${s[0]}, ${s[1]}));
      }
    `;const r=Math.ceil(n[1]/2);return t?`
    ivec2 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      int texelsInLogicalRow = int(ceil(float(outShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));

      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;
      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec2(r, c);
    }
  `:`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${s[0]}, ${s[1]}));

      int index = resTexRC.x * ${s[1]} + resTexRC.y;
      int r = 2 * (index / ${r});
      int c = imod(index, ${r}) * 2;

      return ivec2(r, c);
    }
  `}function HT(n,e,t){return we(n,e)?t?`
      ivec2 getOutputCoords() {
        return ivec2(resultUV.yx * vec2(outTexShape[0], outTexShape[1]));
      }
    `:`
      ivec2 getOutputCoords() {
        return ivec2(resultUV.yx * vec2(${e[0]}, ${e[1]}));
      }
    `:n[1]===1?t?`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(outTexShape[0], outTexShape[1]));
        int index = resTexRC.x * outTexShape[1] + resTexRC.y;
        return ivec2(index, 0);
      }
    `:`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(${e[0]}, ${e[1]}));
        int index = resTexRC.x * ${e[1]} + resTexRC.y;
        return ivec2(index, 0);
      }
    `:n[0]===1?t?`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(outTexShape[0], outTexShape[1]));
        int index = resTexRC.x * outTexShape[1] + resTexRC.y;
        return ivec2(0, index);
      }
    `:`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(${e[0]}, ${e[1]}));
        int index = resTexRC.x * ${e[1]} + resTexRC.y;
        return ivec2(0, index);
      }
    `:t?`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(outTexShape[0], outTexShape[1]));
      int index = resTexRC.x * outTexShape[1] + resTexRC.y;
      int r = index / outShape[1];
      int c = index - r * outShape[1];
      return ivec2(r, c);
    }
  `:`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;
      int r = index / ${n[1]};
      int c = index - r * ${n[1]};
      return ivec2(r, c);
    }
  `}function Ns(n){return`offset${n}`}function jT(n){const e=n.name,t="get"+e.charAt(0).toUpperCase()+e.slice(1),s=dt();return`
    vec4 ${t}() {
      return ${s.texture2D}(${e}, halfCR);
    }
  `}function qT(n,e){const t=n.name,s="get"+t.charAt(0).toUpperCase()+t.slice(1);if(n.shapeInfo.isUniform)return`float ${s}() {return ${t};}`;const[r,a]=n.shapeInfo.texShape;if(r===1&&a===1)return`
      float ${s}() {
        return sampleTexture(${t}, halfCR);
      }
    `;const o=Ns(t);if(e)return`
    float ${s}() {
      vec2 uv = uvFromFlat(${t}TexShape[0], ${t}TexShape[1], ${o});
      return sampleTexture(${t}, uv);
    }
  `;const[i,c]=n.shapeInfo.texShape;return`
    float ${s}() {
      vec2 uv = uvFromFlat(${i}, ${c}, ${o});
      return sampleTexture(${t}, uv);
    }
  `}function KT(n,e){const t=n.name,s="get"+t.charAt(0).toUpperCase()+t.slice(1),r=n.shapeInfo.texShape,a=dt();if(e)return`
    vec4 ${s}(int index) {
      ivec2 packedTexShape = ivec2(ceil(float(${t}TexShape[0]) / 2.0), ceil(float(${t}TexShape[1]) / 2.0));
      vec2 uv = packedUVfrom1D(
        packedTexShape[0], packedTexShape[1], index);
      return ${a.texture2D}(${t}, uv);
    }
  `;const o=[Math.ceil(r[0]/2),Math.ceil(r[1]/2)];return`
    vec4 ${s}(int index) {
      vec2 uv = packedUVfrom1D(
        ${o[0]}, ${o[1]}, index);
      return ${a.texture2D}(${t}, uv);
    }
  `}function XT(n,e){const t=n.name,s="get"+t.charAt(0).toUpperCase()+t.slice(1);if(n.shapeInfo.isUniform)return`
      float ${s}(int index) {
        ${Js(n)}
      }
    `;const r=n.shapeInfo.texShape,a=r[0],o=r[1];if(o===1&&a===1)return`
      float ${s}(int index) {
        return sampleTexture(${t}, halfCR);
      }
    `;const i=Ns(t);return o===1?e?`
      float ${s}(int index) {
        vec2 uv = vec2(0.5, (float(index + ${i}) + 0.5) / float(${t}TexShape[0]));
        return sampleTexture(${t}, uv);
      }
    `:`
      float ${s}(int index) {
        vec2 uv = vec2(0.5, (float(index + ${i}) + 0.5) / ${a}.0);
        return sampleTexture(${t}, uv);
      }
    `:a===1?e?`
      float ${s}(int index) {
        vec2 uv = vec2((float(index + ${i}) + 0.5) / float(${t}TexShape[1]), 0.5);
        return sampleTexture(${t}, uv);
      }
    `:`
      float ${s}(int index) {
        vec2 uv = vec2((float(index + ${i}) + 0.5) / ${o}.0, 0.5);
        return sampleTexture(${t}, uv);
      }
    `:e?`
    float ${s}(int index) {
      vec2 uv = uvFromFlat(${t}TexShape[0], ${t}TexShape[1], index + ${i});
      return sampleTexture(${t}, uv);
    }
  `:`
    float ${s}(int index) {
      vec2 uv = uvFromFlat(${a}, ${o}, index + ${i});
      return sampleTexture(${t}, uv);
    }
  `}function YT(n,e){const t=n.shapeInfo.logicalShape,s=n.name,r="get"+s.charAt(0).toUpperCase()+s.slice(1),a=n.shapeInfo.texShape,o=a[0],i=a[1],c=dt();if(a!=null&&we(t,a))return e?`
      vec4 ${r}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${s}TexShape[1], ${s}TexShape[0]);

        return ${c.texture2D}(${s}, uv);
      }
    `:`
      vec4 ${r}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${i}.0, ${o}.0);

        return ${c.texture2D}(${s}, uv);
      }
    `;if(e)return`
    vec4 ${r}(int row, int col) {
      ivec2 packedTexShape = ivec2(ceil(float(${s}TexShape[0]) / 2.0), ceil(float(${s}TexShape[1]) / 2.0));
      int valuesPerRow = int(ceil(float(${s}Shape[1]) / 2.0));
      vec2 uv = packedUVfrom2D(valuesPerRow, packedTexShape[0], packedTexShape[1], row, col);
      return ${c.texture2D}(${s}, uv);
    }
  `;const u=[Math.ceil(a[0]/2),Math.ceil(a[1]/2)],l=Math.ceil(t[1]/2);return`
    vec4 ${r}(int row, int col) {
      vec2 uv = packedUVfrom2D(${l}, ${u[0]}, ${u[1]}, row, col);
      return ${c.texture2D}(${s}, uv);
    }
  `}function QT(n,e){const t=n.shapeInfo.logicalShape,s=n.name,r="get"+s.charAt(0).toUpperCase()+s.slice(1),a=n.shapeInfo.texShape;if(a!=null&&we(t,a)){if(e)return`
      float ${r}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${s}TexShape[1], ${s}TexShape[0]);
        return sampleTexture(${s}, uv);
      }
    `;const p=a[0],h=a[1];return`
    float ${r}(int row, int col) {
      vec2 uv = (vec2(col, row) + halfCR) / vec2(${h}.0, ${p}.0);
      return sampleTexture(${s}, uv);
    }
  `}const{newShape:o,keptDims:i}=yn(t),c=o;if(c.length<t.length){const p=er(n,c),h=["row","col"];return`
      ${Zs(p,e)}
      float ${r}(int row, int col) {
        return ${r}(${tr(h,i)});
      }
    `}if(n.shapeInfo.isUniform)return`
      float ${r}(int row, int col) {
        int index = round(dot(vec2(row, col), vec2(${t[1]}, 1)));
        ${Js(n)}
      }
    `;const u=a[0],l=a[1],d=Ns(s);return l===1?e?`
      float ${r}(int row, int col) {
        float index = dot(vec3(row, col, ${d}), vec3(${s}Shape[1], 1, 1));
        vec2 uv = vec2(0.5, (index + 0.5) / float(${s}TexShape[0]));
        return sampleTexture(${s}, uv);
      }
    `:`
    float ${r}(int row, int col) {
      float index = dot(vec3(row, col, ${d}), vec3(${t[1]}, 1, 1));
      vec2 uv = vec2(0.5, (index + 0.5) / ${u}.0);
      return sampleTexture(${s}, uv);
    }
  `:u===1?e?`
      float ${r}(int row, int col) {
        float index = dot(vec3(row, col, ${d}), vec3(${s}Shape[1], 1, 1));
        vec2 uv = vec2((index + 0.5) / float(${s}TexShape[1]), 0.5);
        return sampleTexture(${s}, uv);
      }
    `:`
    float ${r}(int row, int col) {
      float index = dot(vec3(row, col, ${d}), vec3(${t[1]}, 1, 1));
      vec2 uv = vec2((index + 0.5) / ${l}.0, 0.5);
      return sampleTexture(${s}, uv);
    }
  `:e?`
      float ${r}(int row, int col) {
        // Explicitly use integer operations as dot() only works on floats.
        int index = row * ${s}Shape[1] + col + ${d};
        vec2 uv = uvFromFlat(${s}TexShape[0], ${s}TexShape[1], index);
        return sampleTexture(${s}, uv);
      }
    `:`
  float ${r}(int row, int col) {
    // Explicitly use integer operations as dot() only works on floats.
    int index = row * ${t[1]} + col + ${d};
    vec2 uv = uvFromFlat(${u}, ${l}, index);
    return sampleTexture(${s}, uv);
  }
`}function ZT(n,e){const t=n.shapeInfo.logicalShape,s=n.name,r="get"+s.charAt(0).toUpperCase()+s.slice(1),a=n.shapeInfo.texShape,o=[Math.ceil(a[0]/2),Math.ceil(a[1]/2)];if(t[0]===1){const p=t.slice(1),h=[1,2],f=er(n,p),g=["b","row","col"];return`
        ${Hy(f,e)}
        vec4 ${r}(int b, int row, int col) {
          return ${r}(${tr(g,h)});
        }
      `}const i=dt();if(e)return`
    vec4 ${r}(int b, int row, int col) {
      ivec2 packedTexShape = ivec2(ceil(float(${s}TexShape[0]) / 2.0), ceil(float(${s}TexShape[1]) / 2.0));
      int valuesPerRow = int(ceil(float(${s}Shape[2]) / 2.0));
      int texelsInBatch = valuesPerRow * int(ceil(float(${s}Shape[1]) / 2.0));
      vec2 uv = packedUVfrom3D(
        packedTexShape[0], packedTexShape[1], texelsInBatch, valuesPerRow, b, row, col);
      return ${i.texture2D}(${s}, uv);
    }
  `;const c=o[0],u=o[1],l=Math.ceil(t[2]/2),d=l*Math.ceil(t[1]/2);return`
    vec4 ${r}(int b, int row, int col) {
      vec2 uv = packedUVfrom3D(
        ${c}, ${u}, ${d}, ${l}, b, row, col);
      return ${i.texture2D}(${s}, uv);
    }
  `}function JT(n,e){const t=n.shapeInfo.logicalShape,s=n.name,r="get"+s.charAt(0).toUpperCase()+s.slice(1),a=t[1]*t[2],o=t[2],{newShape:i,keptDims:c}=yn(t),u=i;if(u.length<t.length){const g=er(n,u),m=["row","col","depth"];return`
        ${Zs(g,e)}
        float ${r}(int row, int col, int depth) {
          return ${r}(${tr(m,c)});
        }
      `}if(n.shapeInfo.isUniform)return`
      float ${r}(int row, int col, int depth) {
        int index = round(dot(vec3(row, col, depth),
                          vec3(${a}, ${o}, 1)));
        ${Js(n)}
      }
    `;const l=n.shapeInfo.texShape,d=l[0],p=l[1],h=n.shapeInfo.flatOffset;if(p===a&&h==null)return e?`
      float ${r}(int row, int col, int depth) {
        int stride1 = ${s}Shape[2];
        float texR = float(row);
        float texC = dot(vec2(col, depth), vec2(stride1, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${s}TexShape[1], ${s}TexShape[0]);
        return sampleTexture(${s}, uv);
      }
    `:`
        float ${r}(int row, int col, int depth) {
          float texR = float(row);
          float texC = dot(vec2(col, depth), vec2(${o}, 1));
          vec2 uv = (vec2(texC, texR) + halfCR) /
                     vec2(${p}.0, ${d}.0);
          return sampleTexture(${s}, uv);
        }
      `;if(p===o&&h==null)return e?`
      float ${r}(int row, int col, int depth) {
        float texR = dot(vec2(row, col), vec2(${s}Shape[1], 1));
        float texC = float(depth);
        vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${s}TexShape[1], ${s}TexShape[0]);
        return sampleTexture(${s}, uv);
      }
    `:`
    float ${r}(int row, int col, int depth) {
      float texR = dot(vec2(row, col), vec2(${t[1]}, 1));
      float texC = float(depth);
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${p}.0, ${d}.0);
      return sampleTexture(${s}, uv);
    }
  `;const f=Ns(s);return e?`
    float ${r}(int row, int col, int depth) {
      // Explicitly use integer operations as dot() only works on floats.
      int stride0 = ${s}Shape[1] * ${s}Shape[2];
      int stride1 = ${s}Shape[2];
      int index = row * stride0 + col * stride1 + depth + ${f};
      vec2 uv = uvFromFlat(${s}TexShape[0], ${s}TexShape[1], index);
      return sampleTexture(${s}, uv);
    }
    `:`
      float ${r}(int row, int col, int depth) {
        // Explicitly use integer operations as dot() only works on floats.
        int index = row * ${a} + col * ${o} + depth + ${f};
        vec2 uv = uvFromFlat(${d}, ${p}, index);
        return sampleTexture(${s}, uv);
      }
  `}function ek(n,e){const t=n.name,s="get"+t.charAt(0).toUpperCase()+t.slice(1),r=dt();if(e)return`
    vec4 ${s}(int b2, int b, int row, int col) {
      int valuesPerRow = int(ceil(float(${t}Shape[3]) / 2.0));
      int texelsInBatch = valuesPerRow * int(ceil(float(${t}Shape[2]) / 2.0));
      int index = b * texelsInBatch + (row / 2) * valuesPerRow + (col / 2);
      texelsInBatch *= ${t}Shape[1];
      index = b2 * texelsInBatch + index;
      ivec2 packedTexShape = ivec2(ceil(float(${t}TexShape[0]) / 2.0), ceil(float(${t}TexShape[1]) / 2.0));
      int texR = index / packedTexShape[1];
      int texC = index - texR * packedTexShape[1];
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(packedTexShape[1], packedTexShape[0]); return ${r.texture2D}(${t}, uv);
    }
  `;const a=n.shapeInfo.logicalShape,o=a.length,i=n.shapeInfo.texShape,c=[Math.ceil(i[0]/2),Math.ceil(i[1]/2)],u=c[0],l=c[1],d=Math.ceil(a[o-1]/2);let p=d*Math.ceil(a[o-2]/2),h="int b, int row, int col",f=`b * ${p} + (row / 2) * ${d} + (col / 2)`;for(let g=2;g<o-1;g++)h=`int b${g}, `+h,p*=a[o-g-1],f=`b${g} * ${p} + `+f;return`
    vec4 ${s}(${h}) {
      int index = ${f};
      int texR = index / ${l};
      int texC = index - texR * ${l};
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${l}, ${u});
      return ${r.texture2D}(${t}, uv);
    }
  `}function tk(n,e){const t=n.shapeInfo.logicalShape,s=n.name,r="get"+s.charAt(0).toUpperCase()+s.slice(1),a=t[3],o=t[2]*a,i=t[1]*o,{newShape:c,keptDims:u}=yn(t);if(c.length<t.length){const x=er(n,c),$=["row","col","depth","depth2"];return`
      ${Zs(x,e)}
      float ${r}(int row, int col, int depth, int depth2) {
        return ${r}(${tr($,u)});
      }
    `}if(n.shapeInfo.isUniform)return`
      float ${r}(int row, int col, int depth, int depth2) {
        int index = round(dot(vec4(row, col, depth, depth2),
                          vec4(${i}, ${o}, ${a}, 1)));
        ${Js(n)}
      }
    `;const l=n.shapeInfo.flatOffset,d=n.shapeInfo.texShape,p=d[0],h=d[1],f=`int stride2 = ${s}Shape[3];`,g=`int stride1 = ${s}Shape[2] * stride2;`,m=`int stride0 = ${s}Shape[1] * stride1;`;if(h===i&&l==null)return e?`
      float ${r}(int row, int col, int depth, int depth2) {
        ${f}
        ${g}
        float texR = float(row);
        float texC =
            dot(vec3(col, depth, depth2),
                vec3(stride1, stride2, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${s}TexShape[1], ${s}TexShape[0]);
        return sampleTexture(${s}, uv);
      }
    `:`
      float ${r}(int row, int col, int depth, int depth2) {
        float texR = float(row);
        float texC =
            dot(vec3(col, depth, depth2),
                vec3(${o}, ${a}, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${h}.0, ${p}.0);
        return sampleTexture(${s}, uv);
      }
    `;if(h===a&&l==null)return e?`
      float ${r}(int row, int col, int depth, int depth2) {
        float texR = dot(vec3(row, col, depth),
                         vec3(${s}Shape[1] * ${s}Shape[2], ${s}Shape[2], 1));
        float texC = float(depth2);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${s}TexShape[1], ${s}TexShape[0]);
        return sampleTexture(${s}, uv);
      }
    `:`
      float ${r}(int row, int col, int depth, int depth2) {
        float texR = dot(vec3(row, col, depth),
                         vec3(${t[1]*t[2]}, ${t[2]}, 1));
        float texC = float(depth2);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${h}.0, ${p}.0);
        return sampleTexture(${s}, uv);
      }
    `;const y=Ns(s);return e?`
    float ${r}(int row, int col, int depth, int depth2) {
      // Explicitly use integer operations as dot() only works on floats.
      ${f}
      ${g}
      ${m}
      int index = row * stride0 + col * stride1 +
          depth * stride2 + depth2;
      vec2 uv = uvFromFlat(${s}TexShape[0], ${s}TexShape[1], index + ${y});
      return sampleTexture(${s}, uv);
    }
  `:`
    float ${r}(int row, int col, int depth, int depth2) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${i} + col * ${o} +
          depth * ${a} + depth2;
      vec2 uv = uvFromFlat(${p}, ${h}, index + ${y});
      return sampleTexture(${s}, uv);
    }
  `}function nk(n){const e=n.shapeInfo.logicalShape,t=n.name,s="get"+t.charAt(0).toUpperCase()+t.slice(1),r=e[4],a=e[3]*r,o=e[2]*a,i=e[1]*o,{newShape:c,keptDims:u}=yn(e);if(c.length<e.length){const g=er(n,c),m=["row","col","depth","depth2","depth3"];return`
      ${Zs(g)}
      float ${s}(int row, int col, int depth, int depth2, int depth3) {
        return ${s}(${tr(m,u)});
      }
    `}if(n.shapeInfo.isUniform)return`
      float ${s}(int row, int col, int depth, int depth2, int depth3) {
        float index = dot(
          vec4(row, col, depth, depth2),
          vec4(${i}, ${o}, ${a}, ${r})) +
          depth3;
        ${Js(n)}
      }
    `;const l=n.shapeInfo.flatOffset,d=n.shapeInfo.texShape,p=d[0],h=d[1];if(h===i&&l==null)return`
      float ${s}(int row, int col, int depth, int depth2, int depth3) {
        int texR = row;
        float texC = dot(vec4(col, depth, depth2, depth3),
                         vec4(${o}, ${a}, ${r}, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${h}.0, ${p}.0);
        return sampleTexture(${t}, uv);
      }
    `;if(h===r&&l==null)return`
      float ${s}(int row, int col, int depth, int depth2, int depth3) {
        float texR = dot(
          vec4(row, col, depth, depth2),
          vec4(${e[1]*e[2]*e[3]},
               ${e[2]*e[3]}, ${e[3]}, 1));
        int texC = depth3;
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${h}.0, ${p}.0);
        return sampleTexture(${t}, uv);
      }
    `;const f=Ns(t);return`
    float ${s}(int row, int col, int depth, int depth2, int depth3) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${i} + col * ${o} + depth * ${a} +
          depth2 * ${r} + depth3 + ${f};
      vec2 uv = uvFromFlat(${p}, ${h}, index);
      return sampleTexture(${t}, uv);
    }
  `}function sk(n){const e=n.shapeInfo.logicalShape,t=n.name,s="get"+t.charAt(0).toUpperCase()+t.slice(1),{newShape:r,keptDims:a}=yn(e);if(r.length<e.length){const m=er(n,r),y=["row","col","depth","depth2","depth3","depth4"];return`
      ${Zs(m)}
      float ${s}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        return ${s}(${tr(y,a)});
      }
    `}const o=e[5],i=e[4]*o,c=e[3]*i,u=e[2]*c,l=e[1]*u;if(n.shapeInfo.isUniform)return`
      float ${s}(int row, int col, int depth,
                  int depth2, int depth3, int depth4) {
        int index = round(dot(
          vec4(row, col, depth, depth2),
          vec4(${l}, ${u}, ${c}, ${i})) +
          dot(
            vec2(depth3, depth4),
            vec2(${o}, 1)));
        ${Js(n)}
      }
    `;const d=n.shapeInfo.flatOffset,p=n.shapeInfo.texShape,h=p[0],f=p[1];if(f===l&&d==null)return`
      float ${s}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        int texR = row;
        float texC = dot(vec4(col, depth, depth2, depth3),
          vec4(${u}, ${c}, ${i}, ${o})) +
               float(depth4);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${f}.0, ${h}.0);
        return sampleTexture(${t}, uv);
      }
    `;if(f===o&&d==null)return`
      float ${s}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        float texR = dot(vec4(row, col, depth, depth2),
          vec4(${e[1]*e[2]*e[3]*e[4]},
               ${e[2]*e[3]*e[4]},
               ${e[3]*e[4]},
               ${e[4]})) + float(depth3);
        int texC = depth4;
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${f}.0, ${h}.0);
        return sampleTexture(${t}, uv);
      }
    `;const g=Ns(t);return`
    float ${s}(int row, int col, int depth,
                  int depth2, int depth3, int depth4) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${l} + col * ${u} + depth * ${c} +
          depth2 * ${i} + depth3 * ${o} + depth4 + ${g};
      vec2 uv = uvFromFlat(${h}, ${f}, index);
      return sampleTexture(${t}, uv);
    }
  `}function Js(n){const e=n.name,t=M(n.shapeInfo.logicalShape);return t<2?`return ${e};`:`
    for (int i = 0; i < ${t}; i++) {
      if (i == index) {
        return ${e}[i];
      }
    }
  `}function rk(n,e){const t=n.name,s=t.charAt(0).toUpperCase()+t.slice(1),r="get"+s+"AtOutCoords",a=n.shapeInfo.logicalShape.length,o=e.logicalShape.length,i=Gy(n.shapeInfo.logicalShape,e.logicalShape),c=$e(o),u=o-a;let l;const d=["x","y","z","w","u","v"];a===0?l="":o<2&&i.length>=1?l="coords = 0;":l=i.map(x=>`coords.${d[x+u]} = 0;`).join(`
`);let p="";o<2&&a>0?p="coords":p=n.shapeInfo.logicalShape.map((x,$)=>`coords.${d[$+u]}`).join(", ");let h="return outputValue;";const g=M(n.shapeInfo.logicalShape)===1,y=M(e.logicalShape)===1;if(a===1&&!g&&!y)h=`
      return vec4(outputValue.xy, outputValue.xy);
    `;else if(g&&!y)o===1?h=`
        return vec4(outputValue.x, outputValue.x, 0., 0.);
      `:h=`
        return vec4(outputValue.x);
      `;else if(i.length){const x=a-2,$=a-1;i.indexOf(x)>-1&&i.indexOf($)>-1?h="return vec4(outputValue.x);":i.indexOf(x)>-1?h="return vec4(outputValue.x, outputValue.y, outputValue.x, outputValue.y);":i.indexOf($)>-1&&(h="return vec4(outputValue.xx, outputValue.zz);")}return`
    vec4 ${r}() {
      ${c} coords = getOutputCoords();
      ${l}
      vec4 outputValue = get${s}(${p});
      ${h}
    }
  `}function ak(n,e){const t=n.name,s=t.charAt(0).toUpperCase()+t.slice(1),r="get"+s+"AtOutCoords",a=e.texShape,o=n.shapeInfo.texShape,i=n.shapeInfo.logicalShape.length,c=e.logicalShape.length;if(!n.shapeInfo.isUniform&&i===c&&n.shapeInfo.flatOffset==null&&we(o,a))return`
      float ${r}() {
        return sampleTexture(${t}, resultUV);
      }
    `;const u=$e(c),l=Gy(n.shapeInfo.logicalShape,e.logicalShape),d=c-i;let p;const h=["x","y","z","w","u","v"];i===0?p="":c<2&&l.length>=1?p="coords = 0;":p=l.map(g=>`coords.${h[g+d]} = 0;`).join(`
`);let f="";return c<2&&i>0?f="coords":f=n.shapeInfo.logicalShape.map((g,m)=>`coords.${h[m+d]}`).join(", "),`
    float ${r}() {
      ${u} coords = getOutputCoords();
      ${p}
      return get${s}(${f});
    }
  `}function $e(n){if(n<=1)return"int";if(n===2)return"ivec2";if(n===3)return"ivec3";if(n===4)return"ivec4";if(n===5)return"ivec5";if(n===6)return"ivec6";throw Error(`GPU for rank ${n} is not yet supported`)}function fp(n,e,t){const{newShape:s,keptDims:r}=yn(e),a=e.length,o=n&&a===3&&e[0]===1,i=o?e.slice(1):s,c=!n&&a>1&&!we(e,t)&&s.length<a||o;return{useSqueezeShape:c,uniformShape:c?i:e,keptDims:r}}function er(n,e){const t=JSON.parse(JSON.stringify(n));return t.shapeInfo.logicalShape=e,t}function tr(n,e){return e.map(t=>n[t]).join(", ")}function ok(n,e,t,s){const r=t.map((l,d)=>{const p={logicalShape:l.shape,texShape:l.isUniform?null:l.texData.texShape,isUniform:l.isUniform,isPacked:l.isUniform?!1:l.texData.isPacked,flatOffset:null};return l.texData!=null&&l.texData.slice!=null&&l.texData.slice.flatOffset>0&&(p.flatOffset=l.texData.slice.flatOffset),{name:e.variableNames[d],shapeInfo:p}}),a=r.map(l=>l.shapeInfo),o={logicalShape:s.shape,texShape:s.texData.texShape,isUniform:!1,isPacked:s.texData.isPacked,flatOffset:null},i=CT(r,o,e),c=JI(n.gl,i),u=n.createProgram(c);return L().get("ENGINE_COMPILE_ONLY")?{program:e,fragmentShader:c,source:i,webGLProgram:u,inShapeInfos:a,outShapeInfo:o,variablesLocations:null,customUniformLocations:null,infLoc:null,nanLoc:null,outShapeLocation:null,outShapeStridesLocation:null,outTexShapeLocation:null}:(n.buildVao(u),Object.assign({program:e,fragmentShader:c,source:i,webGLProgram:u,inShapeInfos:a,outShapeInfo:o},qy(n,e,u)))}function qy(n,e,t){const s=[],r=[];let a,o,i,c=null,u=null;u=n.getUniformLocation(t,"NAN",!1),L().getNumber("WEBGL_VERSION")===1&&(c=n.getUniformLocation(t,"INFINITY",!1));const l=!1;for(const d of e.variableNames){const p={name:d,uniform:n.getUniformLocation(t,d,l),offset:n.getUniformLocation(t,`offset${d}`,l)};e.enableShapeUniforms&&(p.shape=n.getUniformLocation(t,`${d}Shape`,l),p.texShape=n.getUniformLocation(t,`${d}TexShape`,l)),s.push(p)}if(e.enableShapeUniforms&&(a=n.getUniformLocation(t,"outShape",l),i=n.getUniformLocation(t,"outShapeStrides",l),o=n.getUniformLocation(t,"outTexShape",l)),e.customUniforms)for(const d of e.customUniforms)r.push(n.getUniformLocation(t,d.name,l));return{variablesLocations:s,customUniformLocations:r,infLoc:c,nanLoc:u,outShapeLocation:a,outShapeStridesLocation:i,outTexShapeLocation:o}}function oh(n,e){if(n.length!==e.length)throw Error(`Binary was compiled with ${n.length} inputs, but was executed with ${e.length} inputs`);n.forEach((t,s)=>{const r=t.logicalShape,a=e[s],o=a.shape;if(!we(r,o))throw Error(`Binary was compiled with different shapes than the current args. Shapes ${r} and ${o} must match`);if(t.isUniform&&a.isUniform)return;const i=t.texShape,c=a.isUniform?null:a.texData.texShape;if(!we(i,c))throw Error(`Binary was compiled with different texture shapes than the current args. Shape ${i} and ${c} must match`)})}function ik(n,e,t,s,r){e.program.enableShapeUniforms||(oh(e.inShapeInfos,t),oh([e.outShapeInfo],[s]));const a=s.texData.texture,o=s.texData.texShape;s.texData.isPacked?n.setOutputPackedMatrixTexture(a.texture,o[0],o[1]):n.setOutputMatrixTexture(a.texture,o[0],o[1]),n.setProgram(e.webGLProgram),n.bindVertexArray(e.webGLProgram.vao),L().getNumber("WEBGL_VERSION")===1&&e.infLoc!==null&&n.gl.uniform1f(e.infLoc,1/0),e.nanLoc!==null&&n.gl.uniform1f(e.nanLoc,NaN);for(let c=0;c<t.length;++c){const u=t[c],{uniform:l,offset:d,shape:p,texShape:h}=e.variablesLocations[c];if(p){const{uniformShape:f}=fp(e.program.packedInputs,u.shape,u.texData.texShape);switch(f.length){case 1:n.gl.uniform1iv(p,new Int32Array(f));break;case 2:n.gl.uniform2iv(p,new Int32Array(f));break;case 3:n.gl.uniform3iv(p,new Int32Array(f));break;case 4:n.gl.uniform4iv(p,new Int32Array(f));break}}if(h&&n.gl.uniform2i(h,u.texData.texShape[0],u.texData.texShape[1]),l!=null){if(u.isUniform){if(M(u.shape)<2)n.gl.uniform1f(l,u.uniformValues[0]);else{let f=u.uniformValues;f instanceof Float32Array||(f=new Float32Array(f)),n.gl.uniform1fv(l,f)}continue}u.texData.slice!=null&&d!=null&&n.gl.uniform1i(d,u.texData.slice.flatOffset),n.setInputMatrixTexture(u.texData.texture.texture,l,c)}}const i=e.outShapeLocation;if(i)switch(s.shape.length){case 1:n.gl.uniform1iv(i,new Int32Array(s.shape));break;case 2:n.gl.uniform2iv(i,new Int32Array(s.shape));break;case 3:n.gl.uniform3iv(i,new Int32Array(s.shape));break;case 4:n.gl.uniform4iv(i,new Int32Array(s.shape));break}if(e.outShapeStridesLocation){const c=ne(s.shape);switch(s.shape.length){case 2:n.gl.uniform1iv(e.outShapeStridesLocation,new Int32Array(c));break;case 3:n.gl.uniform2iv(e.outShapeStridesLocation,new Int32Array(c));break;case 4:n.gl.uniform3iv(e.outShapeStridesLocation,new Int32Array(c));break}}if(e.outTexShapeLocation&&n.gl.uniform2i(e.outTexShapeLocation,s.texData.texShape[0],s.texData.texShape[1]),e.program.customUniforms&&r)for(let c=0;c<e.program.customUniforms.length;++c){const u=e.program.customUniforms[c],l=e.customUniformLocations[c],d=r[c];if(u.type==="float")n.gl.uniform1fv(l,d);else if(u.type==="vec2")n.gl.uniform2fv(l,d);else if(u.type==="vec3")n.gl.uniform3fv(l,d);else if(u.type==="vec4")n.gl.uniform4fv(l,d);else if(u.type==="int")n.gl.uniform1iv(l,d);else if(u.type==="ivec2")n.gl.uniform2iv(l,d);else if(u.type==="ivec3")n.gl.uniform3iv(l,d);else if(u.type==="ivec4")n.gl.uniform4iv(l,d);else throw Error(`uniform type ${u.type} is not supported yet.`)}n.executeProgram()}function ck(n,e,t){let s="";e.concat(t).forEach(o=>{const i=o.texData!=null&&o.texData.slice!=null&&o.texData.slice.flatOffset>0;if(n.enableShapeUniforms&&!o.isUniform){const c=o.texData.texShape,{useSqueezeShape:u,uniformShape:l,keptDims:d}=fp(n.packedInputs,o.shape,c);let p="",h="",f="";if(l.length===1&&n.packedInputs){const N=[Math.ceil(c[0]/2),Math.ceil(c[1]/2)];p=`${N[0]>1}_${N[1]>1}`}else if(l.length===2&&!n.packedInputs)h=`${l[0]>1}_${l[1]>1}`;else if(l.length>2&&!n.packedInputs){const N=ne(l);f=`${N[0]===c[1]}_${N[N.length-1]===c[1]}`}const g=o.shape.length,m=l.length===2&&we(o.shape,c),y=M(o.shape)===1,x=hs(o.shape,t.shape),$=!n.packedInputs&&g===t.shape.length&&we(c,t.texData.texShape),w=n.packedInputs||l.length>2?"":`${c[0]>1}_${c[1]>1}`;s+=`${g}_${$}_${u?d:""}_${l.length}_${y}_${x}_${m}_${p}_${h}_${f}_${w}_${i}`}else{const c=o.isUniform?"uniform":o.texData.texShape;s+=`${o.shape}_${c}_${i}`}});const r=n.userCode;let a=n.constructor.name;return a+="_"+s+"_"+r+`${L().getNumber("WEBGL_VERSION")}`,a}function rt(n){return L().getBool("WEBGL_USE_SHAPES_UNIFORMS")&&n<=4}class uk{constructor(e){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.outPackingScheme=Rr.DENSE,this.customUniforms=[{name:"texShape",type:"ivec2"}];const t=dt();this.outputShape=e,this.enableShapeUniforms=rt(this.outputShape.length),this.userCode=`
      ivec3 outCoordsFromFlatIndex(int index) {
        ${this.enableShapeUniforms?lu(["r","c","d"],e):vs(["r","c","d"],e)}
        return ivec3(r, c, d);
      }

      void main() {
        ivec2 resTexRC = ivec2(resultUV.yx * vec2(texShape[0], texShape[1]));
        int index = 4 * (resTexRC.x * texShape[1] + resTexRC.y);

        vec4 result = vec4(0.);

        for (int i=0; i<4; i++) {
          int flatIndex = index + i;
          ivec3 rc = outCoordsFromFlatIndex(flatIndex);
          result[i] = getA(rc.x, rc.y, rc.z);
        }

        ${t.output} = result;
      }
    `}}class lk{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outPackingScheme=Rr.DENSE,this.customUniforms=[{name:"texShape",type:"ivec2"}];const t=dt();this.outputShape=e,this.enableShapeUniforms=rt(this.outputShape.length),this.userCode=`
      ivec3 outCoordsFromFlatIndex(int index) {
        ${this.enableShapeUniforms?lu(["r","c","d"],e):vs(["r","c","d"],e)}
        return ivec3(r, c, d);
      }

      void main() {
        ivec2 resTexRC = ivec2(resultUV.yx * vec2(texShape[0], texShape[1]));
        int index = 4 * (resTexRC.x * texShape[1] + resTexRC.y);

        vec4 result = vec4(0.);

        for (int i=0; i<4; i++) {
          int flatIndex = index + i;
          ivec3 rc = outCoordsFromFlatIndex(flatIndex);
          result[i] = getChannel(getA(rc.x, rc.y, rc.z), vec2(rc.y, rc.z));
        }

        ${t.output} = result;
      }
    `}}class dk{constructor(e){this.variableNames=["A"],this.outTexUsage=Tt.DOWNLOAD;const t=dt();this.outputShape=e,this.userCode=`
      ${Uy}

      void main() {
        float x = getAAtOutCoords();
        ${t.output} = encode_float(x);
      }
    `}}class pk{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!1,this.outTexUsage=Tt.DOWNLOAD;const t=dt();this.outputShape=e,this.userCode=`
      ${Uy}

      void main() {
        ivec3 coords = getOutputCoords();
        float x = getChannel(getAAtOutCoords(), vec2(coords.y, coords.z));
        ${t.output} = encode_float(x);
      }
    `}}const hk={R:0,G:1,B:2,A:3};class ih{constructor(e,t=!1,s="RGBA"){this.variableNames=["A"],this.customUniforms=[{name:"texShape",type:"ivec2"}];const r=dt();this.outputShape=e,this.enableShapeUniforms=rt(this.outputShape.length);let a="result";t&&(a="floor(result * 255. + 0.5)");let o="";for(let i=0;i<s.length;i++){const c=s[i];o+=`
          if(offset == ${i}) {
            result = values[${hk[c]}];
          }`}this.userCode=`
      ${this.enableShapeUniforms?hp():pp(e)}

      void main() {
        ivec3 coords = getOutputCoords();
        int flatIndex = getFlatIndex(coords);
        float result = 0.;
        int offset = imod(flatIndex, ${s.length});

        flatIndex = idiv(flatIndex, ${s.length}, 1.);

        int r = flatIndex / texShape[1];
        if (r < texShape[0]) {
          int c = imod(flatIndex, texShape[1]);
          vec2 uv = (vec2(c, r) + halfCR) / vec2(texShape[1], texShape[0]);
          vec4 values = ${r.texture2D}(A, uv);
          ${o}
        }
        ${r.output} = vec4(${a}, 0., 0., 0.);
      }
    `}}class fk{constructor(e,t=!1){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.customUniforms=[{name:"texShape",type:"ivec2"}];const s=dt();this.outputShape=e,this.enableShapeUniforms=rt(this.outputShape.length);let r="",a="result";t&&(a="floor(result * 255. + 0.5)");for(let o=0;o<=1;o++)for(let i=0;i<=1;i++){const c=o*2+i;r+=`
          localCoords = coords;
          if(localCoords[2] + ${i} < ${this.enableShapeUniforms?"outShape[2]":`${e[2]}`}) {
          localCoords[2] += ${i};
          if (localCoords[1] + ${o} < ${this.enableShapeUniforms?"outShape[1]":`${e[1]}`}) {
            localCoords[1] += ${o};

            flatIndex = getFlatIndex(localCoords);
            offset = imod(flatIndex, 4);

            flatIndex = idiv(flatIndex, 4, 1.);

            int r = flatIndex / texShape[1];
            int c = imod(flatIndex, texShape[1]);
            vec2 uv = (vec2(c, r) + halfCR) / vec2(texShape[1], texShape[0]);
            values = ${s.texture2D}(A, uv);

            if (offset == 0) {
              result[${c}] = values[0];
            } else if (offset == 1) {
              result[${c}] = values[1];
            } else if (offset == 2) {
              result[${c}] = values[2];
            } else {
              result[${c}] = values[3];
            }
          }
        }
        `}this.userCode=`
        ${this.enableShapeUniforms?hp():pp(e)}

        void main() {
          ivec3 coords = getOutputCoords();

          vec4 result = vec4(0.);
          int flatIndex, r, c, offset;
          ivec3 localCoords;
          vec2 uv;
          vec4 values;

          ${r}

          ${s.output} = ${a};
        }
    `}}function mk(n){const e=dt(),t=`${e.version}
    precision highp float;
    ${e.attribute} vec3 clipSpacePos;
    ${e.attribute} vec2 uv;
    ${e.varyingVs} vec2 resultUV;

    void main() {
      gl_Position = vec4(clipSpacePos, 1);
      resultUV = uv;
    }`;return ZI(n,t)}function gk(n){const e=new Float32Array([-1,1,0,0,1,-1,-1,0,0,0,1,1,0,1,1,1,-1,0,1,0]);return sT(n,e)}function yk(n){const e=new Uint16Array([0,1,2,2,1,3]);return rT(n,e)}function eo(n,e,t,s,r,a){oT(e,t);const o=aT(n),i=n.TEXTURE_2D;return Z(n,()=>n.bindTexture(i,o)),Z(n,()=>n.texParameteri(i,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE)),Z(n,()=>n.texParameteri(i,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)),Z(n,()=>n.texParameteri(i,n.TEXTURE_MIN_FILTER,n.NEAREST)),Z(n,()=>n.texParameteri(i,n.TEXTURE_MAG_FILTER,n.NEAREST)),L().getNumber("WEBGL_VERSION")===1?Z(n,()=>n.texImage2D(i,0,s,e,t,0,r,a,null)):Z(n,()=>n.texStorage2D(i,1,s,e,t)),Z(n,()=>n.bindTexture(n.TEXTURE_2D,null)),{texture:o,texShape:[t,e]}}function Ky(n){return n.internalFormatFloat}function xk(n,e,t,s){const[r,a]=Za(e,t);return eo(n,r,a,Ky(s),s.textureFormatFloat,n.FLOAT)}function Xy(n){return n.internalFormatHalfFloat}function bk(n,e,t,s){const[r,a]=Za(e,t);return eo(n,r,a,Xy(s),s.textureFormatFloat,s.textureTypeHalfFloat)}function Yy(n){return n.downloadTextureFormat}function wk(n,e,t,s){const[r,a]=Za(e,t);return eo(n,r,a,Yy(s),n.RGBA,n.UNSIGNED_BYTE)}function Qy(n){return n.internalFormatPackedFloat}function $k(n,e,t,s){const[r,a]=Qs(e,t);return eo(n,r,a,Qy(s),n.RGBA,n.FLOAT)}function Zy(n){return n.internalFormatPackedHalfFloat}function vk(n,e,t,s){const[r,a]=Qs(e,t);return eo(n,r,a,Zy(s),n.RGBA,s.textureTypeHalfFloat)}function Nk(n,e,t){return Z(n,()=>n.bindBuffer(n.ARRAY_BUFFER,t)),sh(n,e,"clipSpacePos",t,3,20,0)&&sh(n,e,"uv",t,2,20,12)}function Ck(n,e,t,s,r,a){Z(n,()=>n.bindTexture(n.TEXTURE_2D,e));let o,i,c;r instanceof Uint8Array?(o=new Uint8Array(t*s*4),i=n.UNSIGNED_BYTE,c=n.RGBA):(o=new Float32Array(t*s*4),i=n.FLOAT,c=a.internalFormatPackedFloat),o.set(r),L().getNumber("WEBGL_VERSION")===2?Z(n,()=>n.texSubImage2D(n.TEXTURE_2D,0,0,0,t,s,n.RGBA,i,o)):Z(n,()=>n.texImage2D(n.TEXTURE_2D,0,c,t,s,0,n.RGBA,i,o)),Z(n,()=>n.bindTexture(n.TEXTURE_2D,null))}function Sk(n,e,t){Z(n,()=>n.bindTexture(n.TEXTURE_2D,e)),t.data instanceof Uint8Array?L().getNumber("WEBGL_VERSION")===2?Z(n,()=>n.texSubImage2D(n.TEXTURE_2D,0,0,0,t.width,t.height,n.RGBA,n.UNSIGNED_BYTE,t.data)):Z(n,()=>n.texImage2D(n.TEXTURE_2D,0,n.RGBA,t.width,t.height,0,n.RGBA,n.UNSIGNED_BYTE,t.data)):L().getNumber("WEBGL_VERSION")===2?Z(n,()=>n.texSubImage2D(n.TEXTURE_2D,0,0,0,n.RGBA,n.UNSIGNED_BYTE,t)):Z(n,()=>n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,t)),Z(n,()=>n.bindTexture(n.TEXTURE_2D,null))}function Ik(n,e,t,s){const r=n.createBuffer();Z(n,()=>n.bindBuffer(n.PIXEL_PACK_BUFFER,r));const i=4*4*e*t;return Z(n,()=>n.bufferData(n.PIXEL_PACK_BUFFER,i,n.STREAM_READ)),Z(n,()=>n.readPixels(0,0,t,e,n.RGBA,n.FLOAT,0)),Z(n,()=>n.bindBuffer(n.PIXEL_PACK_BUFFER,null)),r}function Tk(n,e,t){const s=n,r=new Float32Array(t);return s.bindBuffer(s.PIXEL_PACK_BUFFER,e),s.getBufferSubData(s.PIXEL_PACK_BUFFER,0,r),s.bindBuffer(s.PIXEL_PACK_BUFFER,null),r}function kk(n,e,t,s){const[r,a]=Za(e,t),o=4,i=new Uint8Array(HI(e*t,o));return Z(n,()=>n.readPixels(0,0,r,a,s.downloadTextureFormat,n.UNSIGNED_BYTE,i)),new Float32Array(i.buffer)}function Ek(n,e,t,s,r,a,o,i){const c=n,u=new Float32Array(jI(a,o));return c.bindBuffer(c.PIXEL_PACK_BUFFER,e),c.getBufferSubData(c.PIXEL_PACK_BUFFER,0,u),c.bindBuffer(c.PIXEL_PACK_BUFFER,null),u}function Rk(n,e,t){const s=new Float32Array(e*t*4);return Z(n,()=>n.readPixels(0,0,t,e,n.RGBA,n.FLOAT,s)),s}class _u{constructor(e){this.outputTexture=null,this.program=null,this.disposed=!1,this.itemsToPoll=[];const t=L().getNumber("WEBGL_VERSION");if(e!=null?(this.gl=e,zI(t,e)):this.gl=Gt(t),e=this.gl,L().getNumber("WEBGL_VERSION")===2){const a=e;this.createVertexArray=()=>Z(a,()=>a.createVertexArray()),this.bindVertexArray=o=>Z(a,()=>a.bindVertexArray(o)),this.deleteVertexArray=o=>Z(a,()=>a.deleteVertexArray(o)),this.getVertexArray=()=>Z(a,()=>a.getParameter(a.VERTEX_ARRAY_BINDING))}else if(e!=null){const a=e.getExtension("OES_vertex_array_object");if(a==null)throw new Error("All WebGL1 implementations are expected to offer OES_vertex_array_object.");this.createVertexArray=()=>Z(e,()=>a.createVertexArrayOES()),this.bindVertexArray=o=>Z(e,()=>a.bindVertexArrayOES(o)),this.deleteVertexArray=o=>Z(e,()=>a.deleteVertexArrayOES(o)),this.getVertexArray=()=>Z(e,()=>e.getParameter(a.VERTEX_ARRAY_BINDING_OES))}let s="WEBGL_color_buffer_float";const r="EXT_color_buffer_half_float";if(this.parallelCompilationExtension=this.gl.getExtension("KHR_parallel_shader_compile"),L().getNumber("WEBGL_VERSION")===1){const a="OES_texture_float",o="OES_texture_half_float";if(this.textureFloatExtension=uo(this.gl,a),_t(this.gl,o))this.textureHalfFloatExtension=uo(this.gl,o);else if(L().get("WEBGL_FORCE_F16_TEXTURES"))throw new Error("GL context does not support half float textures, yet the environment flag WEBGL_FORCE_F16_TEXTURES is set to true.");if(this.colorBufferFloatExtension=this.gl.getExtension(s),_t(this.gl,r))this.colorBufferHalfFloatExtension=uo(this.gl,r);else if(L().get("WEBGL_FORCE_F16_TEXTURES"))throw new Error("GL context does not support color renderable half floats, yet the environment flag WEBGL_FORCE_F16_TEXTURES is set to true.")}else if(s="EXT_color_buffer_float",_t(this.gl,s))this.colorBufferFloatExtension=this.gl.getExtension(s);else if(_t(this.gl,r))this.colorBufferHalfFloatExtension=this.gl.getExtension(r);else throw new Error("GL context does not support color renderable floats");this.vertexBuffer=gk(this.gl),this.indexBuffer=yk(this.gl),this.framebuffer=iT(this.gl),this.textureConfig=dp(this.gl,this.textureHalfFloatExtension)}get debug(){return L().getBool("DEBUG")}dispose(){if(this.disposed)return;this.program!=null&&console.warn("Disposing a GPGPUContext that still has a bound WebGLProgram. This is probably a resource leak, delete the program with GPGPUContext.deleteProgram before disposing."),this.outputTexture!=null&&console.warn("Disposing a GPGPUContext that still has a bound output matrix texture.  This is probably a resource leak, delete the output matrix texture with GPGPUContext.deleteMatrixTexture before disposing.");const e=this.gl;Z(e,()=>e.finish()),Z(e,()=>e.bindFramebuffer(e.FRAMEBUFFER,null)),Z(e,()=>e.deleteFramebuffer(this.framebuffer)),Z(e,()=>e.bindBuffer(e.ARRAY_BUFFER,null)),Z(e,()=>e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,null)),Z(e,()=>e.deleteBuffer(this.indexBuffer)),this.disposed=!0}createFloat32MatrixTexture(e,t){return this.throwIfDisposed(),xk(this.gl,e,t,this.textureConfig)}createFloat16MatrixTexture(e,t){return this.throwIfDisposed(),bk(this.gl,e,t,this.textureConfig)}createUnsignedBytesMatrixTexture(e,t){return this.throwIfDisposed(),wk(this.gl,e,t,this.textureConfig)}uploadPixelDataToTexture(e,t){this.throwIfDisposed(),Sk(this.gl,e,t)}uploadDenseMatrixToTexture(e,t,s,r){this.throwIfDisposed(),Ck(this.gl,e,t,s,r,this.textureConfig)}createFloat16PackedMatrixTexture(e,t){return this.throwIfDisposed(),vk(this.gl,e,t,this.textureConfig)}createPackedMatrixTexture(e,t){return this.throwIfDisposed(),$k(this.gl,e,t,this.textureConfig)}deleteMatrixTexture(e){this.throwIfDisposed(),this.outputTexture===e&&(rh(this.gl,this.framebuffer),this.outputTexture=null),Z(this.gl,()=>this.gl.deleteTexture(e))}downloadByteEncodedFloatMatrixFromOutputTexture(e,t,s){return this.downloadMatrixDriver(e,()=>kk(this.gl,t,s,this.textureConfig))}downloadPackedMatrixFromBuffer(e,t,s,r,a,o){return Ek(this.gl,e,t,s,r,a,o,this.textureConfig)}downloadFloat32MatrixFromBuffer(e,t){return Tk(this.gl,e,t)}createBufferFromTexture(e,t,s){this.bindTextureToFrameBuffer(e);const r=Ik(this.gl,t,s,this.textureConfig);return this.unbindTextureToFrameBuffer(),r}createAndWaitForFence(){const e=this.createFence(this.gl);return this.pollFence(e)}createFence(e){let t,s;if(L().getBool("WEBGL_FENCE_API_ENABLED")){const r=e,a=r.fenceSync(r.SYNC_GPU_COMMANDS_COMPLETE,0);e.flush(),s=()=>{const o=r.clientWaitSync(a,0,0);return o===r.ALREADY_SIGNALED||o===r.CONDITION_SATISFIED},t=a}else L().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")>0?(t=this.beginQuery(),this.endQuery(),s=()=>this.isQueryAvailable(t,L().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))):s=()=>!0;return{query:t,isFencePassed:s}}downloadMatrixFromPackedTexture(e,t,s){return this.downloadMatrixDriver(e,()=>Rk(this.gl,t,s))}createProgram(e){this.throwIfDisposed();const t=this.gl;this.vertexShader==null&&(this.vertexShader=mk(t));const s=tT(t);Z(t,()=>t.attachShader(s,this.vertexShader)),Z(t,()=>t.attachShader(s,e)),nT(t,s);const r=Object.assign(s,{vao:this.createVertexArray()});return this.debug&&Tu(t,r),r}buildVao(e){this.setProgram(e),this.bindVertexArray(e.vao);const t=this.gl;Z(t,()=>t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,this.indexBuffer)),Nk(t,e,this.vertexBuffer)}deleteProgram(e){this.throwIfDisposed(),e===this.program&&(this.program=null),e!=null&&(Z(this.gl,()=>this.gl.deleteProgram(e)),this.deleteVertexArray(e.vao))}setProgram(e){this.throwIfDisposed(),this.program=e,this.program!=null&&this.debug&&Tu(this.gl,this.program),Z(this.gl,()=>this.gl.useProgram(e))}getUniformLocation(e,t,s=!0){return this.throwIfDisposed(),s?uT(this.gl,e,t):lT(this.gl,e,t)}getAttributeLocation(e,t){return this.throwIfDisposed(),Z(this.gl,()=>this.gl.getAttribLocation(e,t))}getUniformLocationNoThrow(e,t){return this.throwIfDisposed(),this.gl.getUniformLocation(e,t)}setInputMatrixTexture(e,t,s){this.throwIfDisposed(),this.throwIfNoProgram(),dT(this.gl,e,t,s)}setOutputMatrixTexture(e,t,s){this.setOutputMatrixTextureDriver(e,s,t)}setOutputPackedMatrixTexture(e,t,s){this.throwIfDisposed();const[r,a]=Qs(t,s);this.setOutputMatrixTextureDriver(e,r,a)}setOutputMatrixWriteRegion(e,t,s,r){this.setOutputMatrixWriteRegionDriver(s,e,r,t)}setOutputPackedMatrixWriteRegion(e,t,s,r){throw new Error("setOutputPackedMatrixWriteRegion not implemented.")}debugValidate(){this.program!=null&&Tu(this.gl,this.program),lo(this.gl)}executeProgram(){this.throwIfDisposed(),this.throwIfNoProgram();const e=this.gl;if(this.debug){const t=this.getVertexArray();console.assert(t===this.program.vao,"VAO changed between setProgram and executeProgram!"),this.debugValidate()}Z(e,()=>e.drawElements(e.TRIANGLES,6,e.UNSIGNED_SHORT,0))}blockUntilAllProgramsCompleted(){this.throwIfDisposed(),Z(this.gl,()=>this.gl.finish())}getQueryTimerExtension(){return this.disjointQueryTimerExtension==null&&(this.disjointQueryTimerExtension=uo(this.gl,L().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2?"EXT_disjoint_timer_query_webgl2":"EXT_disjoint_timer_query")),this.disjointQueryTimerExtension}getQueryTimerExtensionWebGL2(){return this.getQueryTimerExtension()}getQueryTimerExtensionWebGL1(){return this.getQueryTimerExtension()}beginQuery(){if(L().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2){const s=this.gl,r=this.getQueryTimerExtensionWebGL2(),a=s.createQuery();return s.beginQuery(r.TIME_ELAPSED_EXT,a),a}const e=this.getQueryTimerExtensionWebGL1(),t=e.createQueryEXT();return e.beginQueryEXT(e.TIME_ELAPSED_EXT,t),t}endQuery(){if(L().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2){const t=this.gl,s=this.getQueryTimerExtensionWebGL2();t.endQuery(s.TIME_ELAPSED_EXT);return}const e=this.getQueryTimerExtensionWebGL1();e.endQueryEXT(e.TIME_ELAPSED_EXT)}async waitForQueryAndGetTime(e){return await Du(()=>this.disposed||this.isQueryAvailable(e,L().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))),this.getQueryTime(e,L().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))}getQueryTime(e,t){if(t===0)return null;if(t===2){const s=this.gl;return s.getQueryParameter(e,s.QUERY_RESULT)/1e6}else{const s=this.getQueryTimerExtensionWebGL1();return s.getQueryObjectEXT(e,s.QUERY_RESULT_EXT)/1e6}}isQueryAvailable(e,t){if(t===0)return!0;if(t===2){const s=this.gl,r=this.getQueryTimerExtensionWebGL2(),a=s.getQueryParameter(e,s.QUERY_RESULT_AVAILABLE);return this.disjoint==null&&(this.disjoint=this.gl.getParameter(r.GPU_DISJOINT_EXT)),a&&!this.disjoint}else{const s=this.getQueryTimerExtensionWebGL1(),r=s.getQueryObjectEXT(e,s.QUERY_RESULT_AVAILABLE_EXT);return this.disjoint==null&&(this.disjoint=this.gl.getParameter(s.GPU_DISJOINT_EXT)),r&&!this.disjoint}}pollFence(e){return new Promise(t=>{this.addItemToPoll(()=>e.isFencePassed(),()=>t())})}pollItems(){const e=_k(this.itemsToPoll.map(t=>t.isDoneFn));for(let t=0;t<=e;++t){const{resolveFn:s}=this.itemsToPoll[t];s()}this.itemsToPoll=this.itemsToPoll.slice(e+1)}addItemToPoll(e,t){if(this.itemsToPoll.push({isDoneFn:e,resolveFn:t}),this.itemsToPoll.length>1)return;let s;"setTimeoutCustom"in L().platform&&(s=L().platform.setTimeoutCustom.bind(L().platform)),Du(()=>(this.pollItems(),this.itemsToPoll.length===0),()=>0,null,s)}bindTextureToFrameBuffer(e){this.throwIfDisposed(),ku(this.gl,e,this.framebuffer),this.debug&&lo(this.gl)}unbindTextureToFrameBuffer(){this.outputTexture!=null?(ku(this.gl,this.outputTexture,this.framebuffer),this.debug&&lo(this.gl)):rh(this.gl,this.framebuffer)}downloadMatrixDriver(e,t){this.bindTextureToFrameBuffer(e);const s=t();return this.unbindTextureToFrameBuffer(),s}setOutputMatrixTextureDriver(e,t,s){this.throwIfDisposed();const r=this.gl;ku(r,e,this.framebuffer),this.debug&&lo(r),this.outputTexture=e,Z(r,()=>r.viewport(0,0,t,s)),Z(r,()=>r.scissor(0,0,t,s))}setOutputMatrixWriteRegionDriver(e,t,s,r){this.throwIfDisposed(),Z(this.gl,()=>this.gl.scissor(e,t,s,r))}throwIfDisposed(){if(this.disposed)throw new Error("Attempted to use disposed GPGPUContext.")}throwIfNoProgram(){if(this.program==null)throw new Error("No GPU program is currently set.")}}function _k(n){let e=0;for(;e<n.length&&n[e]();++e);return e-1}function ee(n,e){Array.isArray(n)||(n=[n]),n.forEach(t=>{t!=null&&S(t.dtype!=="complex64",()=>`${e} does not support complex64 tensors in the CPU backend.`)})}function Jy(n){const e=new Float32Array(n.length);for(let t=0;t<n.length;++t)e[t]=Math.abs(n[t]);return e}const Ak=n=>{const{x:e}=n.inputs,t=n.backend;ee(e,"abs");let s=new Float32Array(M(e.shape));const r=t.data.get(e.dataId).values;return s=Jy(r),t.makeOutput(s,e.shape,e.dtype)},Ok={kernelName:Zo,backendName:"cpu",kernelFunc:Ak};function Be(n){return(e,t,s,r,a)=>{const o=de(e,t),i=o.length,c=ne(o),u=M(o),l=He(a,u),d=e.length,p=t.length,h=ne(e),f=ne(t),g=hs(e,o),m=hs(t,o);if(g.length+m.length===0)for(let y=0;y<l.length;++y)l[y]=n(s[y%s.length],r[y%r.length]);else for(let y=0;y<l.length;++y){const x=$s(y,i,c),$=x.slice(-d);g.forEach(E=>$[E]=0);const w=Wt($,d,h),N=x.slice(-p);m.forEach(E=>N[E]=0);const I=Wt(N,p,f);l[y]=n(s[w],r[I])}return[l,o]}}function wt(n){const{inputs:e,backend:t}=n,{real:s,imag:r}=e,a=t.data.get(s.dataId).values,o=t.data.get(r.dataId).values,i=t.makeTensorInfo(s.shape,"complex64"),c=t.data.get(i.dataId);return c.complexTensorInfos={real:t.makeTensorInfo(s.shape,"float32",a),imag:t.makeTensorInfo(r.shape,"float32",o)},i}const Dk={kernelName:li,backendName:"cpu",kernelFunc:wt};function Bo(n,e,t="float32"){if(t==="complex64"){const r=Bo(n,e,"float32"),a=Bo(n,e,"float32");return wt({inputs:{real:r,imag:a},backend:n})}const s=Ye(M(e),t);return n.makeTensorInfo(e,t,s)}function tn(n){const{inputs:e,backend:t}=n,{x:s}=e;return t.incRef(s.dataId),{dataId:s.dataId,shape:s.shape,dtype:s.dtype}}const Fk={kernelName:sa,backendName:"cpu",kernelFunc:tn};function ms(n){const{inputs:e,backend:t}=n,{input:s}=e,r=t.data.get(s.dataId).complexTensorInfos.real,a=t.data.get(r.dataId).values;return t.makeTensorInfo(r.shape,r.dtype,a)}const Pk={kernelName:lc,backendName:"cpu",kernelFunc:ms};function ex(n,e,t,s){if(s==="int32"){const r=Int32Array.from(n);return[e,"int32",r]}if(s==="bool"){const r=Wn([0],t),[a,o]=Be((i,c)=>i!==c?1:0)(e,[],n,r,"bool");return[o,"bool",a]}throw new Error(`Error in Cast: failed to cast ${t} to ${s}`)}function Mn(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{dtype:a}=s;if(a==="complex64"){if(r.dtype==="complex64")return tn({inputs:{x:r},backend:t});const l=Bo(t,r.shape,r.dtype),d=Mn({inputs:{x:r},backend:t,attrs:{dtype:"float32"}}),p=wt({inputs:{real:d,imag:l},backend:t});return t.disposeIntermediateTensorInfo(l),t.disposeIntermediateTensorInfo(d),p}if(r.dtype==="complex64"){const l=ms({inputs:{input:r},backend:t}),d=Mn({inputs:{x:l},backend:t,attrs:{dtype:a}});return t.disposeIntermediateTensorInfo(l),d}if(!$l(r.dtype,a)){const l=tn({inputs:{x:r},backend:t});return{dataId:l.dataId,shape:l.shape,dtype:a}}const o=t.data.get(r.dataId).values,[i,c,u]=ex(o,r.shape,r.dtype,a);return t.makeTensorInfo(i,c,u)}const Lk={kernelName:zr,backendName:"cpu",kernelFunc:Mn};function ze(n,e,t,s){return t==null?({inputs:r,backend:a})=>{const{a:o,b:i}=r,c=a;ee([o,i],n);const u=c.data.get(o.dataId).values,l=c.data.get(i.dataId).values,d=o.dtype==="string"?gn(u):u,p=o.dtype==="string"?gn(l):l,h=s||o.dtype,[f,g]=e(o.shape,i.shape,d,p,h);return c.makeTensorInfo(g,h,f)}:({inputs:r,backend:a})=>{const{a:o,b:i}=r,c=a;if(o.dtype==="complex64"||i.dtype==="complex64"){const u=Mn({inputs:{x:o},backend:c,attrs:{dtype:"complex64"}}),l=c.data.get(u.dataId),d=l.complexTensorInfos.real,p=l.complexTensorInfos.imag,h=c.data.get(d.dataId).values,f=c.data.get(p.dataId).values,g=Mn({inputs:{x:i},backend:c,attrs:{dtype:"complex64"}}),m=c.data.get(g.dataId),y=m.complexTensorInfos.real,x=m.complexTensorInfos.imag,$=c.data.get(y.dataId).values,w=c.data.get(x.dataId).values,[N,I,E]=t(o.shape,i.shape,h,f,$,w),R=c.makeTensorInfo(E,"float32",N),k=c.makeTensorInfo(E,"float32",I),T=wt({inputs:{real:R,imag:k},backend:c});return c.disposeIntermediateTensorInfo(u),c.disposeIntermediateTensorInfo(g),c.disposeIntermediateTensorInfo(R),c.disposeIntermediateTensorInfo(k),T}else{const u=c.data.get(o.dataId).values,l=c.data.get(i.dataId).values,d=s||o.dtype,[p,h]=e(o.shape,i.shape,u,l,d);return c.makeTensorInfo(h,d,p)}}}function mp(n){return(e,t,s,r,a,o)=>{const i=de(e,t),c=M(i),u=i.length,l=ne(i),d=He("float32",c),p=He("float32",c),h=hs(e,i),f=hs(t,i),g=mn(s,r),m=mn(a,o),y=e.length,x=ne(e),$=t.length,w=ne(t);if(h.length+f.length===0)for(let N=0;N<d.length;N++){const I=N%g.length,E=N%m.length,R=n(g[I*2],g[I*2+1],m[E*2],m[E*2+1]);d[N]=R.real,p[N]=R.imag}else for(let N=0;N<d.length;N++){const I=$s(N,u,l),E=I.slice(-y);h.forEach(O=>E[O]=0);const R=Wt(E,y,x),k=I.slice(-$);f.forEach(O=>k[O]=0);const T=Wt(k,$,w),v=n(g[R*2],g[R*2+1],m[T*2],m[T*2+1]);d[N]=v.real,p[N]=v.imag}return[d,p,i]}}const tx=Be(((n,e)=>n+e)),Vk=mp(((n,e,t,s)=>({real:n+t,imag:e+s}))),Gs=ze(qs,tx,Vk),Bk={kernelName:qs,backendName:"cpu",kernelFunc:Gs};function gp(n,e,t,s,r){const a=M(s),o=Ye(r,t);for(let i=0;i<n.length;i++){const c=n[i];if(c<0)throw new Error("Input x must be non-negative!");c>=r||(a>0?o[c]+=e[i]:o[c]+=1)}return o}function nx(n,e,t,s=!1){const r=n.shape[0],a=n.shape[1],o=ie([r,t],e.dtype);for(let i=0;i<r;i++)for(let c=0;c<a;c++){const u=n.get(i,c);if(u<0)throw new Error("Input x must be non-negative!");u>=t||(s?o.set(1,i,u):e.size>0?o.set(o.get(i,u)+e.get(i,c),i,u):o.set(o.get(i,u)+1,i,u))}return o}const sx=Be(((n,e)=>n&e)),Mk=ze(Wr,sx),Wk={kernelName:Wr,backendName:"cpu",kernelFunc:Mk};function nn(n){return(e,t,s)=>{const r=Pe(t,e.length);for(let a=0;a<e.length;++a)r[a]=n(e[a],s);return r}}function xe(n,e,t){const s=nn(e);return qn(n,s,t)}function qn(n,e,t){return({inputs:s,attrs:r,backend:a})=>{const{x:o}=s;ee(o,n);const i=a,c=i.data.get(o.dataId).values;let u;if(o.dtype==="string"){if(!Array.isArray(c))throw new Error("String tensor's value was not an instance of Array");u=gn(c)}else u=c;const l=t||o.dtype,d=e(u,l,r);return i.makeTensorInfo(o.shape,l,d)}}const rx=nn(n=>Math.ceil(n)),zk=qn(Ur,rx),Uk={kernelName:Ur,backendName:"cpu",kernelFunc:zk};function ax(n,e,t,s){const r=Pe(t,M(e));if(s&&t!=="string"){let a=0;n.forEach(o=>{const i=M(o.shape);r.set(o.vals,a),a+=i})}else{let a=0;n.forEach(o=>{const i=t==="string"?gn(o.vals):o.vals;let c=0;for(let u=0;u<o.shape[0];++u){const l=u*e[1]+a;for(let d=0;d<o.shape[1];++d)r[l+d]=i[c++]}a+=o.shape[1]})}return r}const ox=Be((n,e)=>n===e?1:0),ix=ze(Yr,ox,null,"bool"),Gk={kernelName:Yr,backendName:"cpu",kernelFunc:ix};const cx=nn(n=>Math.exp(n)),ux=qn(Qr,cx,"float32"),Hk={kernelName:Qr,backendName:"cpu",kernelFunc:ux};const lx=nn(n=>Math.expm1(n)),jk=qn(Zr,lx),qk={kernelName:Zr,backendName:"cpu",kernelFunc:jk};const dx=nn(n=>Math.floor(n)),Kk=qn(Jr,dx),Xk={kernelName:Jr,backendName:"cpu",kernelFunc:Kk};const px=Be((n,e)=>Math.floor(n/e)),Yk=ze(ea,px,null,"int32"),Qk={kernelName:ea,backendName:"cpu",kernelFunc:Yk};function hx(n,e,t,s,r,a,o,i,c){const u=ie([s,a],t);for(let l=0;l<s;l++){const d=[];let p=0;for(let h=0;h<r;h++){const f=n[l*r+h];p+=f*o[h],d.push(f)}if(p<0||p>=c/a)throw new Error(`Invalid indices: ${d} does not index into ${i}`);for(let h=0;h<a;h++)u.values[l*a+h]=e.get(...e.indexToLoc(p*a+h))}return u}function fx(n,e,t){const s=ie(t,n.dtype);for(let r=0;r<s.size;++r){const o=s.indexToLoc(r).slice(),i=o[0],c=o[2],u=e.locToIndex([i,c]);o[2]=e.values[u];const l=n.locToIndex(o);0<=l&&l<n.values.length&&(s.values[r]=n.values[l])}return s}const mx=Be((n,e)=>n>e?1:0),Zk=ze(ta,mx,null,"bool"),Jk={kernelName:ta,backendName:"cpu",kernelFunc:Zk};const gx=Be((n,e)=>n>=e?1:0),e2=ze(na,gx,null,"bool"),t2={kernelName:na,backendName:"cpu",kernelFunc:e2};const yx=Be((n,e)=>n<e?1:0),n2=ze(ia,yx,null,"bool"),s2={kernelName:ia,backendName:"cpu",kernelFunc:n2};const xx=Be((n,e)=>n<=e?1:0),r2=ze(ca,xx,null,"bool"),a2={kernelName:ca,backendName:"cpu",kernelFunc:r2};function bx(n,e,t){const s=(e-n)/(t-1),r=Ye(t,"float32");r[0]=n;for(let a=1;a<r.length;a++)r[a]=r[a-1]+s;return r}const wx=nn(n=>Math.log(n)),o2=qn(ua,wx),i2={kernelName:ua,backendName:"cpu",kernelFunc:o2};function $x(n,e,t,s){const r=He(s,M(t));for(let a=0;a<r.length;++a){const o=a*e;let i=n[o];for(let c=0;c<e;++c){const u=n[o+c];(Number.isNaN(u)||u>i)&&(i=u)}r[a]=i}return r}const vx=Be(((n,e)=>Math.max(n,e))),c2=ze(fa,vx),u2={kernelName:fa,backendName:"cpu",kernelFunc:c2};const Nx=Be(((n,e)=>Math.min(n,e))),l2=ze(ma,Nx),d2={kernelName:ma,backendName:"cpu",kernelFunc:l2};const yp=Be(((n,e)=>n*e)),p2=mp(((n,e,t,s)=>({real:n*t-e*s,imag:n*s+e*t}))),du=ze(ya,yp,p2),h2={kernelName:ya,backendName:"cpu",kernelFunc:du};function Cx(n,e,t){const s=xn(-1,t);return yp([],e,s,n,t)}function f2(n){const{inputs:e,backend:t}=n,{x:s}=e;ee(s,"neg");const r=t.data.get(s.dataId).values,[a,o]=Cx(r,s.shape,s.dtype);return t.makeTensorInfo(o,s.dtype,a)}const m2={kernelName:Yi,backendName:"cpu",kernelFunc:f2};const Sx=Be(((n,e)=>n!==e?1:0)),g2=ze(xa,Sx,null,"bool"),y2={kernelName:xa,backendName:"cpu",kernelFunc:g2};function xp(n,e,t,s,r){const a=e.length,o=M(e),i=ne(e),c=ne(r),u=He(t,M(r));for(let l=0;l<o;++l){const d=$s(l,a,i),p=new Array(d.length);for(let f=0;f<p.length;f++)p[f]=d[s[f]];const h=Wt(p,a,c);u[h]=n[l]}return u}function ft(n){const{inputs:e,attrs:t,backend:s}=n,{x:r}=e,{perm:a}=t;ee(r,"transpose");const o=r.shape.length,i=new Array(o);for(let d=0;d<i.length;d++)i[d]=r.shape[a[d]];const c=s.data.get(r.dataId).values,u=xp(c,r.shape,r.dtype,a,i);return{dataId:s.write(u,i,r.dtype),shape:i,dtype:r.dtype}}const x2={kernelName:Es,backendName:"cpu",kernelFunc:ft};function Ix(n,e,t,s){const[r,a]=Ze(n,s),o=pt(e,"int32"),i=Ye(M(r),o),c=M(a);for(let u=0;u<i.length;++u){const l=u*c;let d=1;for(let p=0;p<c;++p)d*=t[l+p];i[u]=d}return{outVals:i,outShape:r,outDtype:o}}function b2(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,keepDims:o}=s;ee(r,"prod");const i=r.shape.length,c=fe(a,r.shape),u=Le(c,i);let l=c,d=r;const p=[];u!=null&&(d=ft({inputs:{x:r},backend:t,attrs:{perm:u}}),p.push(d),l=Ve(l.length,i));const h=t.data.get(d.dataId).values,{outVals:f,outShape:g,outDtype:m}=Ix(d.shape,d.dtype,h,l);let y=g;return o&&(y=We(g,c)),p.forEach(x=>t.disposeIntermediateTensorInfo(x)),t.makeTensorInfo(y,m,f)}const w2={kernelName:ac,backendName:"cpu",kernelFunc:b2};function $2(n,e,t){n.forEach((s,r)=>{if(s<0||s>=t){const a=$s(r,e.length,ne(e)).join(",");throw new Error(`indices[${a}] = ${s} is not in [0, ${t})`)}})}function v2(n,e){for(let t=0;t<n.length;++t){const s=n[t],r=t===n.length-1?e:n[t+1].length;if(s.length===0)throw new Error("Ragged splits may not be empty");if(s[0]<0)throw new Error("Ragged splits must be non-negative");if(s[s.length-1]>r)throw new Error("Ragged splits must not point past values");for(let a=1;a<s.length;++a)if(s[a-1]>s[a])throw new Error("Ragged splits must be sorted in ascending order")}}function N2(n,e,t,s){const r=[];let a=0;const o=e.length-1+t.length,i=new Array(o).fill(null).map(()=>[0]);v2(t,s);let c=1;for(let u=0;u<e.length-1;++u){c*=e[u];const l=e[u+1];for(let d=1;d<c+1;++d)i[u].push(d*l)}for(let u=0;u<n.length;++u){let l=n[u],d=n[u]+1;for(let p=0;p<t.length;++p){const h=t[p],f=p+e.length-1;if(f>=0){const g=i[f],m=g[g.length-1]-h[l];for(let y=l;y<d;++y)i[f].push(h[y+1]+m)}l=h[l],d=h[d]}d!==l&&(r.push([l,d]),a+=d-l)}return{outSplits:i,valueSlices:r,numValues:a}}function C2(n){const e=[];for(let t=0;t<n.length;++t){const s=n[t].length,r=Pe("int32",s);e.push(r),n[t].forEach((a,o)=>r[o]=a)}return e}function ch(n,e){const t=n.slice(0,e);for(;t.length<e;)t.push(1);for(let s=e;s<n.length;s++)t[e-1]*=n[s];return t}function S2(n,e,t,s,r,a){const o=ch(e,2)[1],i=ch(a,2)[1];let c=0;for(const u of t)for(let l=u[0];l<u[1];++l){for(let d=0;d<s;++d)r[c*i+d]=n[l*o+d];++c}}function I2(n,e,t,s,r){const a=e.slice();a[0]=r;const o=Pe(t,M(a)),i=n.length,c=i===0?0:i/e[0];return S2(n,e,s,c,o,a),[o,a]}function Tx(n,e,t,s,r,a,o,i){if(n.length===0)throw new Error("paramsNestedSplits must be non empty");if(e[0].length===0)throw new Error("Split tensors must not be scalars");const c=e[0][0]-1;if($2(a,o,c),s.length===0)throw new Error("params.rank must be nonzero");const u=s[0],{outSplits:l,valueSlices:d,numValues:p}=N2(a,o,n,u),h=C2(l),f=I2(t,s,r,d,p);return[h,f[0],f[1]]}const uh=2147483647;function kx(n,e,t,s,r,a,o){if(e.length>1)throw new Error("starts must be a scalar or vector");if(r.length>1)throw new Error("limits must be a scalar or vector");if(o.length>1)throw new Error("deltas must be a scalar or vector");const i=e.length===0,c=r.length===0,u=o.length===0,l=[];i||l.push(e[0]),c||l.push(r[0]),u||l.push(o[0]);for(let m=1;m<l.length;++m)if(l[m]!==l[m-1])throw new Error("starts, limits, and deltas must have the same shape");const d=l.length===0?1:l[0],p=Pe("int32",d+1);p[0]=0;for(let m=0;m<d;++m){const y=i?n[0]:n[m],x=c?s[0]:s[m],$=u?a[0]:a[m];if($===0)throw new Error("Requires delta != 0");let w;if($>0&&x<y||$<0&&x>y)w=0;else if(w=Math.ceil(Math.abs((x-y)/$)),w>uh)throw new Error(`Requires ((limit - start) / delta) <= ${uh}`);p[m+1]=p[m]+w}const h=p[d],f=Pe(t,h);let g=0;for(let m=0;m<d;++m){const y=p[m+1]-p[m];let x=i?n[0]:n[m];const $=u?a[0]:a[m];for(let w=0;w<y;++w)f[g++]=x,x+=$}return[p,f]}var Et=Bt;class Mo{constructor(e,t,s,r,a,o,i,c,u,l){this.shape=e,this.shapeShape=t,this.values=s,this.valuesShape=r,this.valuesDType=a,this.defaultValue=o,this.defaultValueShape=i,this.rowPartitionValues=c,this.rowPartitionValuesShapes=u,this.rowPartitionTypes=xy(l),this.raggedRank=by(this.rowPartitionTypes)}getRowPartitionTypeByDimension(e){return this.rowPartitionTypes[0]===Et.FIRST_DIM_SIZE?this.rowPartitionTypes[e+1]:this.rowPartitionTypes[e]}getRowPartitionTensor(e){return this.rowPartitionTypes[0]===Et.FIRST_DIM_SIZE?this.rowPartitionValues[e+1]:this.rowPartitionValues[e]}getMaxWidth(e){const t=this.getRowPartitionTensor(e-1);switch(this.getRowPartitionTypeByDimension(e-1)){case Et.VALUE_ROWIDS:return Mo.getMaxWidthValueRowID(t);case Et.ROW_SPLITS:return Mo.getMaxWidthRowSplit(t);default:throw new Error(`Cannot handle partition type ${Et[this.getRowPartitionTypeByDimension(e-1)]}`)}}static getMaxWidthRowSplit(e){const t=e.length;if(t===0||t===1)return 0;let s=0;for(let r=0;r<t-1;++r){const a=e[r+1]-e[r];a>s&&(s=a)}return s}static getMaxWidthValueRowID(e){const t=e.length;if(t===0)return 0;let s=0,r=e[0],a=0;for(let o=1;o<t;++o){const i=e[o];i!==r&&(r=i,a=Math.max(o-s,a),s=o)}return Math.max(t-s,a)}tensorShapeFromTensor(e,t,s=!0){if(t.length===0){if(e[0]===-1)return[];throw new Error("The only valid scalar shape tensor is the fully unknown shape specified as -1.")}return dh(e,s)}calculateOutputSize(e){const t=this.valuesShape,s=this.defaultValueShape;wy(s,t);const r=this.tensorShapeFromTensor(this.shape,this.shapeShape),o=yy(this.raggedRank,r,t);o[0]<0&&(o[0]=e);for(let i=1;i<=this.raggedRank;++i)o[i]<0&&(o[i]=this.getMaxWidth(i));return o}calculateFirstParentOutputIndex(e,t,s){const r=Math.min(e,s),a=[];let o=0;for(let i=0;i<r;++i,o+=t)a.push(o);for(let i=r;i<e;++i)a.push(-1);return S(a.length===e,()=>"Final length of result must be equal to firstDimension."),a}calculateOutputIndexRowSplit(e,t,s,r){const a=e.length,o=[];for(let i=0;i<a-1;++i){const c=e[i+1]-e[i];let u=Math.min(r,c),l=t[i];l===-1&&(u=0);for(let d=0;d<u;++d)o.push(l),l+=s;for(let d=0;d<c-u;++d)o.push(-1)}if(a>0&&o.length!==e[a-1])throw new Error("Invalid row split size.");return o}calculateOutputIndexValueRowID(e,t,s,r){const a=e.length,o=[];if(a===0)return[];let i=0,c=e[0];if(c>=t.length)throw new Error(`Got currentValueRowId=${c}, which is not less than ${t.length}`);let u=t[c];o.push(u);for(let l=1;l<a;++l){const d=e[l];if(d===c)u>=0&&(++i,i<r?u+=s:u=-1);else{if(i=0,c=d,d>=t.length)throw new Error(`Got nextValueRowId=${d} which is not less than ${t.length}`);u=t[d]}o.push(u)}if(o.length!==e.length)throw new Error("Invalid row ids.");return o}calculateOutputIndex(e,t,s,r){const a=this.getRowPartitionTensor(e),o=this.getRowPartitionTypeByDimension(e);switch(o){case Et.VALUE_ROWIDS:return this.calculateOutputIndexValueRowID(a,t,s,r);case Et.ROW_SPLITS:if(a.length-1>t.length)throw new Error(`Row partition size is greater than output size: ${a.length-1} > ${t.length}`);return this.calculateOutputIndexRowSplit(a,t,s,r);default:throw new Error(`Unsupported partition type: ${Et[o]}`)}}getFirstDimensionSize(){const e=this.rowPartitionValues[0];if(this.rowPartitionTypes.length===0)throw new Error("No row_partition_types given.");const t=this.rowPartitionTypes[0];switch(t){case Et.FIRST_DIM_SIZE:return e[0];case Et.VALUE_ROWIDS:throw new Error("Cannot handle VALUE_ROWIDS in first dimension.");case Et.ROW_SPLITS:return this.rowPartitionValuesShapes[0][0]-1;default:throw new Error(`Cannot handle type ${Et[t]}`)}}compute(){if(this.rowPartitionValues[0].length<=0)throw new Error("Invalid first partition input. Tensor requires at least one element.");const t=this.getFirstDimensionSize(),s=this.calculateOutputSize(t),r=new Array(this.raggedRank+1);r[r.length-1]=1;for(let c=r.length-2;c>=0;--c)r[c]=r[c+1]*s[c+1];const a=dh(s,!1),o=Pe(this.valuesDType,M(a));if(r[0]*s[0]>0){let c=this.calculateFirstParentOutputIndex(t,r[0],s[0]);for(let u=1;u<=this.raggedRank;++u)c=this.calculateOutputIndex(u-1,c,r[u],s[u]);this.setOutput(this.raggedRank,c,o,a)}return[a,o]}setOutput(e,t,s,r){if(s.length===0)return;const a=this.values,o=s;let i=r.slice();i=i.slice(e+1);const c=M(i),u=t.length;let l=this.defaultValue;if(l.length!==c&&l.length!==1){const f=this.defaultValueShape;me(()=>{const g=G(l,f);l=As(g,i).dataSync()})}let d=0,p=0,h=0;for(let f=0;f<=u;++f){let g=f<u?t[f]:-1;if(g===h){++h;continue}if(p<h){const m=a.subarray(d*c),y=o.subarray(p*c),x=(h-p)*c;lh(y,m,x)}if(f>=u){const m=s.length;g=Math.floor(m/c)}if(g>h)if(this.defaultValue.length===1)o.subarray(h*c,g*c).fill(this.defaultValue[0]),h=g;else for(;g>h;){const m=o.slice(h*c);lh(m,l,c),++h}g<0?(d=f+1,p=h):(d=f,p=h,h=p+1)}}}function lh(n,e,t){for(let s=0;s<t;s++)n[s]=e[s]}function dh(n,e){const t=[];for(let s of n){if(s<0){if(!e)throw new Error(`Dimension ${s} must be >= 0`);if(s<-1)throw new Error(`Dimension ${s} must be >= -1`);s=-1}t.push(s)}return t}function Ex(n,e,t,s,r,a,o,i,c,u){return new Mo(n,e,t,s,r,a,o,i,c,u).compute()}function Rx(n,e,t,s){const r=n===e,a=n<e&&t<0,o=e<n&&t>1;if(r||a||o)return Ye(0,s);const i=Math.abs(Math.ceil((e-n)/t)),c=Ye(i,s);e<n&&t===1&&(t=-1),c[0]=n;for(let u=1;u<c.length;u++)c[u]=c[u-1]+t;return c}const _x=nn(n=>1/Math.sqrt(n)),T2=qn(Ca,_x),k2={kernelName:Ca,backendName:"cpu",kernelFunc:T2};function rs(n,e,t,s,r,a,o,i,c,u){const l=[s/r,r],d=n.values,p=e.values;if(s===0)return ie(t,e.dtype);const h=c instanceof Me?c:ie(l,e.dtype);typeof c=="string"||typeof c=="number"?h.values.fill(c):typeof c=="boolean"&&h.values.fill(+c);for(let f=0;f<a;f++){const g=[];let m=0;for(let y=0;y<o;y++){const x=d[f*o+y];g.push(x),m+=x*i[y]}if(m<0||m>=s/r)throw new Error(`Invalid indices: ${g} does not index into ${t}`);for(let y=0;y<r;y++)u?h.values[m*r+y]+=p[f*r+y]:h.values[m*r+y]=e.rank===0?p[0]:p[f*r+y]}return h}const E2=nn(n=>1/(1+Math.exp(-n))),Ax=xe(Ea,n=>1/(1+Math.exp(-n))),R2={kernelName:Ea,backendName:"cpu",kernelFunc:Ax};function Ox(n,e,t,s,r){const a=Md(s,e,t),o=M(t),i=ne(s);if(a){const d=Wd(e,i);return r==="string"?n.slice(d,d+o):n.subarray(d,d+o)}const c=r==="string"?gn(n):n,u=ie(s,r,c),l=ie(t,r);for(let d=0;d<l.size;++d){const p=l.indexToLoc(d),h=p.map((f,g)=>f+e[g]);l.set(u.get(...h),...p)}return r==="string"?My(l.values):l.values}function gs(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{begin:a,size:o}=s;ee(r,"slice");const[i,c]=zd(r,a,o);Vd(r,i,c);const u=t.data.get(r.dataId).values,l=Ox(u,i,c,r.shape,r.dtype);return t.makeTensorInfo(c,r.dtype,l)}const _2={kernelName:bc,backendName:"cpu",kernelFunc:gs};function Dx(n,e,t,s,r,a,o){const i=e[0],c=a[0],u=new Array(c),l=new Array(i),d=e[1];if(c===0){if(i!==0)throw new Error(Ty(i));const m=Pe(t,0),y=Pe(r,0);return[m,[0,d],y,u,l]}let p=!0,h=0;const f=new Array(c).fill(0);for(let m=0;m<i;++m){const y=n[m*d];if(y<0)throw new Error(ky(m,y));if(y>=c)throw new Error(Ey(m,y,c));++f[y],p=p&&y>=h,h=y}let g=!0;for(let m=0;m<c;++m){const y=f[m]===0;u[m]=y,g=g&&!y,f[m]=Math.max(f[m],1),m>0&&(f[m]+=f[m-1])}if(g&&p){const m=n,y=s;for(let x=0;x<i;++x)l[x]=x;return[m,[i,d],y,u,l]}else{const m=f[c-1],y=Pe(t,m*d),x=Pe(r,m),$=new Array(c).fill(0);for(let w=0;w<i;++w){const N=n[w*d],I=$[N],E=(N===0?0:f[N-1])+I;$[N]++;for(let R=0;R<d;++R)y[E*d+R]=n[w*d+R];x[E]=s[w],l[w]=E}for(let w=0;w<c;++w)if($[w]===0){const I=w===0?0:f[w-1];y[I*d+0]=w;for(let E=1;E<d;++E)y[I*d+E]=0;x[I]=o}return[y,[m,d],x,u,l]}}function Fx(n,e,t,s,r){const a=M(s),o=e[0],i=r.length,c=[];let u=1,l=-1;for(let m=0;m<i;++m){const y=r[m];if(y===-1){if(l!==-1)throw new Error(Ry(l,m));l=m,c.push(1)}else{if(y<0)throw new Error(_y(m,y));u*=y,c.push(y)}}if(l!==-1){if(u<=0)throw new Error(Ay());const m=Math.trunc(a/u);if(u*m!==a)throw new Error(Oy(s,c));c[l]=m}if(M(c)!==a)throw new Error(Dy(s,c));const p=s.length,h=[];if(p>0){h[p-1]=1;for(let m=p-2;m>=0;--m)h[m]=h[m+1]*s[m+1]}const f=[];if(i>0){f[i-1]=1;for(let m=i-2;m>=0;--m)f[m]=f[m+1]*c[m+1]}const g=Pe(t,o*i);for(let m=0;m<o;++m){let y=0;for(let x=0;x<p;++x)y+=n[m*p+x]*h[x];for(let x=0;x<i;++x)g[m*i+x]=Math.trunc(y/f[x]),y%=f[x]}return[g,[o,i],c]}function bp(n,e,t,s,r,a=!1,o=0){const i=s.length,c=[e[0],n.length/e[0]],u=c[1],d=i>0?r[i-1]+1:0;if(d<0)throw new Error(el());const p=e.slice();p[0]=d;const h=p.reduce(($,w)=>$*w,1),f=Pe(t,h);if(i===0)return d>0&&f.fill(o),[f,p];if(d<=0)throw new Error(el());let g=0,m=1,y=0,x=r[g];for(;;){let $=0;if(m<i){if($=r[m],x===$){++m;continue}if(x>=$)throw new Error(Fy())}if(x<0||x>=d)throw new Error(Py(x,d));x>y&&f.fill(o,y*u,x*u);for(let w=g;w<m;++w){const N=s[w];if(N<0||N>=c[0])throw new Error(Ly(w,s[w],c[0]));for(let I=0;I<u;I++)f[x*u+I]+=n[N*u+I]}if(a)for(let w=0;w<u;w++)f[x*u+w]/=m-g;if(g=m,++m,y=x+1,x=$,m>i)break}return y<d&&f.fill(o,y*u,d*u),[f,p]}const A2=nn(n=>Math.sqrt(n)),O2=xe(_a,n=>Math.sqrt(n)),D2={kernelName:_a,backendName:"cpu",kernelFunc:O2};const Px=Be(((n,e)=>{const t=n-e;return t*t})),F2=ze(Aa,Px),P2={kernelName:Aa,backendName:"cpu",kernelFunc:F2};const Lx=nn((n,e)=>{const{pattern:t,replaceGlobal:s,rewrite:r}=e;return n.replace(new RegExp(t,s?"g":""),r)}),L2=qn(Oa,Lx),V2={kernelName:Oa,backendName:"cpu",kernelFunc:L2};function Vx(n,e,t,s){const r=ie(n,e.dtype);for(let a=0;a<r.size;a++){const o=r.indexToLoc(a),i=new Array(o.length);for(let c=0;c<i.length;c++)i[c]=o[c]*t[c]+s[c];r.set(e.get(...i),...o)}return r}class B2{constructor(e,t,s,r,a,o){this.separator=Kt(e),this.nGramWidths=t,this.leftPad=Kt(s),this.rightPad=Kt(r),this.padWidth=a,this.preserveShort=o}getPadWidth(e){return Math.min(this.padWidth<0?e-1:this.padWidth,e-1)}getNumNGrams(e,t){const s=this.getPadWidth(t);return Math.max(0,e+2*s-t+1)}createNGrams(e,t,s,r,a,o){for(let i=0;i<a;++i){const c=this.getPadWidth(o),u=Math.max(0,c-i),l=Math.max(0,c-(a-(i+1))),d=o-(u+l),p=t+(u>0?0:i-c);let h=0;h+=u*this.leftPad.length;for(let x=0;x<d;++x)h+=e[p+x].length;h+=l*this.rightPad.length;const f=u+l+d-1;h+=f*this.separator.length,s[r+i]=new Uint8Array(h);const g=s[r+i];let m=0;const y=x=>x.forEach($=>g[m++]=$);for(let x=0;x<u;++x)y(this.leftPad),y(this.separator);for(let x=0;x<d-1;++x)y(e[p+x]),y(this.separator);if(d>0){y(e[p+d-1]);for(let x=0;x<l;++x)y(this.separator),y(this.rightPad)}else{for(let x=0;x<l-1;++x)y(this.rightPad),y(this.separator);y(this.rightPad)}}}compute(e,t){const s=e.length,r=t.length;if(r>0){let c=t[0];if(c!==0)throw new Error(`First split value must be 0, got ${c}`);for(let u=1;u<r;++u){let l=t[u]>=c;if(l=l&&t[u]<=s,!l)throw new Error(`Invalid split value ${t[u]}, must be in [${c}, ${s}]`);c=t[u]}if(c!==s)throw new Error(`Last split value must be data size. Expected ${s}, got ${c}`)}const a=r-1,o=Pe("int32",r);if(s===0||r===0){const c=new Array(s);for(let u=0;u<=a;++u)o[u]=0;return[c,o]}o[0]=0;for(let c=1;c<=a;++c){const u=t[c]-t[c-1];let l=0;this.nGramWidths.forEach(d=>{l+=this.getNumNGrams(u,d)}),this.preserveShort&&u>0&&l===0&&(l=1),o[c]=o[c-1]+l}const i=new Array(o[a]);for(let c=0;c<a;++c){const u=t[c];let l=o[c];if(this.nGramWidths.forEach(d=>{const p=t[c+1]-t[c],h=this.getNumNGrams(p,d);this.createNGrams(e,u,i,l,h,d),l+=h}),this.preserveShort&&l===o[c]){const d=t[c+1]-t[c];if(d===0)continue;const p=d+2*this.padWidth;this.createNGrams(e,u,i,l,1,p)}}return[i,o]}}function Bx(n,e,t,s,r,a,o,i){return new B2(t,s,r,a,o,i).compute(n,e)}function M2(n,e,t,s){if(!n.length)return;if(e.length===0){for(let a=0;a<n.length;++a)s.push(n.subarray(a,a+1));return}if(e.length===1){const a=e[0];let o=n.indexOf(a);for(;o!==-1;){const i=n.subarray(0,o);(!t||i.length!==0)&&s.push(i),n=n.subarray(o+1),o=n.indexOf(a)}(!t||n.length!==0)&&s.push(n);return}let r=0;for(let a=0;a<n.length+1;a++)if(a===n.length||e.indexOf(n[a])!==-1){const o=n.subarray(r,a);(!t||o.length!==0)&&s.push(o),r=a+1}}function Mx(n,e,t){const s=n.length,r=[];let a=0,o=0;const i=new Array(s);for(let p=0;p<s;++p){const h=r.length;M2(n[p],e,t,r);const f=r.length-h;i[p]=f,a+=f,o=Math.max(o,f)}const c=Pe("int32",a*2),u=new Array(a),l=[s,o];let d=0;for(let p=0;p<s;++p)for(let h=0;h<i[p];++h)c[d*2]=p,c[d*2+1]=h,u[d]=r[d],++d;return[c,u,l]}function Wx(n,e){const t=Pe("int32",n.length);for(let s=0;s<n.length;++s)t[s]=lf(n[s]).modulo(e).getLowBitsUnsigned();return t}const zx=Be(((n,e)=>n-e)),W2=mp(((n,e,t,s)=>({real:n-t,imag:e-s}))),wp=ze(Da,zx,W2),z2={kernelName:Da,backendName:"cpu",kernelFunc:wp};function Ux(n,e){const t=new Array(n.rank);for(let r=0;r<t.length;r++)t[r]=n.shape[r]*e[r];const s=ie(t,n.dtype);for(let r=0;r<s.values.length;++r){const a=s.indexToLoc(r),o=new Array(n.rank);for(let c=0;c<o.length;c++)o[c]=a[c]%n.shape[c];const i=n.locToIndex(o);s.values[r]=n.values[i]}return s}const lr=(n,e)=>{const t=e.value-n.value;return t===0?n.index-e.index:t};function Gx(n,e,t=0,s=n.length-1){for(;s>t;){if(s-t>600){const i=s-t+1,c=e-t+1,u=Math.log(i),l=.5*Math.exp(2*u/3),d=.5*Math.sqrt(u*l*(i-l)/i)*Math.sign(c-i/2),p=Math.max(t,Math.floor(e-c*l/i+d)),h=Math.min(s,Math.floor(e+(i-c)*l/i+d));Gx(n,e,p,h)}const r=n[e];let a=t,o=s;for(un(n,t,e),lr(n[s],r)>0&&un(n,t,s);a<o;){for(un(n,a,o),a++,o--;lr(n[a],r)<0;)a=a+1;for(;lr(n[o],r)>0;)o=o-1}lr(n[t],r)===0?un(n,t,o):(o=o+1,un(n,o,s)),o<=e&&(t=o+1),e<=o&&(s=o-1)}}function Hx(n,e,t,s,r){const a=e[e.length-1],[o,i]=[n.length/a,a],c=He(t,o*s),u=He("int32",o*s);for(let d=0;d<o;d++){const p=d*i,h=n.subarray(p,p+i);let f=new Array(h.length);h.forEach((x,$)=>f[$]={value:x,index:$}),s<f.length&&(Gx(f,s),f=f.slice(0,s)),r&&f.sort(lr);const g=d*s,m=c.subarray(g,g+s),y=u.subarray(g,g+s);for(let x=0;x<s;x++)m[x]=f[x].value,y[x]=f[x].index}const l=e.slice();return l[l.length-1]=s,[ie(l,t,c),ie(l,"int32",u)]}function jx(n,e,t,s){const r=fe(e,t)[0],a=[1,t[0],1];for(let f=0;f<r;f++)a[0]*=t[f];a[1]=t[r];for(let f=r+1;f<t.length;f++)a[2]*=t[f];const o=new Map,i=new Int32Array(t[r]),c=new Me(a,s,n),u=[],l=a[0]===1&&a[2]===1;for(let f=0;f<t[r];f++){let g;if(l)g=n[f].toString();else{const y=[];for(let x=0;x<a[0];x++)for(let $=0;$<a[2];$++)y.push(c.get(x,f,$));g=y.join(",")}const m=o.get(g);if(m!=null)i[f]=m;else{const y=o.size;o.set(g,y),i[f]=y,u.push(f)}}const d=a.slice();d[1]=o.size;const p=new Me(d,s);u.forEach((f,g)=>{for(let m=0;m<a[0];m++)for(let y=0;y<a[2];y++)p.set(c.get(m,f,y),m,g,y)});const h=t.slice();return h[r]=d[1],{outputValues:p.values,outputShape:h,indices:i}}const U2=Object.freeze(Object.defineProperty({__proto__:null,addImpl:tx,bincountImpl:gp,bincountReduceImpl:nx,bitwiseAndImpl:sx,castImpl:ex,ceilImpl:rx,concatImpl:ax,equalImpl:ox,expImpl:cx,expm1Impl:lx,floorDivImpl:px,floorImpl:dx,gatherNdImpl:hx,gatherV2Impl:fx,greaterEqualImpl:gx,greaterImpl:mx,lessEqualImpl:xx,lessImpl:yx,linSpaceImpl:bx,logImpl:wx,maxImpl:$x,maximumImpl:vx,minimumImpl:Nx,multiplyImpl:yp,negImpl:Cx,notEqualImpl:Sx,prodImpl:Ix,raggedGatherImpl:Tx,raggedRangeImpl:kx,raggedTensorToTensorImpl:Ex,rangeImpl:Rx,rsqrtImpl:_x,scatterImpl:rs,sigmoidImpl:E2,simpleAbsImpl:Jy,sliceImpl:Ox,sparseFillEmptyRowsImpl:Dx,sparseReshapeImpl:Fx,sparseSegmentReductionImpl:bp,sqrtImpl:A2,squaredDifferenceImpl:Px,staticRegexReplaceImpl:Lx,stridedSliceImpl:Vx,stringNGramsImpl:Bx,stringSplitImpl:Mx,stringToHashBucketFastImpl:Wx,subImpl:zx,tileImpl:Ux,topKImpl:Hx,transposeImpl:xp,uniqueImpl:jx},Symbol.toStringTag,{value:"Module"}));const{addImpl:G2,bincountImpl:qx,bincountReduceImpl:H2,bitwiseAndImpl:j2,castImpl:q2,ceilImpl:K2,concatImpl:X2,equalImpl:Y2,expImpl:Q2,expm1Impl:Z2,floorImpl:J2,gatherNdImpl:eE,gatherV2Impl:tE,greaterImpl:nE,greaterEqualImpl:sE,lessImpl:rE,lessEqualImpl:aE,linSpaceImpl:oE,logImpl:iE,maxImpl:cE,maximumImpl:uE,minimumImpl:lE,multiplyImpl:dE,negImpl:pE,notEqualImpl:hE,prodImpl:fE,raggedGatherImpl:mE,raggedRangeImpl:gE,raggedTensorToTensorImpl:yE,rangeImpl:xE,rsqrtImpl:bE,scatterImpl:wE,sigmoidImpl:$E,simpleAbsImpl:Kx,sliceImpl:vE,sparseFillEmptyRowsImpl:NE,sparseReshapeImpl:CE,sparseSegmentReductionImpl:Xx,sqrtImpl:SE,staticRegexReplaceImpl:IE,stridedSliceImpl:TE,stringNGramsImpl:kE,stringSplitImpl:EE,stringToHashBucketFastImpl:RE,subImpl:_E,tileImpl:AE,topKImpl:OE,transposeImpl:$p,uniqueImpl:DE}=U2;function Yx(n,e){return["x","y","z","w","u","v"].slice(0,e).map(t=>`${n}.${t}`)}function ct(n,e){return e===1?[n]:Yx(n,e)}function FE(n,e){if(n===1)return"rc";let t="";for(let s=0;s<n;s++)t+=e[s],s<n-1&&(t+=",");return t}class PE{constructor(e){if(this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.outputShape=e,this.rank=e.length,this.enableShapeUniforms=rt(this.outputShape.length),this.rank===0)this.userCode=`
        void main() {
          setOutput(vec4(getA(), 0., 0., 0.));
        }
      `;else{const t=ct("rc",this.rank),s=$e(this.rank),r=this.getOutOfBoundsCondition(t),a=this.getSetup(t),o=this.getOutput(t);this.userCode=`
        void main() {
          ${s} rc = getOutputCoords();

          if(${r}) {
            setOutput(vec4(0));
          } else {
            ${a}

            setOutput(vec4(${o}));
          }
        }
      `}}getSourceCoordsArr(e){const t=[];for(let s=0;s<=1;s++)for(let r=0;r<=1;r++){let a=`${s===0?"r":"rp1"}, ${r===0?"c":"cp1"}`;for(let o=2;o<this.rank;o++)a=`${e[e.length-1-o]},`+a;t.push(a)}return t}getOutOfBoundsCondition(e){if(this.rank===1)return`rc > ${this.enableShapeUniforms?"outShape":this.outputShape[0]}`;let t="";for(let s=this.rank-2;s<this.rank;s++)t+=`${e[s]} >= ${this.enableShapeUniforms?`outShape[${s}]`:this.outputShape[s]}`,s<this.rank-1&&(t+="||");return t}getSetup(e){if(this.rank===1)return"";const t=e.slice(-2),s=this.enableShapeUniforms?`outShape[${this.rank} - 1]`:this.outputShape[this.rank-1],r=this.enableShapeUniforms?`outShape[${this.rank} - 2]`:this.outputShape[this.rank-2];return`
      int r = ${t[0]};
      int c = ${t[1]};
      int rp1 = r + 1;
      int cp1 = c + 1;

      bool cEdge = cp1 >= ${s};
      bool rEdge = rp1 >= ${r};
    `}getOutput(e){const t=this.getSourceCoordsArr(e);return this.rank===1?`getA(rc), (rc + 1 >= ${this.enableShapeUniforms?"outShape":this.outputShape[0]} ? 0. : getA(rc + 1)), 0, 0`:`getA(${t[0]}),
            cEdge ? 0. : getA(${t[1]}),
            rEdge ? 0. : getA(${t[2]}),
            rEdge || cEdge ? 0. : getA(${t[3]})`}}class Qx{constructor(e,t){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"inputShape",type:"ivec3"}],this.outputShape=e,this.enableShapeUniforms=rt(this.outputShape.length);let s="";for(let r=0;r<4;r++){let a="thisRC = rc;";r%2===1&&(a+="thisRC.z += 1;"),r>1&&(a+="thisRC.y += 1;"),s+=`
        ${a}
        ${r>0?"if(thisRC.y < rows && thisRC.z < cols){":""}
          int flatIndex = getFlatIndex(thisRC);

          ivec3 inputRC = inputCoordsFromReshapedOutCoords(flatIndex);
          vec2 inputRCInnerDims = vec2(float(inputRC.y),float(inputRC.z));

          result[${r}] =
            getChannel(getA(inputRC.x, inputRC.y, inputRC.z), inputRCInnerDims);
        ${r>0?"}":""}
      `}this.userCode=`
      ${LE(t,this.enableShapeUniforms)}
      ${this.enableShapeUniforms?hp():pp(e)}

      void main() {
        ivec3 rc = getOutputCoords();

        vec4 result = vec4(0.);

        ivec3 thisRC;
        int rows = ${this.enableShapeUniforms?"outShape[1]":e[1]};
        int cols = ${this.enableShapeUniforms?"outShape[2]":e[2]};

        ${s}

        setOutput(result);
      }
    `}}function LE(n,e){return`
    ivec3 inputCoordsFromReshapedOutCoords(int index) {
      ${e?NT(["r","c","d"],"inputShape"):vs(["r","c","d"],n)}
      return ivec3(r, c, d);
    }
  `}class VE{constructor(e){this.gpgpu=e,this.numUsedTextures=0,this.numFreeTextures=0,this._numBytesAllocated=0,this._numBytesFree=0,this.freeTextures={},this.usedTextures={},this.logEnabled=!1}acquireTexture(e,t,s){const r=hh(t,s),a=fh(e,r,s);a in this.freeTextures||(this.freeTextures[a]=[]),a in this.usedTextures||(this.usedTextures[a]=[]);const o=ph(e,r,this.gpgpu.gl,this.gpgpu.textureConfig,s);if(this.freeTextures[a].length>0){this.numFreeTextures--,this.numUsedTextures++,this._numBytesFree-=o,this.log();const c=this.freeTextures[a].pop();return this.usedTextures[a].push(c),c}let i;return r===Ke.PACKED_2X2_FLOAT32?i=this.gpgpu.createPackedMatrixTexture(e[0],e[1]):r===Ke.PACKED_2X2_FLOAT16?i=this.gpgpu.createFloat16PackedMatrixTexture(e[0],e[1]):r===Ke.UNPACKED_FLOAT32?i=this.gpgpu.createFloat32MatrixTexture(e[0],e[1]):r===Ke.UNPACKED_FLOAT16?i=this.gpgpu.createFloat16MatrixTexture(e[0],e[1]):r===Ke.PACKED_4X1_UNSIGNED_BYTE&&(i=this.gpgpu.createUnsignedBytesMatrixTexture(e[0],e[1])),this.usedTextures[a].push(i),this.numUsedTextures++,this._numBytesAllocated+=o,this.log(),i}releaseTexture(e,t,s,r){if(this.freeTextures==null)return;const a=hh(s,r),o=fh(t,a,r);o in this.freeTextures||(this.freeTextures[o]=[]);const i=ph(t,a,this.gpgpu.gl,this.gpgpu.textureConfig,r),c=L().getNumber("WEBGL_DELETE_TEXTURE_THRESHOLD");c!==-1&&this._numBytesAllocated>c?(this.gpgpu.deleteMatrixTexture(e.texture),this._numBytesAllocated-=i):(this.freeTextures[o].push(e),this.numFreeTextures++,this._numBytesFree+=i),this.numUsedTextures--;const u=this.usedTextures[o],l=u&&u.indexOf(e);if(l==null||l<0)throw new Error("Cannot release a texture that was never provided by this texture manager");u[l]=u[u.length-1],u.pop(),this.log()}log(){if(!this.logEnabled)return;const e=this.numFreeTextures+this.numUsedTextures;console.log("Free/Used",`${this.numFreeTextures} / ${this.numUsedTextures}`,`(${e})`);const t=this._numBytesFree/this._numBytesAllocated;console.log(`Bytes allocated: ${this._numBytesAllocated}`),console.log(`Bytes unused: ${this._numBytesFree} (${Math.round(100*t)}%)`)}get numBytesAllocated(){return this._numBytesAllocated}get numBytesFree(){return this._numBytesFree}getNumUsedTextures(){return this.numUsedTextures}getNumFreeTextures(){return this.numFreeTextures}dispose(){if(this.freeTextures!=null){for(const e in this.freeTextures)this.freeTextures[e].forEach(t=>{this.gpgpu.deleteMatrixTexture(t.texture)});for(const e in this.usedTextures)this.usedTextures[e].forEach(t=>{this.gpgpu.deleteMatrixTexture(t.texture)});this.freeTextures=null,this.usedTextures=null,this.numUsedTextures=0,this.numFreeTextures=0,this._numBytesAllocated=0,this._numBytesFree=0}}}function BE(n,e){const t=n;if(e===t.R32F)return 4;if(e===t.R16F)return 2;if(e===t.RGBA32F)return 16;if(e===n.RGBA)return 16;if(e===t.RGBA16F)return 8;if(e===t.RGBA8)return 4;throw new Error(`Unknown internal format ${e}`)}function ph(n,e,t,s,r){const a=ME(e,s);let o;if(r){const[c,u]=Qs(n[0],n[1]);o=c*u}else{const[c,u]=Za(n[0],n[1]);o=c*u}const i=BE(t,a);return o*i}function ME(n,e){switch(n){case Ke.PACKED_2X2_FLOAT32:return Qy(e);case Ke.PACKED_2X2_FLOAT16:return Zy(e);case Ke.UNPACKED_FLOAT32:return Ky(e);case Ke.UNPACKED_FLOAT16:return Xy(e);case Ke.PACKED_4X1_UNSIGNED_BYTE:return Yy(e);default:throw new Error(`Unknown physical texture type ${n}`)}}function WE(n){return L().getBool("WEBGL_RENDER_FLOAT32_ENABLED")?n?Ke.PACKED_2X2_FLOAT32:Ke.UNPACKED_FLOAT32:n?Ke.PACKED_2X2_FLOAT16:Ke.UNPACKED_FLOAT16}function hh(n,e){if(n===Tt.UPLOAD)return Ke.PACKED_2X2_FLOAT32;if(n===Tt.RENDER||n==null)return WE(e);if(n===Tt.DOWNLOAD||n===Tt.PIXELS)return Ke.PACKED_4X1_UNSIGNED_BYTE;throw new Error(`Unknown logical texture type ${n}`)}function fh(n,e,t){return`${n[0]}_${n[1]}_${e}_${t}`}class qt{constructor(e,t){this.variableNames=["A"],this.outputShape=e,this.enableShapeUniforms=rt(this.outputShape.length),this.userCode=`
      float unaryOperation(float x) {
        ${t}
      }

      void main() {
        float x = getAAtOutCoords();
        float y = unaryOperation(x);

        setOutput(y);
      }
    `}}const Ft="if (isnan(x)) return x;",zE="return x;",mh="return abs(x);",UE="return (x >= 0.0) ? x : (exp(x) - 1.0);",GE=Ft+`
  return (x < 0.0) ? 0.0 : x;
`,HE=Ft+`
  return (x < 0.0) ? 0.0 : min(6.0, x);
`,Tn="return x;",jE="return 1.0 / (1.0 + exp(-1.0 * x));";const qE="return x;",KE=`
  vec4 result;

  result.r = (x.r >= 0.0) ? x.r : (exp(x.r) - 1.0);
  result.g = (x.g >= 0.0) ? x.g : (exp(x.g) - 1.0);
  result.b = (x.b >= 0.0) ? x.b : (exp(x.b) - 1.0);
  result.a = (x.a >= 0.0) ? x.a : (exp(x.a) - 1.0);

  return result;
`,XE=`
  vec4 result = x * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,YE=`
  vec4 result = min(x, vec4(6.)) * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,QE="return 1.0 / (1.0 + exp(-1.0 * x));";class _n{constructor(e,t){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e,this.enableShapeUniforms=rt(this.outputShape.length),this.userCode=`
      vec4 unaryOperation(vec4 x) {
        ${t}
      }

      void main() {
        vec4 x = getAAtOutCoords();
        vec4 y = unaryOperation(x);

        setOutput(y);
      }
    `}}class ZE{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!1,this.outputShape=e,this.enableShapeUniforms=rt(this.outputShape.length);const t=e.length,s=ct("rc",t),r=$e(t),a=FE(t,s),o=s.slice(-2),i=t<=1?"rc":`vec2(${o.join(",")})`;this.userCode=`
      void main() {
        ${r} rc = getOutputCoords();
        vec4 packedInput = getA(${a});

        setOutput(getChannel(packedInput, ${i}));
      }
    `}}const JE=Zc,eR=1e-7,tR=1e-4,fo={};function nR(n){return n in fo||(fo[n]={}),fo[n]}const sR=L().getNumber("CPU_HANDOFF_SIZE_THRESHOLD"),rR=600;function aR(){return L().global.screen==null?1024:L().global.screen.height*L().global.screen.width*window.devicePixelRatio*rR/1024/1024}class pu extends Xo{nextDataId(){return pu.nextDataId++}constructor(e){if(super(),this.pendingRead=new WeakMap,this.pendingDisposal=new WeakSet,this.dataRefCount=new WeakMap,this.numBytesInGPU=0,this.uploadWaitMs=0,this.downloadWaitMs=0,this.lastGlFlushTime=0,this.warnedAboutMemory=!1,this.pendingDeletes=0,this.disposed=!1,!L().getBool("HAS_WEBGL"))throw new Error("WebGL is not supported on this device");let t;if(e!=null){if(e instanceof _u)t=e;else{const s=Gt(L().getNumber("WEBGL_VERSION"),e);t=new _u(s)}this.binaryCache={},this.gpgpuCreatedLocally=!1}else{const s=Gt(L().getNumber("WEBGL_VERSION"));t=new _u(s),this.binaryCache=nR(L().getNumber("WEBGL_VERSION")),this.gpgpuCreatedLocally=!0}this.gpgpu=t,this.canvas=this.gpgpu.gl.canvas,this.textureManager=new VE(this.gpgpu),this.numMBBeforeWarning=aR(),this.texData=new bl(this,Lt())}numDataIds(){return this.texData.numDataIds()-this.pendingDeletes}writeTexture(e,t,s,r,a,o){const i=this.makeTensorInfo(t,s),c=this.texData.get(i.dataId);c.isPacked=!1,c.texture={texture:e,texShape:[r,a]},c.texShape=[r,a];const u=po(t),l=new ih(u,!1,o),d=this.runWebGLProgram(l,[i],s,[[r,a]]);return d.shape=t,c.texture=null,this.disposeIntermediateTensorInfo(i),d.dataId}write(e,t,s){if((L().getBool("WEBGL_CHECK_NUMERICAL_PROBLEMS")||L().getBool("DEBUG"))&&this.checkNumericalProblems(e),s==="complex64"&&e!=null)throw new Error("Cannot write to a complex64 dtype. Please use tf.complex(real, imag).");const r={id:this.nextDataId()};return this.texData.set(r,{shape:t,dtype:s,values:e,usage:Tt.UPLOAD,refCount:1}),r}refCount(e){return this.texData.has(e)?this.texData.get(e).refCount:0}incRef(e){const t=this.texData.get(e);t.refCount++}decRef(e){if(this.texData.has(e)){const t=this.texData.get(e);t.refCount--}}move(e,t,s,r,a){if(L().getBool("DEBUG")&&this.checkNumericalProblems(t),r==="complex64")throw new Error("Cannot write to a complex64 dtype. Please use tf.complex(real, imag).");this.texData.set(e,{shape:s,dtype:r,values:t,usage:Tt.UPLOAD,refCount:a})}disposeIntermediateTensorInfo(e){this.disposeData(e.dataId)}readSync(e){const t=this.texData.get(e),{values:s,dtype:r,complexTensorInfos:a,slice:o,shape:i,isPacked:c}=t;if(o!=null){let p;c?p=new _n(i,Tn):p=new qt(i,Tn);const h=this.runWebGLProgram(p,[{dataId:e,shape:i,dtype:r}],r),f=this.readSync(h.dataId);return this.disposeIntermediateTensorInfo(h),f}if(s!=null)return this.convertAndCacheOnCPU(e);if(r==="string")return s;const u=this.activeTimers!=null;let l;u&&(l=bt());let d;if(r==="complex64"){const p=this.readSync(a.real.dataId),h=this.readSync(a.imag.dataId);d=mn(p,h)}else d=this.getValuesFromTexture(e);return u&&(this.downloadWaitMs+=bt()-l),this.convertAndCacheOnCPU(e,d)}async read(e){if(this.pendingRead.has(e)){const f=this.pendingRead.get(e);return new Promise(g=>f.push(g))}const t=this.texData.get(e),{values:s,shape:r,slice:a,dtype:o,complexTensorInfos:i,isPacked:c}=t;if(a!=null){let f;c?f=new _n(r,Tn):f=new qt(r,Tn);const g=this.runWebGLProgram(f,[{dataId:e,shape:r,dtype:o}],o),m=this.read(g.dataId);return this.disposeIntermediateTensorInfo(g),m}if(s!=null)return this.convertAndCacheOnCPU(e);if(L().getBool("DEBUG")&&!L().getBool("WEBGL_DOWNLOAD_FLOAT_ENABLED")&&L().getNumber("WEBGL_VERSION")===2)throw new Error("tensor.data() with WEBGL_DOWNLOAD_FLOAT_ENABLED=false and WEBGL_VERSION=2 not yet supported.");let u=null,l;if(o!=="complex64"&&L().get("WEBGL_BUFFER_SUPPORTED")){l=this.decode(e);const f=this.texData.get(l.dataId);u=this.gpgpu.createBufferFromTexture(f.texture.texture,...co(r))}this.pendingRead.set(e,[]),o!=="complex64"&&await this.gpgpu.createAndWaitForFence();let d;if(o==="complex64"){const f=await Promise.all([this.read(i.real.dataId),this.read(i.imag.dataId)]),g=f[0],m=f[1];d=mn(g,m)}else if(u==null)d=this.getValuesFromTexture(e);else{const f=M(r);d=this.gpgpu.downloadFloat32MatrixFromBuffer(u,f)}if(l!=null&&this.disposeIntermediateTensorInfo(l),u!=null){const f=this.gpgpu.gl;Z(f,()=>f.deleteBuffer(u))}const p=this.convertAndCacheOnCPU(e,d),h=this.pendingRead.get(e);return this.pendingRead.delete(e),h.forEach(f=>f(p)),this.pendingDisposal.has(e)&&(this.pendingDisposal.delete(e),this.disposeData(e)&&Lt().removeDataId(e,this),this.pendingDeletes--),p}readToGPU(e,t={}){const s=this.texData.get(e),{values:r,shape:a,slice:o,dtype:i,isPacked:c,texture:u}=s;if(i==="complex64")throw new Error("Does not support reading texture for complex64 dtype.");if(o!=null){let h;c?h=new _n(a,Tn):h=new qt(a,Tn);const f=this.runWebGLProgram(h,[{dataId:e,shape:a,dtype:i}],i),g=this.readToGPU(f,t);return this.disposeIntermediateTensorInfo(f),g}if(u==null)throw r!=null?new Error("Data is not on GPU but on CPU."):new Error("There is no data on GPU or CPU.");const l=this.decode(e,t.customTexShape),d=Lt().makeTensorFromTensorInfo(l),p=this.texData.get(l.dataId);return Object.assign({tensorRef:d},p.texture)}bufferSync(e){const t=this.readSync(e.dataId);if(e.dtype==="string")try{const s=t.map(r=>hn(r));return ie(e.shape,e.dtype,s)}catch{throw new Error("Failed to decode encoded string bytes into utf-8")}return ie(e.shape,e.dtype,t)}checkNumericalProblems(e){if(e!=null)for(let t=0;t<e.length;t++){const s=e[t];if(!YI(s))throw L().getBool("WEBGL_RENDER_FLOAT32_CAPABLE")?Error(`The value ${s} cannot be represented with your current settings. Consider enabling float32 rendering: 'tf.env().set('WEBGL_RENDER_FLOAT32_ENABLED', true);'`):Error(`The value ${s} cannot be represented on this device.`)}}getValuesFromTexture(e){const{shape:t,dtype:s,isPacked:r}=this.texData.get(e),a=M(t);if(L().getBool("WEBGL_DOWNLOAD_FLOAT_ENABLED")){const p=this.decode(e),h=this.texData.get(p.dataId),f=this.gpgpu.downloadMatrixFromPackedTexture(h.texture.texture,...co(t)).subarray(0,a);return this.disposeIntermediateTensorInfo(p),f}const o=L().getBool("WEBGL_PACK")&&r===!0,i=o?po(t):t,c=o?new pk(i):new dk(i),u=this.runWebGLProgram(c,[{shape:i,dtype:s,dataId:e}],"float32"),l=this.texData.get(u.dataId),d=this.gpgpu.downloadByteEncodedFloatMatrixFromOutputTexture(l.texture.texture,l.texShape[0],l.texShape[1]).subarray(0,a);return this.disposeIntermediateTensorInfo(u),d}timerAvailable(){return L().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0}time(e){const t=this.activeTimers,s=[];let r=!1;this.programTimersStack==null?(this.programTimersStack=s,r=!0):this.activeTimers.push(s),this.activeTimers=s,e();const a=Yt(this.activeTimers.map(c=>c.query)).filter(c=>c!=null),o=Yt(this.activeTimers.map(c=>c.name)).filter(c=>c!=null);this.activeTimers=t,r&&(this.programTimersStack=null);const i={uploadWaitMs:this.uploadWaitMs,downloadWaitMs:this.downloadWaitMs,kernelMs:null,wallMs:null};return(async()=>{if(L().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0){const c=await Promise.all(a);i.kernelMs=qh(c),i.getExtraProfileInfo=()=>c.map((u,l)=>({name:o[l],ms:u})).map(u=>`${u.name}: ${u.ms}`).join(", ")}else i.kernelMs={error:"WebGL query timers are not supported in this environment."};return this.uploadWaitMs=0,this.downloadWaitMs=0,i})()}memory(){return{unreliable:!1,numBytesInGPU:this.numBytesInGPU,numBytesInGPUAllocated:this.textureManager.numBytesAllocated,numBytesInGPUFree:this.textureManager.numBytesFree}}startTimer(){return L().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?this.gpgpu.beginQuery():{startMs:bt(),endMs:null}}endTimer(e){return L().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?(this.gpgpu.endQuery(),e):(e.endMs=bt(),e)}async getQueryTime(e){if(L().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0)return this.gpgpu.waitForQueryAndGetTime(e);const t=e;return t.endMs-t.startMs}disposeData(e,t=!1){if(this.pendingDisposal.has(e))return!1;if(!this.texData.has(e))return!0;if(t?this.texData.get(e).refCount=0:this.texData.get(e).refCount--,!t&&this.texData.get(e).refCount>0)return!1;if(this.pendingRead.has(e))return this.pendingDisposal.add(e),this.pendingDeletes++,!1;this.releaseGPUData(e);const{complexTensorInfos:s}=this.texData.get(e);return s!=null&&(this.disposeData(s.real.dataId,t),this.disposeData(s.imag.dataId,t)),this.texData.delete(e),!0}releaseGPUData(e){const{texture:t,dtype:s,texShape:r,usage:a,isPacked:o,slice:i}=this.texData.get(e),c=i&&i.origDataId||e,u=this.dataRefCount.get(c);u>1?this.dataRefCount.set(c,u-1):(this.dataRefCount.delete(c),t!=null&&(this.numBytesInGPU-=this.computeBytes(r,s),this.textureManager.releaseTexture(t,r,a,o)));const l=this.texData.get(e);l.texture=null,l.texShape=null,l.isPacked=!1,l.slice=null}getTexture(e){return this.uploadToGPU(e),this.texData.get(e).texture.texture}getDataInfo(e){return this.texData.get(e)}shouldExecuteOnCPU(e,t=sR){return L().getBool("WEBGL_CPU_FORWARD")&&e.every(s=>this.texData.get(s.dataId).texture==null&&M(s.shape)<t)}getGPGPUContext(){return this.gpgpu}where(e){St("tf.where() in webgl locks the UI thread. Call tf.whereAsync() instead");const t=e.dataSync();return JE(e.shape,t)}packedUnaryOp(e,t,s){const r=new _n(e.shape,t),a=this.compileAndRun(r,[e],s);return Lt().makeTensorFromTensorInfo(a)}abs(e){if(this.shouldExecuteOnCPU([e])&&e.dtype!=="complex64"){const r=Kx(this.texData.get(e.dataId).values);return this.makeOutput(e.shape,e.dtype,r)}if(L().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(e,mh,e.dtype);const t=new qt(e.shape,mh),s=this.compileAndRun(t,[e]);return Lt().makeTensorFromTensorInfo(s)}makeTensorInfo(e,t,s){let r;if(t==="string"&&s!=null&&s.length>0&&jt(s[0])){const a=s.map(o=>Kt(o));r=this.write(a,e,t)}else r=this.write(s,e,t);return this.texData.get(r).usage=null,{dataId:r,shape:e,dtype:t}}makeOutput(e,t,s){return Lt().makeTensorFromTensorInfo(this.makeTensorInfo(e,t,s),this)}unpackTensor(e){const t=new ZE(e.shape);return this.runWebGLProgram(t,[e],e.dtype)}packTensor(e){const t=new PE(e.shape);return this.runWebGLProgram(t,[e],e.dtype,null,!0)}packedReshape(e,t){const s=[zs(e.shape),...Us(e.shape)],r={dtype:e.dtype,shape:s,dataId:e.dataId},a=[zs(t),...Us(t)],o=new Qx(a,s),i=!0,c=[s],u=this.runWebGLProgram(o,[r],e.dtype,c,i);return{dataId:u.dataId,shape:t,dtype:u.dtype}}decode(e,t){const s=this.texData.get(e),{isPacked:r,shape:a,dtype:o}=s;if(t!=null){const p=M(a),h=t[0]*t[1]*4;S(p<=h,()=>"customTexShape is too small. Row * Column * 4 should be equal or larger than the size of the tensor data.")}const i=po(a);let c;r?c=new lk(i):c=new uk(i);const u=!0,l=[t??co(i)],d=this.runWebGLProgram(c,[{shape:i,dtype:o,dataId:e}],o,l,u,t);return{dtype:o,shape:a,dataId:d.dataId}}runWebGLProgram(e,t,s,r,a=!1,o){const i=this.makeTensorInfo(e.outputShape,s),c=this.texData.get(i.dataId);if(e.packedOutput&&(c.isPacked=!0),e.outPackingScheme===Rr.DENSE){const y=o??co(e.outputShape);c.texShape=y.map(x=>x*2)}if(e.outTexUsage!=null&&(c.usage=e.outTexUsage),M(i.shape)===0)return c.values=He(i.dtype,0),i;const u=[],l=t.map(y=>{if(y.dtype==="complex64")throw new Error("GPGPUProgram does not support complex64 input. For complex64 dtypes, please separate the program into real and imaginary parts.");let x=this.texData.get(y.dataId);if(x.texture==null){if(!e.packedInputs&&M(y.shape)<=L().getNumber("WEBGL_SIZE_UPLOAD_UNIFORM"))return{shape:y.shape,texData:null,isUniform:!0,uniformValues:x.values};e.packedInputs&&(x.isPacked=!0,x.shape=y.shape)}if(this.uploadToGPU(y.dataId),!!x.isPacked!=!!e.packedInputs)y=x.isPacked?this.unpackTensor(y):this.packTensor(y),u.push(y),x=this.texData.get(y.dataId);else if(x.isPacked&&!Vo(x.shape,y.shape)){const $=y,w=y.shape;y.shape=x.shape,y=this.packedReshape(y,w),u.push(y),x=this.texData.get(y.dataId),$.shape=w}return{shape:y.shape,texData:x,isUniform:!1}});this.uploadToGPU(i.dataId);const d={shape:i.shape,texData:c,isUniform:!1},p=ck(e,l,d),h=this.getAndSaveBinary(p,()=>ok(this.gpgpu,e,l,d)),f=this.activeTimers!=null;let g;f&&(g=this.startTimer()),L().get("ENGINE_COMPILE_ONLY")||ik(this.gpgpu,h,l,d,r),u.forEach(y=>this.disposeIntermediateTensorInfo(y)),f&&(g=this.endTimer(g),this.activeTimers.push({name:e.constructor.name,query:this.getQueryTime(g)}));const m=L().getNumber("WEBGL_FLUSH_THRESHOLD");if(m>0){const y=bt();y-this.lastGlFlushTime>m&&(this.gpgpu.gl.flush(),this.lastGlFlushTime=y)}if(!L().getBool("WEBGL_LAZILY_UNPACK")&&c.isPacked&&a===!1){const y=this.unpackTensor(i);return this.disposeIntermediateTensorInfo(i),y}return i}compileAndRun(e,t,s,r,a=!1){return s=s||t[0].dtype,this.runWebGLProgram(e,t,s,r,a)}getAndSaveBinary(e,t){return e in this.binaryCache||(this.binaryCache[e]=t()),this.binaryCache[e]}getTextureManager(){return this.textureManager}dispose(){this.disposed||(L().getBool("IS_TEST")||Object.keys(this.binaryCache).forEach(t=>{this.gpgpu.deleteProgram(this.binaryCache[t].webGLProgram),delete this.binaryCache[t]}),this.textureManager.dispose(),this.canvas!=null&&typeof HTMLCanvasElement<"u"&&this.canvas instanceof HTMLCanvasElement?this.canvas.remove():this.canvas=null,this.gpgpuCreatedLocally&&(this.gpgpu.program=null,this.gpgpu.dispose()),this.disposed=!0)}floatPrecision(){return this.floatPrecisionValue==null&&(this.floatPrecisionValue=me(()=>{if(!L().get("WEBGL_RENDER_FLOAT32_ENABLED")){const e=L().getBool("DEBUG");L().set("DEBUG",!1);const t=this.abs(pe(1e-8)).dataSync()[0];if(L().set("DEBUG",e),t>0)return 32}return 16})),this.floatPrecisionValue}epsilon(){return this.floatPrecision()===32?eR:tR}uploadToGPU(e){const t=this.texData.get(e),{shape:s,dtype:r,values:a,texture:o,usage:i,isPacked:c}=t;if(o!=null)return;const u=this.activeTimers!=null;let l;u&&(l=bt());let d=t.texShape;if(d==null&&(d=fT(s,c),t.texShape=d),a!=null){const p=po(s);let h,f=d[1],g=d[0];const m=a instanceof Uint8Array||a instanceof Uint8ClampedArray;(c||!m)&&([f,g]=Qs(d[0],d[1])),c?h=new fk(p,m):h=new ih(p,m);const y=m?[g,f]:d,x=this.makeTensorInfo(y,r),$=this.texData.get(x.dataId);m?$.usage=Tt.PIXELS:$.usage=Tt.UPLOAD,$.texShape=y,this.gpgpu.uploadDenseMatrixToTexture(this.getTexture(x.dataId),f,g,a);const w=[[g,f]],I=this.runWebGLProgram(h,[x],r,w,!0),E=this.texData.get(I.dataId);t.texShape=E.texShape,t.isPacked=E.isPacked,t.usage=E.usage,L().get("ENGINE_COMPILE_ONLY")?this.disposeData(I.dataId):(t.texture=E.texture,t.values=null,this.texData.delete(I.dataId)),this.disposeIntermediateTensorInfo(x),u&&(this.uploadWaitMs+=bt()-l)}else{const p=this.acquireTexture(d,i,r,c);t.texture=p}}convertAndCacheOnCPU(e,t){const s=this.texData.get(e),{dtype:r}=s;return t!=null&&(s.values=oR(t,r)),s.values}acquireTexture(e,t,s,r){if(this.numBytesInGPU+=this.computeBytes(e,s),!this.warnedAboutMemory&&this.numBytesInGPU>this.numMBBeforeWarning*1024*1024){const a=(this.numBytesInGPU/1024/1024).toFixed(2);this.warnedAboutMemory=!0,console.warn(`High memory usage in GPU: ${a} MB, most likely due to a memory leak`)}return this.textureManager.acquireTexture(e,t,r)}computeBytes(e,t){return e[0]*e[1]*fr(t)}checkCompileCompletion(){for(const[,e]of Object.entries(this.binaryCache))this.checkCompletion_(e)}async checkCompileCompletionAsync(){const e=[];if(this.gpgpu.parallelCompilationExtension){for(const[,t]of Object.entries(this.binaryCache))e.push(this.checkCompletionAsync_(t));return Promise.all(e)}else{for(const[,t]of Object.entries(this.binaryCache)){const s=new Promise(r=>{try{this.checkCompletion_(t),r(!0)}catch(a){throw a}});e.push(s)}return Promise.all(e)}}async checkCompletionAsync_(e){return this.gpgpu.gl.getProgramParameter(e.webGLProgram,this.gpgpu.parallelCompilationExtension.COMPLETION_STATUS_KHR)?this.checkCompletion_(e):(await gy(),this.checkCompletionAsync_(e))}checkCompletion_(e){if(this.gpgpu.gl.getProgramParameter(e.webGLProgram,this.gpgpu.gl.LINK_STATUS)===!1)throw console.log(this.gpgpu.gl.getProgramInfoLog(e.webGLProgram)),this.gpgpu.gl.getShaderParameter(e.fragmentShader,this.gpgpu.gl.COMPILE_STATUS)===!1?(zy(e.source,this.gpgpu.gl.getShaderInfoLog(e.fragmentShader)),new Error("Failed to compile fragment shader.")):new Error("Failed to link vertex and fragment shaders.");return!0}getUniformLocations(){for(const e of Object.values(this.binaryCache)){this.gpgpu.buildVao(e.webGLProgram);const{variablesLocations:t,customUniformLocations:s,infLoc:r,nanLoc:a,outShapeLocation:o,outShapeStridesLocation:i,outTexShapeLocation:c}=qy(this.gpgpu,e.program,e.webGLProgram);e.variablesLocations=t,e.customUniformLocations=s,e.infLoc=r,e.nanLoc=a,e.outShapeLocation=o,e.outShapeStridesLocation=i,e.outTexShapeLocation=c}}createTensorFromGPUData(e,t,s){e.channels=e.channels||"RGBA";const{texture:r,height:a,width:o,channels:i}=e,c=Lt().backend;if(!c.gpgpu.gl.isTexture(r))throw new Error("The texture is invalid. Also, please make sure the texture and the TFJS WebGL backend are using the same canvas. If you want to use your own custom canvas, you have to create and use the custom TFJS WebGL backend created from the canvas through 'new tf.MathBackendWebGL(customCanvas)'.");const u=c.writeTexture(r,t,s,a,o,i);return Lt().makeTensorFromDataId(u,t,s,c)}}pu.nextDataId=0;function oR(n,e){if(e==="float32"||e==="complex64")return n;if(e==="int32"||e==="bool"){const t=e==="int32"?new Int32Array(n.length):new Uint8Array(n.length);for(let s=0;s<t.length;++s)t[s]=Math.round(n[s]);return t}else throw new Error(`Unknown dtype ${e}`)}Vl()&&Ml("webgl",()=>new pu,2);const vp=`
  if (isnan(a)) return a;
  if (isnan(b)) return b;
`;class ys{constructor(e,t,s){this.variableNames=["A","B"],this.outputShape=de(t,s),this.enableShapeUniforms=rt(this.outputShape.length),this.userCode=`
      float binaryOperation(float a, float b) {
        ${e}
      }

      void main() {
        float a = getAAtOutCoords();
        float b = getBAtOutCoords();
        setOutput(binaryOperation(a, b));
      }
    `}}const Cs=`
  result.r = isNaN.r ? NAN : result.r;
  result.g = isNaN.g ? NAN : result.g;
  result.b = isNaN.b ? NAN : result.b;
  result.a = isNaN.a ? NAN : result.a;
`;class nr{constructor(e,t,s,r=!1){this.variableNames=["A","B"],this.supportsBroadcasting=!0,this.packedInputs=!0,this.packedOutput=!0,this.outputShape=de(t,s);const a=this.outputShape.length;this.enableShapeUniforms=rt(a);let o="";if(r)if(a===0||M(this.outputShape)===1)o=`
          result.y = 0.;
          result.z = 0.;
          result.w = 0.;
        `;else if(o=`
          ${$e(a)} coords = getOutputCoords();
        `,a===1)this.enableShapeUniforms?o+=`
            result.y = (coords + 1) >= outShape ? 0. : result.y;
            result.z = 0.;
            result.w = 0.;
          `:o+=`
            result.y = (coords + 1) >= ${this.outputShape[0]} ? 0. : result.y;
            result.z = 0.;
            result.w = 0.;
          `;else{const c=ct("coords",a);this.enableShapeUniforms?o+=`
            bool nextRowOutOfBounds =
              (${c[a-2]} + 1) >= outShape[${a} - 2];
            bool nextColOutOfBounds =
              (${c[a-1]} + 1) >= outShape[${a} - 1];
            result.y = nextColOutOfBounds ? 0. : result.y;
            result.z = nextRowOutOfBounds ? 0. : result.z;
            result.w = nextColOutOfBounds || nextRowOutOfBounds ? 0. : result.w;
          `:o+=`
            bool nextRowOutOfBounds =
              (${c[a-2]} + 1) >= ${this.outputShape[a-2]};
            bool nextColOutOfBounds =
              (${c[a-1]} + 1) >= ${this.outputShape[a-1]};
            result.y = nextColOutOfBounds ? 0. : result.y;
            result.z = nextRowOutOfBounds ? 0. : result.z;
            result.w = nextColOutOfBounds || nextRowOutOfBounds ? 0. : result.w;
          `}this.userCode=`
      vec4 binaryOperation(vec4 a, vec4 b) {
        ${e}
      }

      void main() {
        vec4 a = getAAtOutCoords();
        vec4 b = getBAtOutCoords();

        vec4 result = binaryOperation(a, b);
        ${o}

        setOutput(result);
      }
    `}}function vt(n){const{inputs:e,backend:t}=n,{x:s}=e;return t.incRef(s.dataId),{dataId:s.dataId,shape:s.shape,dtype:s.dtype}}const iR={kernelName:sa,backendName:"webgl",kernelFunc:vt};function Kn(n){const{inputs:e,backend:t}=n,{real:s,imag:r}=e,a=t.makeTensorInfo(s.shape,"complex64"),o=t.texData.get(a.dataId),i=vt({inputs:{x:s},backend:t}),c=vt({inputs:{x:r},backend:t});return o.complexTensorInfos={real:i,imag:c},a}const cR={kernelName:li,backendName:"webgl",kernelFunc:Kn};const Zx="return (a < 0.) ? b * a : a;",Jx=`
  vec4 aLessThanZero = vec4(lessThan(a, vec4(0.)));
  return (aLessThanZero * (b * a)) + ((vec4(1.0) - aLessThanZero) * a);
`;function uR(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{alpha:a}=s,o=t.makeTensorInfo([],"float32",xn(a,"float32")),i=L().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new nr(Jx,r.shape,o.shape):new ys(Zx,r.shape,o.shape),c=t.runWebGLProgram(i,[r,o],"float32");return t.disposeIntermediateTensorInfo(o),c}const lR={kernelName:Bi,backendName:"webgl",kernelFunc:uR};const eb="return (a < 0.) ? b * a : a;",tb=`
  vec4 aLessThanZero = vec4(lessThan(a, vec4(0.)));
  return (aLessThanZero * (b * a)) + ((vec4(1.0) - aLessThanZero) * a);
`;function dR(n){const{inputs:e,backend:t}=n,{x:s,alpha:r}=e,a=L().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new nr(tb,s.shape,r.shape):new ys(eb,s.shape,r.shape);return t.runWebGLProgram(a,[s,r],"float32")}const pR={kernelName:rc,backendName:"webgl",kernelFunc:dR};const sr="if (isnan(x)) return x;";function he({opSnippet:n,packedOpSnippet:e,cpuKernelImpl:t,dtype:s}){return({inputs:r,backend:a})=>{const{x:o}=r,i=a,c=s||o.dtype;if(i.shouldExecuteOnCPU([o])&&t!=null){const d=i.texData.get(o.dataId),p=t(d.values,c);return i.makeTensorInfo(o.shape,c,p)}const u=L().getBool("WEBGL_PACK_UNARY_OPERATIONS")&&e!=null;let l;return u?l=new _n(o.shape,e):l=new qt(o.shape,n),i.runWebGLProgram(l,[o],c)}}function et({opSnippet:n,packedOpSnippet:e,checkOutOfBounds:t=!1,supportsComplex:s=!1,cpuKernelImpl:r,dtype:a}){return({inputs:o,backend:i})=>{const{a:c,b:u}=o,l=i;if(s&&c.dtype==="complex64"){const f=l.texData.get(c.dataId),g=l.texData.get(u.dataId),[m,y]=[[f.complexTensorInfos.real,g.complexTensorInfos.real],[f.complexTensorInfos.imag,g.complexTensorInfos.imag]].map($=>{const[w,N]=$,I={dataId:w.dataId,dtype:w.dtype,shape:c.shape},E={dataId:N.dataId,dtype:N.dtype,shape:u.shape},R=new ys(n,c.shape,u.shape);return l.runWebGLProgram(R,[I,E],pt(w.dtype,N.dtype))}),x=Kn({inputs:{real:m,imag:y},backend:l});return l.disposeIntermediateTensorInfo(m),l.disposeIntermediateTensorInfo(y),x}const d=a||pt(c.dtype,u.dtype);if((c.dtype==="string"||u.dtype==="string"||l.shouldExecuteOnCPU([c,u]))&&r!=null){const f=l.texData.get(c.dataId).values,g=l.texData.get(u.dataId).values,m=c.dtype==="string"?gn(f):f,y=c.dtype==="string"?gn(g):g,[x,$]=r(c.shape,u.shape,m,y,d),w=l.makeTensorInfo($,d),N=l.texData.get(w.dataId);return N.values=x,w}const p=L().getBool("WEBGL_PACK_BINARY_OPERATIONS")&&e!=null;let h;return p?h=new nr(e,c.shape,u.shape,t):h=new ys(n,c.shape,u.shape),l.runWebGLProgram(h,[c,u],d)}}function _r(n,e=!1){if(n==="linear")return e?qE:zE;if(n==="relu")return e?XE:GE;if(n==="elu")return e?KE:UE;if(n==="relu6")return e?YE:HE;if(n==="prelu")return e?tb:eb;if(n==="leakyrelu")return e?Jx:Zx;if(n==="sigmoid")return e?QE:jE;throw new Error(`Activation ${n} has not been implemented for the WebGL backend.`)}class nb{constructor(e,t,s,r=!1,a=!1,o=!1,i=null,c=!1,u=!1){this.variableNames=["matrixA","matrixB"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=s,this.enableShapeUniforms=rt(this.outputShape.length);const l=r?e[1]:e[2],d=Math.ceil(l/2),p=r?"i * 2, rc.y":"rc.y, i * 2",h=a?"rc.z, i * 2":"i * 2, rc.z",f=r?["a.xxyy","a.zzww"]:["a.xxzz","a.yyww"],g=a?["b.xzxz","b.ywyw"]:["b.xyxy","b.zwzw"];let m="",y="";i&&(c?m=`vec4 activation(vec4 a) {
          vec4 b = getPreluActivationWeightsAtOutCoords();
          ${i}
        }`:u?m=`vec4 activation(vec4 a) {
          vec4 b = getLeakyreluAlphaAtOutCoords();
          ${i}
        }`:m=`vec4 activation(vec4 x) {
          ${i}
        }`,y="result = activation(result);");const x=o?"result += getBiasAtOutCoords();":"";o&&this.variableNames.push("bias"),c&&this.variableNames.push("preluActivationWeights"),u&&this.variableNames.push("leakyreluAlpha");let $="rc.x",w="rc.x";e[0]<t[0]?$=`imod(rc.x, ${e[0]})`:t[0]<e[0]&&(w=`imod(rc.x, ${t[0]})`),this.userCode=`
      ${m}
      // Don't use uniform for sharedDimensionPacked for performance.
      const float sharedDimension = ${d}.0;

      vec4 dot2x2ARowBCol(ivec3 rc) {
        vec4 result = vec4(0);
        int batchA = ${$};
        int batchB = ${w};
        for (int i = 0; i < ${d}; i++) {
          vec4 a = getMatrixA(batchA, ${p});
          vec4 b = getMatrixB(batchB, ${h});

          // These swizzled products need to be separately added.
          // See: https://github.com/tensorflow/tfjs/issues/1735
          result += (${f[0]} * ${g[0]});
          result += (${f[1]} * ${g[1]});
        }
        return result;
      }

      void main() {
        ivec3 rc = getOutputCoords();
        vec4 result = dot2x2ARowBCol(rc);

        ${x}

        ${y}

        setOutput(result);
      }
    `}}const gh={REAL:"return areal * breal - aimag * bimag;",IMAG:"return areal * bimag + aimag * breal;"};class yh{constructor(e,t,s){this.variableNames=["AReal","AImag","BReal","BImag"],this.outputShape=de(t,s),this.userCode=`
      float binaryOpComplex(
          float areal, float aimag, float breal, float bimag) {
        ${e}
      }

      void main() {
        float areal = getARealAtOutCoords();
        float aimag = getAImagAtOutCoords();
        float breal = getBRealAtOutCoords();
        float bimag = getBImagAtOutCoords();
        setOutput(binaryOpComplex(areal, aimag, breal, bimag));
      }
    `}}const xh="return a * b;";function Np(n){const{inputs:e,backend:t}=n,{a:s,b:r}=e,a=pt(s.dtype,r.dtype);if(s.dtype==="complex64"){const i=t.texData.get(s.dataId),c=t.texData.get(r.dataId),u=new yh(gh.REAL,s.shape,r.shape),l=new yh(gh.IMAG,s.shape,r.shape),d=[{dataId:i.complexTensorInfos.real.dataId,dtype:i.complexTensorInfos.real.dtype,shape:s.shape},{dataId:i.complexTensorInfos.imag.dataId,dtype:i.complexTensorInfos.imag.dtype,shape:s.shape},{dataId:c.complexTensorInfos.real.dataId,dtype:c.complexTensorInfos.real.dtype,shape:r.shape},{dataId:c.complexTensorInfos.imag.dataId,dtype:c.complexTensorInfos.imag.dtype,shape:r.shape}],p=t.runWebGLProgram(u,d,"float32"),h=t.runWebGLProgram(l,d,"float32"),f=Kn({inputs:{real:p,imag:h},backend:t});return t.disposeIntermediateTensorInfo(p),t.disposeIntermediateTensorInfo(h),f}if(t.shouldExecuteOnCPU([s,r])){const i=t.texData.get(s.dataId),c=t.texData.get(r.dataId),[u,l]=dE(s.shape,r.shape,i.values,c.values,a),d=t.makeTensorInfo(l,a),p=t.texData.get(d.dataId);return p.values=u,d}let o;return L().getBool("WEBGL_PACK_BINARY_OPERATIONS")?o=new nr(xh,s.shape,r.shape):o=new ys(xh,s.shape,r.shape),t.runWebGLProgram(o,[s,r],a)}const hR={kernelName:ya,backendName:"webgl",kernelFunc:Np};function fR(n,e,t){const s=[zs(n.shape),...Us(n.shape)],r={dtype:n.dtype,shape:s,dataId:n.dataId},a=[zs(e),...Us(e)],o=new Qx(a,s),i=!0,c=[s],u=t.runWebGLProgram(o,[r],n.dtype,c,i);return{dataId:u.dataId,shape:e,dtype:u.dtype}}function Y(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{shape:a}=s,o=t,i=M(r.shape),c=wl(a,i),u=M(c);S(i===u,()=>`The new shape (${c}) has ${u} elements and the old shape (${r.shape}) has ${i} elements. The new shape and old shape must have the same number of elements.`);const l=o.texData.get(r.dataId);return l.isPacked&&!Vo(r.shape,c)&&!(l.texture!==null&&Vo(l.shape,c))?fR(r,c,o):(o.incRef(r.dataId),{dataId:r.dataId,shape:c,dtype:r.dtype})}const mR={kernelName:dc,backendName:"webgl",kernelFunc:Y};class bh{constructor(e,t){this.variableNames=["x"];const{windowSize:s,batchSize:r,inSize:a,outSize:o}=e;this.outputShape=[r,o];const i=Math.floor(s/4)*4,c=s%4;let u="sumValue += dot(values, ones);";if(t!=null){const d=1/t;u=`sumValue += dot(values * ${cs(d)?d.toPrecision(2):d}, ones);`}let l="";a%s>0&&(l=`
        if (inIdx < 0 || inIdx >= ${a}) {
          return 0.0;
        }
      `),this.userCode=`
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float getValue(int batch, int inIdx) {
        ${l}
        return getX(batch, inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${s};

        float sumValue = 0.0;

        for (int i = 0; i < ${i}; i += 4) {
          int inIdx = inOffset + i;
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          ${u}
        }

        int inIdx = inOffset + ${i};
        if (${c===1}) {
          vec4 values = vec4(getValue(batch, inIdx), 0.0, 0.0, 0.0);

          ${u}
        } else if (${c===2}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1), 0.0, 0.0);

          ${u}
        } else if (${c===3}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2), 0.0);

          ${u}
        }
        setOutput(sumValue);
      }
    `}}class gR{constructor(e,t){this.variableNames=["x"];const{windowSize:s,batchSize:r,inSize:a,outSize:o}=e;this.outputShape=[r,o];let i="0.0",c="";t==="prod"?i="1.0":t==="min"?(i="1.0 / 1e-20",c="min"):t==="max"&&(i="-1.0 / 1e-20",c="max");let u=`${t}(${t}(${t}(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])`;t==="sum"?u="sumValue":t==="prod"?u="prodValue":t==="all"?u="allValue":t==="any"&&(u="anyValue");const l=Math.floor(s/4)*4,d=s%4;let p=`
      if (${t==="sum"}) {
        sumValue += dot(values, ones);
      } else if (${t==="prod"}) {
        vec2 tmp = vec2(values[0], values[1]) * vec2(values[2], values[3]);
        prodValue *= tmp[0] * tmp[1];
      } else {
        minMaxValue = ${c}(values, minMaxValue);
        if (${t==="min"} || ${t==="max"}) {
          minMaxValue = ${c}(values, minMaxValue);
          bvec4 isNaN = isnan(values);
          if (isNaN.r || isNaN.g || isNaN.b || isNaN.a) {
            minMaxValue = vec4(NAN);
          }
        }
      }
    `,h="vec4";t==="all"?(i="1.0",p=`
        bool reducedAllValue = all(values);
        float floatedReducedAllValue = float(reducedAllValue);
        allValue = float(allValue >= 1.0 && floatedReducedAllValue >= 1.0);
      `,h="bvec4"):t==="any"&&(i="0.0",p=`
        bool reducedAnyValue = any(values);
        float floatedReducedAnyValue = float(reducedAnyValue);
        anyValue = float(anyValue >= 1.0 || floatedReducedAnyValue >= 1.0);
      `,h="bvec4");let f="";a%s>0&&(f=`
        if (inIdx < 0 || inIdx >= ${a}) {
          return initializationValue;
        }
      `),this.userCode=`
      const float initializationValue = ${i};
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float getValue(int batch, int inIdx) {
        ${f}
        return getX(batch, inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${s};

        vec4 minMaxValue = vec4(${i});
        float prodValue = 1.0;
        float sumValue = 0.0;
        float allValue = 1.0;
        float anyValue = 0.0;

        for (int i = 0; i < ${l}; i += 4) {
          int inIdx = inOffset + i;
          ${h} values = ${h}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          ${p}
        }

        int inIdx = inOffset + ${l};
        if (${d===1}) {
          ${h} values = ${h}(
            getValue(batch, inIdx),
            initializationValue,
            initializationValue,
            initializationValue
          );

          ${p}
        } else if (${d===2}) {
          ${h} values = ${h}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            initializationValue,
            initializationValue
          );

          ${p}
        } else if (${d===3}) {
          ${h} values = ${h}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            initializationValue
          );

          ${p}
        }
        setOutput(${u});
      }
    `}}function yR(n){const e=[];for(;e.length===0||e[e.length-1].outSize!==1;){const t=e.length?e[e.length-1].outSize:n[1],s=uu(t);e.push({inSize:t,windowSize:s,outSize:Math.ceil(t/s)})}return e}function Ss(n,e,t,s){const r=yR(n.shape);let a=n;for(let o=0;o<r.length;o++){const{inSize:i,windowSize:c,outSize:u}=r[o];let l,d;t==="mean"?l=o===0?new bh({windowSize:c,inSize:i,batchSize:n.shape[0],outSize:u},i):new bh({windowSize:c,inSize:i,batchSize:n.shape[0],outSize:u}):l=new gR({windowSize:c,inSize:i,batchSize:n.shape[0],outSize:u},t),d=a,a=s.runWebGLProgram(l,[a],e),d.dataId!==n.dataId&&s.disposeIntermediateTensorInfo(d)}return a}class xR{constructor(e,t){this.variableNames=["A"];const s=new Array(e.length);for(let o=0;o<s.length;o++)s[o]=e[t[o]];this.outputShape=s,this.rank=s.length;const r=$e(this.rank),a=bR(t);this.userCode=`
    void main() {
      ${r} resRC = getOutputCoords();
      setOutput(getA(${a}));
    }
    `}}function bR(n){const e=n.length;if(e>6)throw Error(`Transpose for rank ${e} is not yet supported`);const t=["resRC.x","resRC.y","resRC.z","resRC.w","resRC.u","resRC.v"],s=new Array(e);for(let r=0;r<n.length;r++)s[n[r]]=t[r];return s.join()}class wR{constructor(e,t){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0;const s=new Array(e.length);for(let l=0;l<s.length;l++)s[l]=e[t[l]];if(this.outputShape=s,this.rank=s.length,this.rank>6)throw Error(`Packed transpose for rank ${this.rank} is not yet supported.`);const r=$e(this.rank),a=Yx("rc",this.rank),o=new Array(this.rank);for(let l=0;l<t.length;l++)o[t[l]]=a[l];const i=`vec2(${o.slice(-2).join()})`,c=`++${a[this.rank-1]} < ${s[this.rank-1]}`,u=`getChannel(getA(${o.join()}), ${i})`;this.userCode=`
    void main() {
      ${r} rc = getOutputCoords();
      vec4 result = vec4(0.);
      result[0] = ${u};
      if(${c}) {
        result[1] = ${u};
      }
      --${a[this.rank-1]};
      if(++${a[this.rank-2]} < ${s[this.rank-2]}) {
        result[2] = ${u};
        if(${c}) {
          result[3] = ${u};
        }
      }
      setOutput(result);
    }
    `}}function hu(n,e,t){const s=L().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new wR(n.shape,e):new xR(n.shape,e);return t.runWebGLProgram(s,[n],n.dtype)}function $R(n,e,t,s){const r=e,a=n.shape.length,o=fe(r,n.shape);let i=o;const c=Le(i,a),u=c!=null;let l=n;u&&(l=hu(n,c,s),i=Ve(i.length,a)),Je("sum",i,a);const[d,p]=Ze(l.shape,i);let h=d;t&&(h=We(d,o));const f=M(p),m=M(n.shape)/f,y=Y({inputs:{x:l},attrs:{shape:[m,f]},backend:s}),x=Wc(n.dtype),$=Ss(y,x,"sum",s),w=Y({inputs:{x:$},attrs:{shape:h},backend:s});return s.disposeIntermediateTensorInfo(y),s.disposeIntermediateTensorInfo($),u&&s.disposeIntermediateTensorInfo(l),w}function fu(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,keepDims:o}=s;return $R(r,a,o,t)}const vR={kernelName:wc,backendName:"webgl",kernelFunc:fu};function lt(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{perm:a}=s,o=t,i=r.shape.length,c=new Array(i);for(let l=0;l<c.length;l++)c[l]=r.shape[a[l]];let u;if(o.shouldExecuteOnCPU([r])){const d=o.texData.get(r.dataId).values,p=$p(d,r.shape,r.dtype,a,c);u=o.makeTensorInfo(c,r.dtype);const h=o.texData.get(u.dataId);h.values=p}else u=hu(r,a,o);return u}const NR={kernelName:Es,backendName:"webgl",kernelFunc:lt};const sb=1e3;function Wo({a:n,b:e,transposeA:t,transposeB:s,backend:r,bias:a=null,preluActivationWeights:o=null,leakyreluAlpha:i=0,activation:c=null}){const u=n.shape.length,l=e.shape.length,d=t?n.shape[u-2]:n.shape[u-1],p=s?e.shape[l-1]:e.shape[l-2],h=t?n.shape[u-1]:n.shape[u-2],f=s?e.shape[l-2]:e.shape[l-1],g=n.shape.slice(0,-2),m=e.shape.slice(0,-2),y=M(g),x=M(m),w=de(n.shape.slice(0,-2),e.shape.slice(0,-2)).concat([h,f]);S(d===p,()=>`Error in matMul: inner shapes (${d}) and (${p}) of Tensors with shapes ${n.shape} and ${e.shape} and transposeA=${t} and transposeB=${s} must match.`);const N=t?[y,d,h]:[y,h,d],I=s?[x,f,p]:[x,p,f],E=Y({inputs:{x:n},backend:r,attrs:{shape:N}}),R=Y({inputs:{x:e},backend:r,attrs:{shape:I}}),k=[E,R],T=Math.max(y,x),v=t?E.shape[1]:E.shape[2],O=a!=null,D=o!=null,F=c==="leakyrelu",P=c!=null?_r(c,!0):null,V=O||D||F||P!=null;let z;if((h===1||f===1)&&v>sb&&V===!1){let W=E,U=R;t&&(W=lt({inputs:{x:E},backend:r,attrs:{perm:[0,2,1]}}),k.push(W)),s&&(U=lt({inputs:{x:R},backend:r,attrs:{perm:[0,2,1]}}),k.push(U));const H=f!==1,q=f===1;let j=W;H&&(j=Y({inputs:{x:W},backend:r,attrs:{shape:[T,v,1]}}),k.push(j));const X=f===1?2:1;let K=U;q&&(K=Y({inputs:{x:U},backend:r,attrs:{shape:[T,1,v]}}),k.push(K));const J=Np({inputs:{a:j,b:K},backend:r});z=fu({inputs:{x:J},backend:r,attrs:{axis:X,keepDims:!0}}),k.push(J)}else{const W=pt(n.dtype,e.dtype),U=new nb(N,I,[T,h,f],t,s,O,P,D,F),H=[E,R];if(a!=null&&H.push(a),D&&H.push(o),F){const q=r.makeTensorInfo([],"float32",xn(i,"float32"));H.push(q),k.push(q)}z=r.runWebGLProgram(U,H,W)}const B=Y({inputs:{x:z},backend:r,attrs:{shape:w}});k.push(z);for(const W of k)r.disposeIntermediateTensorInfo(W);return B}function CR(n){const{inputs:e,backend:t,attrs:s}=n,{a:r,b:a,bias:o,preluActivationWeights:i}=e,{transposeA:c,transposeB:u,activation:l,leakyreluAlpha:d}=s;return Wo({a:r,b:a,transposeA:c,transposeB:u,backend:t,bias:o,preluActivationWeights:i,leakyreluAlpha:d,activation:l})}const SR={kernelName:mr,backendName:"webgl",kernelFunc:CR};const wh="return abs(x);";function IR(n){const{inputs:e,backend:t}=n,{x:s}=e;if(t.shouldExecuteOnCPU([s])&&s.dtype!=="complex64"){const a=t.texData.get(s.dataId),o=Kx(a.values);return t.makeTensorInfo(s.shape,s.dtype,o)}let r;return L().getBool("WEBGL_PACK_UNARY_OPERATIONS")?r=new _n(s.shape,wh):r=new qt(s.shape,wh),t.runWebGLProgram(r,[s],s.dtype)}const TR={kernelName:Zo,backendName:"webgl",kernelFunc:IR};const kR=Ft+`
  if (abs(x) > 1.) {
    return NAN;
  }
  return acos(x);
`,ER=he({opSnippet:kR}),RR={kernelName:Dr,backendName:"webgl",kernelFunc:ER};const _R=Ft+`
  if (x < 1.0) return NAN;
return log(x + sqrt(x * x - 1.0));`,AR=he({opSnippet:_R}),OR={kernelName:Fr,backendName:"webgl",kernelFunc:AR};const $h="return a + b;",DR=et({opSnippet:$h,packedOpSnippet:$h,supportsComplex:!0,cpuKernelImpl:G2}),FR={kernelName:qs,backendName:"webgl",kernelFunc:DR};class PR{constructor(e,t){this.outputShape=[],this.outputShape=e,this.variableNames=t.map((a,o)=>`T${o}`);const s=[];this.variableNames.forEach(a=>{s.push(`float v${a} = get${a}AtOutCoords();`)});const r=this.variableNames.map(a=>`v${a}`).join(" + ");this.userCode=`
      void main() {
        ${s.join(`
        `)}

        float result = ${r};
        setOutput(result);
      }
    `}}class LR{constructor(e,t){this.outputShape=[],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e,this.variableNames=t.map((a,o)=>`T${o}`);const s=[];this.variableNames.forEach(a=>{s.push(`vec4 v${a} = get${a}AtOutCoords();`)});const r=this.variableNames.map(a=>`v${a}`).join(" + ");this.userCode=`
      void main() {
        ${s.join(`
        `)}

        vec4 result = ${r};
        setOutput(result);
      }
    `}}function Io(n){const{inputs:e,backend:t}=n,s=e;if(s.length===1)return vt({inputs:{x:s[0]},backend:t});if(s.length>L().getNumber("WEBGL_MAX_TEXTURES_IN_SHADER")){const c=Math.floor(s.length/2),u=Io({inputs:s.slice(0,c),backend:t}),l=Io({inputs:s.slice(c),backend:t});return Io({inputs:[u,l],backend:t})}const r=s.map(c=>c.dtype).reduce((c,u)=>pt(c,u)),a=s.map(c=>c.shape),i=L().getBool("WEBGL_PACK")?new LR(s[0].shape,a):new PR(s[0].shape,a);return t.runWebGLProgram(i,s,r)}const VR={kernelName:Jo,backendName:"webgl",kernelFunc:Io};function BR(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,keepDims:o}=s,i=r.shape.length,c=fe(a,r.shape);let u=c;const l=Le(u,i);let d=r;l!=null&&(d=lt({inputs:{x:r},backend:t,attrs:{perm:l}}),u=Ve(u.length,i)),Je("all",u,i);const[p,h]=Ze(d.shape,u),f=M(h),g=Y({inputs:{x:d},backend:t,attrs:{shape:[-1,f]}}),m=Ss(g,g.dtype,"all",t);let y;if(o){const x=We(p,c);y=Y({inputs:{x:m},backend:t,attrs:{shape:x}})}else y=Y({inputs:{x:m},backend:t,attrs:{shape:p}});return t.disposeIntermediateTensorInfo(g),t.disposeIntermediateTensorInfo(m),l!=null&&t.disposeIntermediateTensorInfo(d),y}const MR={kernelName:ei,backendName:"webgl",kernelFunc:BR};function WR(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,keepDims:o}=s,i=r.shape.length,c=fe(a,r.shape);let u=c;const l=Le(u,i);let d=r;l!=null&&(d=lt({inputs:{x:r},backend:t,attrs:{perm:l}}),u=Ve(u.length,i)),Je("any",u,i);const[p,h]=Ze(d.shape,u),f=M(h),g=Y({inputs:{x:d},backend:t,attrs:{shape:[-1,f]}}),m=Ss(g,g.dtype,"any",t);let y;if(o){const x=We(p,c);y=Y({inputs:{x:m},backend:t,attrs:{shape:x}})}else y=Y({inputs:{x:m},backend:t,attrs:{shape:p}});return t.disposeIntermediateTensorInfo(g),t.disposeIntermediateTensorInfo(m),l!=null&&t.disposeIntermediateTensorInfo(d),y}const zR={kernelName:ti,backendName:"webgl",kernelFunc:WR};class UR{constructor(e,t,s){this.variableNames=["A"];const{windowSize:r,batchSize:a,outSize:o}=e;s||this.variableNames.push("bestIndicesA"),this.outputShape=[a,o];const i=t==="max"?">":"<",c=s?"inOffset + i;":"round(getBestIndicesA(batch, inOffset + i));";this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${r};

        int bestIndex = inOffset;
        float bestValue = getA(batch, bestIndex);

        for (int i = 0; i < ${r}; i++) {
          int inIdx = ${c};
          float candidate = getA(batch, inIdx);
          if (candidate ${i} bestValue) {
            bestValue = candidate;
            bestIndex = inIdx;
          }
        }
        setOutput(float(bestIndex));
      }
    `}}class GR{constructor(e,t,s,r){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,S(e.length>2,()=>`Packed arg${s.charAt(0).toUpperCase()+s.slice(1)} supports only inputs with rank above 2.`);const a=e[e.length-1],o=Math.ceil(a/t);this.outputShape=e.slice(0,-1),o>1&&this.outputShape.push(o),r||this.variableNames.push("bestIndicesA");const i=this.outputShape,c=i.length,u=$e(c),l=ct("coords",c);let d,p;if(o===1){p=c+1;const R=$e(p);d=`
        ${R} sourceLocR = ${R}(${l.join()}, 0);
        ++${l[c-1]};
        ${R} sourceLocG = ${R}(${l.join()}, 0);
        ++${l[c-2]};
        ${R} sourceLocA = ${R}(${l.join()}, 0);
        --${l[c-1]};
        ${R} sourceLocB = ${R}(${l.join()}, 0);
        --${l[c-2]};`}else p=c,d=`
        ${u} sourceLocR = coords;
        ++${l[c-1]};
        ${u} sourceLocG = coords;
        ++${l[c-2]};
        ${u} sourceLocA = coords;
        --${l[c-1]};
        ${u} sourceLocB = coords;
        --${l[c-2]};`;const h=["x","y","z","w","u","v"].slice(0,p),f="."+h[p-1],g=h.map(R=>"int "+R),m=ct("sourceLocR",p-1).concat("inIdx.r"),y=ct("sourceLocG",p-1).concat("inIdx.g"),x=ct("sourceLocB",p-1).concat("inIdx.b"),$=ct("sourceLocA",p-1).concat("inIdx.a"),w=s==="max"?"greaterThan":"lessThan",N=r?"":`
          inIdx = round(vec4(getBestIndicesAChannel(${m.join()}),
                             getBestIndicesAChannel(${y.join()}),
                             getBestIndicesAChannel(${x.join()}),
                             getBestIndicesAChannel(${$.join()})));`,I=`vec4(
            getAChannel(${m.join()}),
            hasNextCol ? getAChannel(${y.join()}) : 0.,
            hasNextRow ? getAChannel(${x.join()}) : 0.,
            hasNextRow && hasNextCol ? getAChannel(${$.join()}) : 0.)`,E=r?"":`
      float getBestIndicesAChannel(${g.join()}) {
        return getChannel(getBestIndicesA(${h.join()}),
                                          vec2(${h.slice(-2).join()}));
      }`;this.userCode=`
      float getAChannel(${g.join()}) {
        return getChannel(getA(${h.join()}),
                               vec2(${h.slice(-2).join()}));
      }
      ${E}
      void main() {
        ${u} coords = getOutputCoords();
        bool hasNextCol = ${l[c-1]} < ${i[c-1]-1};
        bool hasNextRow = ${l[c-2]} < ${i[c-2]-1};
        ${d}
        ivec4 srcIdx = ivec4(sourceLocR${f}, sourceLocG${f},
          sourceLocB${f}, sourceLocA${f}) * ${t};
        ivec4 inIdx = srcIdx;
        vec4 bestIndex = vec4(inIdx);
        vec4 bestValue = ${I};

        for (int i = 0; i < ${t}; i++) {
          inIdx = srcIdx;
          ${N}
          vec4 candidate = ${I};
          bvec4 nan = isnan(candidate);
          bvec4 replace = bvec4(
            vec4(${w}(candidate, bestValue)) * (vec4(1.0) - vec4(nan)));

          bestValue = vec4(replace.x  ? candidate.x : bestValue.x,
                           replace.y  ? candidate.y : bestValue.y,
                           replace.z  ? candidate.z : bestValue.z,
                           replace.w  ? candidate.w : bestValue.w);
          bestIndex = mix(bestIndex, vec4(inIdx), vec4(replace));
          srcIdx++;
        }
        setOutput(bestIndex);
      }
    `}}function rb(n,e,t,s=null){let r=e.shape[0],a=e.shape[1];s!=null&&(r=s.shape[0],a=s.shape[1]);const o=uu(a),i={windowSize:o,inSize:a,batchSize:r,outSize:Math.ceil(a/o)},c=new UR(i,t,s==null),u=[e];s!=null&&u.push(s);const l=n.runWebGLProgram(c,u,"int32");if(l.shape[1]===1)return l;const d=rb(n,e,t,l);return n.disposeIntermediateTensorInfo(l),d}function ab(n,e,t,s=null){const r=s!=null?s.shape:e.shape,a=r[r.length-1],o=uu(a),i=new GR(r,o,t,s==null),c=s==null?[e]:[e,s],u=n.runWebGLProgram(i,c,"int32");if(u.shape.length===e.shape.length){const l=ab(n,e,t,u);return n.disposeIntermediateTensorInfo(u),l}return u}function ob(n,e,t,s){const r=[t];if(Je("arg"+s.charAt(0).toUpperCase()+s.slice(1),r,e.shape.length),!L().getBool("WEBGL_PACK_REDUCE")||e.shape.length<=2){const a=[],o=n.texData.get(e.dataId),i=o!==null&&o.isPacked;let c=e;i&&(c=n.unpackTensor(e),a.push(c));const[u,l]=Ze(c.shape,r),d=M(l),p=Y({inputs:{x:c},backend:n,attrs:{shape:[-1,d]}});a.push(p);const h=rb(n,p,s);a.push(h);const f=Y({inputs:{x:h},backend:n,attrs:{shape:u}});return a.forEach(g=>n.disposeIntermediateTensorInfo(g)),f}return ab(n,e,s)}function HR(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a}=s;let o=fe(a,r.shape);const i=Le(o,r.shape.length);let c=r;const u=[];i!=null&&(c=lt({inputs:{x:r},backend:t,attrs:{perm:i}}),u.push(c),o=Ve(o.length,c.shape.length)),Je("argMax",[o[0]],c.shape.length);const l=ob(t,c,o[0],"max");return u.forEach(d=>t.disposeIntermediateTensorInfo(d)),l}const jR={kernelName:ni,backendName:"webgl",kernelFunc:HR};function qR(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a}=s;let o=fe(a,r.shape);const i=Le(o,r.shape.length);let c=r;const u=[];i!=null&&(c=lt({inputs:{x:r},backend:t,attrs:{perm:i}}),u.push(c),o=Ve(o.length,c.shape.length)),Je("argMin",[o[0]],c.shape.length);const l=ob(t,c,o[0],"min");return u.forEach(d=>t.disposeIntermediateTensorInfo(d)),l}const KR={kernelName:si,backendName:"webgl",kernelFunc:qR};const XR=Ft+`
  if (abs(x) > 1.) {
    return NAN;
  }
  return asin(x);
`,YR=he({opSnippet:XR}),QR={kernelName:Pr,backendName:"webgl",kernelFunc:YR};const ZR=Ft+"return log(x + sqrt(x * x + 1.0));",JR=he({opSnippet:ZR}),e_={kernelName:Lr,backendName:"webgl",kernelFunc:JR};const t_=Ft+`
  return atan(x);
`,n_=he({opSnippet:t_}),s_={kernelName:Vr,backendName:"webgl",kernelFunc:n_};const r_=vp+`
  return atan(a, b);
`,a_=`
  vec4 result = atan(a, b);
  bvec4 isNaNA = isnan(a);
  bvec4 isNaNB = isnan(b);
  bvec4 isNaN = bvec4(isNaNA.x || isNaNB.x, isNaNA.y || isNaNB.y, isNaNA.z || isNaNB.z, isNaNA.w || isNaNB.w);
  `+Cs+`
  return result;
`,o_=et({opSnippet:r_,packedOpSnippet:a_}),i_={kernelName:Mr,backendName:"webgl",kernelFunc:o_};const c_=Ft+`
  if ((x < -1.0) || (x > 1.0)) return NAN;
return (log(1.0 + x) - log(1.0 - x)) / 2.0;`,u_=he({opSnippet:c_}),l_={kernelName:Br,backendName:"webgl",kernelFunc:u_};class Ar{constructor(e,t,s,r=!1,a=!1){if(this.variableNames=["x"],t==="avg"&&s)throw new Error("Cannot compute positions for average pool.");const o=e.filterWidth,i=e.strideHeight,c=e.strideWidth,u=e.dilationHeight,l=e.dilationWidth,d=e.effectiveFilterHeight,p=e.effectiveFilterWidth,h=e.padInfo.top,f=e.padInfo.left;this.outputShape=e.outShape;const g=t==="avg",m=`((batch  * ${e.inHeight} + xR) * ${e.inWidth} + xC) * ${e.inChannels} + d`,y=`(xR * ${e.inWidth} + xC) * ${e.inChannels} + d`;let x="0.0";if(g||(x="-1.0 / 1e-20"),s){this.userCode=`
        const ivec2 strides = ivec2(${i}, ${c});
        const ivec2 pads = ivec2(${h}, ${f});

        void main() {
          ivec4 coords = getOutputCoords();
          int batch = coords[0];
          int d = coords[3];

          ivec2 xRCCorner = coords.yz * strides - pads;
          int xRCorner = xRCCorner.x;
          int xCCorner = xRCCorner.y;

          // max/min x(?, ?, d) to get y(yR, yC, d).
          // ? = to be determined
          float minMaxValue = 0.0;
          float minMaxValueFound = 0.0;
          int minMaxPosition = 0;
          float avgValue = 0.0;

          for (int wR = 0; wR < ${d};
              wR += ${u}) {
            int xR = xRCorner + wR;

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int wC = 0; wC < ${p};
                wC += ${l}) {
              int xC = xCCorner + wC;

              if (xC < 0 || xC >= ${e.inWidth}) {
                continue;
              }

              float value = getX(batch, xR, xC, d);

              // If a min / max value has already been found, use it. If not,
              // use the current value.
              float currMinMaxValue = mix(
                  value, minMaxValue, minMaxValueFound);
              if (value >= currMinMaxValue) {
                minMaxValue = value;
                minMaxValueFound = 1.0;
                minMaxPosition = ${r?a?m:y:`wR * ${p} + wC`};
              }
            }
          }
          setOutput(float(minMaxPosition));
        }
      `;return}const $="max";let w=`${t}(${t}(${t}(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])`;t==="avg"&&(w="avgValue / max(count, 1.0)");const N=Math.floor(o/4)*4,I=o%4,E=`
      if (${g}) {
        avgValue += dot(values, ones);
      } else {
        minMaxValue = ${$}(values, minMaxValue);
      }
    `;this.userCode=`
      const ivec2 strides = ivec2(${i}, ${c});
      const ivec2 pads = ivec2(${h}, ${f});
      const float initializationValue = ${x};
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float count = 0.0;

      float getValue(int batch, int xR, int xC, int d) {
        if (xC < 0 || xC >= ${e.inWidth}) {
          return initializationValue;
        }
        count += 1.0;
        return getX(batch, xR, xC, d);
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d = coords[3];

        ivec2 xRCCorner = coords.yz * strides - pads;
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // max/min x(?, ?, d) to get y(yR, yC, d).
        // ? = to be determined
        vec4 minMaxValue = vec4(${x});
        float avgValue = 0.0;
        count = 0.0;

        for (int wR = 0; wR < ${d};
            wR += ${u}) {
          int xR = xRCorner + wR;

          if (xR < 0 || xR >= ${e.inHeight}) {
            continue;
          }

          for (int wC = 0; wC < ${N}; wC += 4) {
            int xC = xCCorner + wC * ${l};

            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              getValue(batch, xR, xC + ${l}, d),
              getValue(batch, xR, xC + 2 * ${l}, d),
              getValue(batch, xR, xC + 3 * ${l}, d)
            );

            ${E}
          }

          int xC = xCCorner + ${N};
          if (${I===1}) {
            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              initializationValue,
              initializationValue,
              initializationValue
            );

            ${E}
          } else if (${I===2}) {
            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              getValue(batch, xR, xC + ${l}, d),
              initializationValue,
              initializationValue
            );

            ${E}
          } else if (${I===3}) {
            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              getValue(batch, xR, xC + ${l}, d),
              getValue(batch, xR, xC + 2 * ${l}, d),
              initializationValue
            );

            ${E}
          }
        }
        setOutput(${w});
      }
    `}}class Cp{constructor(e,t,s,r=!1,a=!1){if(this.variableNames=["x"],t==="avg"&&s)throw new Error("Cannot compute positions for average pool.");const o=e.filterWidth,i=e.strideDepth,c=e.strideHeight,u=e.strideWidth,l=e.dilationDepth,d=e.dilationHeight,p=e.dilationWidth,h=e.effectiveFilterDepth,f=e.effectiveFilterHeight,g=e.effectiveFilterWidth,m=e.padInfo.front,y=e.padInfo.top,x=e.padInfo.left;this.outputShape=e.outShape;const $=t==="avg";let w="0.0";if($||(w="-1.0 / 1e-20"),s){this.userCode=`
        const ivec3 strides =
            ivec3(${i}, ${c}, ${u});
        const ivec3 pads = ivec3(${m}, ${y}, ${x});

        void main() {
          ivec5 coords = getOutputCoords();
          int batch = coords.x;
          int ch = coords.u;

          ivec3 xCorner = ivec3(coords.y, coords.z, coords.w) * strides - pads;
          int xDCorner = xCorner.x;
          int xRCorner = xCorner.y;
          int xCCorner = xCorner.z;

          // max/min x(?, ?, ?, ch) to get y(yD, yR, yC, ch).
          // ? = to be determined
          float minMaxValue = 0.0;
          float minMaxValueFound = 0.0;
          int minMaxPosition = 0;

          for (int wD = 0; wD < ${h};
              wD += ${l}) {
            int xD = xDCorner + wD;

            if (xD < 0 || xD >= ${e.inDepth}) {
              continue;
            }

            for (int wR = 0; wR < ${f};
                wR += ${d}) {
              int xR = xRCorner + wR;

              if (xR < 0 || xR >= ${e.inHeight}) {
                continue;
              }

              for (int wC = 0; wC < ${g};
                  wC += ${p}) {
                int xC = xCCorner + wC;

                if (xC < 0 || xC >= ${e.inWidth}) {
                  continue;
                }

                float value = getX(batch, xD, xR, xC, ch);

                // If a min / max value has already been found, use it. If not,
                // use the current value.
                float currMinMaxValue = mix(
                    value, minMaxValue, minMaxValueFound);
                if (value >= currMinMaxValue) {
                  minMaxValue = value;
                  minMaxValueFound = 1.0;
                  minMaxPosition = ${r?a?`(((batch * ${e.inDepth} + xD) * ${e.inHeight} + xR) * ${e.inWidth} + xC) * ${e.inChannels} + ch`:`((xD * ${e.inHeight} + xR) * ${e.inWidth} + xC) * ${e.inChannels} + ch`:`wD * ${f} * ${g} +
                      wR * ${g} + wC`};
                }
              }
            }
          }
          setOutput(float(minMaxPosition));
        }
      `;return}const N="max";let I=`${t}(${t}(${t}(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])`;t==="avg"&&(I="avgValue / max(count, 1.0)");const E=Math.floor(o/4)*4,R=o%4,k=`
      if (${$}) {
        avgValue += dot(values, ones);
      } else {
        minMaxValue = ${N}(values, minMaxValue);
      }
    `;this.userCode=`
      const ivec3 strides =
        ivec3(${i}, ${c}, ${u});
      const ivec3 pads = ivec3(${m}, ${y}, ${x});
      const float initializationValue = ${w};
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float count = 0.0;

      float getValue(int batch, int xD, int xR, int xC, int ch) {
        if (xC < 0 || xC >= ${e.inWidth}) {
          return initializationValue;
        }
        count += 1.0;
        return getX(batch, xD, xR, xC, ch);
      }

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int ch = coords.u;

        ivec3 xCorner = ivec3(coords.y, coords.z, coords.w) * strides - pads;
        int xDCorner = xCorner.x;
        int xRCorner = xCorner.y;
        int xCCorner = xCorner.z;

        // max/min x(?, ?, ?, d) to get y(yD, yR, yC, ch).
        // ? = to be determined
        vec4 minMaxValue = vec4(${w});
        float avgValue = 0.0;
        count = 0.0;

        for (int wD = 0; wD < ${h};
            wD += ${l}) {
          int xD = xDCorner + wD;

          if (xD < 0 || xD >= ${e.inDepth}) {
            continue;
          }

          for (int wR = 0; wR < ${f};
            wR += ${d}) {
            int xR = xRCorner + wR;

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int wC = 0; wC < ${E}; wC += 4) {
              int xC = xCCorner + wC * ${p};

              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                getValue(batch, xD, xR, xC + ${p}, ch),
                getValue(batch, xD, xR, xC + 2 * ${p}, ch),
                getValue(batch, xD, xR, xC + 3 * ${p}, ch)
              );

              ${k}
            }

            int xC = xCCorner + ${E};
            if (${R===1}) {
              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                initializationValue,
                initializationValue,
                initializationValue
              );

              ${k}
            } else if (${R===2}) {
              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                getValue(batch, xD, xR, xC + ${p}, ch),
                initializationValue,
                initializationValue
              );

              ${k}
            } else if (${R===3}) {
              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                getValue(batch, xD, xR, xC + ${p}, ch),
                getValue(batch, xD, xR, xC + 2 * ${p}, ch),
                initializationValue
              );

              ${k}
            }
          }
        }
        setOutput(${I});
      }
    `}}function d_(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e;Ja(r,"avgPool");const{filterSize:a,strides:o,pad:i,dimRoundingMode:c}=s,u=1;S(st(o,u),()=>`Error in avgPool: Either strides or dilations must be 1. Got strides ${o} and dilations '${u}'`);const l=Ot(r.shape,a,o,u,i,c);if(l.filterWidth===1&&l.filterHeight===1&&we(l.inShape,l.outShape))return vt({inputs:{x:r},backend:t});const d=new Ar(l,"avg",!1);return t.runWebGLProgram(d,[r],"float32")}const p_={kernelName:ri,backendName:"webgl",kernelFunc:d_};function h_(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{filterSize:a,strides:o,pad:i,dimRoundingMode:c,dataFormat:u}=s,l=[1,1,1],d=bn(r.shape,a,o,l,i,c,u),p=new Cp(d,"avg",!1);return t.runWebGLProgram(p,[r],"float32")}const f_={kernelName:ai,backendName:"webgl",kernelFunc:h_};class m_{constructor(e){this.variableNames=["dy"],this.outputShape=e.inShape;const t=e.filterHeight,s=e.filterWidth,r=e.strideHeight,a=e.strideWidth,o=e.dilationHeight,i=e.dilationWidth,c=e.effectiveFilterHeight,u=e.effectiveFilterWidth,l=c-1-e.padInfo.top,d=u-1-e.padInfo.left,p=1/(t*s);this.userCode=`
      const ivec2 pads = ivec2(${l}, ${d});
      const float avgMultiplier = float(${p});

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];

        ivec2 dyRCCorner = coords.yz - pads;
        int dyRCorner = dyRCCorner.x;
        int dyCCorner = dyRCCorner.y;

        // Convolve dy(?, ?, d) with pos mask(:, :, d) to get dx(xR, xC, d).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${c};
            wR += ${o}) {
          float dyR = float(dyRCorner + wR) / ${r}.0;

          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          for (int wC = 0; wC < ${u};
            wC+= ${i}) {
            float dyC = float(dyCCorner + wC) / ${a}.0;

            if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            float dyValue = getDy(b, idyR, idyC, d);

            dotProd += dyValue * avgMultiplier;
          }
        }
        setOutput(dotProd);
      }
    `}}class g_{constructor(e){this.variableNames=["dy"],this.outputShape=e.inShape;const t=e.filterDepth,s=e.filterHeight,r=e.filterWidth,a=e.strideDepth,o=e.strideHeight,i=e.strideWidth,c=e.dilationDepth,u=e.dilationHeight,l=e.dilationWidth,d=e.effectiveFilterDepth,p=e.effectiveFilterHeight,h=e.effectiveFilterWidth,f=d-1-e.padInfo.front,g=p-1-e.padInfo.top,m=h-1-e.padInfo.left,y=1/(t*s*r);this.userCode=`
      const ivec3 pads = ivec3(${f}, ${g}, ${m});
      const float avgMultiplier = float(${y});

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int ch = coords.u;

        ivec3 dyCorner = ivec3(coords.y, coords.z, coords.w) - pads;
        int dyDCorner = dyCorner.x;
        int dyRCorner = dyCorner.y;
        int dyCCorner = dyCorner.z;

        // Convolve dy(?, ?, ?, d) with pos mask(:, :, :, ch) to get
        // dx(xD, xR, xC, ch).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;

        for (int wD = 0; wD < ${d};
            wD += ${c}) {
          float dyD = float(dyDCorner + wD) / ${a}.0;

          if (dyD < 0.0 || dyD >= ${e.outDepth}.0 || fract(dyD) > 0.0) {
            continue;
          }
          int idyD = int(dyD);

          for (int wR = 0; wR < ${p};
              wR += ${u}) {
            float dyR = float(dyRCorner + wR) / ${o}.0;

            if (dyR < 0.0 || dyR >= ${e.outHeight}.0 ||
                fract(dyR) > 0.0) {
              continue;
            }
            int idyR = int(dyR);

            for (int wC = 0; wC < ${h};
                wC += ${l}) {
              float dyC = float(dyCCorner + wC) / ${i}.0;

              if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                  fract(dyC) > 0.0) {
                continue;
              }
              int idyC = int(dyC);

              float dyValue = getDy(batch, idyD, idyR, idyC, ch);

              dotProd += dyValue * avgMultiplier;
            }
          }
        }
        setOutput(dotProd);
      }
    `}}function y_(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,input:a}=e,o=a,{filterSize:i,strides:c,pad:u,dimRoundingMode:l}=s,d=[1,1,1],p=bn(o.shape,i,c,d,u,l),h=new g_(p);return t.runWebGLProgram(h,[r],o.dtype)}const x_={kernelName:Il,backendName:"webgl",kernelFunc:y_};function b_(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,input:a}=e,o=a;Ja([r,a],"avgPoolGrad");const{filterSize:i,strides:c,pad:u}=s,l=Ot(o.shape,i,c,1,u),d=new m_(l);return t.runWebGLProgram(d,[r],o.dtype)}const w_={kernelName:Sl,backendName:"webgl",kernelFunc:b_};function $_(n){const{inputs:e,backend:t,attrs:s}=n,{a:r,b:a}=e,{transposeA:o,transposeB:i}=s;return Wo({a:r,b:a,transposeA:o,transposeB:i,backend:t})}const v_={kernelName:oi,backendName:"webgl",kernelFunc:$_};class N_{constructor(e,t,s,r,a,o){this.outputShape=[],this.variableNames=["x","mean","variance"],de(e,t),de(e,s);let i="0.0";r!=null&&(de(e,r),this.variableNames.push("offset"),i="getOffsetAtOutCoords()");let c="1.0";a!=null&&(de(e,a),this.variableNames.push("scale"),c="getScaleAtOutCoords()"),this.outputShape=e,this.userCode=`
      void main() {
        float x = getXAtOutCoords();
        float mean = getMeanAtOutCoords();
        float variance = getVarianceAtOutCoords();
        float offset = ${i};
        float scale = ${c};
        float inv = scale * inversesqrt(variance + float(${o}));
        setOutput(dot(vec3(x, -mean, offset), vec3(inv, inv, 1)));
      }
    `}}class C_{constructor(e,t,s,r,a,o){this.packedInputs=!0,this.packedOutput=!0,this.variableNames=["x","mean","variance"],de(e,t),de(e,s);let i="vec4(0.0)";r!=null&&(de(e,r),this.variableNames.push("offset"),i="getOffsetAtOutCoords()");let c="vec4(1.0)";a!=null&&(de(e,a),this.variableNames.push("scale"),c="getScaleAtOutCoords()"),this.outputShape=e,this.userCode=`
      void main() {
        vec4 offset = ${i};
        vec4 scale = ${c};

        vec4 x = getXAtOutCoords();
        vec4 mean = getMeanAtOutCoords();
        vec4 variance = getVarianceAtOutCoords();

        vec4 inv = scale * inversesqrt(variance + vec4(${o}));

        setOutput((x - mean) * inv + offset);
      }
    `}}const S_=({inputs:n,backend:e,attrs:t})=>{const{x:s,mean:r,variance:a,offset:o,scale:i}=n;S(r.shape.length===a.shape.length,()=>"Batch normalization gradient requires mean and variance to have equal ranks."),S(o==null||r.shape.length===o.shape.length,()=>"Batch normalization gradient requires mean and offset to have equal ranks."),S(i==null||r.shape.length===i.shape.length,()=>"Batch normalization gradient requires mean and scale to have equal ranks.");let{varianceEpsilon:c}=t;c==null&&(c=.001);const u=[s,r,a];let l=null;o!=null&&(l=o.shape,u.push(o));let d=null;i!=null&&(d=i.shape,u.push(i));const p=L().getBool("WEBGL_PACK_NORMALIZATION")?new C_(s.shape,r.shape,a.shape,l,d,c):new N_(s.shape,r.shape,a.shape,l,d,c);return e.runWebGLProgram(p,u,u[0].dtype)},I_={kernelName:Di,backendName:"webgl",kernelFunc:S_};class T_{constructor(e){this.variableNames=["source"],this.outputShape=e,this.rank=e.length;const t=$e(this.rank);this.customUniforms=[{name:"start",arrayIndex:this.rank,type:"int"}];const s=k_(this.rank);let r;const a=e.map((o,i)=>`sourceLoc.${nl[i]} = start[${i}] + coords.${nl[i]};`);r=`
        ${t} sourceLoc;
        ${t} coords = getOutputCoords();
        ${a.join(`
`)}
      `,this.userCode=`
      void main() {
        ${r}
        setOutput(getSource(${s}));
      }
    `}}const nl=["x","y","z","w","u","v"];function k_(n){if(n===1)return"sourceLoc";if(n<=6)return nl.slice(0,n).map(e=>"sourceLoc."+e).join(",");throw Error(`Slicing for rank ${n} is not yet supported`)}class E_{constructor(e){this.variableNames=["source"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e,this.rank=e.length,this.customUniforms=[{name:"start",arrayIndex:this.rank,type:"int"}];const t=$e(this.rank),s=ct("coords",this.rank),r=ct("sourceLoc",this.rank),a=this.rank===1?"sourceLoc":`vec2(${r.slice(-2).join()})`,o=`getChannel(getSource(${r.join()}), ${a})`,i=`
      result.x = ${o};
      if (++${s[this.rank-1]} < ${e[this.rank-1]}) {
        ++${r[this.rank-1]};
        result.y = ${o};
        --${r[this.rank-1]};
      }
    `,c=this.rank===1?"":`
      --${s[this.rank-1]};
      if (++${s[this.rank-2]} < ${e[this.rank-2]}) {
        ++${r[this.rank-2]};
        result.z = ${o};
        if (++${s[this.rank-1]} < ${e[this.rank-1]}) {
          ++${r[this.rank-1]};
          result.w = ${o};
        }
      }
    `,u=this.rank<=4?`sourceLoc = coords +
            ${t}(${e.map((l,d)=>`start[${d}]`).join()});`:e.map((l,d)=>`${r[d]} = ${s[d]} + start[${d}];`).join(`
`);this.userCode=`
      void main() {
        ${t} coords = getOutputCoords();
        ${t} sourceLoc;
        ${u}
        vec4 result = vec4(0.);
        ${i}
        ${c}
        setOutput(result);
      }
    `}}function R_(n,e,t,s){const r=s.texData.get(n.dataId),a=s.makeTensorInfo(t,n.dtype),o=s.texData.get(a.dataId);Object.assign(o,r),o.refCount=1,o.shape=t,o.dtype=n.dtype;let i=Wd(e,ne(n.shape));r.slice&&(i+=r.slice.flatOffset),o.slice={flatOffset:i,origDataId:r.slice&&r.slice.origDataId||n.dataId};const c=s.dataRefCount.get(o.slice.origDataId)||1;return s.dataRefCount.set(o.slice.origDataId,c+1),a}function rr(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{begin:a,size:o}=s,[i,c]=zd(r,a,o);if(Vd(r,i,c),M(c)===0)return t.makeTensorInfo(c,r.dtype,[]);if(t.shouldExecuteOnCPU([r])||r.dtype==="string"){const d=t.texData.get(r.dataId),p=vE(d.values,i,c,r.shape,r.dtype);return t.makeTensorInfo(c,r.dtype,p)}const{isPacked:u}=t.texData.get(r.dataId),l=Md(r.shape,i,c);if(u||!l){const d=L().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new E_(c):new T_(c),p=[i];return t.runWebGLProgram(d,[r],r.dtype,p)}return t.uploadToGPU(r.dataId),R_(r,i,c,t)}const __={kernelName:bc,backendName:"webgl",kernelFunc:rr};const A_=n=>{const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{blockShape:a,crops:o}=s;S(r.shape.length<=4,()=>"batchToSpaceND for rank > 4 with a WebGL backend not implemented yet");const i=a.reduce((x,$)=>x*$),c=Xa(r.shape,a,i),u=Ya(c.length,a.length),l=Qa(r.shape,a,i),d=qd(o,a.length),p=Kd(l,o,a.length),h=[],f=Y({inputs:{x:r},backend:t,attrs:{shape:c}}),g=lt({inputs:{x:f},backend:t,attrs:{perm:u}}),m=Y({inputs:{x:g},backend:t,attrs:{shape:l}}),y=rr({inputs:{x:m},backend:t,attrs:{begin:d,size:p}});return h.push(f),h.push(g),h.push(m),h.forEach(x=>t.disposeIntermediateTensorInfo(x)),y},O_={kernelName:ii,backendName:"webgl",kernelFunc:A_};function D_(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,weights:a}=e,{size:o}=s,i=t.readSync(r.dataId),c=t.readSync(a.dataId),u=qx(i,c,a.dtype,a.shape,o);return t.makeTensorInfo([o],a.dtype,u)}const F_={kernelName:ci,backendName:"webgl",kernelFunc:D_};const P_=`
  int r = int(a.r) & int(b.r);
  int g = int(a.g) & int(b.g);
  int rb = int(a.b) & int(b.b);
  int ra = int(a.a) & int(b.a);
  return vec4(r, g, rb, ra);
`,L_=`
  return float(int(a.r) & int(b.r));
`;function V_(n){const{inputs:e,backend:t}=n,{a:s,b:r}=e,a=L().getBool("WEBGL_PACK_BINARY_OPERATIONS"),o=L().getNumber("WEBGL_VERSION");if(t.shouldExecuteOnCPU([s,r])||o===1){const c=t.texData.get(s.dataId).values,u=t.texData.get(r.dataId).values,[l,d]=j2(s.shape,r.shape,c,u,s.dtype),p=t.makeTensorInfo(d,s.dtype),h=t.texData.get(p.dataId);return h.values=l,p}let i;return a?i=new nr(P_,s.shape,r.shape,!1):i=new ys(L_,s.shape,r.shape),t.runWebGLProgram(i,[s,r],s.dtype)}const B_={kernelName:Wr,backendName:"webgl",kernelFunc:V_};function M_(n){const{inputs:e,backend:t}=n,{s0:s,s1:r}=e,a=t.readSync(s.dataId),o=t.readSync(r.dataId),i=de(Array.from(a),Array.from(o));return t.makeTensorInfo([i.length],"int32",Int32Array.from(i))}const W_={kernelName:ui,backendName:"webgl",kernelFunc:M_};const z_="return float(a != b);",ib=et({opSnippet:z_,cpuKernelImpl:hE,dtype:"bool"}),U_={kernelName:xa,backendName:"webgl",kernelFunc:ib};function to(n){const{inputs:e,backend:t}=n,{input:s}=e,r=t.texData.get(s.dataId);return vt({inputs:{x:r.complexTensorInfos.real},backend:t})}const G_={kernelName:lc,backendName:"webgl",kernelFunc:to};const H_="return float(int(x));";function j_(n,e){const t=new qt(n.shape,H_),s=e.runWebGLProgram(t,[n],"int32");return{dataId:s.dataId,shape:s.shape,dtype:s.dtype}}function sl(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{dtype:a}=s;if(a==="complex64"){if(r.dtype==="complex64")return vt({inputs:{x:r},backend:t});const o=Vn(r.shape),i=sl({inputs:{x:r},backend:t,attrs:{dtype:"float32"}}),c=Kn({inputs:{real:i,imag:o},backend:t});return o.dispose(),t.disposeIntermediateTensorInfo(i),c}if(r.dtype==="complex64"){const o=to({inputs:{input:r},backend:t}),i=sl({inputs:{x:o},backend:t,attrs:{dtype:a}});return t.disposeIntermediateTensorInfo(o),i}if(!$l(r.dtype,a)){const o=vt({inputs:{x:r},backend:t});return{dataId:o.dataId,shape:o.shape,dtype:a}}if(t.shouldExecuteOnCPU([r])){const o=t.texData.get(r.dataId).values,[i,c,u]=q2(o,r.shape,r.dtype,a);return t.makeTensorInfo(i,c,u)}if(a==="int32")return j_(r,t);if(a==="bool"){const o=t.makeTensorInfo([],"bool",He("bool",1)),c=ib({inputs:{a:r,b:o},backend:t});return t.disposeIntermediateTensorInfo(o),c}throw new Error(`Error in Cast: failed to cast ${r.dtype} to ${a}`)}const q_={kernelName:zr,backendName:"webgl",kernelFunc:sl};const vh="return ceil(x);",K_=he({opSnippet:vh,packedOpSnippet:vh,cpuKernelImpl:K2}),X_={kernelName:Ur,backendName:"webgl",kernelFunc:K_};class Y_{constructor(e){this.variableNames=["A"],this.customUniforms=[{name:"minVal",type:"float"},{name:"maxVal",type:"float"}],this.outputShape=e,this.userCode=`

      void main() {
        float value = getAAtOutCoords();
        if (isnan(value)) {
          setOutput(value);
          return;
        }

        setOutput(clamp(value, minVal, maxVal));
      }
    `}}class Q_{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"minVal",type:"float"},{name:"maxVal",type:"float"}],this.outputShape=e,this.userCode=`
      void main() {
        vec4 value = getAAtOutCoords();

        if (any(isnan(value))) {
          setOutput(value);
          return;
        }

        setOutput(clamp(value, vec4(minVal), vec4(maxVal)));
      }
    `}}function Z_(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{clipValueMin:a,clipValueMax:o}=s;let i;L().getBool("WEBGL_PACK_CLIP")?i=new Q_(r.shape):i=new Y_(r.shape);const c=[[a],[o]];return t.runWebGLProgram(i,[r],r.dtype,c)}const J_={kernelName:Gr,backendName:"webgl",kernelFunc:Z_};class eA{constructor(e){this.variableNames=["real","imag"],this.outputShape=e,this.userCode=`
      void main() {
        float re = abs(getRealAtOutCoords());
        float im = abs(getImagAtOutCoords());
        float mx = max(re, im);

        // sadly the length function in glsl is not underflow-safe
        // (at least not on Intel GPUs). So the safe solution is
        // to ensure underflow-safety in all cases.
        setOutput(
          mx == 0.0 ? 0.0 : mx * length(vec2(1, min(re, im)/mx))
        );
      }
    `}}function Nh(n,e){return{dataId:e.dataId,dtype:e.dtype,shape:n.shape}}function tA(n){const{inputs:e,backend:t}=n,{x:s}=e,r=t.texData.get(s.dataId),a=new eA(s.shape),o=[Nh(s,r.complexTensorInfos.real),Nh(s,r.complexTensorInfos.imag)];return t.runWebGLProgram(a,o,o[0].dtype)}const nA={kernelName:di,backendName:"webgl",kernelFunc:tA};class sA{constructor(e){this.outputShape=[],this.outputShape=Xt(e,1),this.variableNames=e.map((o,i)=>`T${i}`);const t=new Array(e.length-1);t[0]=e[0][1];for(let o=1;o<t.length;o++)t[o]=t[o-1]+e[o][1];const s=[`if (yC < ${t[0]}) setOutput(getT0(yR, yC));`];for(let o=1;o<t.length;o++){const i=t[o-1];s.push(`else if (yC < ${t[o]}) setOutput(getT${o}(yR, yC-${i}));`)}const r=t.length,a=t[t.length-1];s.push(`else setOutput(getT${r}(yR, yC-${a}));`),this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int yR = coords.x;
        int yC = coords.y;

        ${s.join(`
        `)}
      }
    `}}class rA{constructor(e,t){this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[],this.outputShape=Xt(e,t);const s=this.outputShape,r=s.length,a=$e(r),o=ct("coords",r),i=["x","y","z","w","u","v"].slice(0,r);this.variableNames=e.map((g,m)=>`T${m}`);const c=new Array(e.length-1);c[0]=e[0][t];for(let g=1;g<c.length;g++)c[g]=c[g-1]+e[g][t];const u=i[t],l=i.slice(-2),d=i.join();let p=`if (${u} < ${c[0]}) {
        return getChannel(
            getT0(${d}), vec2(${l.join()}));
        }`;for(let g=1;g<c.length;g++){const m=c[g-1];p+=`
        if (${u} < ${c[g]}  && ${u} >= ${c[g-1]}) {
          return getChannel(
            getT${g}(${mo(i,u,m)}),
            vec2(${mo(l,u,m)}));
        }`}const h=c.length,f=c[c.length-1];p+=`
        return getChannel(
          getT${h}(${mo(i,u,f)}),
          vec2(${mo(l,u,f)}));`,this.userCode=`
      float getValue(${i.map(g=>"int "+g)}) {
        ${p}
      }

      void main() {
        ${a} coords = getOutputCoords();
        vec4 result = vec4(getValue(${o}), 0., 0., 0.);

        ${o[r-1]} = ${o[r-1]} + 1;
        if (${o[r-1]} < ${s[r-1]}) {
          result.g = getValue(${o});
        }

        ${o[r-2]} = ${o[r-2]} + 1;
        if (${o[r-2]} < ${s[r-2]}) {
          result.a = getValue(${o});
        }

        ${o[r-1]} = ${o[r-1]} - 1;
        if (${o[r-2]} < ${s[r-2]} &&
            ${o[r-1]} < ${s[r-1]}) {
          result.b = getValue(${o});
        }
        setOutput(result);
      }
    `}}function mo(n,e,t){const s=n.indexOf(e);return n.map((a,o)=>o===s?`${a} - ${t}`:a).join()}function mu(n){const{inputs:e,backend:t}=n,{input:s}=e,r=t.texData.get(s.dataId);return vt({inputs:{x:r.complexTensorInfos.imag},backend:t})}const aA={kernelName:Vi,backendName:"webgl",kernelFunc:mu};function dr(n,e,t){const s=n[0].dtype;if(s==="complex64"){const h=n.map(x=>to({inputs:{input:x},backend:t})),f=n.map(x=>mu({inputs:{input:x},backend:t})),g=dr(h,e,t),m=dr(f,e,t),y=Kn({inputs:{real:g,imag:m},backend:t});return h.forEach(x=>t.disposeIntermediateTensorInfo(x)),f.forEach(x=>t.disposeIntermediateTensorInfo(x)),t.disposeIntermediateTensorInfo(g),t.disposeIntermediateTensorInfo(m),y}let r=t.shouldExecuteOnCPU(n);if(s==="string"&&(r=!0),r){const h=n.map(w=>{const I=[-1,M(w.shape.slice(e))];return Y({inputs:{x:w},backend:t,attrs:{shape:I}})}),f=h.map(w=>({vals:t.readSync(w.dataId),shape:w.shape})),g=Xt(h.map(w=>w.shape),1),m=h[0].shape[0]===1,y=X2(f,g,s,m),x=Xt(n.map(w=>w.shape),e),$=t.makeTensorInfo(x,s,y);return h.forEach(w=>t.disposeIntermediateTensorInfo(w)),$}const a=n.filter(h=>M(h.shape)>0),o=L().getBool("WEBGL_PACK_ARRAY_OPERATIONS")&&a[0].shape.length>1;if(a.length===1){const h=o?new qt(n[0].shape,Tn):new _n(n[0].shape,Tn);return t.runWebGLProgram(h,n,s)}const i=L().getNumber("WEBGL_MAX_TEXTURES_IN_SHADER");if(a.length>i){const h=[];for(let g=0;g<a.length;g+=i){const m=a.slice(g,g+i);h.push(dr(m,e,t))}const f=dr(h,e,t);for(const g of h)t.disposeIntermediateTensorInfo(g);return f}if(o){const h=new rA(a.map(f=>f.shape),e);return t.runWebGLProgram(h,a,s)}const{tensors2D:c,outShape:u}=oA(a,e,t),l=new sA(c.map(h=>h.shape)),d=t.runWebGLProgram(l,c,s);c.forEach(h=>t.disposeIntermediateTensorInfo(h));const p=Y({inputs:{x:d},attrs:{shape:u},backend:t});return t.disposeIntermediateTensorInfo(d),p}function oA(n,e,t){const s=Xt(n.map(a=>a.shape),e);return{tensors2D:n.map(a=>Y({inputs:{x:a},attrs:{shape:[-1,M(a.shape.slice(e))]},backend:t})),outShape:s}}function cb(n){const{inputs:e,backend:t,attrs:s}=n,{axis:r}=s,a=fe(r,e[0].shape)[0],o=e.map(u=>u.shape);Gd(o,a);const i=Xt(e.map(u=>u.shape),a);if(M(i)===0)return t.makeTensorInfo(i,e[0].dtype,[]);const c=e.filter(u=>M(u.shape)>0);return c.length===1?vt({inputs:{x:c[0]},backend:t}):dr(c,a,t)}const iA={kernelName:pi,backendName:"webgl",kernelFunc:cb};class ub{constructor(e,t=!1,s=null,r=!1,a=!1){this.variableNames=["x","W"],this.outputShape=e.outShape;const o=e.padInfo.top,i=e.padInfo.left,c=e.strideHeight,u=e.strideWidth,l=e.dilationHeight,d=e.dilationWidth,p=e.filterHeight,h=e.filterWidth,f=Math.floor(e.inChannels/4)*4,g=e.inChannels%4,m=e.dataFormat==="channelsLast",y=m?1:2,x=m?2:3,$=m?3:1;let w="",N="";s&&(r?w=`float activation(float a) {
          float b = getPreluActivationWeightsAtOutCoords();
          ${s}
        }`:a?w=`float activation(float a) {
          float b = getLeakyreluAlphaAtOutCoords();
          ${s}
        }`:w=`
          float activation(float x) {
            ${s}
          }
        `,N="result = activation(result);");const I=t?"result += getBiasAtOutCoords();":"";t&&this.variableNames.push("bias"),r&&this.variableNames.push("preluActivationWeights"),a&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${w}

      const ivec2 strides = ivec2(${c}, ${u});
      const ivec2 pads = ivec2(${o}, ${i});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d2 = coords[${$}];

        ivec2 xRCCorner =
            ivec2(coords[${y}], coords[${x}]) * strides - pads;
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // Convolve x(?, ?, d1) with w(:, :, d1, d2) to get y(yR, yC, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${p}; wR++) {
          int xR = xRCorner + wR * ${l};

          if (xR < 0 || xR >= ${e.inHeight}) {
            continue;
          }

          for (int wC = 0; wC < ${h}; wC++) {
            int xC = xCCorner + wC * ${d};

            if (xC < 0 || xC >= ${e.inWidth}) {
              continue;
            }

            for (int d1 = 0; d1 < ${f}; d1 += 4) {
              vec4 wValues = vec4(
                getW(wR, wC, d1, d2),
                getW(wR, wC, d1 + 1, d2),
                getW(wR, wC, d1 + 2, d2),
                getW(wR, wC, d1 + 3, d2)
              );

              if (${m}) {
                vec4 xValues = vec4(
                  getX(batch, xR, xC, d1),
                  getX(batch, xR, xC, d1 + 1),
                  getX(batch, xR, xC, d1 + 2),
                  getX(batch, xR, xC, d1 + 3)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec4 xValues = vec4(
                  getX(batch, d1, xR, xC),
                  getX(batch, d1 + 1, xR, xC),
                  getX(batch, d1 + 2, xR, xC),
                  getX(batch, d1 + 3, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }
            }

            if (${g===1}) {

              if (${m}) {
                dotProd +=
                    getX(batch, xR, xC, ${f}) *
                    getW(wR, wC, ${f}, d2);
              } else {
                dotProd +=
                    getX(batch, ${f}, xR, xC) *
                    getW(wR, wC, ${f}, d2);
              }

            } else if (${g===2}) {
              vec2 wValues = vec2(
                getW(wR, wC, ${f}, d2),
                getW(wR, wC, ${f} + 1, d2)
              );

              if (${m}) {
                vec2 xValues = vec2(
                  getX(batch, xR, xC, ${f}),
                  getX(batch, xR, xC, ${f} + 1)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec2 xValues = vec2(
                  getX(batch, ${f}, xR, xC),
                  getX(batch, ${f} + 1, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }

            } else if (${g===3}) {
              vec3 wValues = vec3(
                getW(wR, wC, ${f}, d2),
                getW(wR, wC, ${f} + 1, d2),
                getW(wR, wC, ${f} + 2, d2)
              );

              if (${m}) {
                vec3 xValues = vec3(
                  getX(batch, xR, xC, ${f}),
                  getX(batch, xR, xC, ${f} + 1),
                  getX(batch, xR, xC, ${f} + 2)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec3 xValues = vec3(
                  getX(batch, ${f}, xR, xC),
                  getX(batch, ${f} + 1, xR, xC),
                  getX(batch, ${f} + 2, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }

            }
          }
        }

        float result = dotProd;
        ${I}
        ${N}
        setOutput(result);
      }
    `}}class cA{constructor(e){this.variableNames=["x","W"],this.outputShape=e.outShape;const t=e.padInfo.front,s=e.padInfo.top,r=e.padInfo.left,a=e.strideDepth,o=e.strideHeight,i=e.strideWidth,c=e.dilationDepth,u=e.dilationHeight,l=e.dilationWidth,d=e.filterDepth,p=e.filterHeight,h=e.filterWidth,f=Math.floor(e.inChannels/4)*4,g=e.inChannels%4;this.userCode=`
      const ivec3 strides = ivec3(${a}, ${o}, ${i});
      const ivec3 pads = ivec3(${t}, ${s}, ${r});

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int d2 = coords.u;

        ivec3 xFRCCorner = ivec3(coords.y, coords.z, coords.w) * strides - pads;
        int xFCorner = xFRCCorner.x;
        int xRCorner = xFRCCorner.y;
        int xCCorner = xFRCCorner.z;

        // Convolve x(?, ?, ?, d1) with w(:, :, :, d1, d2) to get
        // y(yF, yR, yC, d2). ? = to be determined. : = across all
        // values in that axis.
        float dotProd = 0.0;
        for (int wF = 0; wF < ${d}; wF++) {
          int xF = xFCorner + wF * ${c};

          if (xF < 0 || xF >= ${e.inDepth}) {
            continue;
          }

          for (int wR = 0; wR < ${p}; wR++) {
            int xR = xRCorner + wR * ${u};

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int wC = 0; wC < ${h}; wC++) {
              int xC = xCCorner + wC * ${l};

              if (xC < 0 || xC >= ${e.inWidth}) {
                continue;
              }

              for (int d1 = 0; d1 < ${f}; d1 += 4) {
                vec4 xValues = vec4(
                  getX(batch, xF, xR, xC, d1),
                  getX(batch, xF, xR, xC, d1 + 1),
                  getX(batch, xF, xR, xC, d1 + 2),
                  getX(batch, xF, xR, xC, d1 + 3)
                );
                vec4 wValues = vec4(
                  getW(wF, wR, wC, d1, d2),
                  getW(wF, wR, wC, d1 + 1, d2),
                  getW(wF, wR, wC, d1 + 2, d2),
                  getW(wF, wR, wC, d1 + 3, d2)
                );

                dotProd += dot(xValues, wValues);
              }

              if (${g===1}) {
                dotProd +=
                  getX(batch, xF, xR, xC, ${f}) *
                  getW(wF, wR, wC, ${f}, d2);
              } else if (${g===2}) {
                vec2 xValues = vec2(
                  getX(batch, xF, xR, xC, ${f}),
                  getX(batch, xF, xR, xC, ${f} + 1)
                );
                vec2 wValues = vec2(
                  getW(wF, wR, wC, ${f}, d2),
                  getW(wF, wR, wC, ${f} + 1, d2)
                );
                dotProd += dot(xValues, wValues);
              } else if (${g===3}) {
                vec3 xValues = vec3(
                  getX(batch, xF, xR, xC, ${f}),
                  getX(batch, xF, xR, xC, ${f} + 1),
                  getX(batch, xF, xR, xC, ${f} + 2)
                );
                vec3 wValues = vec3(
                  getW(wF, wR, wC, ${f}, d2),
                  getW(wF, wR, wC, ${f} + 1, d2),
                  getW(wF, wR, wC, ${f} + 2, d2)
                );
                dotProd += dot(xValues, wValues);
              }
            }
          }
        }
        setOutput(dotProd);
      }
    `}}class lb{constructor(e,t=!1,s=null,r=!1,a=!1){this.variableNames=["x","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=rt(this.outputShape.length);const o=e.padInfo.left,i=e.strideWidth,c=e.dilationWidth,u=e.filterHeight,l=e.filterWidth,d=l;let p=`
       int xR; int xC; int xCOffset;
       vec4 wTexel; vec4 previous; vec4 final;`;for(let m=0;m<l;m++)p+=`
           vec4 xTexelC${m*2};
           int xTexelC${m*2}Ready;
           vec4 xTexelC${m*2+1};
           int xTexelC${m*2+1}Ready;
           vec4 xC${m};`;p+=`
     for (int r = 0; r < ${u}; r++) {
      for (int d1 = 0; d1 < ${e.inChannels}; d1 += 2) {
       `;for(let m=0;m<l;m++)p+=`
           xTexelC${m*2} = vec4(0.0);
           xTexelC${m*2}Ready = 0;
           xTexelC${m*2+1} = vec4(0.0);
           xTexelC${m*2+1}Ready = 0;
           xC${m} = vec4(0.0);`;p+=`
         xR = xRCorner + r * dilations[0];
         if (xR >=0 && xR < inDims[0]) {
       `;for(let m=0;m<(d+1)/2;m++){const y=m*2;if(p+=`
           xC = xCCorner + ${y*c};
           `,i===1){if(y<l&&(o%2===1?(p+=`
                 xCOffset = xC + 1;
                 if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${y}Ready == 0) {
                   xTexelC${y} = getX(batch, xR, xCOffset, d1);

                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${y}.zw = vec2(0.0);
                   }
                   xTexelC${y}Ready = 1;
                 }
               `,c===1&&y>0?p+=`
                 xC${y} = vec4(xTexelC${y-2}.zw, xTexelC${y}.xy);
                 `:p+=`
                   xCOffset = xC + 1 - 2;

                   if (xCOffset >= 0 && xCOffset < inDims[1]) {
                     previous = getX(batch, xR, xCOffset, d1);

                     // Need to manually clear unused channels in case
                     // we're reading from recycled texture.
                     if (xCOffset + 1 >= inDims[1]) {
                       previous.zw = vec2(0.0);
                     }

                     xC${y} = vec4(previous.zw, xTexelC${y}.xy);
                   } else {
                     xC${y} = vec4(0.0, 0.0, xTexelC${y}.xy);
                   }
                   `):p+=`
                 if (xC >= 0 && xC < inDims[1] && xTexelC${y}Ready == 0) {
                   xTexelC${y} = getX(batch, xR, xC, d1);
                   if (xC + 1 >= inDims[1]) {
                     xTexelC${y}.zw = vec2(0.0);
                   }
                   xTexelC${y}Ready = 1;
                 }

                 xC${y} = xTexelC${y};
                 `,y+1<l)){const x=o%2===0?Yo(c):c;c%2===0&&o%2===1||c%2!==0&&o%2!==1?(p+=`
                   xCOffset = xC + imod(pads[1], 2) + ${x};

                   if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${y+1}Ready == 0) {
                     xTexelC${y+1} = getX(batch, xR, xCOffset, d1);

                     // Need to manually clear unused channels in case
                     // we're reading from recycled texture.
                     if (xCOffset + 1 >= inDims[1]) {
                       xTexelC${y+1}.zw = vec2(0.0);
                     }
                     xTexelC${y+1}Ready = 1;
                   }
                   `,c>1?p+=`
                     xCOffset -= 2;
                     if (xCOffset >= 0 && xCOffset < inDims[1]) {
                      previous = getX(batch, xR, xCOffset, d1);
                      xC${y+1} = vec4(previous.zw, xTexelC${y+1}.xy);
                     } else {
                      xC${y+1} = vec4(0.0, 0.0, xTexelC${y+1}.xy);
                     }
                     `:p+=`
                     xC${y+1} = vec4(xTexelC${y}.zw, xTexelC${y+1}.xy);
                     `):x===1?p+=`
                     xC${y+1} = xTexelC${y};
                     `:p+=`
                     xCOffset = xC + ${x};

                     if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${y+1}Ready == 0) {
                       xTexelC${y+1} = getX(batch, xR, xCOffset, d1);
                       if (xCOffset + 1 >= inDims[1]) {
                         xTexelC${y+1}.zw = vec2(0.0);
                       }
                       xTexelC${y+1}Ready = 1;
                     }

                     xC${y+1} = xTexelC${y+1};
                     `}}else y<l&&(o%2===1?(p+=`
                 xCOffset = xC + 1 - strides[1];
                 if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${y}Ready == 0) {
                   xTexelC${y} = getX(batch, xR, xCOffset, d1);
                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${y}.zw = vec2(0.0);
                   }
                   xTexelC${y}Ready = 1;
                 }

                 if(xC + 1 >= 0 && xC + 1 < inDims[1] && xTexelC${y+1}Ready == 0) {
                   xTexelC${y+1} = getX(batch, xR, xC + 1, d1);
                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xC + 2 >= inDims[1]) {
                     xTexelC${y+1}.zw = vec2(0.0);
                   }
                   xTexelC${y+1}Ready = 1;
                 }

                 xC${y} = vec4(xTexelC${y}.zw, xTexelC${y+1}.zw);
               `,y+1<l&&(p+=`
                   final = vec4(0.0);
                   xCOffset = xC + 1 + strides[1];
                   if(xCOffset >= 0 && xCOffset < inDims[1]) {
                     final = getX(batch, xR, xCOffset, d1);
                   }
                   xC${y+1} = vec4(xTexelC${y+1}.xy, final.xy);
                 `)):(p+=`
                 if(xC >= 0 && xC < inDims[1] && xTexelC${y}Ready == 0) {
                   xTexelC${y} = getX(batch, xR, xC, d1);
                   if (xC + 1 >= inDims[1]) {
                     xTexelC${y}.zw = vec2(0.0);
                   }
                   xTexelC${y}Ready = 1;
                 }

                 xCOffset = xC + strides[1];
                 if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${y+1}Ready == 0) {
                   xTexelC${y+1} = getX(batch, xR, xCOffset, d1);
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${y+1}.zw = vec2(0.);
                   }
                   xTexelC${y+1}Ready = 1;
                 }

                 xC${y} = vec4(
                   xTexelC${y}.xy, xTexelC${y+1}.xy);
               `,y+1<l&&(p+=`
                   xC${y+1} = vec4(xTexelC${y}.zw, xTexelC${y+1}.zw);
                 `)));y<l&&(p+=`
             wTexel = getW(r, ${y}, d1, d2);
             dotProd += xC${y}.xxzz * vec4(wTexel.xy, wTexel.xy);
             if(d1 + 1 < ${e.inChannels}) {
               dotProd += xC${y}.yyww * vec4(wTexel.zw, wTexel.zw);
             }
           `,y+1<l&&(p+=`
               wTexel = getW(r, ${y+1}, d1, d2);
               dotProd += xC${y+1}.xxzz * vec4(wTexel.xy, wTexel.xy);
               if(d1 + 1 < ${e.inChannels}) {
                 dotProd += xC${y+1}.yyww * vec4(wTexel.zw, wTexel.zw);
               }
             `))}p+=`
     }
   `,p+=`
     }
   `,p+=`
     }
   `;let h="",f="";s&&(r?h=`vec4 activation(vec4 a) {
           vec4 b = getPreluActivationWeightsAtOutCoords();
           ${s}
         }`:a?h=`vec4 activation(vec4 a) {
           vec4 b = getLeakyreluAlphaAtOutCoords();
           ${s}
         }`:h=`vec4 activation(vec4 x) {
           ${s}
         }`,f="result = activation(result);");const g=t?"result += getBiasAtOutCoords();":"";t&&this.variableNames.push("bias"),r&&this.variableNames.push("preluActivationWeights"),a&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
       ${h}

       void main() {
         ivec4 coords = getOutputCoords();
         int batch = coords.x;
         ivec2 xRCCorner = coords.yz * strides - pads;
         int d2 = coords.w;
         int xRCorner = xRCCorner.x;
         int xCCorner = xRCCorner.y;

         //intialize dotProd with a small epsilon seems to reduce GPU accuracy loss.
         vec4 dotProd = vec4(0.000000000000001);

         ${p}

         vec4 result = dotProd - vec4(0.000000000000001);
         ${g}
         ${f}
         setOutput(result);
       }
     `}}class uA{constructor(e,t){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"inputShape",type:"ivec4"},{name:"pad",type:"ivec2"},{name:"stride",type:"ivec2"},{name:"dilation",type:"ivec2"},{name:"inChannels",type:"int"},{name:"itemsPerBlockRow",type:"int"},{name:"outWidth",type:"int"}],this.outputShape=e,this.enableShapeUniforms=rt(this.outputShape.length);const{dataFormat:s}=t,r=dt(),a=s==="channelsLast",o=a?1:2,i=a?2:3,c=this.enableShapeUniforms?"if(blockIndex < outShape[2] && pos < outShape[1]) {":`if(blockIndex < ${e[2]} && pos < ${e[1]}) {`;let u="";for(let l=0;l<=1;l++)for(let d=0;d<=1;d++)u+=`
          blockIndex = rc.z + ${d};
          pos = rc.y + ${l};

          ${c}
            offsetY = int(blockIndex / outWidth) * stride[0] - pad[0];
            d0 = offsetY + dilation[0] * (pos / itemsPerBlockRow);

            if(d0 < inputShape[${o}] && d0 >= 0) {
              // Use custom imod instead mod. On Intel GPU, mod may generate
              // unexpected value.
              // https://github.com/tensorflow/tfjs/issues/5447
              offsetX = imod(blockIndex, outWidth) * stride[1] - pad[1];
              d1 = offsetX + dilation[1] * (imod(pos, itemsPerBlockRow) /
                  inChannels);

              if(d1 < inputShape[${i}] && d1 >= 0) {

                ch = imod(pos, inChannels);

                if (${a}) {
                  innerDims = vec2(d1, ch);
                  result[${l*2+d}] = getChannel(
                    getA(rc.x, d0, int(innerDims.x),
                    int(innerDims.y)), innerDims);
                } else {
                  innerDims = vec2(d0, d1);
                  result[${l*2+d}] = getChannel(
                    getA(rc.x, ch, int(innerDims.x),
                    int(innerDims.y)), innerDims);
                }
              }
            }
          }
        `;this.userCode=`
      void main() {
        ivec3 rc = getOutputCoords();

        vec4 result = vec4(0);

        int blockIndex, pos, offsetY, d0, offsetX, d1, ch;
        vec2 innerDims;

        ${u}

        ${r.output} = result;
      }
    `}}function zo(n,e){const t=n.length;return t>=3?e?[...n.slice(0,-3),n[t-3]*n[t-2],n[t-1]]:[...n.slice(0,-3),n[t-3],n[t-2]*n[t-1]]:!e&&t===1&&n[0]>1?[n[0],1]:null}function db({x:n,filter:e,convInfo:t,backend:s,bias:r=null,preluActivationWeights:a=null,leakyreluAlpha:o=0,activation:i=null}){const c=n.shape,u=s.texData.get(n.dataId),l=t.inChannels,d=c[0]*c[1]*c[2],p=t.outChannels,h=t.dataFormat==="channelsLast",f=!1,g=!1;let m;const y=[];if(a!=null){const w=zo(a.shape,h);w!=null&&(a=Y({inputs:{x:a},backend:s,attrs:{shape:w}}),y.push(a))}if(r!=null){const w=zo(r.shape,h);w!=null&&(r=Y({inputs:{x:r},backend:s,attrs:{shape:w}}),y.push(r))}if(!((d===1||p===1)&&l>sb)&&u.isPacked&&h&&u.texture!=null&&c[2]%2!==0&&we(u.shape.slice(-3),c.slice(-3))){const w=c[0]*c[1]*(c[2]+1),N={dataId:n.dataId,shape:[1,w,t.inChannels],dtype:n.dtype},I=u.shape;u.shape=u.shape.slice(),u.shape[u.shape.length-2]++,S(Vo(u.shape,N.shape),()=>`packed reshape ${u.shape} to ${N.shape} isn't free`);const E=Y({inputs:{x:e},backend:s,attrs:{shape:[1,t.inChannels,t.outChannels]}});y.push(E);const R=Wo({a:N,b:E,backend:s,transposeA:f,transposeB:g,bias:r,activation:i,preluActivationWeights:a,leakyreluAlpha:o}),k=s.texData.get(R.dataId);S(k.isPacked,()=>"batchMatMul result is expected to be packed"),u.shape=I,k.shape=t.outShape,m=vt({inputs:{x:R},backend:s}),m.shape=t.outShape,y.push(R)}else{const w=t.outHeight*t.outWidth,N=Y({inputs:{x:n},backend:s,attrs:{shape:h?[t.batchSize,w,t.inChannels]:[t.batchSize,t.inChannels,w]}}),I=Y({inputs:{x:e},backend:s,attrs:{shape:[1,t.inChannels,t.outChannels]}}),E=Wo({a:h?N:I,b:h?I:N,transposeA:!h,transposeB:g,backend:s,bias:r,activation:i,preluActivationWeights:a,leakyreluAlpha:o});m=Y({inputs:{x:E},backend:s,attrs:{shape:t.outShape}}),y.push(N),y.push(I),y.push(E)}for(const w of y)s.disposeIntermediateTensorInfo(w);return m}function pb({x:n,filter:e,convInfo:t,backend:s,bias:r=null,preluActivationWeights:a=null,leakyreluAlpha:o=0,activation:i=null}){const{filterWidth:c,filterHeight:u,inChannels:l,outWidth:d,outHeight:p,dataFormat:h}=t,f=h==="channelsLast",g=c*u*l,m=p*d,y=[t.batchSize,g,m],x=!0,$=!1,w=[];if(a!=null){const B=zo(a.shape,f);B!=null&&(a=Y({inputs:{x:a},backend:s,attrs:{shape:B}}),w.push(a))}if(r!=null){const B=zo(r.shape,f);B!=null&&(r=Y({inputs:{x:r},backend:s,attrs:{shape:B}}),w.push(r))}const N=Y({inputs:{x:e},backend:s,attrs:{shape:[1,g,M(e.shape)/g]}});w.push(N);const I=new uA(y,t),E=[n.shape,[t.padInfo.top,t.padInfo.left],[t.strideHeight,t.strideWidth],[t.dilationHeight,t.dilationWidth],[t.inChannels],[t.filterWidth*t.inChannels],[t.outWidth]],R=s.runWebGLProgram(I,[n],"float32",E),k=Y({inputs:{x:R},backend:s,attrs:{shape:y}});w.push(R),w.push(k);const T=r!=null,v=a!=null,O=i==="leakyrelu",D=i?_r(i,!0):null,F=new nb(f?k.shape:N.shape,f?N.shape:k.shape,f?[t.batchSize,m,t.outChannels]:[t.batchSize,t.outChannels,m],x,$,T,D,v,O),P=f?[k,N]:[N,k];if(r&&P.push(r),v&&P.push(a),O){const B=s.makeTensorInfo([],"float32",xn(o,"float32"));P.push(B),w.push(B)}const V=s.runWebGLProgram(F,P,"float32"),z=Y({inputs:{x:V},backend:s,attrs:{shape:t.outShape}});w.push(V);for(const B of w)s.disposeIntermediateTensorInfo(B);return z}function lA(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,filter:a}=e,{strides:o,pad:i,dataFormat:c,dilations:u,dimRoundingMode:l}=s,d=wn(c),p=je(r.shape,a.shape,o,u,i,l,!1,d);let h;if(p.filterHeight===1&&p.filterWidth===1&&p.dilationHeight===1&&p.dilationWidth===1&&p.strideHeight===1&&p.strideWidth===1&&(p.padInfo.type==="SAME"||p.padInfo.type==="VALID"))h=db({x:r,filter:a,convInfo:p,backend:t});else if(p.strideWidth<=2&&d==="channelsLast"&&L().getBool("WEBGL_EXP_CONV")){const g=new lb(p),m=[[p.padInfo.top,p.padInfo.left],[p.strideHeight,p.strideWidth],[p.dilationHeight,p.dilationWidth],[p.inHeight,p.inWidth]];h=t.runWebGLProgram(g,[r,a],"float32",m)}else if(L().getBool("WEBGL_CONV_IM2COL"))h=pb({x:r,filter:a,convInfo:p,backend:t});else{const g=new ub(p);h=t.runWebGLProgram(g,[r,a],"float32")}const f=Y({inputs:{x:h},backend:t,attrs:{shape:p.outShape}});return t.disposeIntermediateTensorInfo(h),f}const dA={kernelName:hi,backendName:"webgl",kernelFunc:lA};class pA{constructor(e){this.variableNames=["x","dy"],this.outputShape=e.filterShape;const t=e.strideHeight,s=e.strideWidth,r=e.padInfo.top,a=e.padInfo.left,o=e.dataFormat==="channelsLast";this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int wR = coords.x;
        int wC = coords.y;
        int d1 = coords.z;
        int d2 = coords.w;

        // Convolve x(?, ?, d1) with dy(:, :, d2) to get dw(wR, wC, d1, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;

        for (int b = 0; b < ${e.batchSize}; b++) {
          for (int yR = 0; yR < ${e.outHeight}; yR++) {
            int xR = wR + yR * ${t} - ${r};

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int yC = 0; yC < ${e.outWidth}; yC++) {
              int xC = wC + yC * ${s} - ${a};

              if (xC < 0 || xC >= ${e.inWidth}) {
                continue;
              }

              ${o?`float dyValue = getDy(b, yR, yC, d2);
              float xValue = getX(b, xR, xC, d1);
              dotProd += (xValue * dyValue);`:`float dyValue = getDy(b, d2, yR, yC);
              float xValue = getX(b, d1, xR, xC);
              dotProd += (xValue * dyValue);`}
            }
          }
        }
        setOutput(dotProd);
      }
    `}}class hA{constructor(e){this.variableNames=["dy","W"],this.outputShape=e.inShape;const t=e.filterHeight,s=e.filterWidth,r=e.strideHeight,a=e.strideWidth,o=e.dataFormat==="channelsLast",i=t-1-e.padInfo.top,c=s-1-e.padInfo.left,u=o?1:2,l=o?2:3,d=o?3:1;this.userCode=`
      const ivec2 pads = ivec2(${i}, ${c});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d1 = coords[${d}];

        ivec2 dyCorner = ivec2(coords[${u}], coords[${l}]) - pads;
        int dyRCorner = dyCorner.x;
        int dyCCorner = dyCorner.y;

        // Convolve dy(?, ?, d2) with w(:, :, d1, d2) to compute dx(xR, xC, d1).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${t}; wR++) {
          float dyR = float(dyRCorner + wR) / ${r}.0;

          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          int wRPerm = ${t} - 1 - wR;

          for (int wC = 0; wC < ${s}; wC++) {
            float dyC = float(dyCCorner + wC) / ${a}.0;

            if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            int wCPerm = ${s} - 1 - wC;

            for (int d2 = 0; d2 < ${e.outChannels}; d2++) {

              if (${o}) {
                float xValue = getDy(batch, idyR, idyC, d2);
                float wValue = getW(wRPerm, wCPerm, d1, d2);
                dotProd += xValue * wValue;
              } else {
                float xValue = getDy(batch, d2, idyR, idyC);
                float wValue = getW(wRPerm, wCPerm, d1, d2);
                dotProd += xValue * wValue;
              }

            }
          }
        }
        setOutput(dotProd);
      }
    `}}class fA{constructor(e){this.variableNames=["x","dy"],this.outputShape=e.filterShape;const t=e.strideDepth,s=e.strideHeight,r=e.strideWidth,a=e.padInfo.front,o=e.padInfo.top,i=e.padInfo.left;this.userCode=`
      void main() {
        ivec5 coords = getOutputCoords();
        int wF = coords.x;
        int wR = coords.y;
        int wC = coords.z;
        int d1 = coords.w;
        int d2 = coords.u;

        float dotProd = 0.0;

        for (int b = 0; b < ${e.batchSize}; b++) {
          for (int yF = 0; yF < ${e.outDepth}; yF++) {
            int xF = wF + yF * ${t} - ${a};

            if (xF < 0 || xF >= ${e.inDepth}) {
              continue;
            }

            for (int yR = 0; yR < ${e.outHeight}; yR++) {
              int xR = wR + yR * ${s} - ${o};

              if (xR < 0 || xR >= ${e.inHeight}) {
                continue;
              }

              for (int yC = 0; yC < ${e.outWidth}; yC++) {
                int xC = wC + yC * ${r} - ${i};

                if (xC < 0 || xC >= ${e.inWidth}) {
                  continue;
                }

                float dyValue = getDy(b, yF, yR, yC, d2);
                float xValue = getX(b, xF, xR, xC, d1);
                dotProd += (xValue * dyValue);
              }
            }
          }
        }
        setOutput(dotProd);
      }
    `}}class mA{constructor(e){this.variableNames=["dy","W"],this.outputShape=e.inShape;const t=e.filterDepth,s=e.filterHeight,r=e.filterWidth,a=e.strideDepth,o=e.strideHeight,i=e.strideWidth,c=t-1-e.padInfo.front,u=s-1-e.padInfo.top,l=r-1-e.padInfo.left;this.userCode=`
      const ivec3 pads = ivec3(${c}, ${u}, ${l});

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int d1 = coords.u;


        ivec3 dyCorner = ivec3(coords.y, coords.z, coords.w) - pads;
        int dyFCorner = dyCorner.x;
        int dyRCorner = dyCorner.y;
        int dyCCorner = dyCorner.z;

        float dotProd = 0.0;
        for (int wF = 0; wF < ${t}; wF++) {
          float dyF = float(dyFCorner + wF) / ${a}.0;

          if (dyF < 0.0 || dyF >= ${e.outDepth}.0 || fract(dyF) > 0.0) {
            continue;
          }
          int idyF = int(dyF);

          int wFPerm = ${t} - 1 - wF;

          for (int wR = 0; wR < ${s}; wR++) {
            float dyR = float(dyRCorner + wR) / ${o}.0;

            if (dyR < 0.0 || dyR >= ${e.outHeight}.0 ||
              fract(dyR) > 0.0) {
              continue;
            }
            int idyR = int(dyR);

            int wRPerm = ${s} - 1 - wR;

            for (int wC = 0; wC < ${r}; wC++) {
              float dyC = float(dyCCorner + wC) / ${i}.0;

              if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                  fract(dyC) > 0.0) {
                continue;
              }
              int idyC = int(dyC);

              int wCPerm = ${r} - 1 - wC;

              for (int d2 = 0; d2 < ${e.outChannels}; d2++) {
                float xValue = getDy(batch, idyF, idyR, idyC, d2);
                float wValue = getW(wFPerm, wRPerm, wCPerm, d1, d2);
                dotProd += xValue * wValue;
              }
            }
          }
        }
        setOutput(dotProd);
      }
    `}}function gA(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,dy:a}=e,{strides:o,pad:i,dataFormat:c,dimRoundingMode:u,filterShape:l}=s,d=wn(c),p=je(r.shape,l,o,1,i,u,!1,d),h=new pA(p);return t.runWebGLProgram(h,[r,a],"float32")}const yA={kernelName:fi,backendName:"webgl",kernelFunc:gA};class xA{constructor(e){this.variableNames=["dy","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"strides",type:"vec2"}],this.outputShape=e.inShape,this.enableShapeUniforms=rt(this.outputShape.length);const t=e.filterHeight,s=e.filterWidth,r=t-1-e.padInfo.top,a=s-1-e.padInfo.left;this.userCode=`
      const ivec2 pads = ivec2(${r}, ${a});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d1 = coords[3];

        ivec2 dyCorner = ivec2(coords[1], coords[2]) - pads;
        int dyRCorner = dyCorner.x;
        int dyCCorner = dyCorner.y;

        vec4 result = vec4(0.);
        for (int wR = 0; wR < ${t}; wR++) {
          float dyR = float(dyRCorner + wR) / strides[0];
          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);
          int wRPerm = ${t} - 1 - wR;

          for (int wC = 0; wC < ${s}; wC++) {
            int wCPerm = ${s} - 1 - wC;

            float dyC = float(dyCCorner + wC) / strides[1];
            bool idyCVal = (dyC >= 0.0) && (dyC < ${e.outWidth}.0)
              && (fract(dyC) == 0.0);
            int idyC = int(dyC);

            float dyC2 = float(dyCCorner + wC + 1) / strides[1];
            bool idyCVal2 = (dyC2 >= 0.0) && (dyC2 < ${e.outWidth}.0)
              && (fract(dyC2) == 0.0);
            int idyC2 = int(dyC2);

            if (idyCVal && idyCVal2) {
              for (int d2 = 0; d2 < ${e.outChannels}; d2 += 2) {
                vec4 wValue = getW(wRPerm, wCPerm, d1, d2);
                vec4 dySample = getDy(batch, idyR, idyC, d2);
                vec4 dySample2 = (idyC / 2 == idyC2 / 2) ?
                  dySample : getDy(batch, idyR, idyC2, d2);

                vec2 dyValue = mod(float(idyC), 2.) == 0. ?
                  dySample.xy : dySample.zw;
                result.xy += vec2(dot(dyValue, wValue.xy),
                  dot(dyValue, wValue.zw));

                dyValue = mod(float(idyC2), 2.) == 0. ?
                  dySample2.xy : dySample2.zw;
                result.zw += vec2(dot(dyValue, wValue.xy),
                  dot(dyValue, wValue.zw));
              }
            } else if (idyCVal) {
              for (int d2 = 0; d2 < ${e.outChannels}; d2 += 2) {
                vec4 wValue = getW(wRPerm, wCPerm, d1, d2);
                vec4 dySample = getDy(batch, idyR, idyC, d2);
                vec2 dyValue = mod(float(idyC), 2.) == 0. ?
                  dySample.xy : dySample.zw;
                result.xy += vec2(dot(dyValue, wValue.xy),
                  dot(dyValue, wValue.zw));
              }
            } else if (idyCVal2) {
              for (int d2 = 0; d2 < ${e.outChannels}; d2 += 2) {
                vec4 wValue = getW(wRPerm, wCPerm, d1, d2);
                vec4 dySample = getDy(batch, idyR, idyC2, d2);
                vec2 dyValue = mod(float(idyC2), 2.) == 0. ?
                  dySample.xy : dySample.zw;
                result.zw += vec2(dot(dyValue, wValue.xy),
                  dot(dyValue, wValue.zw));
              }
            }
          }
        }
        setOutput(result);
      }
    `}}function bA(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,filter:a}=e,{inputShape:o,strides:i,pad:c,dataFormat:u,dimRoundingMode:l}=s,d=wn(u),p=je(o,a.shape,i,1,c,l,!1,d);if(L().getBool("WEBGL_PACK_CONV2DTRANSPOSE")&&d==="channelsLast"){const h=[[p.strideHeight,p.strideWidth]],f=new xA(p);return t.runWebGLProgram(f,[r,a],"float32",h)}else{const h=new hA(p);return t.runWebGLProgram(h,[r,a],"float32")}}const wA={kernelName:mi,backendName:"webgl",kernelFunc:bA};function $A(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,filter:a}=e,{strides:o,pad:i,dilations:c}=s,u=Un(r.shape,a.shape,o,c,i),l=new cA(u);return t.runWebGLProgram(l,[r,a],"float32")}const vA={kernelName:gi,backendName:"webgl",kernelFunc:$A};function NA(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,dy:a}=e,{strides:o,pad:i,filterShape:c}=s,u=Un(r.shape,c,o,1,i),l=new fA(u);return t.runWebGLProgram(l,[r,a],"float32")}const CA={kernelName:Tl,backendName:"webgl",kernelFunc:NA};function SA(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,filter:a}=e,{pad:o,strides:i,inputShape:c}=s,u=Un(c,a.shape,i,1,o),l=new mA(u);return t.runWebGLProgram(l,[r,a],"float32")}const IA={kernelName:yi,backendName:"webgl",kernelFunc:SA};const TA=sr+`
  return cos(x);
`,kA=`
  vec4 result = cos(x);
  bvec4 isNaN = isnan(x);
  ${Cs}
  return result;
`,EA=he({opSnippet:TA,packedOpSnippet:kA}),RA={kernelName:Hr,backendName:"webgl",kernelFunc:EA};const _A=`
  float e2x = exp(-x);
  return (e2x + 1.0 / e2x) / 2.0;
`,AA=he({opSnippet:_A}),OA={kernelName:jr,backendName:"webgl",kernelFunc:AA};class DA{constructor(e,t,s,r,a){this.variableNames=["Image","Boxes","BoxInd"],this.outputShape=[];const[o,i,c,u]=e,[l]=t,[d,p]=s;this.outputShape=[l,d,p,u];const h=r==="bilinear"?1:0,[f,g]=[`${i-1}.0`,`${c-1}.0`],[m,y,x]=d>1?[`${(i-1)/(d-1)}`,"(y2-y1) * height_ratio",`y1*${f} + float(y)*(height_scale)`]:["0.0","0.0",`0.5 * (y1+y2) * ${f}`],[$,w,N]=p>1?[`${(c-1)/(p-1)}`,"(x2-x1) * width_ratio",`x1*${g} + float(x)*(width_scale)`]:["0.0","0.0",`0.5 * (x1+x2) * ${g}`];this.userCode=`
      const float height_ratio = float(${m});
      const float width_ratio = float(${$});
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int y = coords[1];
        int x = coords[2];
        int d = coords[3];

        // get box vals
        float y1 = getBoxes(b,0);
        float x1 = getBoxes(b,1);
        float y2 = getBoxes(b,2);
        float x2 = getBoxes(b,3);

        // get image in batch index
        int bInd = round(getBoxInd(b));
        if(bInd < 0 || bInd >= ${o}) {
          return;
        }

        float height_scale = ${y};
        float width_scale = ${w};

        float in_y = ${x};
        if( in_y < 0.0 || in_y > ${f} ) {
          setOutput(float(${a}));
          return;
        }
        float in_x = ${N};
        if( in_x < 0.0 || in_x > ${g} ) {
          setOutput(float(${a}));
          return;
        }

        vec2 sourceFracIndexCR = vec2(in_x,in_y);
        if(${h} == 1) {
          // Compute the four integer indices.
          ivec2 sourceFloorCR = ivec2(sourceFracIndexCR);
          ivec2 sourceCeilCR = ivec2(ceil(sourceFracIndexCR));

          float topLeft = getImage(b, sourceFloorCR.y, sourceFloorCR.x, d);
          float bottomLeft = getImage(b, sourceCeilCR.y, sourceFloorCR.x, d);
          float topRight = getImage(b, sourceFloorCR.y, sourceCeilCR.x, d);
          float bottomRight = getImage(b, sourceCeilCR.y, sourceCeilCR.x, d);

          vec2 fracCR = sourceFracIndexCR - vec2(sourceFloorCR);

          float top = topLeft + (topRight - topLeft) * fracCR.x;
          float bottom = bottomLeft + (bottomRight - bottomLeft) * fracCR.x;
          float newValue = top + (bottom - top) * fracCR.y;
          setOutput(newValue);
        } else {
          // Compute the coordinators of nearest neighbor point.
          ivec2 sourceNearestCR = ivec2(floor(
            sourceFracIndexCR + vec2(0.5,0.5)));
          float newValue = getImage(b, sourceNearestCR.y, sourceNearestCR.x, d);
          setOutput(newValue);
        }
      }
    `}}const FA=n=>{const{inputs:e,backend:t,attrs:s}=n,{image:r,boxes:a,boxInd:o}=e,{cropSize:i,method:c,extrapolationValue:u}=s,l=new DA(r.shape,a.shape,i,c,u);return t.runWebGLProgram(l,[r,a,o],"float32")},PA={kernelName:wi,backendName:"webgl",kernelFunc:FA};var Or;(function(n){n.Prod="*",n.Sum="+"})(Or||(Or={}));class Ch{constructor(e,t,s,r){this.op=e,this.outputShape=t,this.variableNames=["x"],this.customUniforms=[{name:"index",type:"float"}];const a=this.outputShape.length,o=this.op===Or.Prod?"1.0":"0.0",i=s?o:`getX(${Sh(a,"coords",this.op)})`,c=this.outputShape[this.outputShape.length-1];let u="",l="";s?(u=r?`end != ${c-1}`:"end != 0",l=r?"end + 1":"end - 1"):(u=r?`end + pow2 < ${c}`:"end >= pow2",l=r?"end + pow2":"end - pow2"),this.userCode=`
      void main() {
        ${$e(a)} coords = getOutputCoords();
        int end = ${Ih(a,"coords",this.op)};
        float val = ${i};
        int pow2 = int(pow(2.0, index));
        if (${u}) {
          int idx = ${l};
          ${Ih(a,"coords",this.op)} = idx;
          val ${this.op}= getX(${Sh(a,"coords",this.op)});
        }
        setOutput(val);
      }
    `}}function Sh(n,e,t){if(n===1)return`${e}`;if(n===2)return`${e}.x, ${e}.y`;if(n===3)return`${e}.x, ${e}.y, ${e}.z`;if(n===4)return`${e}.x, ${e}.y, ${e}.z, ${e}.w`;throw new Error(`Cumulative ${t} for rank ${n} is not yet supported`)}function Ih(n,e,t){if(n===1)return`${e}`;if(n===2)return`${e}.y`;if(n===3)return`${e}.z`;if(n===4)return`${e}.w`;throw new Error(`Cumulative ${t} for rank ${n} is not yet supported`)}function hb(n,e,t,s,r,a){const o=e.shape.length,i=Le([s],o);let c=e;i!=null&&(c=lt({inputs:{x:e},backend:t,attrs:{perm:i}}));const u=Ve(1,o)[0];if(u!==o-1)throw new Error(`WebGL cumprod shader expects an inner-most axis=${e.shape.length-1} but got axis=${s}`);const l=c.shape[u];let d=vt({inputs:{x:c},backend:t});for(let p=0;p<=Math.ceil(Math.log2(l))-1;p++){const h=new Ch(n,c.shape,!1,a),f=[[p]],g=d;d=t.runWebGLProgram(h,[d],d.dtype,f),t.disposeIntermediateTensorInfo(g)}if(r){const p=new Ch(n,c.shape,r,a),h=d;d=t.runWebGLProgram(p,[d],d.dtype),t.disposeIntermediateTensorInfo(h)}if(i!=null){const p=Ga(i),h=lt({inputs:{x:d},backend:t,attrs:{perm:p}});return t.disposeIntermediateTensorInfo(d),t.disposeIntermediateTensorInfo(c),h}return d}function LA(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,exclusive:o,reverse:i}=s;return hb(Or.Prod,r,t,a,o,i)}const VA={kernelName:xi,backendName:"webgl",kernelFunc:LA};function BA(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,exclusive:o,reverse:i}=s;return hb(Or.Sum,r,t,a,o,i)}const MA={kernelName:bi,backendName:"webgl",kernelFunc:BA};function WA(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,weights:a}=e,{size:o,binaryOutput:i}=s;if(r.shape.length===1){const c=t.readSync(r.dataId),u=t.readSync(a.dataId),l=qx(c,u,a.dtype,a.shape,o);return t.makeTensorInfo([o],a.dtype,l)}else if(r.shape.length===2){const c=t.bufferSync(r),u=t.bufferSync(a),l=H2(c,u,o,i);return t.makeTensorInfo(l.shape,a.dtype,l.values)}throw new Error(`Error in denseBincount: input must be at most rank 2, but got rank${r.shape.length}.`)}const zA={kernelName:$i,backendName:"webgl",kernelFunc:WA};class UA{constructor(e,t,s){this.variableNames=["x"],this.outputShape=[],this.outputShape=e,this.blockSize=t,this.dataFormat=s,this.userCode=`
    void main() {
      ivec4 coords = getOutputCoords();
      int b = coords[0];
      int h = ${this.getHeightCoordString()};
      int w = ${this.getWidthCoordString()};
      int d = ${this.getDepthCoordString()};

      int in_h = h / ${t};
      int offset_h = imod(h, ${t});
      int in_w = w / ${t};
      int offset_w = imod(w, ${t});
      int offset_d = (offset_h * ${t} + offset_w) *
        ${this.getOutputDepthSize()};
      int in_d = d + offset_d;

      float result = ${this.getInputSamplingString()};
      setOutput(result);
    }
  `}getHeightCoordString(){return this.dataFormat==="NHWC"?"coords[1]":"coords[2]"}getWidthCoordString(){return this.dataFormat==="NHWC"?"coords[2]":"coords[3]"}getDepthCoordString(){return this.dataFormat==="NHWC"?"coords[3]":"coords[1]"}getOutputDepthSize(){return this.dataFormat==="NHWC"?this.outputShape[3]:this.outputShape[1]}getInputSamplingString(){return this.dataFormat==="NHWC"?"getX(b, in_h, in_w, in_d)":"getX(b, in_d, in_h, in_w)"}}function GA(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{blockSize:a,dataFormat:o}=s,i=r.shape[0],c=o==="NHWC"?r.shape[1]:r.shape[2],u=o==="NHWC"?r.shape[2]:r.shape[3],l=o==="NHWC"?r.shape[3]:r.shape[1],d=c*a,p=u*a,h=l/(a*a),f=o==="NHWC"?[i,d,p,h]:[i,h,d,p],g=new UA(f,a,o);return t.runWebGLProgram(g,[r],r.dtype)}const HA={kernelName:vi,backendName:"webgl",kernelFunc:GA};class fb{constructor(e,t=!1,s=null,r=!1,a=!1){this.variableNames=["x","W"],this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=rt(this.outputShape.length);const o=e.filterHeight,i=e.filterWidth,c=e.outChannels/e.inChannels;let u="",l="";s&&(r?u=`float activation(float a) {
          float b = getPreluActivationWeightsAtOutCoords();
          ${s}
        }`:a?u=`float activation(float a) {
          float b = getLeakyreluAlphaAtOutCoords();
          ${s}
        }`:u=`
          float activation(float x) {
            ${s}
          }
        `,l="result = activation(result);");const d=t?"result += getBiasAtOutCoords();":"";t&&this.variableNames.push("bias"),r&&this.variableNames.push("preluActivationWeights"),a&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${u}

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        ivec2 xRCCorner = coords.yz * strides - pads;
        int d2 = coords.w;
        int d1 = d2 / ${c};
        int q = d2 - d1 * ${c};

        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // Convolve x(?, ?, d1) with w(:, :, d1, q) to get y(yR, yC, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        // TO DO(dsmilkov): Flatten the two for loops and vec4 the operations.
        for (int wR = 0; wR < ${o}; wR++) {
          int xR = xRCorner + wR * dilations[0];

          if (xR < 0 || xR >= inDims[0]) {
            continue;
          }

          for (int wC = 0; wC < ${i}; wC++) {
            int xC = xCCorner + wC * dilations[1];

            if (xC < 0 || xC >= inDims[1]) {
              continue;
            }

            float xVal = getX(batch, xR, xC, d1);
            float wVal = getW(wR, wC, d1, q);
            dotProd += xVal * wVal;
          }
        }

        float result = dotProd;
        ${d}
        ${l}
        setOutput(result);
      }
    `}}class mb{constructor(e,t=!1,s=null,r=!1,a=!1){this.variableNames=["x","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=rt(this.outputShape.length);const o=e.outChannels/e.inChannels,i=e.padInfo.left,c=e.strideWidth,u=e.dilationWidth,l=e.filterHeight,d=e.filterWidth,p=d;let h=`
      int xR; int xC; int xCOffset;
      vec4 wTexel; vec4 previous; vec4 final;`;for(let y=0;y<d;y++)h+=`
          vec4 xTexelC${y*2};
          int xTexelC${y*2}Ready;
          vec4 xTexelC${y*2+1};
          int xTexelC${y*2+1}Ready;
          vec4 xC${y};`;h+=`
    for (int r = 0; r < ${l}; r++) {
      `;for(let y=0;y<d;y++)h+=`
          xTexelC${y*2} = vec4(0.0);
          xTexelC${y*2}Ready = 0;
          xTexelC${y*2+1} = vec4(0.0);
          xTexelC${y*2+1}Ready = 0;
          xC${y} = vec4(0.0);`;h+=`
        xR = xRCorner + r * dilations[0];
        if (xR >=0 && xR < inDims[0]) {
      `;for(let y=0;y<(p+1)/2;y++){const x=y*2;if(h+=`
          xC = xCCorner + ${x*u};
          `,c===1){if(x<d&&(i%2===1?(h+=`
                xCOffset = xC + 1;
                if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x}Ready == 0) {
                  xTexelC${x} = getX(batch, xR, xCOffset, d1);

                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${x}.zw = vec2(0.0);
                  }
                  xTexelC${x}Ready = 1;
                }
              `,u===1&&x>0?h+=`
                xC${x} = vec4(xTexelC${x-2}.zw, xTexelC${x}.xy);
                `:h+=`
                  xCOffset = xC + 1 - 2;

                  if (xCOffset >= 0 && xCOffset < inDims[1]) {
                    previous = getX(batch, xR, xCOffset, d1);

                    // Need to manually clear unused channels in case
                    // we're reading from recycled texture.
                    if (xCOffset + 1 >= inDims[1]) {
                      previous.zw = vec2(0.0);
                    }

                    xC${x} = vec4(previous.zw, xTexelC${x}.xy);
                  } else {
                    xC${x} = vec4(0.0, 0.0, xTexelC${x}.xy);
                  }
                  `):h+=`
                if (xC >= 0 && xC < inDims[1] && xTexelC${x}Ready == 0) {
                  xTexelC${x} = getX(batch, xR, xC, d1);
                  if (xC + 1 >= inDims[1]) {
                    xTexelC${x}.zw = vec2(0.0);
                  }
                  xTexelC${x}Ready = 1;
                }

                xC${x} = xTexelC${x};
                `,x+1<d)){const $=i%2===0?Yo(u):u;u%2===0&&i%2===1||u%2!==0&&i%2!==1?(h+=`
                  xCOffset = xC + imod(pads[1], 2) + ${$};

                  if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x+1}Ready == 0) {
                    xTexelC${x+1} = getX(batch, xR, xCOffset, d1);

                    // Need to manually clear unused channels in case
                    // we're reading from recycled texture.
                    if (xCOffset + 1 >= inDims[1]) {
                      xTexelC${x+1}.zw = vec2(0.0);
                    }
                    xTexelC${x+1}Ready = 1;
                  }
                  `,u>1?h+=`
                    xCOffset -= 2;
                    if (xCOffset >= 0 && xCOffset < inDims[1]) {
                     previous = getX(batch, xR, xCOffset, d1);
                     xC${x+1} = vec4(previous.zw, xTexelC${x+1}.xy);
                    } else {
                     xC${x+1} = vec4(0.0, 0.0, xTexelC${x+1}.xy);
                    }
                    `:h+=`
                    xC${x+1} = vec4(xTexelC${x}.zw, xTexelC${x+1}.xy);
                    `):$===1?h+=`
                    xC${x+1} = xTexelC${x};
                    `:h+=`
                    xCOffset = xC + ${$};

                    if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x+1}Ready == 0) {
                      xTexelC${x+1} = getX(batch, xR, xCOffset, d1);
                      if (xCOffset + 1 >= inDims[1]) {
                        xTexelC${x+1}.zw = vec2(0.0);
                      }
                      xTexelC${x+1}Ready = 1;
                    }

                    xC${x+1} = xTexelC${x+1};
                    `}}else x<d&&(i%2===1?(h+=`
                xCOffset = xC + 1 - strides[1];
                if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x}Ready == 0) {
                  xTexelC${x} = getX(batch, xR, xCOffset, d1);
                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${x}.zw = vec2(0.0);
                  }
                  xTexelC${x}Ready = 1;
                }

                if(xC + 1 >= 0 && xC + 1 < inDims[1] && xTexelC${x+1}Ready == 0) {
                  xTexelC${x+1} = getX(batch, xR, xC + 1, d1);
                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xC + 2 >= inDims[1]) {
                    xTexelC${x+1}.zw = vec2(0.0);
                  }
                  xTexelC${x+1}Ready = 1;
                }

                xC${x} = vec4(xTexelC${x}.zw, xTexelC${x+1}.zw);
              `,x+1<d&&(h+=`
                  final = vec4(0.0);
                  xCOffset = xC + 1 + strides[1];
                  if(xCOffset >= 0 && xCOffset < inDims[1]) {
                    final = getX(batch, xR, xCOffset, d1);
                  }
                  xC${x+1} = vec4(xTexelC${x+1}.xy, final.xy);
                `)):(h+=`
                if(xC >= 0 && xC < inDims[1] && xTexelC${x}Ready == 0) {
                  xTexelC${x} = getX(batch, xR, xC, d1);
                  if (xC + 1 >= inDims[1]) {
                    xTexelC${x}.zw = vec2(0.0);
                  }
                  xTexelC${x}Ready = 1;
                }

                xCOffset = xC + strides[1];
                if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x+1}Ready == 0) {
                  xTexelC${x+1} = getX(batch, xR, xCOffset, d1);
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${x+1}.zw = vec2(0.);
                  }
                  xTexelC${x+1}Ready = 1;
                }

                xC${x} = vec4(
                  xTexelC${x}.xy, xTexelC${x+1}.xy);
              `,x+1<d&&(h+=`
                  xC${x+1} = vec4(xTexelC${x}.zw, xTexelC${x+1}.zw);
                `)));x<d&&(h+=`
            wTexel = getW(r, ${x}, d1, q);
            dotProd += xC${x} * vec4(wTexel.xz, wTexel.xz);
          `,x+1<d&&(h+=`
              wTexel = getW(r, ${x+1}, d1, q);
              dotProd += xC${x+1} * vec4(wTexel.xz, wTexel.xz);
            `))}h+=`
    }
  `,h+=`
      }
    `;let f="",g="";s&&(r?f=`vec4 activation(vec4 a) {
          vec4 b = getPreluActivationWeightsAtOutCoords();
          ${s}
        }`:a?f=`vec4 activation(vec4 a) {
          vec4 b = getLeakyreluAlphaAtOutCoords();
          ${s}
        }`:f=`vec4 activation(vec4 x) {
          ${s}
        }`,g="result = activation(result);");const m=t?"result += getBiasAtOutCoords();":"";t&&this.variableNames.push("bias"),r&&this.variableNames.push("preluActivationWeights"),a&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${f}

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        ivec2 xRCCorner = coords.yz * strides - pads;
        int d2 = coords.w;
        int d1 = d2 / ${o};
        int q = d2 - d1 * ${o};
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        //intialize dotProd with a small epsilon seems to reduce GPU accuracy loss.
        vec4 dotProd = vec4(0.000000000000001);

        ${h}

        vec4 result = dotProd - vec4(0.000000000000001);
        ${m}
        ${g}
        setOutput(result);
      }
    `}}function jA(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,filter:a}=e,{strides:o,pad:i,dilations:c,dimRoundingMode:u}=s;let l=c;l==null&&(l=[1,1]),S(st(o,l),()=>`Error in depthwiseConv2d: Either strides or dilations must be 1. Got strides ${o} and dilations '${l}'`);const d=je(r.shape,a.shape,o,l,i,u,!0);let p;L().getBool("WEBGL_PACK_DEPTHWISECONV")&&d.strideWidth<=2&&d.outChannels/d.inChannels===1?p=new mb(d):p=new fb(d);const h=[[d.padInfo.top,d.padInfo.left],[d.strideHeight,d.strideWidth],[d.dilationHeight,d.dilationWidth],[d.inHeight,d.inWidth]];return t.runWebGLProgram(p,[r,a],"float32",h)}const qA={kernelName:Ni,backendName:"webgl",kernelFunc:jA};class KA{constructor(e){this.variableNames=["x","dy"],this.outputShape=e.filterShape;const t=e.strideHeight,s=e.strideWidth,r=e.padInfo.top,a=e.padInfo.left,o=e.outChannels/e.inChannels;this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int wR = coords.x;
        int wC = coords.y;
        int d1 = coords.z;
        int dm = coords.w;
        int d2 = d1 * ${o} + dm;

        float dotProd = 0.0;

        // TO DO: Vec4 over the batch size
        for (int b = 0; b < ${e.batchSize}; b++) {
          for (int yR = 0; yR < ${e.outHeight}; yR++) {
            int xR = wR + yR * ${t} - ${r};

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int yC = 0; yC < ${e.outWidth}; yC++) {
              int xC = wC + yC * ${s} - ${a};

              if (xC < 0 || xC >= ${e.inWidth}) {
                continue;
              }

              float dyValue = getDy(b, yR, yC, d2);
              float xValue = getX(b, xR, xC, d1);
              dotProd += (xValue * dyValue);
            }
          }
        }
        setOutput(dotProd);
      }
    `}}class XA{constructor(e){this.variableNames=["dy","W"],this.outputShape=e.inShape;const t=e.filterHeight,s=e.filterWidth,r=e.strideHeight,a=e.strideWidth,o=t-1-e.padInfo.top,i=s-1-e.padInfo.left,c=e.outChannels/e.inChannels;this.userCode=`
      const ivec2 pads = ivec2(${o}, ${i});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d1 = coords[3];
        ivec2 dyCorner = coords.yz - pads;
        int dyRCorner = dyCorner.x;
        int dyCCorner = dyCorner.y;

        float dotProd = 0.0;

        for (int wR = 0; wR < ${t}; wR++) {
          float dyR = float(dyRCorner + wR) / ${r}.0;

          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          int wRPerm = ${t} - 1 - wR;

          for (int wC = 0; wC < ${s}; wC++) {
            float dyC = float(dyCCorner + wC) / ${a}.0;

            if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            int wCPerm = ${s} - 1 - wC;

            // TO DO: Vec4 over the channelMul
            for (int dm = 0; dm < ${c}; dm++) {
              int d2 = d1 * ${c} + dm;
              float xValue = getDy(batch, idyR, idyC, d2);
              float wValue = getW(wRPerm, wCPerm, d1, dm);
              dotProd += xValue * wValue;
            }
          }
        }
        setOutput(dotProd);
      }
    `}}function YA(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,dy:a}=e,{strides:o,dilations:i,pad:c,dimRoundingMode:u,filterShape:l}=s,d=je(r.shape,l,o,i,c,u,!0),p=new KA(d);return t.runWebGLProgram(p,[r,a],"float32")}const QA={kernelName:Ci,backendName:"webgl",kernelFunc:YA};function ZA(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,filter:a}=e,{strides:o,dilations:i,pad:c,dimRoundingMode:u,inputShape:l}=s,d=je(l,a.shape,o,i,c,u,!0),p=new XA(d);return t.runWebGLProgram(p,[r,a],"float32")}const JA={kernelName:Si,backendName:"webgl",kernelFunc:ZA};class eO{constructor(e){this.variableNames=["X"],this.outputShape=[e,e],this.userCode=`
      void main() {
          ivec2 coords = getOutputCoords();
          float val = coords[0] == coords[1] ? getX(coords[0]) : 0.0;
          setOutput(val);
      }
    `}}function tO(n){const{inputs:e,backend:t}=n,{x:s}=e,r=[...s.shape,...s.shape],a=M(s.shape),o=Y({inputs:{x:s},backend:t,attrs:{shape:[a]}}),i=new eO(a),c=t.runWebGLProgram(i,[o],o.dtype),u=Y({inputs:{x:c},backend:t,attrs:{shape:r}});return t.disposeIntermediateTensorInfo(o),t.disposeIntermediateTensorInfo(c),u}const nO={kernelName:Ii,backendName:"webgl",kernelFunc:tO};class sO{constructor(e){this.variableNames=["x","W"],this.outputShape=e.outShape;const{inHeight:t,inWidth:s,padInfo:r,strideHeight:a,strideWidth:o,filterHeight:i,filterWidth:c,dilationHeight:u,dilationWidth:l}=e,{top:d,left:p}=r;this.userCode=`
      const ivec2 strides = ivec2(${a}, ${o});
      const ivec2 pads = ivec2(${d}, ${p});
      const float neg_infinity = -3.4e38;

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        int d1 = coords.w;
        ivec2 outTopLeftCorner =
            coords.yz * strides - pads;
        int hBeg = outTopLeftCorner.x;
        int wBeg = outTopLeftCorner.y;

        float curVal = neg_infinity;
        for (int h = 0; h < ${i}; h++) {
          int hIn = hBeg + h * ${u};

          if (hIn >= 0 && hIn < ${t}) {
            for (int w = 0; w < ${c}; w++) {
              int wIn = wBeg + w * ${l};

              if (wIn >= 0 && wIn < ${s}) {
                float xVal = getX(batch, hIn, wIn, d1);
                float wVal = getW(h, w, d1);

                float val = xVal + wVal;
                if (val > curVal) {
                  curVal = val;
                }
              }
            }
          }
        }

        float result = curVal;
        setOutput(result);
      }
    `}}function rO(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,filter:a}=e,{strides:o,pad:i,dilations:c}=s,u=Wa(r.shape,a.shape,o,i,"NHWC",c);let l;const d=new sO(u);l=t.runWebGLProgram(d,[r,a],"float32");const p=Y({inputs:{x:l},backend:t,attrs:{shape:u.outShape}});return t.disposeIntermediateTensorInfo(l),p}const aO={kernelName:Ti,backendName:"webgl",kernelFunc:rO};function oO(n){const{inputs:e,backend:t,attrs:s}=n,{equation:r}=s,a=e,{allDims:o,summedDims:i,idDims:c}=rp(r,a.length);op(o.length,c,a);const{path:u,steps:l}=ip(i,c),d=l.length;let p=null,h=o.length;const f=[];for(let g=0;g<d;++g){for(const m of l[g]){const{permutationIndices:y,expandDims:x}=ap(h,c[m]);let $;cp(y)?$=a[m]:($=lt({inputs:{x:a[m]},backend:t,attrs:{perm:y}}),f.push($));const w=$.shape.slice();for(let N=0;N<x.length;++N)w.splice(x[N],0,1);we($.shape,w)||($=Y({inputs:{x:$},backend:t,attrs:{shape:w}}),f.push($)),p===null?p=$:(p=Np({inputs:{a:$,b:p},backend:t}),f.push(p))}g<d-1&&(u[g]>=0&&(p=fu({inputs:{x:p},backend:t,attrs:{axis:u[g]-(o.length-h),keepDims:!1}}),f.push(p)),h--)}for(const g of f)g!==p&&t.disposeIntermediateTensorInfo(g);return p}const iO={kernelName:Ei,backendName:"webgl",kernelFunc:oO};const cO="return (x >= 0.0) ? x : (exp(x) - 1.0);",uO=`
  vec4 result;

  result.r = (x.r >= 0.0) ? x.r : (exp(x.r) - 1.0);
  result.g = (x.g >= 0.0) ? x.g : (exp(x.g) - 1.0);
  result.b = (x.b >= 0.0) ? x.b : (exp(x.b) - 1.0);
  result.a = (x.a >= 0.0) ? x.a : (exp(x.a) - 1.0);

  return result;
`,lO=he({opSnippet:cO,packedOpSnippet:uO}),dO={kernelName:Kr,backendName:"webgl",kernelFunc:lO};const pO="return (b >= 0.0) ? a : a * (b + 1.0);",hO=`
  vec4 bGTEZero = vec4(greaterThanEqual(b, vec4(0.)));
  return (bGTEZero * a) + ((vec4(1.0) - bGTEZero) * (a * (b + vec4(1.0))));
`,fO=n=>{const{inputs:e,backend:t}=n,{dy:s,y:r}=e,a=L().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new nr(hO,s.shape,r.shape):new ys(pO,s.shape,r.shape);return t.runWebGLProgram(a,[s,r],s.dtype)},mO={kernelName:kl,backendName:"webgl",kernelFunc:fO};const gO=`
  return vec4(equal(a, b));
`,yO="return float(a == b);",xO=et({opSnippet:yO,packedOpSnippet:gO,dtype:"bool",cpuKernelImpl:Y2}),bO={kernelName:Yr,backendName:"webgl",kernelFunc:xO};const wO=`
  // Error function is calculated approximately with elementary function.
  // See "Handbook of Mathematical Functions with Formulas,
  // Graphs, and Mathematical Tables", Abramowitz and Stegun.
  float p = ${Qd};
  float a1 = ${Zd};
  float a2 = ${Jd};
  float a3 = ${ep};
  float a4 = ${tp};
  float a5 = ${np};

  float sign = sign(x);
  x = abs(x);
  float t = 1.0 / (1.0 + p * x);
  return sign * (1.0 - (((((a5*t + a4)*t) + a3)*t + a2)*t + a1)*t*exp(-x*x));
`,$O=he({opSnippet:wO}),vO={kernelName:Xr,backendName:"webgl",kernelFunc:$O};const NO=sr+`
  return exp(x);
`,CO=`
  vec4 result = exp(x);
  bvec4 isNaN = isnan(x);
  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,gb=he({opSnippet:NO,packedOpSnippet:CO,cpuKernelImpl:Q2,dtype:"float32"}),SO={kernelName:Qr,backendName:"webgl",kernelFunc:gb};function rl(n){const{inputs:e,attrs:t,backend:s}=n,{dim:r}=t,{input:a}=e,o=a.shape.length,i=a.shape.slice();let c=r;return r<0&&(S(-(o+1)<=r,()=>`Axis must be in the interval [${-(o+1)}, ${o}]`),c=o+r+1),i.splice(c,0,1),Y({inputs:{x:a},backend:s,attrs:{shape:i}})}const IO={kernelName:Ri,backendName:"webgl",kernelFunc:rl};const Th="return exp(x) - 1.0;",TO=he({opSnippet:Th,packedOpSnippet:Th,cpuKernelImpl:Z2}),kO={kernelName:Zr,backendName:"webgl",kernelFunc:TO};class kh{constructor(e,t,s){this.variableNames=["real","imag"];const r=t[1];this.outputShape=t;const a=s?`2.0 * ${Math.PI}`:`-2.0 * ${Math.PI}`,o=s?`${r}.0`:"1.0";let i;if(e==="real")i="return real * expR - imag * expI;";else if(e==="imag")i="return real * expI + imag * expR;";else throw new Error(`FFT component must be either "real" or "imag", got ${e}.`);this.userCode=`
      const float exponentMultiplier = ${a};

      float unaryOpComplex(float real, float expR, float imag, float expI) {
        ${i}
      }

      float mulMatDFT(int batch, int index) {
        float indexRatio = float(index) / float(${r});
        float exponentMultiplierTimesIndexRatio =
            exponentMultiplier * indexRatio;

        float result = 0.0;

        for (int i = 0; i < ${r}; i++) {
          // x = (-2|2 * PI / N) * index * i;
          float x = exponentMultiplierTimesIndexRatio * float(i);
          float expR = cos(x);
          float expI = sin(x);
          float real = getReal(batch, i);
          float imag = getImag(batch, i);

          result +=
              unaryOpComplex(real, expR, imag, expI) / ${o};
        }

        return result;
      }

      void main() {
        ivec2 coords = getOutputCoords();
        setOutput(mulMatDFT(coords[0], coords[1]));
      }
    `}}function yb(n,e,t){const s=t.texData.get(n.dataId),r=M(n.shape),a=n.shape[n.shape.length-1],o=r/a,i=Y({inputs:{x:n},backend:t,attrs:{shape:[o,a]}}),c=i.shape,u=new kh("real",c,e),l=new kh("imag",c,e),d=[{dataId:s.complexTensorInfos.real.dataId,dtype:s.complexTensorInfos.real.dtype,shape:c},{dataId:s.complexTensorInfos.imag.dataId,dtype:s.complexTensorInfos.imag.dtype,shape:c}],p=t.runWebGLProgram(u,d,"float32"),h=t.runWebGLProgram(l,d,"float32"),f=Kn({inputs:{real:p,imag:h},backend:t});t.disposeIntermediateTensorInfo(p),t.disposeIntermediateTensorInfo(h);const g=Y({inputs:{x:f},backend:t,attrs:{shape:n.shape}});return t.disposeIntermediateTensorInfo(i),t.disposeIntermediateTensorInfo(f),g}function EO(n){const{inputs:e,backend:t}=n,{input:s}=e;return yb(s,!1,t)}const RO={kernelName:_i,backendName:"webgl",kernelFunc:EO};class _O{constructor(e,t){this.outputShape=[],this.customUniforms=[{name:"value",type:"float"}],this.variableNames=["x"],this.outputShape=e,this.userCode=`
      void main() {
        // Input can be obtained from uniform value.
        setOutput(value);
      }
    `}}function no(n){const{backend:e,attrs:t}=n,{shape:s,value:r}=t;let{dtype:a}=t;if(a=a||ws(r),a==="string"){const o=Pe(a,M(s));return o.fill(r),e.makeTensorInfo(s,a,o)}else{const o=new _O(s,r),i=[[r]];return e.runWebGLProgram(o,[],a,i)}}const AO={kernelName:Ai,backendName:"webgl",kernelFunc:no};class OO{constructor(e){this.variableNames=["Image"],this.outputShape=[];const t=e[2];this.outputShape=e,this.userCode=`
        void main() {
          ivec4 coords = getOutputCoords();
          int x = coords[2];

          int coordX = ${t} - x - 1;
          float outputValue;
          if(coordX >= 0 && coordX < ${t}) {
            outputValue = getImage(coords[0], coords[1], coordX, coords[3]);
          } else {
            outputValue = getImage(coords[0], coords[1], coords[2], coords[3]);
          }
          setOutput(outputValue);
        }
    `}}const DO={kernelName:Oi,backendName:"webgl",kernelFunc:({inputs:n,backend:e})=>{const{image:t}=n,s=e,r=new OO(t.shape);return s.runWebGLProgram(r,[t],t.dtype)}};const Eh="return floor(x);",FO=he({opSnippet:Eh,packedOpSnippet:Eh,cpuKernelImpl:J2}),PO={kernelName:Jr,backendName:"webgl",kernelFunc:FO};const LO=`
  float s = sign(a) * sign(b);
  int ia = round(a);
  int ib = round(b);
  if (ib != 0) {
    // Windows (D3D) wants guaranteed non-zero int division at compile-time.
    return float(idiv(ia, ib, s));
  } else {
    return NAN;
  }
`,VO=`
  ivec4 ia = round(a);
  ivec4 ib = round(b);
  bvec4 cond = notEqual(ib, ivec4(0));
  ivec4 result = ivec4(0);
  vec4 s = sign(a) * sign(b);

  // Windows (D3D) wants guaranteed non-zero int division at compile-time.
  if (cond[0]) {
    result[0] = idiv(ia[0], ib[0], s[0]);
  }
  if (cond[1]) {
    result[1] = idiv(ia[1], ib[1], s[1]);
  }
  if (cond[2]) {
    result[2] = idiv(ia[2], ib[2], s[2]);
  }
  if (cond[3]) {
    result[3] = idiv(ia[3], ib[3], s[3]);
  }
  return vec4(result);
`,BO=et({opSnippet:LO,packedOpSnippet:VO,dtype:"int32"}),MO={kernelName:ea,backendName:"webgl",kernelFunc:BO};class WO{constructor(e){this.variableNames=["A"];const t=dt(),[s,r]=e;this.outputShape=e,this.userCode=`
      void main() {
        ivec3 coords = getOutputCoords();
        int texR = coords[0];
        int texC = coords[1];
        int depth = coords[2];
        vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${r}.0, ${s}.0);

        vec4 values = ${t.texture2D}(A, uv);
        float value;
        if (depth == 0) {
          value = values.r;
        } else if (depth == 1) {
          value = values.g;
        } else if (depth == 2) {
          value = values.b;
        } else if (depth == 3) {
          value = values.a;
        }

        setOutput(floor(value * 255.0 + 0.5));
      }
    `}}class zO{constructor(e){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0;const t=dt(),[s,r]=e;this.outputShape=e,this.userCode=`
      void main() {
        ivec3 coords = getOutputCoords();
        int texR = coords[0];
        int texC = coords[1];
        int depth = coords[2];

        vec4 result = vec4(0.);

        for(int row=0; row<=1; row++) {
          for(int col=0; col<=1; col++) {
            texC = coords[1] + row;
            depth = coords[2] + col;

            vec2 uv = (vec2(texC, texR) + halfCR) /
                       vec2(${r}.0, ${s}.0);
            vec4 values = ${t.texture2D}(A, uv);
            float value;
            if (depth == 0) {
              value = values.r;
            } else if (depth == 1) {
              value = values.g;
            } else if (depth == 2) {
              value = values.b;
            } else if (depth == 3) {
              value = values.a;
            }

            result[row * 2 + col] = floor(value * 255.0 + 0.5);
          }
        }

        ${t.output} = result;
      }
    `}}const UO={kernelName:Ro,backendName:"webgl",kernelFunc:GO};let Is,Au=L().getBool("CANVAS2D_WILL_READ_FREQUENTLY_FOR_GPU");function GO(n){const{inputs:e,backend:t,attrs:s}=n;let{pixels:r}=e;const{numChannels:a}=s,o=typeof HTMLVideoElement<"u"&&r instanceof HTMLVideoElement,i=typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement,[c,u]=o?[r.videoWidth,r.videoHeight]:[r.width,r.height],l=[u,c],d=[u,c,a];if(i||o){const g=L().getBool("CANVAS2D_WILL_READ_FREQUENTLY_FOR_GPU");(Is==null||g!==Au)&&(Au=g,Is=document.createElement("canvas").getContext("2d",{willReadFrequently:Au})),Is.canvas.width=c,Is.canvas.height=u,Is.drawImage(r,0,0,c,u),r=Is.canvas}const p=t.makeTensorInfo(l,"int32");t.texData.get(p.dataId).usage=Tt.PIXELS,t.gpgpu.uploadPixelDataToTexture(t.getTexture(p.dataId),r);const h=L().getBool("WEBGL_PACK")?new zO(d):new WO(d),f=t.runWebGLProgram(h,[p],"int32");return t.disposeData(p.dataId),f}function HO(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,filter:a,bias:o,preluActivationWeights:i}=e,{strides:c,pad:u,dataFormat:l,dilations:d,dimRoundingMode:p,activation:h,leakyreluAlpha:f}=s,g=wn(l),m=je(r.shape,a.shape,c,d,u,p,!1,g);let y;const x=[],$=o!=null,w=i!=null,N=h==="leakyrelu",I=()=>{const R=[r,a],k=(T,v)=>{if(v==="NCHW"&&T.shape.length===1&&T.shape[0]!==1){const O=Y({inputs:{x:T},backend:t,attrs:{shape:[T.shape[0],1,1]}});return x.push(O),O}return T};if($&&R.push(k(o,l)),w&&R.push(k(i,l)),N){const T=t.makeTensorInfo([],"float32",xn(f,"float32"));R.push(T),x.push(T)}return R};if(m.filterHeight===1&&m.filterWidth===1&&m.dilationHeight===1&&m.dilationWidth===1&&m.strideHeight===1&&m.strideWidth===1&&(m.padInfo.type==="SAME"||m.padInfo.type==="VALID"))y=db({x:r,filter:a,convInfo:m,backend:t,bias:o,activation:h,preluActivationWeights:i,leakyreluAlpha:f});else if(m.strideWidth<=2&&g==="channelsLast"&&L().getBool("WEBGL_EXP_CONV")){const R=h?_r(h,!0):null,k=new lb(m,$,R,w,N),T=[[m.padInfo.top,m.padInfo.left],[m.strideHeight,m.strideWidth],[m.dilationHeight,m.dilationWidth],[m.inHeight,m.inWidth]],v=I();y=t.runWebGLProgram(k,v,"float32",T)}else if(L().getBool("WEBGL_CONV_IM2COL"))y=pb({x:r,filter:a,convInfo:m,backend:t,bias:o,activation:h,preluActivationWeights:i,leakyreluAlpha:f});else{const R=h?_r(h,!1):null,k=new ub(m,$,R,w,N),T=I();y=t.runWebGLProgram(k,T,"float32")}const E=Y({inputs:{x:y},backend:t,attrs:{shape:m.outShape}});return x.push(y),x.forEach(R=>t.disposeIntermediateTensorInfo(R)),E}const jO={kernelName:gr,backendName:"webgl",kernelFunc:HO};function qO(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,filter:a,bias:o,preluActivationWeights:i}=e,{strides:c,pad:u,dilations:l,dimRoundingMode:d,activation:p,leakyreluAlpha:h}=s,f=[];let g=l;g==null&&(g=[1,1]),S(st(c,g),()=>`Error in depthwiseConv2d: Either strides or dilations must be 1. Got strides ${c} and dilations '${g}'`);const m=je(r.shape,a.shape,c,g,u,d,!0),y=L().getBool("WEBGL_PACK_DEPTHWISECONV")&&m.strideWidth<=2&&m.outChannels/m.inChannels===1,x=p?_r(p,y):null,$=[r,a],w=o!=null,N=i!=null,I=p==="leakyrelu";if(w&&$.push(o),N&&$.push(i),I){const T=t.makeTensorInfo([],"float32",xn(h,"float32"));$.push(T),f.push(T)}let E;y?E=new mb(m,w,x,N,I):E=new fb(m,w,x,N,I);const R=[[m.padInfo.top,m.padInfo.left],[m.strideHeight,m.strideWidth],[m.dilationHeight,m.dilationWidth],[m.inHeight,m.inWidth]],k=t.runWebGLProgram(E,$,"float32",R);return f.forEach(T=>t.disposeIntermediateTensorInfo(T)),k}const KO={kernelName:yr,backendName:"webgl",kernelFunc:qO};class XO{constructor(e,t,s,r){this.sliceDim=e,this.strides=t,this.paramsShape=r,this.variableNames=["x","indices"],this.outputShape=s;const a=$e(s.length);let o=`
    int index;`;for(let i=0;i<this.sliceDim;i++)o+=`
          index = round(getIndices(coords[0], ${i}));
          out_of_bounds = out_of_bounds || index < 0;
          out_of_bounds = out_of_bounds || index >= ${this.paramsShape[i]};
          flattenIndex += index * ${this.strides[i]};`;this.userCode=`
         void main() {
          ${a} coords = getOutputCoords();
          int flattenIndex = 0;
          bool out_of_bounds = false;

          ${o}

          setOutput(out_of_bounds ? 0.0 : getX(flattenIndex, coords[1]));
        }
      `}}function YO(n){const{inputs:e,backend:t}=n,{params:s,indices:r}=e,a=r.shape,o=a[a.length-1],i=M(s.shape),[c,u,l,d]=cu(s,r),p=Y({inputs:{x:r},backend:t,attrs:{shape:[u,o]}}),h=Y({inputs:{x:s},backend:t,attrs:{shape:[M(s.shape)/l,l]}});if(t.shouldExecuteOnCPU([s,r])||s.dtype==="string"){const y=t.readSync(r.dataId),x=t.bufferSync(s),$=eE(y,x,s.dtype,u,o,l,d,s.shape,i);return t.makeTensorInfo(c,s.dtype,$.values)}const f=new XO(o,d,[u,l],s.shape),g=t.runWebGLProgram(f,[h,p],h.dtype),m=Y({inputs:{x:g},backend:t,attrs:{shape:c}});return t.disposeIntermediateTensorInfo(p),t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(g),m}const QO={kernelName:Pi,backendName:"webgl",kernelFunc:YO};class ZO{constructor(e,t){this.variableNames=["A","indices"],this.outputShape=t,this.rank=t.length;const s=$e(this.rank),r=JO(e);this.userCode=`
      void main() {
        ${s} resRC = getOutputCoords();
        int index = int(getIndices(resRC.x, resRC.z));
        float inBounds = (index >= 0) && (index < ${e[2]}) ? 1.0 : 0.0;
        setOutput(inBounds * getA(${r}));
      }
    `}}function JO(n,e){const t=["resRC.x","resRC.y","resRC.z","resRC.w"],s=[];for(let r=0;r<n.length;r++)r===2?s.push("index"):s.push(`${t[r]}`);return s.join()}function xb(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,indices:a}=e,{axis:o,batchDims:i}=s,c=fe(o,r.shape)[0];if(L().get("DEBUG")){const x=t.readSync(a.dataId),$=r.shape[c];for(let w=0;w<x.length;++w){const N=x[w];S(N<=$-1&&N>=0,()=>`GatherV2: the index value ${N} is not in [0, ${$-1}]`)}}const u=lp(r,a,c,i),l=M(a.shape),d=[],p=Y({inputs:{x:r},backend:t,attrs:{shape:[u.batchSize,u.outerSize,u.dimSize,u.sliceSize]}}),h=Y({inputs:{x:a},backend:t,attrs:{shape:[u.batchSize,l/u.batchSize]}});d.push(p),d.push(h);const f=[u.batchSize,u.outerSize,l/u.batchSize,u.sliceSize];if(t.shouldExecuteOnCPU([r,a])||r.dtype==="string"){const x=t.bufferSync(h),$=t.bufferSync(p),w=tE($,x,f);return d.forEach(N=>t.disposeIntermediateTensorInfo(N)),t.makeTensorInfo(u.outputShape,w.dtype,w.values)}const g=new ZO(p.shape,f),m=t.runWebGLProgram(g,[p,h],p.dtype);d.push(m);const y=Y({inputs:{x:m},backend:t,attrs:{shape:u.outputShape}});return d.forEach(x=>t.disposeIntermediateTensorInfo(x)),y}const eD={kernelName:Fi,backendName:"webgl",kernelFunc:xb};const tD="return float(a > b);",nD=`
  return vec4(greaterThan(a, b));
`,sD=et({opSnippet:tD,packedOpSnippet:nD,cpuKernelImpl:nE,dtype:"bool"}),rD={kernelName:ta,backendName:"webgl",kernelFunc:sD};const aD="return float(a >= b);",oD=`
  return vec4(greaterThanEqual(a, b));
`,iD=et({opSnippet:aD,packedOpSnippet:oD,dtype:"bool",cpuKernelImpl:sE}),cD={kernelName:na,backendName:"webgl",kernelFunc:iD};function uD(n){const{inputs:e,backend:t}=n,{input:s}=e;return yb(s,!0,t)}const lD={kernelName:Li,backendName:"webgl",kernelFunc:uD};const dD="return float(!isnan(x) && !isinf(x));",pD=he({opSnippet:dD,dtype:"bool"}),hD={kernelName:ra,backendName:"webgl",kernelFunc:pD};const fD="return float(isinf(x));",mD=he({opSnippet:fD,dtype:"bool"}),gD={kernelName:aa,backendName:"webgl",kernelFunc:mD};const yD="return float(isnan(x));",xD=he({opSnippet:yD,dtype:"bool"}),bD={kernelName:oa,backendName:"webgl",kernelFunc:xD};const wD="return float(a < b);",$D=`
  return vec4(lessThan(a, b));
`,vD=et({opSnippet:wD,packedOpSnippet:$D,cpuKernelImpl:rE,dtype:"bool"}),ND={kernelName:ia,backendName:"webgl",kernelFunc:vD};const CD="return float(a <= b);",SD=`
  return vec4(lessThanEqual(a, b));
`,ID=et({opSnippet:CD,packedOpSnippet:SD,cpuKernelImpl:aE,dtype:"bool"}),TD={kernelName:ca,backendName:"webgl",kernelFunc:ID};function kD(n){const{backend:e,attrs:t}=n,{start:s,stop:r,num:a}=t,o=oE(s,r,a);return e.makeTensorInfo([o.length],"float32",o)}const ED={kernelName:Mi,backendName:"webgl",kernelFunc:kD};const RD=sr+`
  return x < 0.0 ? 0./0. : log(x);
`,_D=`
  vec4 result = log(x);
  bvec4 isNaN = isnan(x);
  result.r = isNaN.r ? x.r : (x.r < 0.0 ? 0./0. : result.r);
  result.g = isNaN.g ? x.g : (x.g < 0.0 ? 0./0. : result.g);
  result.b = isNaN.b ? x.b : (x.b < 0.0 ? 0./0. : result.b);
  result.a = isNaN.a ? x.a : (x.a < 0.0 ? 0./0. : result.a);
  return result;
`,AD=he({opSnippet:RD,packedOpSnippet:_D,cpuKernelImpl:iE}),OD={kernelName:ua,backendName:"webgl",kernelFunc:AD};const DD=sr+`
  return log(1.0 + x);
`,FD=he({opSnippet:DD}),PD={kernelName:la,backendName:"webgl",kernelFunc:FD};const LD="return float(a >= 1.0 && b >= 1.0);",VD=`
  return vec4(
    vec4(greaterThanEqual(a, vec4(1.0))) *
    vec4(greaterThanEqual(b, vec4(1.0))));
`,BD=et({opSnippet:LD,packedOpSnippet:VD,dtype:"bool"}),MD={kernelName:da,backendName:"webgl",kernelFunc:BD};const WD="return float(!(x >= 1.0));",zD=he({opSnippet:WD}),UD={kernelName:pa,backendName:"webgl",kernelFunc:zD};const GD="return float(a >= 1.0 || b >= 1.0);",HD=`
  return min(
    vec4(greaterThanEqual(a, vec4(1.0))) +
    vec4(greaterThanEqual(b, vec4(1.0))),
    vec4(1.0));
`,jD=et({opSnippet:GD,packedOpSnippet:HD,dtype:"bool"}),qD={kernelName:ha,backendName:"webgl",kernelFunc:jD};class KD{constructor(e,t,s,r,a){this.variableNames=["x"],this.outputShape=[];const o=t,i=e[3]-1;this.outputShape=e;let c;const u=`float(${s}) + float(${r}) * sum`;a===.5?c=`inversesqrt(${u})`:a===1?c=`1.0/(${u})`:c=`exp(log(${u}) * float(-${a}));`,this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int r = coords[1];
        int c = coords[2];
        int d = coords[3];
        float x = getX(b, r, c, d);
        float sum = 0.0;
        for (int j = -${o}; j <= ${o}; j++) {
          int idx = d + j;
          if (idx >= 0 && idx <=  ${i}) {
            float z = getX(b, r, c, idx);
            sum += z * z;
          }
        }
        float val = x * ${c};
        setOutput(val);
      }
    `}}class XD{constructor(e,t,s,r,a){this.variableNames=["x"],this.outputShape=[],this.packedInputs=!0,this.packedOutput=!0;const o=t,i=e[3]-1;this.outputShape=e;let c;const u=`float(${s}) + float(${r}) * sum`;a===.5?c=`inversesqrt(${u})`:a===1?c=`1.0/(${u})`:c=`exp(log(${u}) * float(-${a}));`,this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords.x;
        int r = coords.y;
        int c = coords.z;
        int d = coords.w;

        bool hasNextCol = d < ${this.outputShape[3]};
        bool hasNextRow = c < ${this.outputShape[2]};

        vec4 sum = vec4(0.);
        vec4 xFragAtOutputCoords = getX(b, r, c, d);

        vec4 xAtOutputCoords = vec4(
          getChannel(xFragAtOutputCoords, vec2(c, d)),
          hasNextCol ?
            getChannel(xFragAtOutputCoords, vec2(c, d + 1)) : 0.0,
          hasNextRow ?
            getChannel(xFragAtOutputCoords , vec2(c + 1, d)) : 0.0,
          (hasNextRow && hasNextCol) ?
            getChannel(xFragAtOutputCoords, vec2(c + 1, d + 1)) : 0.0
        );

        int firstChannel = d - ${o};
        vec2 cache = vec2(0.);
        if(firstChannel >= 0){
          vec4 firstChannelFrag = getX(b, r, c, firstChannel);
          cache.x = getChannel(firstChannelFrag, vec2(c, firstChannel));
            if(hasNextRow){
              cache.y = getChannel(firstChannelFrag, vec2(c + 1, firstChannel));
            }
        }

        ivec2 depth = ivec2(d, d + 1);
        for (int j = - ${o}; j <= ${o}; j++) {
          ivec2 idx = depth + j;
          bvec2 aboveLowerBound = greaterThanEqual(idx, ivec2(0));
          bvec2 belowUpperBound = lessThanEqual(idx, ivec2(${i}));

          bool depthInRange = aboveLowerBound.x && belowUpperBound.x;
          bool depthPlusOneInRange = aboveLowerBound.y && belowUpperBound.y;

          if(depthInRange || depthPlusOneInRange){
            vec4 z = vec4(0.);
            vec4 xFragAtCurrentDepth;
            z.xz = cache.xy;
            if(depthPlusOneInRange && hasNextCol){
              xFragAtCurrentDepth = idx.y != d ?
                getX(b, r, c, idx.y) : xFragAtOutputCoords;
              z.y = getChannel(xFragAtCurrentDepth, vec2(c, idx.y));
              if(hasNextRow){
                z.w = getChannel(xFragAtCurrentDepth, vec2(c + 1, idx.y));
              }
            }
            cache.xy = z.yw;
            sum += z * z;
          }
        }
        vec4 result = xAtOutputCoords * ${c};
        setOutput(result);
      }
    `}}const YD=n=>{const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{depthRadius:a,bias:o,alpha:i,beta:c}=s,u=L().getBool("WEBGL_PACK_NORMALIZATION")?new XD(r.shape,a,o,i,c):new KD(r.shape,a,o,i,c);return t.runWebGLProgram(u,[r],r.dtype)},QD={kernelName:Wi,backendName:"webgl",kernelFunc:YD};class ZD{constructor(e,t,s,r,a){this.variableNames=["inputImage","outputImage","dy"],this.outputShape=[],this.outputShape=e,this.depth=e[3],this.depthRadius=t,this.bias=s,this.alpha=r,this.beta=a,this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int r = coords[1];
        int c = coords[2];

        float result = 0.0;
        for (int d = 0; d < ${this.depth}; ++d) {
          int depthBegin = int(max(0.0, float(d - ${t})));
          int depthEnd = int(min(float(${this.depth}),
              float(d + ${t} + 1)));

          const int MIN_DEPTH_BEGIN = 0;
          const int MAX_DEPTH_END = ${this.depth};

          float norm = 0.0;
          for (int k = MIN_DEPTH_BEGIN; k < MAX_DEPTH_END; ++k) {
            if (k < depthBegin){
              continue;
            }
            else if (k >= depthBegin && k < depthEnd) {
              norm += getInputImage(b, r, c, k) * getInputImage(b, r, c, k);
            }
            else {
              break;
            }
          }

          norm = float(${r}) * norm + float(${s});

          for(int k = MIN_DEPTH_BEGIN; k < MAX_DEPTH_END; ++k){
            if (k < depthBegin){
              continue;
            }
            else if (k >= depthBegin && k < depthEnd){
              float dyi = -2.0 * float(${r})
                * float(${a})
                * getInputImage(b, r, c, k) * getOutputImage(b, r, c, d)
                / norm;
              if (k == d) {
                dyi += pow(norm, -1.0 * ${a});
              }
              if (k == coords[3]) {
                dyi *= getDy(b, r, c, d);
                result += dyi;
              }
            }
            else {
              break;
            }
          }
      }
      setOutput(result);
      }
    `}}const JD=n=>{const{inputs:e,backend:t,attrs:s}=n,{x:r,y:a,dy:o}=e,{depthRadius:i,bias:c,alpha:u,beta:l}=s,d=new ZD(r.shape,i,c,u,l);return t.runWebGLProgram(d,[r,a,o],r.dtype)},eF={kernelName:El,backendName:"webgl",kernelFunc:JD};function tF(n,e,t,s){const r=M(e),o=M(n.shape)/r,i=Y({inputs:{x:n},attrs:{shape:[o,r]},backend:s}),c=Ss(i,n.dtype,"max",s),u=Y({inputs:{x:c},attrs:{shape:t},backend:s});return s.disposeIntermediateTensorInfo(i),s.disposeIntermediateTensorInfo(c),u}function bb(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{reductionIndices:a,keepDims:o}=s,i=r.shape.length,c=fe(a,r.shape);let u=c;const l=Le(u,i),d=l!=null,p=t.shouldExecuteOnCPU([r]);let h=r;if(d){if(p){const $=t.texData.get(h.dataId).values,w=new Array(i);for(let E=0;E<w.length;E++)w[E]=r.shape[l[E]];const N=$p($,r.shape,r.dtype,l,w);h=t.makeTensorInfo(w,r.dtype);const I=t.texData.get(h.dataId);I.values=N}else h=hu(r,l,t);u=Ve(u.length,i)}Je("max",u,i);const[f,g]=Ze(h.shape,u);let m=f;o&&(m=We(f,c));let y;if(p){const $=t.texData.get(h.dataId).values,w=cE($,M(g),m,r.dtype);y=t.makeTensorInfo(m,r.dtype);const N=t.texData.get(y.dataId);N.values=w}else y=tF(h,g,m,t);return d&&t.disposeIntermediateTensorInfo(h),y}const nF={kernelName:zi,backendName:"webgl",kernelFunc:bb};const sF=vp+`
  return max(a, b);
`,rF=`
  vec4 result = vec4(max(a, b));
  bvec4 isNaNA = isnan(a);
  bvec4 isNaNB = isnan(b);
  bvec4 isNaN = bvec4(isNaNA.x || isNaNB.x, isNaNA.y || isNaNB.y, isNaNA.z || isNaNB.z, isNaNA.w || isNaNB.w);
  `+Cs+`
  return result;
`,aF=et({opSnippet:sF,packedOpSnippet:rF,cpuKernelImpl:uE}),oF={kernelName:fa,backendName:"webgl",kernelFunc:aF};function iF(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e;Ja(r,"maxPool");const{filterSize:a,strides:o,pad:i,dimRoundingMode:c}=s,u=1;S(st(o,u),()=>`Error in maxPool: Either strides or dilations must be 1. Got strides ${o} and dilations '${u}'`);const l=Ot(r.shape,a,o,u,i,c);if(l.filterWidth===1&&l.filterHeight===1&&we(l.inShape,l.outShape))return vt({inputs:{x:r},backend:t});const d=new Ar(l,"max",!1);return t.runWebGLProgram(d,[r],r.dtype)}const cF={kernelName:Ui,backendName:"webgl",kernelFunc:iF};function uF(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{filterSize:a,strides:o,pad:i,dataFormat:c,dimRoundingMode:u}=s,l=[1,1,1],d=bn(r.shape,a,o,l,i,u,c),p=new Cp(d,"max",!1);return t.runWebGLProgram(p,[r],r.dtype)}const lF={kernelName:Gi,backendName:"webgl",kernelFunc:uF};class dF{constructor(e){this.variableNames=["dy","maxPos"],this.outputShape=e.inShape;const t=e.strideHeight,s=e.strideWidth,r=e.dilationHeight,a=e.effectiveFilterHeight,o=e.effectiveFilterWidth,i=a-1-e.padInfo.top,c=o-1-e.padInfo.left,u=a*o-1;this.userCode=`
      const ivec2 pads = ivec2(${i}, ${c});

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];

        ivec2 dyRCCorner = coords.yz - pads;
        int dyRCorner = dyRCCorner.x;
        int dyCCorner = dyRCCorner.y;

        // Convolve dy(?, ?, d) with pos mask(:, :, d) to get dx(xR, xC, d).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${a};
          wR += ${r}) {
          float dyR = float(dyRCorner + wR) / ${t}.0;

          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          for (int wC = 0; wC < ${o}; wC++) {
            float dyC = float(dyCCorner + wC) / ${s}.0;

            if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            float dyValue = getDy(b, idyR, idyC, d);
            int maxPosValue = ${u} - int(getMaxPos(b, idyR, idyC, d));

            // Get the current value, check it against the value from the
            // position matrix.
            int curPosValue = wR * ${o} + wC;
            float mask = float(maxPosValue == curPosValue ? 1.0 : 0.0);

            dotProd += dyValue * mask;
          }
        }
        setOutput(dotProd);
      }
    `}}class pF{constructor(e){this.variableNames=["dy","maxPos"],this.outputShape=e.inShape;const t=e.strideDepth,s=e.strideHeight,r=e.strideWidth,a=e.dilationDepth,o=e.dilationHeight,i=e.dilationWidth,c=e.effectiveFilterDepth,u=e.effectiveFilterHeight,l=e.effectiveFilterWidth,d=c-1-e.padInfo.front,p=u-1-e.padInfo.top,h=l-1-e.padInfo.left,f=c*u*l-1;this.userCode=`
      const ivec3 pads = ivec3(${d}, ${p}, ${h});

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int ch = coords.u;

        ivec3 dyCorner = ivec3(coords.y, coords.z, coords.w) - pads;
        int dyDCorner = dyCorner.x;
        int dyRCorner = dyCorner.y;
        int dyCCorner = dyCorner.z;

        // Convolve dy(?, ?, ?, ch) with pos mask(:, :, :, d) to get
        // dx(xD, xR, xC, ch).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;

        for (int wD = 0; wD < ${c};
           wD += ${a}) {
          float dyD = float(dyDCorner + wD) / ${t}.0;

          if (dyD < 0.0 || dyD >= ${e.outDepth}.0 || fract(dyD) > 0.0) {
            continue;
          }
          int idyD = int(dyD);

          for (int wR = 0; wR < ${u};
              wR += ${o}) {
            float dyR = float(dyRCorner + wR) / ${s}.0;

            if (dyR < 0.0 || dyR >= ${e.outHeight}.0 ||
                fract(dyR) > 0.0) {
              continue;
            }
            int idyR = int(dyR);

            for (int wC = 0; wC < ${l};
                wC += ${i}) {
              float dyC = float(dyCCorner + wC) / ${r}.0;

              if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                  fract(dyC) > 0.0) {
                continue;
              }
              int idyC = int(dyC);

              float dyValue = getDy(batch, idyD, idyR, idyC, ch);
              int maxPosValue = ${f} -
                  int(getMaxPos(batch, idyD, idyR, idyC, ch));

              // Get the current value, check it against the value from the
              // position matrix.
              int curPosValue =
                  wD * ${u} * ${l} +
                  wR * ${l} + wC;
              float mask = float(maxPosValue == curPosValue ? 1.0 : 0.0);

              dotProd += dyValue * mask;
            }
          }
        }
        setOutput(dotProd);
      }
    `}}function hF(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,input:a}=e,o=a,{filterSize:i,strides:c,pad:u,dimRoundingMode:l}=s,d=[1,1,1],p=bn(o.shape,i,c,d,u,l),h=new Cp(p,"max",!0),f=t.runWebGLProgram(h,[o],o.dtype),g=new pF(p),m=t.runWebGLProgram(g,[r,f],o.dtype);return t.disposeIntermediateTensorInfo(f),m}const fF={kernelName:_l,backendName:"webgl",kernelFunc:hF};function mF(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,input:a,output:o}=e,i=a;Ja([a,o],"maxPoolGrad");const{filterSize:c,strides:u,pad:l,dimRoundingMode:d}=s,p=Ot(i.shape,c,u,1,l,d),h=!0,f=new Ar(p,"max",h),g=t.runWebGLProgram(f,[i],i.dtype),m=new dF(p),y=t.runWebGLProgram(m,[r,g],i.dtype);return t.disposeIntermediateTensorInfo(g),y}const gF={kernelName:Rl,backendName:"webgl",kernelFunc:mF};function yF(n,e,t,s){let r=new Ar(t,"max",!1);const a=s.runWebGLProgram(r,[n],"float32");r=new Ar(t,"max",!0,!0,e);const o=s.runWebGLProgram(r,[n],"float32");return[a,o]}const xF={kernelName:Hi,backendName:"webgl",kernelFunc:({inputs:n,attrs:e,backend:t})=>{const{x:s}=n,{filterSize:r,strides:a,pad:o,includeBatchInIndex:i}=e,c=t;S(s.shape.length===4,()=>`Error in maxPool: input must be rank 4 but got rank ${s.shape.length}.`);const u=[1,1];S(st(a,u),()=>`Error in maxPool: Either strides or dilations must be 1. Got strides ${a} and dilations '${u}'`);const l=Ot(s.shape,r,a,u,o),[d,p]=yF(s,i,l,c);return[d,p]}};function bF(n,e,t,s){const r=M(e),o=M(n.shape)/r,i=Y({inputs:{x:n},attrs:{shape:[o,r]},backend:s}),c=Ss(i,"float32","mean",s),u=Y({inputs:{x:c},attrs:{shape:t},backend:s});return s.disposeIntermediateTensorInfo(i),s.disposeIntermediateTensorInfo(c),u}const wF={kernelName:ji,backendName:"webgl",kernelFunc:({inputs:n,attrs:e,backend:t})=>{const{x:s}=n,{keepDims:r,axis:a}=e,o=t,i=s.shape.length,c=fe(a,s.shape);let u=c;const l=Le(u,i),d=l!=null,p=o.shouldExecuteOnCPU([s]),h=[];let f=s;if(d){if(p){const w=o.texData.get(f.dataId).values,N=new Array(i);for(let R=0;R<N.length;R++)N[R]=s.shape[l[R]];const I=$p(w,s.shape,s.dtype,l,N);f=o.makeTensorInfo(N,s.dtype);const E=o.texData.get(f.dataId);E.values=I}else f=hu(s,l,o);h.push(f),u=Ve(u.length,i)}Je("sum",u,i);const[g,m]=Ze(f.shape,u);let y=g;r&&(y=We(g,c));const x=bF(f,m,y,o);for(const $ of h)o.disposeIntermediateTensorInfo($);return x}};function $F(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,keepDims:o}=s,i=r.shape.length,c=fe(a,r.shape);let u=c;const l=Le(u,i);let d=r;l!=null&&(d=lt({inputs:{x:r},backend:t,attrs:{perm:l}}),u=Ve(u.length,r.shape.length)),Je("min",u,i);const[p,h]=Ze(d.shape,u),f=M(h),g=Y({inputs:{x:d},backend:t,attrs:{shape:[-1,f]}}),m=Ss(g,g.dtype,"min",t);let y;if(o){const x=We(p,c);y=Y({inputs:{x:m},backend:t,attrs:{shape:x}})}else y=Y({inputs:{x:m},backend:t,attrs:{shape:p}});return t.disposeIntermediateTensorInfo(g),t.disposeIntermediateTensorInfo(m),l!=null&&t.disposeIntermediateTensorInfo(d),y}const vF={kernelName:qi,backendName:"webgl",kernelFunc:$F};const NF=vp+`
  return min(a, b);
`,CF=`
  vec4 result = vec4(min(a, b));
  bvec4 isNaNA = isnan(a);
  bvec4 isNaNB = isnan(b);
  bvec4 isNaN = bvec4(isNaNA.x || isNaNB.x, isNaNA.y || isNaNB.y, isNaNA.z || isNaNB.z, isNaNA.w || isNaNB.w);
  `+Cs+`
  return result;
`,SF=et({opSnippet:NF,packedOpSnippet:CF,cpuKernelImpl:lE}),IF={kernelName:ma,backendName:"webgl",kernelFunc:SF};class TF{constructor(e,t,s){this.variableNames=["x"],this.outputShape=t.map((l,d)=>l[0]+e[d]+l[1]);const r=e.length,a=$e(r),o=t.map(l=>l[0]).join(","),i=t.map((l,d)=>l[0]+e[d]).join(","),c=["coords[0]","coords[1]","coords[2]","coords[3]"].slice(0,r),u=s==="reflect"?0:1;if(r===1){this.userCode=`
        int start = ${o};
        int end = ${i};

        void main() {
          int outC = getOutputCoords();
          if (outC < start) {
            outC = start * 2 - outC - ${u};
          } else if(outC >= end) {
            outC = (end - 1) * 2 - outC + ${u};
          }
          setOutput(getX(outC - start));
        }
      `;return}this.userCode=`
      ${a} start = ${a}(${o});
      ${a} end = ${a}(${i});

      void main() {
        ${a} outC = getOutputCoords();
        for (int i = 0; i < ${r}; i++) {
          if (outC[i] < start[i]) {
            outC[i] = start[i] * 2 - outC[i] - ${u};
          } else if(outC[i] >= end[i]) {
            outC[i] = (end[i] - 1) * 2 - outC[i] + ${u};
          }
        }
        ${a} coords = outC - start;
        setOutput(getX(${c}));
      }
    `}}class kF{constructor(e,t,s){this.variableNames=["x"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=t.map((f,g)=>f[0]+e[g]+f[1]);const r=e.length,a=$e(r),o=t.map(f=>f[0]).join(","),i=t.map((f,g)=>f[0]+e[g]).join(","),c=ct("rc",r),u=ct("source",r),l=`${c[r-1]} < ${this.outputShape[r-1]}`,d=r===1?"source":`vec2(${u.slice(-2).join()})`,p=s==="reflect"?0:1;let h="";if(r===1){const f=`
        ${a} source = rc;
        if (source < start) {
          source = start * 2 - source - ${p};
        } else if (source >= end) {
          source = (end - 1) * 2 - source + ${p};
        }
        source -= start;
      `;h=`
        ${a} rc = outputLoc;
        ${f}
        result[0] = getChannel(getX(${u.join()}), ${d});
        ${c[r-1]} += 1;
        if(${l}) {
          ${f}
          result[1] = getChannel(getX(${u.join()}), ${d});
        }
      `}else{const f=`
        ${a} source = rc;
        ${a} lt = ${a}(lessThan(source, start));
        ${a} gte = ${a}(greaterThanEqual(source, end));
        ${a} orig = 1 - (lt + gte);
        source = orig * source +
                lt * (start * 2 - source - ${p}) +
                gte * ((end - 1) * 2 - source + ${p});
        source -= start;
      `;h=`
        ${a} rc = outputLoc;
        ${f}
        result[0] = getChannel(getX(${u.join()}), ${d});
        ${c[r-1]} += 1;
        if(${l}) {
          ${f}
          result[1] = getChannel(getX(${u.join()}), ${d});
        }
        rc = outputLoc;
        ${c[r-2]} += 1;
        if(${c[r-2]} < ${this.outputShape[r-2]}) {
          ${f}
          result[2] = getChannel(getX(${u.join()}), ${d});
          ${c[r-1]} += 1;
          if(${l}) {
            ${f}
            result[3] = getChannel(getX(${u.join()}), ${d});
          }
        }
      `}this.userCode=`
      const ${a} start = ${a}(${o});
      const ${a} end = ${a}(${i});

      void main() {
        ${a} outputLoc = getOutputCoords();
        vec4 result = vec4(0.);
        ${h}
        setOutput(result);
      }
    `}}const EF=({inputs:n,backend:e,attrs:t})=>{const{x:s}=n,{paddings:r,mode:a}=t,o=L().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new kF(s.shape,r,a):new TF(s.shape,r,a);return e.runWebGLProgram(o,[s],s.dtype)},RF={kernelName:Ki,backendName:"webgl",kernelFunc:EF};const _F=`if (b == 0.0) return NAN;
  return mod(a, b);`,AF=`
  vec4 result = mod(a, b);
  bvec4 isNaN = equal(b, vec4(0.0));
  `+Cs+`
  return result;
`,OF=et({opSnippet:_F,packedOpSnippet:AF}),DF={kernelName:ga,backendName:"webgl",kernelFunc:OF};class FF{constructor(e,t,s){this.variableNames=["probs"],this.customUniforms=[{name:"seed",type:"float"}],this.outputShape=[e,s],this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];

        float r = random(seed);
        float cdf = 0.0;

        for (int i = 0; i < ${t-1}; i++) {
          cdf += getProbs(batch, i);

          if (r < cdf) {
            setOutput(float(i));
            return;
          }
        }

        // If no other event happened, last event happened.
        setOutput(float(${t-1}));
      }
    `}}const PF=`
if (a == b) {
  return 1.0;
};
return a / b;`,LF=`
  // vec4 one = vec4(equal(a, b));
  // return one + (vec4(1.0) - one) * a / b;
  vec4 result = a / b;
  if(a.x == b.x) {
    result.x = 1.;
  }
  if(a.y == b.y) {
    result.y = 1.;
  }
  if(a.z == b.z) {
    result.z = 1.;
  }
  if(a.w == b.w) {
    result.w = 1.;
  }

  return result;
`,wb=et({opSnippet:PF,packedOpSnippet:LF,checkOutOfBounds:!0}),VF={kernelName:qr,backendName:"webgl",kernelFunc:wb};const Rh="return a - b;",$b=et({opSnippet:Rh,packedOpSnippet:Rh,supportsComplex:!0,cpuKernelImpl:_E}),BF={kernelName:Da,backendName:"webgl",kernelFunc:$b};function vb(n){const{inputs:e,backend:t,attrs:s}=n,{logits:r}=e,{dim:a}=s,o=fe([a],r.shape),i=bb({inputs:{x:r},backend:t,attrs:{reductionIndices:o,keepDims:!1}}),c=We(i.shape,o),u=Y({inputs:{x:i},backend:t,attrs:{shape:c}}),l=$b({inputs:{a:r,b:u},backend:t}),d=gb({inputs:{x:l},backend:t}),p=fu({inputs:{x:d},backend:t,attrs:{axis:o,keepDims:!1}}),h=Y({inputs:{x:p},backend:t,attrs:{shape:c}}),f=wb({inputs:{a:d,b:h},backend:t});return t.disposeIntermediateTensorInfo(i),t.disposeIntermediateTensorInfo(u),t.disposeIntermediateTensorInfo(l),t.disposeIntermediateTensorInfo(d),t.disposeIntermediateTensorInfo(p),t.disposeIntermediateTensorInfo(h),f}const MF={kernelName:Nc,backendName:"webgl",kernelFunc:vb};function WF(n){const{inputs:e,backend:t,attrs:s}=n,{logits:r}=e,{numSamples:a,seed:o,normalized:i}=s,c=i?r:vb({inputs:{logits:r},backend:t,attrs:{dim:r.shape.length-1}}),u=c.shape[0],l=c.shape[1],d=new FF(u,l,a),p=[[o]],h=t.runWebGLProgram(d,[c],"int32",p);return i||t.disposeIntermediateTensorInfo(c),h}const zF={kernelName:Xi,backendName:"webgl",kernelFunc:WF};const UF=Ft+`
  return -x;
`,GF=`
  vec4 result = -x;
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`;function HF(n){const{inputs:e,backend:t}=n,{x:s}=e;if(t.shouldExecuteOnCPU([s])){const a=t.texData.get(s.dataId),[o,i]=pE(a.values,s.shape,s.dtype);return t.makeTensorInfo(i,s.dtype,o)}let r;return L().getBool("WEBGL_PACK_UNARY_OPERATIONS")?r=new _n(s.shape,GF):r=new qt(s.shape,UF),t.runWebGLProgram(r,[s],s.dtype)}const jF={kernelName:Yi,backendName:"webgl",kernelFunc:HF};const qF=ru;function KF(n){St("tf.nonMaxSuppression() in webgl locks the UI thread. Call tf.nonMaxSuppressionAsync() instead");const{inputs:e,backend:t,attrs:s}=n,{boxes:r,scores:a}=e,{maxOutputSize:o,iouThreshold:i,scoreThreshold:c}=s,u=t.readSync(r.dataId),l=t.readSync(a.dataId),{selectedIndices:d}=qF(u,l,o,i,c);return t.makeTensorInfo([d.length],"int32",new Int32Array(d))}const XF={kernelName:Qi,backendName:"webgl",kernelFunc:KF};const YF=au;function QF(n){St("tf.nonMaxSuppression() in webgl locks the UI thread. Call tf.nonMaxSuppressionAsync() instead");const{inputs:e,backend:t,attrs:s}=n,{boxes:r,scores:a}=e,{maxOutputSize:o,iouThreshold:i,scoreThreshold:c,padToMaxOutputSize:u}=s,l=t.readSync(r.dataId),d=t.readSync(a.dataId),{selectedIndices:p,validOutputs:h}=YF(l,d,o,i,c,u);return[t.makeTensorInfo([p.length],"int32",new Int32Array(p)),t.makeTensorInfo([],"int32",new Int32Array([h]))]}const ZF={kernelName:Zi,backendName:"webgl",kernelFunc:QF};const JF=ou;function eP(n){St("tf.nonMaxSuppression() in webgl locks the UI thread. Call tf.nonMaxSuppressionAsync() instead");const{inputs:e,backend:t,attrs:s}=n,{boxes:r,scores:a}=e,{maxOutputSize:o,iouThreshold:i,scoreThreshold:c,softNmsSigma:u}=s,l=t.readSync(r.dataId),d=t.readSync(a.dataId),p=o,h=i,f=c,g=u,{selectedIndices:m,selectedScores:y}=JF(l,d,p,h,f,g);return[t.makeTensorInfo([m.length],"int32",new Int32Array(m)),t.makeTensorInfo([y.length],"float32",new Float32Array(y))]}const tP={kernelName:Ji,backendName:"webgl",kernelFunc:eP};class nP{constructor(e,t,s,r){this.variableNames=["indices"],this.outputShape=[e,t],this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int index = round(getIndices(coords.x));
        setOutput(mix(float(${r}), float(${s}),
                      float(index == coords.y)));
      }
    `}}const sP=n=>{const{inputs:e,backend:t,attrs:s}=n,{indices:r}=e,{dtype:a,depth:o,onValue:i,offValue:c}=s,u=M(r.shape),l=new nP(u,o,i,c),d=Y({inputs:{x:r},backend:t,attrs:{shape:[u]}}),p=t.runWebGLProgram(l,[d],a);t.disposeIntermediateTensorInfo(d);const h=[...r.shape,o],f=Y({inputs:{x:p},backend:t,attrs:{shape:h}});return t.disposeIntermediateTensorInfo(p),f},rP={kernelName:tc,backendName:"webgl",kernelFunc:sP};function Uo(n){const{inputs:e,backend:t}=n,{x:s}=e;if(s.dtype==="complex64"){const r=to({inputs:{input:s},backend:t}),a=Uo({inputs:{x:r},backend:t}),o=mu({inputs:{input:s},backend:t}),i=Uo({inputs:{x:o},backend:t}),c=Kn({inputs:{real:a,imag:i},backend:t});return t.disposeIntermediateTensorInfo(r),t.disposeIntermediateTensorInfo(a),t.disposeIntermediateTensorInfo(o),t.disposeIntermediateTensorInfo(i),c}else return no({attrs:{shape:s.shape,dtype:s.dtype,value:s.dtype==="string"?"":0},backend:t})}const aP={kernelName:Vc,backendName:"webgl",kernelFunc:Uo};function Nb(n){const{inputs:e,backend:t}=n,{x:s}=e;if(s.dtype==="string")throw new Error("onesLike is not supported under string dtype");if(s.dtype==="complex64"){const r=to({inputs:{input:s},backend:t}),a=Nb({inputs:{x:r},backend:t}),o=mu({inputs:{input:s},backend:t}),i=Uo({inputs:{x:o},backend:t}),c=Kn({inputs:{real:a,imag:i},backend:t});return t.disposeIntermediateTensorInfo(r),t.disposeIntermediateTensorInfo(a),t.disposeIntermediateTensorInfo(o),t.disposeIntermediateTensorInfo(i),c}else return no({attrs:{shape:s.shape,dtype:s.dtype,value:1},backend:t})}const oP={kernelName:ec,backendName:"webgl",kernelFunc:Nb};function iP(n){const{inputs:e,backend:t,attrs:s}=n,{axis:r}=s;if(e.length===1)return rl({inputs:{input:e[0]},backend:t,attrs:{dim:r}});const a=e[0].shape,o=e[0].dtype;e.forEach(l=>{Qe(a,l.shape,"All tensors passed to stack must have matching shapes"),S(o===l.dtype,()=>"All tensors passed to stack must have matching dtypes")});const i=[],c=e.map(l=>{const d=rl({inputs:{input:l},backend:t,attrs:{dim:r}});return i.push(d),d}),u=cb({inputs:c,backend:t,attrs:{axis:r}});return i.forEach(l=>t.disposeIntermediateTensorInfo(l)),u}const cP={kernelName:nc,backendName:"webgl",kernelFunc:iP};class uP{constructor(e,t,s){this.variableNames=["x"],this.customUniforms=[{name:"value",type:"float"}],this.outputShape=t.map((u,l)=>u[0]+e[l]+u[1]);const r=e.length,a=$e(r),o=t.map(u=>u[0]).join(","),i=t.map((u,l)=>u[0]+e[l]).join(","),c=["coords[0]","coords[1]","coords[2]","coords[3]"].slice(0,r);if(r===1){this.userCode=`
        int start = ${o};
        int end = ${i};

        void main() {
          int outC = getOutputCoords();
          if (outC < start || outC >= end) {
            setOutput(value);
          } else {
            setOutput(getX(outC - start));
          }
        }
      `;return}this.userCode=`
      ${a} start = ${a}(${o});
      ${a} end = ${a}(${i});

      void main() {
        ${a} outC = getOutputCoords();
        if (any(lessThan(outC, start)) || any(greaterThanEqual(outC, end))) {
          setOutput(value);
        } else {
          ${a} coords = outC - start;
          setOutput(getX(${c}));
        }
      }
    `}}class lP{constructor(e,t,s){this.variableNames=["x"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"value",type:"float"}],this.outputShape=t.map((g,m)=>g[0]+e[m]+g[1]);const r=e.length,a=$e(r),o=t.map(g=>g[0]).join(","),i=t.map((g,m)=>g[0]+e[m]).join(","),c=ct("rc",r),u=ct("source",r),l=`${c[r-1]} < ${this.outputShape[r-1]}`,d=r===1?"source":`vec2(${u.slice(-2).join()})`,p=[`${a} rc = outputLoc;`,`${c[r-1]} += 1;
       if(${l}) {
      `,r===1?"":`}
       rc = outputLoc;
       ${c[r-2]} += 1;
       if(${c[r-2]} < ${this.outputShape[r-2]}) {`,r===1?"":`  ${c[r-1]} += 1;
         if(${l}) {`],h=r===1?"rc < start || rc >= end":"any(lessThan(rc, start)) || any(greaterThanEqual(rc, end))";let f="";for(let g=0,m=r===1?2:4;g<m;g++)f+=`
        ${p[g]}
        if (${h}) {
          result[${g}] = float(value);
        } else {
          ${a} source = rc - start;
          result[${g}] = getChannel(getX(${u.join()}), ${d});
        }
      `;f+=r===1?"} ":"}}",this.userCode=`
      const ${a} start = ${a}(${o});
      const ${a} end = ${a}(${i});

      void main() {
        ${a} outputLoc = getOutputCoords();
        vec4 result = vec4(0.);
        ${f}
        setOutput(result);
      }
    `}}const Cb=n=>{const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{paddings:a,constantValue:o}=s;if(M(r.shape)===0){const u=a.map((l,d)=>l[0]+r.shape[d]+l[1]);return no({backend:t,attrs:{shape:u,value:o,dtype:r.dtype}})}const i=L().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new lP(r.shape,a,o):new uP(r.shape,a,o),c=[[o]];return t.runWebGLProgram(i,[r],r.dtype,c)},dP={kernelName:sc,backendName:"webgl",kernelFunc:Cb};const pP=`
  if(a < 0.0 && floor(b) < b){
    return NAN;
  }
  if (b == 0.0) {
    return 1.0;
  }
  return (round(mod(b, 2.0)) != 1) ?
      pow(abs(a), b) : sign(a) * pow(abs(a), b);
`,hP=`
  // isModRound1 has 1 for components with round(mod(b, 2.0)) == 1, 0 otherwise.
  vec4 isModRound1 = vec4(equal(round(mod(b, 2.0)), ivec4(1)));
  vec4 multiplier = sign(a) * isModRound1 + (vec4(1.0) - isModRound1);
  vec4 result = multiplier * pow(abs(a), b);

  // Ensure that a^0 = 1, including 0^0 = 1 as this correspond to TF and JS
  bvec4 isExpZero = equal(b, vec4(0.0));
  result.r = isExpZero.r ? 1.0 : result.r;
  result.g = isExpZero.g ? 1.0 : result.g;
  result.b = isExpZero.b ? 1.0 : result.b;
  result.a = isExpZero.a ? 1.0 : result.a;

  bvec4 isNaN1 = lessThan(a, vec4(0.0));
  bvec4 isNaN2 = lessThan(floor(b), b);
  bvec4 isNaN = bvec4(isNaN1.x && isNaN2.x, isNaN1.y && isNaN2.y, isNaN1.z && isNaN2.z, isNaN1.w && isNaN2.w);
  `+Cs+`
  return result;
`,fP=et({opSnippet:pP,packedOpSnippet:hP}),mP={kernelName:ba,backendName:"webgl",kernelFunc:fP};function gP(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,keepDims:o}=s,i=r.shape.length,c=[],u=fe(a,r.shape);let l=u;const d=Le(l,i);let p=r;d!=null&&(p=lt({inputs:{x:r},backend:t,attrs:{perm:d}}),l=Ve(l.length,i),c.push(p)),Je("prod",l,i);let h;if(t.shouldExecuteOnCPU([p])){const f=t.texData.get(p.dataId).values,{outVals:g,outShape:m,outDtype:y}=fE(p.shape,p.dtype,f,l);h=t.makeTensorInfo(m,y,g)}else{const[f,g]=Ze(p.shape,l),m=M(g),y=Y({inputs:{x:p},backend:t,attrs:{shape:[-1,m]}}),x=Wc(r.dtype),$=Ss(y,x,"prod",t);h=Y({inputs:{x:$},backend:t,attrs:{shape:f}}),c.push(y),c.push($)}if(o){c.push(h);const f=We(h.shape,u);h=Y({inputs:{x:h},backend:t,attrs:{shape:f}})}return c.forEach(f=>t.disposeIntermediateTensorInfo(f)),h}const yP={kernelName:ac,backendName:"webgl",kernelFunc:gP};function xP(n){const{inputs:e,backend:t,attrs:s}=n,{paramsNestedSplits:r,paramsDenseValues:a,indices:o}=e,{outputRaggedRank:i}=s,c=r.map(y=>t.readSync(y.dataId)),u=r.map(y=>y.shape),l=t.readSync(a.dataId),d=t.readSync(o.dataId),[p,h,f]=mE(c,u,l,a.shape,a.dtype,d,o.shape,i),g=p.map(y=>t.makeTensorInfo([y.length],"int32",y)),m=t.makeTensorInfo(f,a.dtype,h);return g.concat([m])}const bP={kernelName:oc,backendName:"webgl",kernelFunc:xP};function wP(n){const{inputs:e,backend:t}=n,{starts:s,limits:r,deltas:a}=e,o=t.readSync(s.dataId),i=t.readSync(r.dataId),c=t.readSync(a.dataId),[u,l]=gE(o,s.shape,s.dtype,i,r.shape,c,a.shape),d=t.makeTensorInfo([u.length],"int32",u),p=t.makeTensorInfo([l.length],s.dtype,l);return[d,p]}const $P={kernelName:ic,backendName:"webgl",kernelFunc:wP};function vP(n){const{inputs:e,backend:t,attrs:s}=n,{shape:r,values:a,defaultValue:o,rowPartitionTensors:i}=e,{rowPartitionTypes:c}=s,u=t.readSync(r.dataId),l=t.readSync(a.dataId),d=t.readSync(o.dataId),p=i.map(m=>t.readSync(m.dataId)),h=i.map(m=>m.shape),[f,g]=yE(u,r.shape,l,a.shape,a.dtype,d,o.shape,p,h,c);return t.makeTensorInfo(f,a.dtype,g)}const NP={kernelName:cc,backendName:"webgl",kernelFunc:vP};const Sb=n=>{const{backend:e,attrs:t}=n,{start:s,stop:r,step:a,dtype:o}=t,i=xE(s,r,a,o);return e.makeTensorInfo([i.length],o,i)},CP={kernelName:uc,backendName:"webgl",kernelFunc:Sb};const SP="return 1.0 / x;",IP=he({opSnippet:SP}),TP={kernelName:wa,backendName:"webgl",kernelFunc:IP};const kP=Ft+`
  return (x < 0.0) ? 0.0 : x;
`,EP=`
  vec4 result = x * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,RP=he({opSnippet:kP,packedOpSnippet:EP}),_P={kernelName:$a,backendName:"webgl",kernelFunc:RP};const AP=Ft+`
  return (x < 0.0) ? 0.0 : min(6.0, x);
`,OP=`
  vec4 result = min(x, vec4(6.)) * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,DP=he({opSnippet:AP,packedOpSnippet:OP}),FP={kernelName:va,backendName:"webgl",kernelFunc:DP};class PP{constructor(e,t,s,r,a){this.variableNames=["A"],this.outputShape=[];const[o,i,c,u]=e;this.outputShape=[o,t,s,u];const l=[r&&t>1?i-1:i,r&&s>1?c-1:c],d=[r&&t>1?t-1:t,r&&s>1?s-1:s];let p;a?p="(vec2(yRC) + vec2(0.5)) * effectiveInputOverOutputRatioRC - vec2(0.5)":p="vec2(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec2 effectiveInputOverOutputRatioRC = vec2(
          ${l[0]/d[0]},
          ${l[1]/d[1]});
      const vec2 inputShapeRC = vec2(${i}.0, ${c}.0);

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        ivec2 yRC = coords.yz;

        // Fractional source index.
        vec2 sourceFracIndexRC = ${p};

        // Compute the four integer indices.
        ivec2 sourceFloorRC = ivec2(max(sourceFracIndexRC, vec2(0.0)));
        ivec2 sourceCeilRC = ivec2(
          min(inputShapeRC - 1.0, ceil(sourceFracIndexRC)));

        float topLeft = getA(b, sourceFloorRC.x, sourceFloorRC.y, d);
        float bottomLeft = getA(b, sourceCeilRC.x, sourceFloorRC.y, d);
        float topRight = getA(b, sourceFloorRC.x, sourceCeilRC.y, d);
        float bottomRight = getA(b, sourceCeilRC.x, sourceCeilRC.y, d);

        vec2 fracRC = sourceFracIndexRC - vec2(sourceFloorRC);

        float top = topLeft + (topRight - topLeft) * fracRC.y;
        float bottom = bottomLeft + (bottomRight - bottomLeft) * fracRC.y;
        float newValue = top + (bottom - top) * fracRC.x;

        setOutput(newValue);
      }
    `}}class LP{constructor(e,t,s,r,a){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[];const[o,i,c,u]=e;this.outputShape=[o,t,s,u];const l=[r&&t>1?i-1:i,r&&s>1?c-1:c],d=[r&&t>1?t-1:t,r&&s>1?s-1:s];let p;a?p="(vec3(yRC) + vec3(0.5)) * effectiveInputOverOutputRatioRC - vec3(0.5)":p="vec3(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec3 effectiveInputOverOutputRatioRC = vec3(
          ${l[0]/d[0]},
          ${l[1]/d[1]},
          ${l[1]/d[1]});
      const vec3 inputShapeRC = vec3(${i}.0, ${c}.0,
                                     ${c}.0);

      float getAValue(int b, int r, int c, int d) {
        return getChannel(getA(b, r, c, d), vec2(c, d));
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        // Calculate values for next column in yRC.z.
        ivec3 yRC = coords.yzz + ivec3(0, 0, 1);

        // Fractional source index.
        vec3 sourceFracIndexRC = ${p};

        // Compute the four integer indices.
        ivec3 sourceFloorRC = ivec3(max(sourceFracIndexRC, vec3(0.0)));
        ivec3 sourceCeilRC = ivec3(
          min(inputShapeRC - 1.0, ceil(sourceFracIndexRC)));

        // Should we calculate next column and row elements in 2x2 packed cell.
        bool hasNextCol = d < ${u-1};
        bool hasNextRow = coords.z < ${s-1};

        // In parallel, construct four corners for all four components in
        // packed 2x2 cell.
        vec4 topLeft = vec4(
          getAValue(b, sourceFloorRC.x, sourceFloorRC.y, d),
          hasNextCol ? getAValue(b, sourceFloorRC.x, sourceFloorRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceFloorRC.x, sourceFloorRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceFloorRC.x, sourceFloorRC.z, d + 1) : 0.0);

        vec4 bottomLeft = vec4(
          getAValue(b, sourceCeilRC.x, sourceFloorRC.y, d),
          hasNextCol ? getAValue(b, sourceCeilRC.x, sourceFloorRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceCeilRC.x, sourceFloorRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceCeilRC.x, sourceFloorRC.z, d + 1) : 0.0);

        vec4 topRight = vec4(
          getAValue(b, sourceFloorRC.x, sourceCeilRC.y, d),
          hasNextCol ? getAValue(b, sourceFloorRC.x, sourceCeilRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceFloorRC.x, sourceCeilRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceFloorRC.x, sourceCeilRC.z, d + 1) : 0.0);

        vec4 bottomRight = vec4(
          getAValue(b, sourceCeilRC.x, sourceCeilRC.y, d),
          hasNextCol ? getAValue(b, sourceCeilRC.x, sourceCeilRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceCeilRC.x, sourceCeilRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceCeilRC.x, sourceCeilRC.z, d + 1) : 0.0);

        vec3 fracRC = sourceFracIndexRC - vec3(sourceFloorRC);

        vec4 top = mix(topLeft, topRight, fracRC.yyzz);
        vec4 bottom = mix(bottomLeft, bottomRight, fracRC.yyzz);
        vec4 newValue = mix(top, bottom, fracRC.x);

        setOutput(newValue);
      }
    `}}function VP(n){const{inputs:e,backend:t,attrs:s}=n,{images:r}=e,{alignCorners:a,halfPixelCenters:o,size:i}=s,[c,u]=i,l=L().getBool("WEBGL_PACK_IMAGE_OPERATIONS")?new LP(r.shape,c,u,a,o):new PP(r.shape,c,u,a,o);return t.runWebGLProgram(l,[r],"float32")}const BP={kernelName:hc,backendName:"webgl",kernelFunc:VP};class MP{constructor(e,t,s){this.variableNames=["dy"],this.outputShape=[],this.outputShape=t;const[,r,a]=t,[,o,i]=e,c=[s&&o>1?r-1:r,s&&i>1?a-1:a],u=[s&&o>1?o-1:o,s&&i>1?i-1:i],l=c[0]/u[0],d=c[1]/u[1],p=1/l,h=1/d,f=Math.ceil(p)*2+2,g=Math.ceil(h)*2+2;this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        int r = coords[1];
        int c = coords[2];

        float accumulator = 0.0;

        const float heightScale = float(${l});
        const float widthScale = float(${d});

        const float invHeightScale = float(${p});
        const float invWidthScale = float(${h});

        const int winHeight = int(${f});
        const int winWidth = int(${g});

        // Compute bounds for where in dy we will look
        float startRLerp = floor(float(r) * invHeightScale);
        int startDyR = int(startRLerp - float(winHeight / 2));

        float startCLerp = floor(float(c) * invWidthScale);
        int startDyC = int(startCLerp - float(winWidth / 2));

        // Loop over dy
        for (int dyROffset = 0; dyROffset < winHeight; dyROffset++) {
          int dyR = dyROffset + startDyR;

          // Guard against the window exceeding the bounds of dy
          if (dyR < 0 || dyR >= ${o}) {
            continue;
          }

          for (int dyCOffset = 0; dyCOffset < winWidth; dyCOffset++) {
            int dyC = dyCOffset + startDyC;

            // Guard against the window exceeding the bounds of dy
            if (dyC < 0 || dyC >= ${i}) {
              continue;
            }

            float dxR = float(dyR) * heightScale;
            int topDxRIndex = int(floor(dxR));
            int bottomDxRIndex = int(min(ceil(dxR), ${r-1}.0));
            float dxRLerp = dxR - float(topDxRIndex);
            float inverseDxRLerp = 1.0 - dxRLerp;

            float dxC = float(dyC) * widthScale;
            int leftDxCIndex = int(floor(dxC));
            int rightDxCIndex = int(min(ceil(dxC), ${a-1}.0));
            float dxCLerp = dxC - float(leftDxCIndex);
            float inverseDxCLerp = 1.0 - dxCLerp;

            if (r == topDxRIndex && c == leftDxCIndex) {
              // topLeft
              accumulator +=
                getDy(b, dyR, dyC, d) * inverseDxRLerp * inverseDxCLerp;
            }

            if (r == topDxRIndex && c == rightDxCIndex) {
              // topRight
              accumulator += getDy(b, dyR, dyC, d) * inverseDxRLerp * dxCLerp;
            }

            if (r == bottomDxRIndex && c == leftDxCIndex) {
              // bottomLeft
              accumulator += getDy(b, dyR, dyC, d) * dxRLerp * inverseDxCLerp;
            }

            if (r == bottomDxRIndex && c == rightDxCIndex) {
              // bottomRight
              accumulator += getDy(b, dyR, dyC, d) * dxRLerp * dxCLerp;
            }
          }
        }
        // End loop over dy

        setOutput(accumulator);
      }
    `}}function WP(n){const{inputs:e,backend:t,attrs:s}=n,{images:r,dy:a}=e,{alignCorners:o}=s,i=new MP(a.shape,r.shape,o);return t.runWebGLProgram(i,[a],a.dtype)}const zP={kernelName:Ol,backendName:"webgl",kernelFunc:WP};class UP{constructor(e,t,s,r,a){this.variableNames=["A"],this.outputShape=[];const[o,i,c,u]=e;this.outputShape=[o,t,s,u];const l=[r&&t>1?i-1:i,r&&s>1?c-1:c],d=[r&&t>1?t-1:t,r&&s>1?s-1:s],p=r?"0.5":"0.0";let h;a?h="max((vec2(yRC) + vec2(0.5)) * effectiveInputOverOutputRatioRC, vec2(0.0))":h="vec2(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec2 effectiveInputOverOutputRatioRC = vec2(
          ${l[0]/d[0]},
          ${l[1]/d[1]});
      const vec2 inputShapeRC = vec2(${i}.0, ${c}.0);

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        ivec2 yRC = coords.yz;

        // Fractional source index.
        vec2 sourceFracIndexRC = ${h};

        // Compute the coordinators of nearest neighbor point.
        ivec2 sourceNearestRC = ivec2(
          min(inputShapeRC - 1.0, floor(sourceFracIndexRC + ${p})));
        float newValue = getA(b, sourceNearestRC.x, sourceNearestRC.y, d);

        setOutput(newValue);
      }
    `}}class GP{constructor(e,t,s,r,a){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[];const[o,i,c,u]=e;this.outputShape=[o,t,s,u];const l=[r&&t>1?i-1:i,r&&s>1?c-1:c],d=[r&&t>1?t-1:t,r&&s>1?s-1:s],p=r?"0.5":"0.0";let h;a?h="max((vec3(yRC) + vec3(0.5)) * effectiveInputOverOutputRatioRC, vec3(0.0))":h="vec3(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec3 effectiveInputOverOutputRatioRC = vec3(
          ${l[0]/d[0]},
          ${l[1]/d[1]},
          ${l[1]/d[1]});
      const vec3 inputShapeRC = vec3(${i}.0, ${c}.0,
                                     ${c}.0);

      float getAValue(int b, int r, int c, int d) {
        return getChannel(getA(b, r, c, d), vec2(c, d));
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        // Calculate values for next column in yRC.z.
        ivec3 yRC = coords.yzz + ivec3(0, 0, 1);

        // Fractional source index.
        vec3 sourceFracIndexRC = ${h};

        // Compute the coordinators of nearest neighbor point.
        ivec3 sourceNearestRC = ivec3(
          min(inputShapeRC - 1.0, floor(sourceFracIndexRC + ${p})));

        // Should we calculate next column and row elements in 2x2 packed cell.
        bool hasNextCol = d < ${u-1};
        bool hasNextRow = coords.z < ${s-1};

        vec4 newValue = vec4(
          getAValue(b, sourceNearestRC.x, sourceNearestRC.y, d),
          hasNextCol ? getAValue(b, sourceNearestRC.x, sourceNearestRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceNearestRC.x, sourceNearestRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceNearestRC.x, sourceNearestRC.z, d + 1) : 0.0);

        setOutput(newValue);
      }
    `}}function HP(n){const{inputs:e,backend:t,attrs:s}=n,{images:r}=e,{alignCorners:a,halfPixelCenters:o,size:i}=s,[c,u]=i,l=L().getBool("WEBGL_PACK_IMAGE_OPERATIONS")?new GP(r.shape,c,u,a,o):new UP(r.shape,c,u,a,o);return t.runWebGLProgram(l,[r],r.dtype)}const jP={kernelName:pc,backendName:"webgl",kernelFunc:HP};class qP{constructor(e,t,s){this.variableNames=["dy"],this.outputShape=[],this.outputShape=t;const[,r,a]=t,[,o,i]=e,c=[s&&o>1?r-1:r,s&&i>1?a-1:a],u=[s&&o>1?o-1:o,s&&i>1?i-1:i],l=c[0]/u[0],d=c[1]/u[1],p=1/l,h=1/d,f=Math.ceil(p)*2+2,g=Math.ceil(h)*2+2;this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        int r = coords[1];
        int c = coords[2];

        float accumulator = 0.0;

        const float heightScale = float(${l});
        const float widthScale = float(${d});

        const float invHeightScale = float(${p});
        const float invWidthScale = float(${h});

        const int winHeight = int(${f});
        const int winWidth = int(${g});

        // Compute bounds for where in dy we will look
        float startRLerp = floor(float(r) * invHeightScale);
        int startDyR = int(floor(startRLerp - float(winHeight / 2)));

        float startCLerp = floor(float(c) * invWidthScale);
        int startDyC = int(floor(startCLerp - float(winWidth / 2)));

        // Loop over dy
        for (int dyROffset = 0; dyROffset < winHeight; dyROffset++) {
          int dyR = dyROffset + startDyR;

          // Guard against the window exceeding the bounds of dy
          if (dyR < 0 || dyR >= ${o}) {
            continue;
          }

          for (int dyCOffset = 0; dyCOffset < winWidth; dyCOffset++) {
            int dyC = dyCOffset + startDyC;

            // Guard against the window exceeding the bounds of dy
            if (dyC < 0 || dyC >= ${i}) {
              continue;
            }

            float sourceFracRow =
              float(${c[0]}) *
                (float(dyR) / float(${u[0]}));

            float sourceFracCol =
                float(${c[1]}) *
                  (float(dyC) / float(${u[1]}));

            int sourceNearestRow = int(min(
                float(int(${r}) - 1),
                ${s} ? float(round(sourceFracRow)) :
                                  float(floor(sourceFracRow))));

            int sourceNearestCol = int(min(
                float(int(${a}) - 1),
                ${s} ? float(round(sourceFracCol)) :
                                  float(floor(sourceFracCol))));

            if (r == sourceNearestRow && c == sourceNearestCol) {
              accumulator += getDy(b, dyR, dyC, d);
            }
          }
        }
        // End loop over dy

        setOutput(accumulator);
      }
    `}}function KP(n){const{inputs:e,backend:t,attrs:s}=n,{images:r,dy:a}=e,{alignCorners:o}=s,i=new qP(a.shape,r.shape,o);return t.runWebGLProgram(i,[a],a.dtype)}const XP={kernelName:Al,backendName:"webgl",kernelFunc:KP};class YP{constructor(e,t){this.variableNames=["x"];const s=e.length;if(s>4)throw new Error(`WebGL backend: Reverse of rank-${s} tensor is not yet supported`);if(this.outputShape=e,s===1){this.userCode=`
        void main() {
          int coord = getOutputCoords();
          setOutput(getX(${e[0]} - coord - 1));
        }
      `;return}const r=i=>t.indexOf(i)!==-1&&e[i]!==1?`${e[i]} - coords[${i}] - 1`:`coords[${i}]`,a=e.map((i,c)=>r(c)).join(","),o=$e(s);this.userCode=`
      void main() {
        ${o} coords = getOutputCoords();
        setOutput(getX(${a}));
      }
    `}}class QP{constructor(e,t){this.variableNames=["x"],this.packedInputs=!0,this.packedOutput=!0;const s=e.length;if(s>4)throw new Error(`WebGL backend: Reverse of rank-${s} tensor is not yet supported`);this.outputShape=e;const r=ct("rc",s),a=`${r[s-1]} + 1 < ${this.outputShape[s-1]}`,o=`${r[s-2]} + 1 < ${this.outputShape[s-2]}`,i=$e(s);s===1?this.userCode=`
        void main(){
          int rc = getOutputCoords();
          vec4 result = vec4(0.);
          result.r = getChannel(getX(${e[0]} - rc - 1),
            ${e[0]} - rc - 1);
          if(${a}){
              result.g = getChannel(getX(${e[0]} - (rc  + 1) - 1),
                ${e[0]} - (rc  + 1) - 1);
          }
          setOutput(result);
        }
      `:this.userCode=`
        void main() {
          ${i} rc = getOutputCoords();
          vec4 result = vec4(0.);
          result.r = ${c(r.slice())};
          if(${a}){
            result.g = ${u(r.slice())};
          }
          if(${o}) {
            result.b = ${l(r.slice())};
            if(${a}) {
              result.a = ${d(r.slice())};
            }
          }
          setOutput(result);
        }
    `;function c(f){return p(f)}function u(f){return f[s-1]="("+f[s-1]+" + 1)",p(f)}function l(f){return f[s-2]="("+f[s-2]+" + 1)",p(f)}function d(f){return f[s-1]="("+f[s-1]+" + 1)",f[s-2]="("+f[s-2]+" + 1)",p(f)}function p(f){const g=e.map((x,$)=>h($,f)),m=g.join(","),y=g.slice(-2).join(",");return`getChannel(getX(${m}), vec2(${y}))`}function h(f,g){return t.indexOf(f)!==-1&&e[f]!==1?`${e[f]} - ${g[f]} - 1`:`${g[f]}`}}}function ZP(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{dims:a}=s,o=r.shape.length,i=fe(a,r.shape);if(o===0)return vt({inputs:{x:r},backend:t});const c=L().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new QP(r.shape,i):new YP(r.shape,i);return t.runWebGLProgram(c,[r],r.dtype)}const JP={kernelName:fc,backendName:"webgl",kernelFunc:ZP};class e3{constructor(e,t){this.variableNames=["Image"],this.outputShape=[],this.customUniforms=[{name:"params",type:"vec4"}];const s=e[1],r=e[2];this.outputShape=e;let a="";typeof t=="number"?a=`float outputValue = ${t.toFixed(2)};`:a=`
        vec3 fill = vec3(${t.join(",")});
        float outputValue = fill[coords[3]];`,this.userCode=`
        void main() {
          ivec4 coords = getOutputCoords();
          int x = coords[2];
          int y = coords[1];
          float coordXFloat = (float(x) - params[0]) * params[3] -
            (float(y) - params[1]) * params[2];
          float coordYFloat = (float(x) - params[0]) * params[2] +
            (float(y) - params[1]) * params[3];
          int coordX = int(round(coordXFloat + params[0]));
          int coordY = int(round(coordYFloat + params[1]));
          ${a}
          if(coordX >= 0 && coordX < ${r} && coordY >= 0 && coordY < ${s}) {
            outputValue = getImage(coords[0], coordY, coordX, coords[3]);
          }
          setOutput(outputValue);
        }
    `}}const t3={kernelName:Bc,backendName:"webgl",kernelFunc:({inputs:n,attrs:e,backend:t})=>{const{image:s}=n,{radians:r,fillValue:a,center:o}=e,i=t,c=new e3(s.shape,a),[u,l]=jd(o,s.shape[1],s.shape[2]),d=[[u,l,Math.sin(r),Math.cos(r)]];return i.runWebGLProgram(c,[s],s.dtype,d)}};const n3=`
  // OpenGL ES does not support round function.
  // The algorithm is based on banker's rounding.
  float base = floor(x);
  if ((x - base) < 0.5) {
    return floor(x);
  } else if ((x - base) > 0.5) {
    return ceil(x);
  } else {
    if (mod(base, 2.0) == 0.0) {
      return base;
    } else {
      return base + 1.0;
    }
  }
`,s3=he({opSnippet:n3}),r3={kernelName:Na,backendName:"webgl",kernelFunc:s3};const a3="return inversesqrt(x);",o3=he({opSnippet:a3,cpuKernelImpl:bE}),i3={kernelName:Ca,backendName:"webgl",kernelFunc:o3};class Sp{constructor(e,t,s,r,a,o,i=!0,c=!1){this.variableNames=["updates","indices","defaultValue"],this.outputShape=o;const u=$e(a.length),l=$e(o.length);let d="";s===1?d="i":s===2&&(d="i, j");const p=`getIndices(${d})`;let h="";r===1?h="i":r===2&&(h="i, coords[1]");const f=`getUpdates(${h})`;let g="";c&&(g="coords[0], coords[1]");const m=`getDefaultValue(${g})`,y=t>1?"strides[j]":"strides";this.userCode=`
        ${u} strides = ${u}(${a});

        void main() {
          ${l} coords = getOutputCoords();
          float sum = 0.0;
          bool found = false;
          for (int i = 0; i < ${e}; i++) {
            int flattenedIndex = 0;
            for (int j = 0; j < ${t}; j++) {
              int index = round(${p});
              flattenedIndex += index * ${y};
            }
            if (flattenedIndex == coords[0]) {
              sum += ${f};
              found = true;
            }
          }
          setOutput(mix(${m}, sum, float(found)));
        }
      `}}class c3{constructor(e,t,s,r,a,o,i=!0,c=!1){this.variableNames=["updates","indices","defaultValue"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=o;const u=$e(a.length),l=$e(o.length);let d="";s===1?d="i":s===2&&(d="i, j");const p=`getIndices(${d})`;let h="";r===1?h="i":r===2&&(h="i, coords[1]");const f=`getUpdates(${h})`;let g="";c&&(g="coords[0], coords[1]");const m=`getDefaultValue(${g})`,y=t>1?"strides[j]":"strides",x=t>1?"strides[j + 1]":"strides";this.userCode=`
        ${u} strides = ${u}(${a});

        void main() {
          ${l} coords = getOutputCoords();
          vec4 sum = vec4(0.);
          vec4 found = vec4(0.);
          for (int i = 0; i < ${e}; i+=2) {
            ivec2 flattenedIndex = ivec2(0);
            for (int j = 0; j < ${t}; j+=2) {
              ivec4 index = round(${p});
              flattenedIndex += index.xz * ${y};
              if (j + 1 < ${t}) {
                flattenedIndex += index.yw * ${x};
              }
            }
            if (flattenedIndex[0] == coords[0] || flattenedIndex[1] == coords[0] ||
                flattenedIndex[0] == coords[0] + 1 || flattenedIndex[1] == coords[0] + 1) {
              vec4 updVals = ${f};
              if (flattenedIndex[0] == coords[0]) {
                sum.xy += updVals.xy;
                found.xy = vec2(1.);
              } else if (flattenedIndex[0] == coords[0] + 1) {
                sum.zw += updVals.xy;
                found.zw = vec2(1.);
              }
              if (flattenedIndex[1] == coords[0]) {
                sum.xy += updVals.zw;
                found.xy = vec2(1.);
              } else if (flattenedIndex[1] == coords[0] + 1) {
                sum.zw += updVals.zw;
                found.zw = vec2(1.);
              }
            }
          }
          setOutput(mix(${m}, sum, found));
        }
      `}}function u3(n){const{inputs:e,backend:t,attrs:s}=n,{indices:r,updates:a}=e,{shape:o}=s,{sliceRank:i,numUpdates:c,sliceSize:u,strides:l,outputSize:d}=Gn(a,r,o),p=[d/u,u];if(d===0)return t.makeTensorInfo(o,r.dtype);const h=Y({inputs:{x:r},backend:t,attrs:{shape:[c,i]}}),f=Y({inputs:{x:a},backend:t,attrs:{shape:[c,u]}}),g=t.makeTensorInfo([],"float32",new Float32Array([0]));let m;L().getBool("WEBGL_PACK")?m=new c3(c,i,h.shape.length,f.shape.length,l,p):m=new Sp(c,i,h.shape.length,f.shape.length,l,p);const y=t.runWebGLProgram(m,[f,h,g],f.dtype),x=Y({inputs:{x:y},backend:t,attrs:{shape:o}});return t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(f),t.disposeIntermediateTensorInfo(y),t.disposeIntermediateTensorInfo(g),x}const l3={kernelName:mc,backendName:"webgl",kernelFunc:u3};class d3{constructor(e,t,s,r){this.variableNames=["sortedSequence","values"],this.customUniforms=[{name:"numInputs",type:"int"}],this.outputShape=[e,s];const a="while (left < right) {",o=`for (int i = 0; i < ${Math.ceil(Math.log2(t+1))}; ++i) { if (left >= right) break;`,i=L().getNumber("WEBGL_VERSION")===2?a:o,c=r==="left"?"<":"<=";this.userCode=`
       int findBound(int batch, float value) {
         int left = 0;
         int right = numInputs;
         int mid;
         ${i}
           mid = (left + right) / 2;
           if (getSortedSequence(batch, mid) ${c} value) {
             left = mid + 1;
           } else {
             right = mid;
           }
         }
         return right;
       }

       void main() {
         ivec2 coords = getOutputCoords();
         int batch = coords[0];
         int valueIndex = coords[1];

         float value = getValues(batch, valueIndex);

         setOutput(float(findBound(batch, value)));
       }
     `}}function p3(n){const{inputs:e,backend:t,attrs:s}=n,{sortedSequence:r,values:a}=e,{side:o}=s,i=new d3(r.shape[0],r.shape[1],a.shape[1],o),c=[[r.shape[1]]];return t.runWebGLProgram(i,[r,a],"int32",c)}const h3={kernelName:yc,backendName:"webgl",kernelFunc:p3};class f3{constructor(e,t,s){this.variableNames=["c","a","b"],this.outputShape=t;let r,a;if(s>4)throw Error(`Where for rank ${s} is not yet supported`);if(s===1)a="resRC",r="resRC";else{const i=["resRC.x","resRC.y","resRC.z","resRC.w"],c=[],u=[];for(let l=0;l<t.length;l++)u.push(`${i[l]}`),l<e&&c.push(`${i[l]}`);r=c.join(),a=u.join()}const o=$e(s);this.userCode=`
      void main() {
        ${o} resRC = getOutputCoords();
        float cVal = getC(${r});
        if (cVal >= 1.0) {
          setOutput(getA(${a}));
        } else {
          setOutput(getB(${a}));
        }
      }
    `}}function m3(n){const{inputs:e,backend:t}=n,{condition:s,t:r,e:a}=e,o=new f3(s.shape.length,r.shape,r.shape.length);return t.runWebGLProgram(o,[s,r,a],pt(r.dtype,a.dtype))}const g3={kernelName:xc,backendName:"webgl",kernelFunc:m3};const y3=`
  // Stable and Attracting Fixed Point (0, 1) for Normalized Weights.
  // see: https://arxiv.org/abs/1706.02515
  float scaleAlpha = ${Xd};
  float scale = ${Yd};
  return (x >= 0.0) ? scale * x : scaleAlpha * (exp(x) - 1.0);
`,x3=he({opSnippet:y3}),b3={kernelName:Sa,backendName:"webgl",kernelFunc:x3};const w3=sr+`
  return 1.0 / (1.0 + exp(-1.0 * x));
`,$3=`
  vec4 result = 1.0 / (1.0 + exp(-1.0 * x));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,v3=he({opSnippet:w3,packedOpSnippet:$3,cpuKernelImpl:$E}),N3={kernelName:Ea,backendName:"webgl",kernelFunc:v3};const C3=`
  if (isnan(x)) { return 0.0; }
  return sign(x);
`,S3=he({opSnippet:C3}),I3={kernelName:ka,backendName:"webgl",kernelFunc:S3};const T3=sr+`
  return sin(x);
`,k3=`
  vec4 result = sin(x);
  bvec4 isNaN = isnan(x);
  ${Cs}
  return result;
`,E3=he({opSnippet:T3,packedOpSnippet:k3}),R3={kernelName:Ia,backendName:"webgl",kernelFunc:E3};const _3=`
  float e2x = exp(x);
  return (e2x - 1.0 / e2x) / 2.0;
`,A3=he({opSnippet:_3}),O3={kernelName:Ta,backendName:"webgl",kernelFunc:A3};const D3=`
  float epsilon = 1.1920928955078125e-7;
  float threshold = log(epsilon) + 2.0;

  bool too_large = x > -threshold;
  bool too_small = x < threshold;

  float result;
  float exp_x = exp(x);

  if (too_large){
    result = x;
  }
  else if (too_small){
    result = exp_x;
  }
  else{
    result = log(exp_x + 1.0);
  }
  return result;
`,F3=he({opSnippet:D3}),P3={kernelName:Ra,backendName:"webgl",kernelFunc:F3};const L3=n=>{const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{blockShape:a,paddings:o}=s;S(r.shape.length<=4,()=>"spaceToBatchND for rank > 4 with a WebGL backend not implemented yet");const i=a.reduce((y,x)=>y*x),c=[[0,0]];c.push(...o);for(let y=1+a.length;y<r.shape.length;++y)c.push([0,0]);const u=[],l=Cb({inputs:{x:r},backend:t,attrs:{paddings:c,constantValue:0}}),d=Xa(l.shape,a,i,!1),p=Ya(d.length,a.length,!1),h=Qa(l.shape,a,i,!1),f=Y({inputs:{x:l},backend:t,attrs:{shape:d}}),g=lt({inputs:{x:f},backend:t,attrs:{perm:p}}),m=Y({inputs:{x:g},backend:t,attrs:{shape:h}});return u.push(l),u.push(f),u.push(g),u.forEach(y=>t.disposeIntermediateTensorInfo(y)),m},V3={kernelName:$c,backendName:"webgl",kernelFunc:L3};function B3(n){const{inputs:e,backend:t}=n,{indices:s,values:r,denseShape:a,defaultValue:o}=e;if(a.shape.length!==1)throw new Error(`Dense shape must be a vector, saw:
         ${a.shape}`);if(s.shape.length!==2)throw new Error(`Indices must be a matrix, saw:
         ${s.shape}`);if(r.shape.length!==1)throw new Error(`Values must be a vector, saw:
         ${r.shape}`);if(o.shape.length!==0)throw new Error(`Default value must be a scalar, saw:
        ${o.shape}`);const i=t.readSync(s.dataId),c=t.readSync(r.dataId),u=t.readSync(a.dataId),l=t.readSync(o.dataId)[0],[d,p,h,f,g]=NE(i,s.shape,s.dtype,c,r.dtype,u,l);return[t.makeTensorInfo(p,s.dtype,d),t.makeTensorInfo([p[0]],r.dtype,h),t.makeTensorInfo([f.length],"bool",new Uint8Array(f.map(m=>Number(m)))),t.makeTensorInfo([g.length],s.dtype,new Int32Array(g))]}const M3={kernelName:Cc,backendName:"webgl",kernelFunc:B3};function W3(n){const{inputs:e,backend:t}=n,{inputIndices:s,inputShape:r,newShape:a}=e;if(s.shape.length!==2)throw new Error(`Input indices should be a matrix but received shape ${s.shape}`);if(r.shape.length!==1)throw new Error(`Input shape should be a vector but received shape ${r.shape}`);if(a.shape.length!==1)throw new Error(`Target shape should be a vector but received shape ${a.shape}`);const o=Array.from(t.readSync(r.dataId)),i=t.readSync(s.dataId),c=Array.from(t.readSync(a.dataId)),[u,l,d]=CE(i,s.shape,s.dtype,o,c);return[t.makeTensorInfo(l,s.dtype,u),t.makeTensorInfo([d.length],a.dtype,new Int32Array(d))]}const z3={kernelName:Sc,backendName:"webgl",kernelFunc:W3};function U3(n){const{inputs:e,backend:t}=n,{data:s,indices:r,segmentIds:a}=e;if(s.shape.length<1)throw new Error("Data should be at least 1 dimensional but received scalar");if(r.shape.length!==1)throw new Error(`Indices should be a vector but received shape
              ${r.shape}`);if(a.shape.length!==1)throw new Error(`Segment ids should be a vector but received shape
              ${a.shape}`);const o=t.readSync(s.dataId),i=t.readSync(r.dataId),c=t.readSync(a.dataId),[u,l]=Xx(o,s.shape,s.dtype,i,c,!0);return t.makeTensorInfo(l,s.dtype,u)}const G3={kernelName:Ic,backendName:"webgl",kernelFunc:U3};function H3(n){const{inputs:e,backend:t}=n,{data:s,indices:r,segmentIds:a}=e;if(s.shape.length<1)throw new Error("Data should be at least 1 dimensional but received scalar");if(r.shape.length!==1)throw new Error(`Indices should be a vector but received shape
             ${r.shape}`);if(a.shape.length!==1)throw new Error(`Segment ids should be a vector but received shape
             ${a.shape}`);const o=t.readSync(s.dataId),i=t.readSync(r.dataId),c=t.readSync(a.dataId),[u,l]=Xx(o,s.shape,s.dtype,i,c);return t.makeTensorInfo(l,s.dtype,u)}const j3={kernelName:Tc,backendName:"webgl",kernelFunc:H3};function q3(n){const{inputs:e,backend:t,attrs:s}=n,{sparseIndices:r,sparseValues:a,defaultValue:o}=e,{outputShape:i}=s,{sliceRank:c,numUpdates:u,sliceSize:l,strides:d,outputSize:p}=Gn(a,r,i),h=!1;if(a.dtype==="string"){const y=t.bufferSync(r),x=t.bufferSync(a),$=hn(t.readSync(o.dataId)[0]),w=wE(y,x,i,p,l,u,c,d,$,h);return t.makeTensorInfo(i,w.dtype,w.values)}const f=new Sp(u,c,r.shape.length,a.shape.length,d,[p,1],h),g=t.runWebGLProgram(f,[a,r,o],a.dtype),m=Y({inputs:{x:g},backend:t,attrs:{shape:i}});return t.disposeIntermediateTensorInfo(g),m}const K3={kernelName:kc,backendName:"webgl",kernelFunc:q3};function X3(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{numOrSizeSplits:a,axis:o}=s,i=fe(o,r.shape)[0],c=up(r,a,i),u=r.shape.length,l=new Array(u).fill(0),d=r.shape.slice();return c.map(p=>{const h=[...d];h[i]=p;const f=rr({inputs:{x:r},backend:t,attrs:{begin:l,size:h}});return l[i]+=p,f})}const Y3={kernelName:vc,backendName:"webgl",kernelFunc:X3};const _h="return sqrt(x);",Q3=he({opSnippet:_h,packedOpSnippet:_h,cpuKernelImpl:SE}),Z3={kernelName:_a,backendName:"webgl",kernelFunc:Q3};const J3="return x * x;",eL=he({opSnippet:J3}),tL={kernelName:Dl,backendName:"webgl",kernelFunc:eL};const Ah="return (a - b) * (a - b);",nL=et({opSnippet:Ah,packedOpSnippet:Ah}),sL={kernelName:Aa,backendName:"webgl",kernelFunc:nL};function rL(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e;if(r.dtype!=="string")throw new Error("Input must be of datatype string");const a=t.readSync(r.dataId),o=gn(a),i=IE(o,"string",s);return t.makeTensorInfo(r.shape,"string",i)}const aL={kernelName:Oa,backendName:"webgl",kernelFunc:rL};function oL({inputs:n,attrs:e,backend:t}){const{x:s}=n,r=Ft+`
    return x > 0.0 ? 1.0 : float(${e.alpha});
  `,a=new qt(s.shape,r);return t.runWebGLProgram(a,[s],s.dtype)}const iL={kernelName:Va,backendName:"webgl",kernelFunc:oL};class cL{constructor(e,t,s){this.variableNames=["x"],this.outputShape=s;const r=s.length,a=$e(s.length),o=$e(s.length);let i="";if(r===1)i="coords * strides + begin";else{let c=0;i=s.map((u,l)=>(c++,s.length===1?`coords * strides[${l}] + begin[${l}]`:`coords[${c-1}] * strides[${l}] + begin[${l}]`)).join(",")}this.userCode=`
      ${a} begin = ${a}(${e});
      ${a} strides = ${a}(${t});

      void main() {
        ${o} coords = getOutputCoords();
        setOutput(getX(${i}));
      }
    `}}function uL(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{begin:a,end:o,strides:i,beginMask:c,endMask:u,ellipsisMask:l,newAxisMask:d,shrinkAxisMask:p}=s,{finalShapeSparse:h,finalShape:f,isIdentity:g,sliceDim0:m,isSimpleSlice:y,begin:x,end:$,strides:w}=Ud(r.shape,a,o,i,c,u,l,d,p);let N;if(g)N=Y({inputs:{x:r},backend:t,attrs:{shape:f}});else if(m||y){S(r.shape.length>=1,()=>`Input must have rank at least 1, got: ${r.shape.length}`);const E=Bd(x,$,w),R=rr({inputs:{x:r},backend:t,attrs:{begin:x,size:E}});N=Y({inputs:{x:R},backend:t,attrs:{shape:f}}),t.disposeIntermediateTensorInfo(R)}else if(t.shouldExecuteOnCPU([r])){const R=t.readSync(r.dataId),k=ie(r.shape,r.dtype,R),T=TE(h,k,w,x);N=t.makeTensorInfo(f,r.dtype,T.values)}else{const R=new cL(x,w,h);N=t.runWebGLProgram(R,[r],r.dtype)}const I=Y({inputs:{x:N},backend:t,attrs:{shape:f}});return t.disposeIntermediateTensorInfo(N),I}const lL={kernelName:Ec,backendName:"webgl",kernelFunc:uL};function dL(n){const{inputs:e,backend:t,attrs:s}=n,{separator:r,nGramWidths:a,leftPad:o,rightPad:i,padWidth:c,preserveShortSequences:u}=s,{data:l,dataSplits:d}=e,p=t.readSync(l.dataId),h=t.readSync(d.dataId),[f,g]=kE(p,h,r,a,o,i,c,u);return[t.makeTensorInfo([f.length],"string",f),t.makeTensorInfo(d.shape,"int32",g)]}const pL={kernelName:Rc,backendName:"webgl",kernelFunc:dL};function hL(n){const{inputs:e,backend:t,attrs:s}=n,{skipEmpty:r}=s,{input:a,delimiter:o}=e;if(a.dtype!=="string")throw new Error("Input must be of datatype string");if(a.shape.length!==1)throw new Error(`Input must be a vector, got shape: ${a.shape}`);if(o.shape.length!==0)throw new Error(`Delimiter must be a scalar, got shape: ${o.shape}`);const i=t.readSync(a.dataId),c=t.readSync(o.dataId)[0],[u,l,d]=EE(i,c,r),p=l.length;return[t.makeTensorInfo([p,2],"int32",u),t.makeTensorInfo([p],"string",l),t.makeTensorInfo([2],"int32",new Int32Array(d))]}const fL={kernelName:_c,backendName:"webgl",kernelFunc:hL};function mL(n){const{inputs:e,backend:t,attrs:s}=n,{numBuckets:r}=s,{input:a}=e;if(a.dtype!=="string")throw new Error("Input must be of datatype string");if(r<=0)throw new Error("Number of buckets must be at least 1");const o=t.readSync(a.dataId),i=RE(o,r);return t.makeTensorInfo(a.shape,"int32",i)}const gL={kernelName:Ac,backendName:"webgl",kernelFunc:mL};const yL="return tan(x);",xL=he({opSnippet:yL}),bL={kernelName:Fa,backendName:"webgl",kernelFunc:xL};const wL=`
  float e2x = exp(-2.0 * abs(x));
  return sign(x) * (1.0 - e2x) / (1.0 + e2x);
`,$L=he({opSnippet:wL}),vL={kernelName:Pa,backendName:"webgl",kernelFunc:$L};function NL(n){const{inputs:e,backend:t,attrs:s}=n,{tensor:r,indices:a,updates:o}=e,{sliceRank:i,numUpdates:c,sliceSize:u,strides:l,outputSize:d}=Gn(o,a,r.shape),p=[d/u,u];if(d===0)return t.makeTensorInfo(r.shape,a.dtype);const h=Y({inputs:{x:a},backend:t,attrs:{shape:[c,i]}}),f=Y({inputs:{x:o},backend:t,attrs:{shape:[c,u]}}),g=Y({inputs:{x:r},backend:t,attrs:{shape:p}}),m=new Sp(c,i,h.shape.length,f.shape.length,l,p,!1,!0),y=t.runWebGLProgram(m,[f,h,g],g.dtype),x=Y({inputs:{x:y},backend:t,attrs:{shape:r.shape}});return t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(f),t.disposeIntermediateTensorInfo(g),t.disposeIntermediateTensorInfo(y),x}const CL={kernelName:gc,backendName:"webgl",kernelFunc:NL};class SL{constructor(e,t){this.variableNames=["A"];const s=new Array(e.length);for(let o=0;o<s.length;o++)s[o]=e[o]*t[o];this.outputShape=s,this.rank=s.length;const r=$e(this.rank),a=IL(e);this.userCode=`
      void main() {
        ${r} resRC = getOutputCoords();
        setOutput(getA(${a}));
      }
    `}}function IL(n){const e=n.length;if(e>5)throw Error(`Tile for rank ${e} is not yet supported`);if(e===1)return`imod(resRC, ${n[0]})`;const t=["resRC.x","resRC.y","resRC.z","resRC.w","resRC.u"],s=[];for(let r=0;r<n.length;r++)s.push(`imod(${t[r]}, ${n[r]})`);return s.join()}function Ib(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{reps:a}=s;if(r.dtype==="string"||r.shape.length>5){const c=t.readSync(r.dataId),u=r.dtype==="string"?c.map(p=>hn(p)):c,l=ie(r.shape,r.dtype,u),d=AE(l,a);return t.makeTensorInfo(d.shape,d.dtype,d.values)}const o=new SL(r.shape,a);return t.runWebGLProgram(o,[r],r.dtype)}const TL={kernelName:La,backendName:"webgl",kernelFunc:Ib};class kL{constructor(e){this.variableNames=["x","indices"],this.customUniforms=[{name:"n",type:"int"},{name:"firstPass",type:"int"},{name:"negativeInf",type:"float"},{name:"dir",type:"int"},{name:"inc",type:"int"}],this.outputShape=e,this.userCode=`
       void main() {
         ivec2 coords = getOutputCoords();
         int batch = coords[0];
         int elemIdx = coords[1];

         // We compare elements pair-wise within a group of size 2 * inc.
         // The comparing rule for each group alternates between ascending
         // and descending. Within each group, we compare each pair at
         // positions i and i+inc. To decide whether an element at position i
         // is x0 or x1, we mod it by 2 * inc, if the result is smaller than
         // inc, it is in the first half of the group, we denote it as x0,
         // otherwise we denote it as x1.
         // For example, as shown in the Bitonic top K paper referenced above,
         // Figure5(a) shows that element[1] is in the
         // second half of the group when group size is 2, but it is in the
         // first half of the group when group size is 4.

         bool isFirstInPair = imod(elemIdx, 2 * inc) < inc;
         int i = isFirstInPair ? elemIdx : elemIdx - inc;

         int i0 = firstPass == 1 ? i : int(getIndices(batch, i));
         int i1 = firstPass == 1 ? i + inc : int(getIndices(batch, i + inc));
         float x0 = i0 < n ? getX(batch, i0) : negativeInf;
         float x1 = i1 < n ? getX(batch, i1) : negativeInf;

         // Denotes which direction indices are in (ascending or descending).
         bool reverse = imod(elemIdx, 2 * dir) >= dir;
         bool isGreater = x0 > x1 || (x0 == x1 && i1 > i0);
         if (reverse == isGreater) { // Elements in opposite order of direction
           int iTemp = i0;
           i0 = i1;
           i1 = iTemp;
         }
         if (isFirstInPair) {
            setOutput(float(i0));
         } else {
            setOutput(float(i1));
         }
       }
     `}}class EL{constructor(e){this.variableNames=["x","indices"],this.customUniforms=[{name:"n",type:"int"},{name:"firstPass",type:"int"},{name:"k",type:"int"}],this.outputShape=e,this.userCode=`
    void main() {
         // Takes max of indices (0, k), (1, k + 1), (2, k + 2) ...
         ivec2 coords = getOutputCoords();
         int batch = coords[0];
         int elemIdx = coords[1];

         // The output size is half of the previous size.
         // If the previous sequence is | | | | _ _ _ _  | | | |  _ _ _ _ (k=4),
         // we only need to output the indices at positions |, the indices at
         // positions _ can be thrown away, see Figure5(b) After Phase 2
         // (Merge phase) in the Bitonic Top K paper referenced above.
         // For example, the paper shows we only need to output the orange bars.
         // The output sequence should look like this | | | | | | | |.
         // Because the sequence is halved, to map the output index back
         // to the previous sequence to find the corresponding value,
         // we need to double the index. When we double the index,
         // we basically interpolate a position, so 2i looks like
         // | _ | _ | _ | _ | _ | _ | _. We move the | to the first k position
         // of each 2k positions by - elemIdx % k. E.g. for output at
         // index 4,5,6,7, we want to get the corresponding element at
         // original index 8,9,10,11, for output at index 8,9,10,11,
         // we want to get the corresponding element at original index
         // 16,17,18,19, so on and so forth.

         int i = elemIdx < k ? elemIdx : (elemIdx * 2 - imod(elemIdx, k));
         int i0 = firstPass == 1 ? i : int(getIndices(batch, i));
         int i1 = firstPass == 1 ? i + k : int(getIndices(batch, i + k));

         float x0 = getX(batch, i0);
         float x1 = i1 < n ? getX(batch, i1) : x0;

         setOutput(x0 >= x1 ? float(i0) : float(i1));
       }
     `}}function Qn(n,e){e!==null&&n.disposeIntermediateTensorInfo(e)}function Oh(n){let e=1;for(;e<n;)e*=2;return e}function RL(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{k:a,sorted:o}=s,i=L().getNumber("TOPK_LAST_DIM_CPU_HANDOFF_SIZE_THRESHOLD"),c=L().getNumber("TOPK_K_CPU_HANDOFF_THRESHOLD"),u=r.shape,l=u[u.length-1];if(t.shouldExecuteOnCPU([r])||l<i||a>c){const T=t.readSync(r.dataId),[v,O]=OE(T,u,r.dtype,a,o);return[t.makeTensorInfo(v.shape,v.dtype,v.values),t.makeTensorInfo(O.shape,O.dtype,O.values)]}if(a===0)return u[u.length-1]=0,[t.makeTensorInfo(u,r.dtype,[]),t.makeTensorInfo(u,"int32",[])];if(l===1)return[r,no({attrs:{shape:u,dtype:"int32",value:0},backend:t})];const d=t.texData.get(r.dataId),p=d!==null&&d.isPacked,h=p?t.unpackTensor(r):r,g=M(u)/l,m=Y({inputs:{x:h},attrs:{shape:[g,l]},backend:t});p&&Qn(t,h);const y=Oh(a),x=Oh(l);let $=null;const w=()=>$===null?[m,m]:[m,$],N=(T,v,O)=>{const D=w(),F=new kL(O),V=[[l],[$===null?1:0],[Number.NEGATIVE_INFINITY],[T],[v]],z=$;$=t.runWebGLProgram(F,D,"int32",V),Qn(t,z)};for(let T=1;T<y;T*=2){const v=T*2;for(let O=T;O>=1;O/=2)N(v,O,[g,x])}for(let T=x;T>y;T/=2){const v=w(),O=new EL([g,T/2]),F=[[l],[$===null?1:0],[y]],P=$;$=t.runWebGLProgram(O,v,"int32",F),Qn(t,P);const V=y/2,z=V*2;for(let B=V;B>=1;B/=2)N(z,B,$.shape)}let I=$;$=rr({inputs:{x:$},backend:t,attrs:{begin:0,size:[g,a]}}),Qn(t,I);let E=xb({inputs:{x:m,indices:$},backend:t,attrs:{axis:1,batchDims:1}});Qn(t,m);const R=u.slice(0,-1);R.push(a),I=$,$=Y({inputs:{x:$},attrs:{shape:R},backend:t}),Qn(t,I);const k=E;return E=Y({inputs:{x:E},attrs:{shape:R},backend:t}),Qn(t,k),[E,$]}const _L={kernelName:Oc,backendName:"webgl",kernelFunc:RL};class AL{constructor(e,t,s,r,a,o){this.variableNames=["Image","Transforms"],this.outputShape=o;const i=s==="nearest"?1:2;let c;switch(r){case"constant":c=1;break;case"reflect":c=2;break;case"wrap":c=3;break;case"nearest":c=4;break;default:c=1;break}this.userCode=`
            float mapCoord(float outCoord, float len) {
              float inCoord = outCoord;
              if(${c} == 2) {
                if (inCoord < 0.0) {
                  if (len <= 1.0) {
                    inCoord = 0.0;
                  } else {
                    float sz2 = 2.0 * len;
                    if (inCoord < sz2) {
                      inCoord = sz2 * float(int(float(-inCoord / sz2))) +
                      inCoord;
                    }
                    inCoord = inCoord < -len ? inCoord + sz2 : -inCoord - 1.0;
                  }
                } else if (inCoord > len - 1.0) {
                  if (len <= 1.0) {
                    inCoord = 0.0;
                  } else {
                    float sz2 = 2.0 * len;
                    inCoord -= sz2 * float(int(float(inCoord / sz2)));
                    if (inCoord >= len) {
                      inCoord = sz2 - inCoord - 1.0;
                    }
                  }
                }
                return clamp(inCoord, 0.0, len - 1.0);
              } else if (${c} == 3) {
                if (inCoord < 0.0) {
                  if (len <= 1.0) {
                    inCoord = 0.0;
                  } else {
                    float sz = len - 1.0;
                    inCoord += len * (float(int(float(-inCoord / sz))) + 1.0);
                  }
                } else if (inCoord > len - 1.0) {
                  if (len <= 1.0) {
                    inCoord = 0.0;
                  } else {
                    float sz = len - 1.0;
                    inCoord -= len * float(int(float(inCoord / sz)));
                  }
                }
                return clamp(inCoord, 0.0, len - 1.0);
              } else if (${c} == 4) {
                return clamp(outCoord, 0.0, len - 1.0);
              } else {
                return outCoord;
              }
            }

            float readWithFillValue(int batch, int coordY, int coordX,
              int channel) {
              float outputValue;
              if (0 <= coordY && coordY < ${e} && 0 <= coordX && coordX < ${t}) {
                  outputValue = getImage(batch, coordY, coordX, channel);
              } else {
                outputValue = float(${a});
              }
              return outputValue;
            }

            void main() {
              ivec4 coords = getOutputCoords();
              float outputValue;
              int batch = coords[0];
              int x = coords[2];
              int y = coords[1];
              int channel = coords[3];
              float xf = float(x);
              float yf = float(y);
              float a1 = getTransforms(batch, 0);
              float a2 = getTransforms(batch, 1);
              float a3 = getTransforms(batch, 2);
              float b1 = getTransforms(batch, 3);
              float b2 = getTransforms(batch, 4);
              float b3 = getTransforms(batch, 5);
              float c1 = getTransforms(batch, 6);
              float c2 = getTransforms(batch, 7);
              float projection = c1 * xf + c2 * yf + 1.0;
              if (projection == 0.0) {
                outputValue = float(${a});
              } else {
                float inX = (a1 * xf + a2 * yf + a3) / projection;
                float inY = (b1 * xf + b2 * yf + b3) / projection;
                float mapX = mapCoord(inX, float(${t}));
                float mapY = mapCoord(inY, float(${e}));

                if (${i} == 1) {
                  int coordY = int(round(mapY));
                  int coordX = int(round(mapX));
                  outputValue = readWithFillValue(batch, coordY, coordX,
                    channel);
                } else {
                  float yFloor = floor(mapY);
                  float xFloor = floor(mapX);
                  float yCeil = yFloor + 1.0;
                  float xCeil = xFloor + 1.0;
                  float valueYFloor = (xCeil - mapX) *
                  readWithFillValue(batch, int(yFloor), int(xFloor), channel) +
                  (mapX - xFloor) *
                  readWithFillValue(batch, int(yFloor), int(xCeil), channel);
                  float valueYCeil = (xCeil - mapX) *
                  readWithFillValue(batch, int(yCeil), int(xFloor), channel) +
                  (mapX - xFloor) *
                  readWithFillValue(batch, int(yCeil), int(xCeil), channel);
                  outputValue = (yCeil - mapY) * valueYFloor +
                  (mapY - yFloor) * valueYCeil;
                }
              }
              setOutput(outputValue);
            }
        `}}function OL(n){const{inputs:e,backend:t,attrs:s}=n,{image:r,transforms:a}=e,{interpolation:o,fillMode:i,fillValue:c,outputShape:u}=s,[l,d,p,h]=r.shape,[f,g]=u??[d,p],m=[l,f,g,h],y=new AL(d,p,o,i,c,m);return t.runWebGLProgram(y,[r,a],"float32")}const DL={kernelName:Dc,backendName:"webgl",kernelFunc:OL};function FL(n){const{inputs:e,attrs:t,backend:s}=n,{axis:r}=t,{x:a}=e;Ja(a,"unique"),console.warn("WARNING: ","UI might be locked temporarily as data is being downloaded");const o=s.readSync(a.dataId),{outputValues:i,outputShape:c,indices:u}=DE(o,r,a.shape,a.dtype);return[s.makeTensorInfo(c,a.dtype,i),s.makeTensorInfo([u.length],"int32",u)]}const PL={kernelName:Fc,backendName:"webgl",kernelFunc:FL};function LL(n){const{inputs:e,backend:t,attrs:s}=n,{value:r}=e;let{axis:a}=s;a<0&&(a+=r.shape.length);const o=r,i=o.shape.length,c=r.shape[a],u=new Array(i-1);let l=0;for(let g=0;g<i;g++)g!==a&&(u[l++]=o.shape[g]);const d=[],p=new Array(i).fill(0),h=o.shape.slice();h[a]=1;const f=new Array(c);for(let g=0;g<f.length;g++){p[a]=g;const m=rr({inputs:{x:o},backend:t,attrs:{begin:p,size:h}}),y=Y({inputs:{x:m},backend:t,attrs:{shape:u}});f[g]=y,d.push(m)}return d.forEach(g=>t.disposeIntermediateTensorInfo(g)),f}const VL={kernelName:Pc,backendName:"webgl",kernelFunc:LL};class BL{constructor(e,t){this.variableNames=["x","segmentIds"];const s=e.windowSize,r=e.batchSize,a=e.inSize,o=e.numSegments,i=o*Math.ceil(a/s);this.outputShape=[r,i];const c="0.0",u="sumValue",l=Math.floor(s/4)*4,d=s%4,p=`
        sumValue += dot(values, segFilter);
    `;let h="";a%s>0&&(h=`
        if (inIdx < 0 || inIdx >= ${a}) {
          return initializationValue;
        }
      `);let f="";a%s>0&&(f=`
        if (inIdx < 0 || inIdx >= ${a}) {
          return -1.0;
        }
      `),this.userCode=`
      const float initializationValue = ${c};

      float getValue(int batch, int inIdx) {
        ${h}
        return getX(batch, inIdx);
      }

      float getSegmentIdAtIndex(int inIdx) {
        ${f}
        return getSegmentIds(inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = int(floor(float(outIdx) / float(
          ${o})) * float(${s}));
        int currentSeg = int(mod(float(outIdx), float(${o})));

        float sumValue = 0.0;

        for (int i = 0; i < ${l}; i += 4) {
          int inIdx = inOffset + i;
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 1)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 2)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 3)) == currentSeg ? 1 : 0
          );

          ${p}
        }

        int inIdx = inOffset + ${l};
        if (${d===1}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            initializationValue,
            initializationValue,
            initializationValue
          );

          int inIdxSeg = int(getSegmentIdAtIndex(inIdx));

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            0,
            0,
            0
          );

          ${p}
        } else if (${d===2}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            initializationValue,
            initializationValue
          );

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 1)) == currentSeg ? 1 : 0,
              0,
              0
          );

          ${p}
        } else if (${d===3}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            initializationValue
          );

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 1)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 2)) == currentSeg ? 1 : 0,
            0
          );

          ${p}
        }
        setOutput(${u});
      }
    `}}function ML(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,segmentIds:a}=e,{numSegments:o}=s,i=r.shape.length,c=[];let u=0;const l=Le([u],i);let d=r;l!=null&&(d=lt({inputs:{x:r},backend:t,attrs:{perm:l}}),c.push(d),u=Ve(1,i)[0]);const p=By(d.shape,u,o),h=M([d.shape[u]]),f=Y({inputs:{x:d},backend:t,attrs:{shape:[-1,h]}});c.push(f);const g=Wc(r.dtype),m=(w,N,I,E,R)=>{const k=w.shape[0],T=w.shape[1],v=Vy(T,R),O={windowSize:v,inSize:T,batchSize:k,numSegments:R},D=new BL(O,N),F=t.compileAndRun(D,[w,I],E);if(c.push(F),F.shape[1]===R)return F;const P=Sb({backend:t,attrs:{start:0,stop:R,step:1,dtype:"float32"}}),V=Ib({inputs:{x:P},backend:t,attrs:{reps:[T/v]}});return c.push(P),c.push(V),m(F,N,V,E,R)},y=m(f,"unsortedSegmentSum",a,g,o),x=Y({inputs:{x:y},backend:t,attrs:{shape:p}});let $=x;if(l!=null){c.push(x);const w=Ga(l);$=lt({inputs:{x:$},backend:t,attrs:{perm:w}})}return c.forEach(w=>t.disposeIntermediateTensorInfo(w)),$}const WL={kernelName:Lc,backendName:"webgl",kernelFunc:ML};const zL=[SR,TR,RR,OR,FR,VR,MR,zR,jR,KR,QR,e_,s_,i_,l_,p_,f_,x_,w_,v_,I_,O_,F_,B_,W_,q_,X_,J_,cR,nA,iA,dA,yA,wA,vA,CA,IA,RA,OA,PA,VA,MA,zA,HA,qA,QA,JA,nO,aO,iO,dO,mO,bO,vO,SO,IO,kO,RO,AO,DO,PO,MO,UO,jO,KO,QO,eD,rD,cD,iR,lD,aA,hD,gD,bD,lR,ND,TD,ED,OD,PD,MD,UD,qD,QD,eF,nF,oF,cF,lF,fF,gF,xF,wF,vF,IF,RF,DF,zF,hR,jF,XF,ZF,tP,U_,rP,oP,cP,dP,mP,pR,yP,bP,$P,NP,CP,G_,VF,TP,_P,FP,mR,BP,zP,jP,XP,JP,t3,r3,i3,l3,h3,g3,b3,N3,I3,R3,O3,__,MF,P3,V3,M3,z3,G3,j3,K3,Y3,Z3,tL,sL,aL,iL,lL,pL,fL,gL,BF,vR,bL,vL,CL,TL,_L,DL,NR,PL,VL,WL,aP];for(const n of zL)Mc(n);const UL=Zc;class gu extends Xo{nextDataId(){return gu.nextDataId++}constructor(){super(),this.blockSize=48,this.firstUse=!0,this.data=new bl(this,Lt())}write(e,t,s){this.firstUse&&(this.firstUse=!1,L().get("IS_NODE")&&St(`
============================
Hi, looks like you are running TensorFlow.js in Node.js. To speed things up dramatically, install our node backend, visit https://github.com/tensorflow/tfjs-node for more details. 
============================`));const r={id:this.nextDataId()};return this.data.set(r,{values:e,dtype:s,refCount:1}),r}makeTensorInfo(e,t,s){let r;if(t==="string"&&s!=null&&s.length>0&&jt(s[0])){const a=s.map(o=>Kt(o));r=this.write(a,e,t)}else r=this.write(s,e,t);return{dataId:r,shape:e,dtype:t}}refCount(e){return this.data.has(e)?this.data.get(e).refCount:0}incRef(e){const t=this.data.get(e);t.refCount++}decRef(e){if(this.data.has(e)){const t=this.data.get(e);t.refCount--}}move(e,t,s,r,a){this.data.set(e,{values:t,dtype:r,refCount:a})}numDataIds(){return this.data.numDataIds()}async read(e){return this.readSync(e)}readSync(e){const{dtype:t,complexTensorInfos:s}=this.data.get(e);if(t==="complex64"){const r=this.readSync(s.real.dataId),a=this.readSync(s.imag.dataId);return mn(r,a)}return tf(this.data.get(e).values,t)}bufferSync(e){const t=this.readSync(e.dataId);if(e.dtype==="string")try{const s=t.map(r=>hn(r));return ie(e.shape,e.dtype,s)}catch{throw new Error("Failed to decode encoded string bytes into utf-8")}return ie(e.shape,e.dtype,t)}makeOutput(e,t,s){return Lt().makeTensorFromTensorInfo(this.makeTensorInfo(t,s,e),this)}disposeData(e,t=!1){if(this.data.has(e)){if(this.data.get(e).refCount--,!t&&this.data.get(e).refCount>0)return!1;const{complexTensorInfos:s}=this.data.get(e);s!=null&&(this.disposeData(s.real.dataId,!0),this.disposeData(s.imag.dataId,!0)),this.data.delete(e)}return!0}disposeIntermediateTensorInfo(e){this.disposeData(e.dataId)}async time(e){const t=bt();return e(),{kernelMs:bt()-t}}memory(){return{unreliable:!0,reasons:["The reported memory is an upper bound. Due to automatic garbage collection, the true allocated memory may be less."]}}where(e){ee([e],"where");const t=this.readSync(e.dataId);return UL(e.shape,t)}dispose(){}floatPrecision(){return 32}epsilon(){return super.epsilon()}}gu.nextDataId=0;Ml("cpu",()=>new gu,1);const Tb=xe(Kr,n=>n>=0?n:Math.exp(n)-1),GL={kernelName:Kr,backendName:"cpu",kernelFunc:Tb};function kb(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{alpha:a}=s;ee([r],"leakyRelu");const o=M(r.shape),i=t.data.get(r.dataId).values,c=He("float32",o);for(let u=0;u<i.length;u++)c[u]=i[u]<0?a*i[u]:i[u];return t.makeTensorInfo(r.shape,"float32",c)}const HL={kernelName:Bi,backendName:"cpu",kernelFunc:kb};const jL=Be((n,e)=>n<0?e*n:n);function Eb(n){const{inputs:e,backend:t}=n,{x:s,alpha:r}=e;ee([s,r],"prelu");const a=t.data.get(s.dataId).values,o=t.data.get(r.dataId).values,[i,c]=jL(s.shape,r.shape,a,o,"float32");return t.makeTensorInfo(c,"float32",i)}const qL={kernelName:rc,backendName:"cpu",kernelFunc:Eb};const Rb=xe($a,n=>Math.max(0,n)),KL={kernelName:$a,backendName:"cpu",kernelFunc:Rb};const _b=xe(va,n=>Math.min(Math.max(0,n),6)),XL={kernelName:va,backendName:"cpu",kernelFunc:_b};function Go(n,e,t,s,r){if(t==="linear")return tn({inputs:{x:e},backend:n});if(t==="relu")return Rb({inputs:{x:e},backend:n});if(t==="elu")return Tb({inputs:{x:e},backend:n});if(t==="relu6")return _b({inputs:{x:e},backend:n});if(t==="prelu")return Eb({inputs:{x:e,alpha:s},backend:n});if(t==="leakyrelu")return kb({inputs:{x:e},backend:n,attrs:{alpha:r}});if(t==="sigmoid")return Ax({inputs:{x:e},backend:n});throw new Error(`Activation ${t} has not been implemented for the CPU backend.`)}function Ee(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{shape:a}=s,o=M(r.shape),i=wl(a,o),c=M(i);S(o===c,()=>`The new shape (${i}) has ${c} elements and the old shape (${r.shape}) has ${o} elements. The new shape and old shape must have the same number of elements.`),t.incRef(r.dataId);const u=t.data.get(r.dataId);if(u.complexTensorInfos!=null){const l=u.complexTensorInfos.real,d=u.complexTensorInfos.imag;l.shape=i,d.shape=i}return{dataId:r.dataId,shape:i,dtype:r.dtype}}const YL={kernelName:dc,backendName:"cpu",kernelFunc:Ee};function Ab(n){const{inputs:e,backend:t,attrs:s}=n,{a:r,b:a}=e,{transposeA:o,transposeB:i}=s;ee([r,a],"matMul");const c=r.shape.length,u=a.shape.length,l=o?r.shape[c-2]:r.shape[c-1],d=i?a.shape[u-1]:a.shape[u-2],p=o?r.shape[c-1]:r.shape[c-2],h=i?a.shape[u-2]:a.shape[u-1],f=r.shape.slice(0,-2),g=a.shape.slice(0,-2),m=M(f),y=M(g),$=de(r.shape.slice(0,-2),a.shape.slice(0,-2)).concat([p,h]);S(l===d,()=>`Error in matMul: inner shapes (${l}) and (${d}) of Tensors with shapes ${r.shape} and ${a.shape} and transposeA=${o} and transposeB=${i} must match.`);const w=o?[m,l,p]:[m,p,l],N=i?[y,h,d]:[y,d,h],I=Ee({inputs:{x:r},backend:t,attrs:{shape:w}}),E=Ee({inputs:{x:a},backend:t,attrs:{shape:N}}),R=o?I.shape[1]:I.shape[2],k=o?I.shape[2]:I.shape[1],T=i?E.shape[1]:E.shape[2],v=Math.max(m,y),O=t.data.get(I.dataId).values,D=t.data.get(E.dataId).values,F=ne(I.shape),P=ne(E.shape),[V,z,B]=o?[F[0],1,F[1]]:[F[0],F[1],1],[W,U,H]=i?[1,P[1],P[0]]:[P[1],1,P[0]],q=k*T,j=ie([v,k,T],I.dtype),X=j.values,K=t.blockSize;for(let J=0;J<v;J++){const se=J%m,ae=J%y;for(let re=0;re<k;re+=K){const ce=Math.min(re+K,k);for(let ue=0;ue<T;ue+=K){const ye=Math.min(ue+K,T);for(let Ne=0;Ne<R;Ne+=K){const De=Math.min(Ne+K,R);for(let Ce=re;Ce<ce;Ce++)for(let be=ue;be<ye;be++){let _e=0;for(let Re=Ne;Re<De;Re++){const sn=O[se*V+Ce*z+Re*B],qe=D[Re*W+be*U+ae*H];_e+=sn*qe}X[J*q+(Ce*T+be)]+=_e}}}}}return t.disposeIntermediateTensorInfo(I),t.disposeIntermediateTensorInfo(E),t.makeTensorInfo($,j.dtype,j.values)}const QL={kernelName:oi,backendName:"cpu",kernelFunc:Ab};function ZL(n){const{inputs:e,backend:t,attrs:s}=n,{a:r,b:a,bias:o,preluActivationWeights:i}=e,{transposeA:c,transposeB:u,activation:l,leakyreluAlpha:d}=s;let p,h,f;const g=[];p=Ab({inputs:{a:r,b:a},attrs:{transposeA:c,transposeB:u},backend:t}),o&&(h=Gs({inputs:{a:p,b:o},backend:t}),g.push(p),p=h),l&&(f=Go(t,p,l,i,d),g.push(p),p=f);for(const y of g)t.disposeIntermediateTensorInfo(y);return p}const JL={kernelName:mr,backendName:"cpu",kernelFunc:ZL};const eV=xe(Dr,n=>Math.acos(n)),tV={kernelName:Dr,backendName:"cpu",kernelFunc:eV};const nV=xe(Fr,n=>Math.acosh(n)),sV={kernelName:Fr,backendName:"cpu",kernelFunc:nV};function rV(n){const{inputs:e,backend:t}=n,s=e;ee(e,"addN");const r=s.map(i=>t.data.get(i.dataId).values),a=ie(s[0].shape,s[0].dtype),o=a.values;for(let i=0;i<s.length;i++){const c=r[i];for(let u=0;u<o.length;u++)o[u]+=c[u]}return t.makeTensorInfo(a.shape,a.dtype,a.values)}const aV={kernelName:Jo,backendName:"cpu",kernelFunc:rV};function oV(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,keepDims:o}=s;ee(r,"all");const i=fe(a,r.shape);let c=i;const u=Le(c,r.shape.length);let l=r;u!=null&&(l=ft({inputs:{x:r},backend:t,attrs:{perm:u}}),c=Ve(c.length,r.shape.length)),Je("all",c,l.shape.length);const[d,p]=Ze(l.shape,c),h=M(p),f=Ye(M(d),l.dtype),g=t.data.get(l.dataId).values;for(let y=0;y<f.length;++y){const x=y*h;let $=g[x];for(let w=0;w<h;++w){const N=g[x+w];$=$&&N}f[y]=$}u!=null&&t.disposeIntermediateTensorInfo(l);const m=t.makeTensorInfo(d,l.dtype,f);if(o){const y=We(d,i),x=Ee({inputs:{x:m},backend:t,attrs:{shape:y}});return t.disposeIntermediateTensorInfo(m),x}return m}const iV={kernelName:ei,backendName:"cpu",kernelFunc:oV};function cV(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,keepDims:o}=s;ee(r,"any");const i=fe(a,r.shape);let c=i;const u=Le(c,r.shape.length);let l=r;u!=null&&(l=ft({inputs:{x:r},backend:t,attrs:{perm:u}}),c=Ve(c.length,r.shape.length)),Je("any",c,l.shape.length);const[d,p]=Ze(l.shape,c),h=M(p),f=Ye(M(d),l.dtype),g=t.data.get(l.dataId).values;for(let y=0;y<f.length;++y){const x=y*h;let $=g[x];for(let w=0;w<h;++w){const N=g[x+w];$=$||N}f[y]=$}u!=null&&t.disposeIntermediateTensorInfo(l);const m=t.makeTensorInfo(d,l.dtype,f);if(o){const y=We(d,i),x=Ee({inputs:{x:m},backend:t,attrs:{shape:y}});return t.disposeIntermediateTensorInfo(m),x}return m}const uV={kernelName:ti,backendName:"cpu",kernelFunc:cV};function lV(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a}=s;ee(r,"argMax");let o=fe(a,r.shape);const i=Le(o,r.shape.length);let c=r;const u=[];i!=null&&(c=ft({inputs:{x:r},backend:t,attrs:{perm:i}}),u.push(c),o=Ve(o.length,c.shape.length)),o=[o[0]],Je("argMax",o,c.shape.length);const[l,d]=Ze(c.shape,o),p=M(l),h=Ye(p,"int32"),f=M(d),g=t.data.get(c.dataId).values;for(let m=0;m<h.length;++m){const y=m*f;let x=g[y],$=0;for(let w=0;w<f;++w){const N=g[y+w];N>x&&(x=N,$=w)}h[m]=$}return u.forEach(m=>t.disposeIntermediateTensorInfo(m)),t.makeTensorInfo(l,"int32",h)}const dV={kernelName:ni,backendName:"cpu",kernelFunc:lV};function pV(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a}=s;ee(r,"argMin");let o=fe(a,r.shape);const i=Le(o,r.shape.length);let c=r;const u=[];i!=null&&(c=ft({inputs:{x:r},backend:t,attrs:{perm:i}}),u.push(c),o=Ve(o.length,c.shape.length)),o=[o[0]],Je("argMin",o,c.shape.length);const[l,d]=Ze(c.shape,o),p=M(l),h=Ye(p,"int32"),f=M(d),g=t.data.get(c.dataId).values;for(let m=0;m<h.length;++m){const y=m*f;let x=g[y],$=0;for(let w=0;w<f;++w){const N=g[y+w];N<x&&(x=N,$=w)}h[m]=$}return u.forEach(m=>t.disposeIntermediateTensorInfo(m)),t.makeTensorInfo(l,"int32",h)}const hV={kernelName:si,backendName:"cpu",kernelFunc:pV};const fV=xe(Pr,n=>Math.asin(n)),mV={kernelName:Pr,backendName:"cpu",kernelFunc:fV};const gV=xe(Lr,n=>Math.asinh(n)),yV={kernelName:Lr,backendName:"cpu",kernelFunc:gV};const xV=xe(Vr,n=>Math.atan(n)),bV={kernelName:Vr,backendName:"cpu",kernelFunc:xV};const wV=Be((n,e)=>Math.atan2(n,e)),$V=ze(Mr,wV),vV={kernelName:Mr,backendName:"cpu",kernelFunc:$V};const NV=xe(Br,n=>Math.atanh(n)),CV={kernelName:Br,backendName:"cpu",kernelFunc:NV};function Ip(n,e,t,s,r,a){const o=r.strideHeight,i=r.strideWidth,c=r.dilationHeight,u=r.dilationWidth,l=r.effectiveFilterHeight,d=r.effectiveFilterWidth,p=r.padInfo.top,h=r.padInfo.left,f=a==="max"?Number.NEGATIVE_INFINITY:Number.POSITIVE_INFINITY,g=ie(r.outShape,t),m=g.values,y=r.outShape[1]*r.outShape[2]*r.outShape[3],x=r.outShape[2]*r.outShape[3],$=r.outShape[3];for(let w=0;w<r.batchSize;++w){const N=w*y,I=w*s[0];for(let E=0;E<r.inChannels;++E)for(let R=0;R<r.outHeight;++R){const k=R*o-p,T=Math.max(0,k),v=Math.min(r.inHeight,l+k),O=N+R*x;for(let D=0;D<r.outWidth;++D){const F=D*i-h,P=Math.max(0,F),V=Math.min(r.inWidth,d+F);let z=f,B=0,W=0;for(let H=T;H<v;H+=c){const q=I+H*s[1];for(let j=P;j<V;j+=u){const X=q+j*s[2],K=n[X+E];a==="max"&&K>z?z=K:a==="avg"&&(B+=K,W++)}if(isNaN(z))break}const U=O+D*$+E;m[U]=a==="avg"?B/W:z}}}return g}function Ob(n,e,t,s,r=!1,a=!1){const o=ie(s.outShape,"int32"),i=s.strideHeight,c=s.strideWidth,u=s.dilationHeight,l=s.dilationWidth,d=s.effectiveFilterHeight,p=s.effectiveFilterWidth,h=s.padInfo.top,f=s.padInfo.left,g=ie(e,t,n);for(let m=0;m<s.batchSize;++m)for(let y=0;y<s.inChannels;++y)for(let x=0;x<s.outHeight;++x){const $=x*i-h;let w=$;for(;w<0;)w+=u;const N=Math.min(s.inHeight,d+$);for(let I=0;I<s.outWidth;++I){const E=I*c-f;let R=E;for(;R<0;)R+=l;const k=Math.min(s.inWidth,p+E);let T=Number.NEGATIVE_INFINITY,v=-1;for(let O=w;O<N;O+=u){const D=O-$;for(let F=R;F<k;F+=l){const P=F-E,V=g.get(m,O,F,y);V>T&&(T=V,r?v=a?((m*s.inHeight+O)*s.inWidth+F)*s.inChannels+y:(O*s.inWidth+F)*s.inChannels+y:v=D*p+P)}}o.set(v,m,x,I,y)}}return o}function Db(n,e,t,s,r,a){const o=r.strideDepth,i=r.strideHeight,c=r.strideWidth,u=r.dilationDepth,l=r.dilationHeight,d=r.dilationWidth,p=r.effectiveFilterDepth,h=r.effectiveFilterHeight,f=r.effectiveFilterWidth,g=r.padInfo.front,m=r.padInfo.top,y=r.padInfo.left,x=a==="max"?Number.NEGATIVE_INFINITY:Number.POSITIVE_INFINITY,$=ie(r.outShape,t),w=$.values,N=r.outShape[1]*r.outShape[2]*r.outShape[3]*r.outShape[4],I=r.outShape[2]*r.outShape[3]*r.outShape[4],E=r.outShape[3]*r.outShape[4],R=r.outShape[4];for(let k=0;k<r.batchSize;++k){const T=k*N,v=k*s[0];for(let O=0;O<r.inChannels;++O)for(let D=0;D<r.outDepth;++D){const F=D*o-g;let P=F;for(;P<0;)P+=u;const V=Math.min(r.inDepth,p+F),z=T+D*I;for(let B=0;B<r.outHeight;++B){const W=B*i-m;let U=W;for(;U<0;)U+=l;const H=Math.min(r.inHeight,h+W),q=z+B*E;for(let j=0;j<r.outWidth;++j){const X=j*c-y;let K=X;for(;K<0;)K+=d;const J=Math.min(r.inWidth,f+X),se=q+j*R;let ae=x,re=0,ce=0;for(let ye=P;ye<V;ye+=u){const Ne=v+ye*s[1];for(let De=U;De<H;De+=l){const Ce=Ne+De*s[2];for(let be=K;be<J;be+=d){const _e=Ce+be*s[3],Re=n[_e+O];if(a==="max"&&Re>ae?ae=Re:a==="avg"&&(re+=Re,ce++),isNaN(ae))break}if(isNaN(ae))break}if(isNaN(ae))break}const ue=se+O;w[ue]=a==="avg"?re/Math.max(ce,1):ae}}}}return $}function SV(n,e){const t=ie(e.outShape,"int32"),s=e.strideDepth,r=e.strideHeight,a=e.strideWidth,o=e.dilationDepth,i=e.dilationHeight,c=e.dilationWidth,u=e.effectiveFilterDepth,l=e.effectiveFilterHeight,d=e.effectiveFilterWidth,p=e.padInfo.front,h=e.padInfo.top,f=e.padInfo.left;for(let g=0;g<e.batchSize;++g)for(let m=0;m<e.inChannels;++m)for(let y=0;y<e.outDepth;++y){const x=y*s-p;let $=x;for(;$<0;)$+=o;const w=Math.min(e.inDepth,u+x);for(let N=0;N<e.outHeight;++N){const I=N*r-h;let E=I;for(;E<0;)E+=i;const R=Math.min(e.inHeight,l+I);for(let k=0;k<e.outWidth;++k){const T=k*a-f;let v=T;for(;v<0;)v+=c;const O=Math.min(e.inWidth,d+T);let D=Number.NEGATIVE_INFINITY,F=-1;for(let P=$;P<w;P+=o){const V=P-x;for(let z=E;z<R;z+=i){const B=z-I;for(let W=v;W<O;W+=c){const U=W-T,H=n.get(g,P,z,W,m);H>=D&&(D=H,F=V*l*d+B*l+U)}}}t.set(F,g,y,N,k,m)}}}return t}function IV(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e;ee(r,"avgPool");const{filterSize:a,strides:o,pad:i,dimRoundingMode:c}=s,u=1;S(st(o,u),()=>`Error in avgPool: Either strides or dilations must be 1. Got strides ${o} and dilations '${u}'`);const l=Ot(r.shape,a,o,u,i,c);let d;if(l.filterWidth===1&&l.filterHeight===1&&we(l.inShape,l.outShape))d=tn({inputs:{x:r},backend:t});else{const p=t.data.get(r.dataId).values,h=ne(r.shape),f=Ip(p,r.shape,r.dtype,h,l,"avg");d=t.makeTensorInfo(l.outShape,r.dtype,f.values)}return d}const TV={kernelName:ri,backendName:"cpu",kernelFunc:IV};function kV(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{filterSize:a,strides:o,pad:i,dimRoundingMode:c,dataFormat:u}=s;ee(r,"avgPool3d");const l=bn(r.shape,a,o,1,i,c,u),d=t.data.get(r.dataId).values,p=Db(d,r.shape,r.dtype,ne(r.shape),l,"avg");return t.makeTensorInfo(p.shape,"float32",p.values)}const EV={kernelName:ai,backendName:"cpu",kernelFunc:kV};function RV(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,input:a}=e,{filterSize:o,strides:i,pad:c,dimRoundingMode:u}=s;ee([r,a],"avgPool3DGrad");const l=bn(a.shape,o,i,1,c,u),d=l.strideDepth,p=l.strideHeight,h=l.strideWidth,f=l.filterDepth,g=l.filterHeight,m=l.filterWidth,y=l.dilationDepth,x=l.dilationHeight,$=l.dilationWidth,w=l.effectiveFilterDepth,N=l.effectiveFilterHeight,I=l.effectiveFilterWidth,E=w-1-l.padInfo.front,R=I-1-l.padInfo.left,k=N-1-l.padInfo.top,T=ie(a.shape,"float32"),v=1/(f*g*m),O=t.bufferSync(r);for(let D=0;D<l.batchSize;++D)for(let F=0;F<l.inChannels;++F)for(let P=0;P<l.inDepth;++P)for(let V=0;V<l.inHeight;++V)for(let z=0;z<l.inWidth;++z){const B=P-E,W=V-k,U=z-R;let H=0;for(let q=0;q<w;q+=y){const j=(B+q)/d;if(!(j<0||j>=l.outDepth||Math.floor(j)!==j))for(let X=0;X<N;X+=x){const K=(W+X)/p;if(!(K<0||K>=l.outHeight||Math.floor(K)!==K))for(let J=0;J<I;J+=$){const se=(U+J)/h;if(se<0||se>=l.outWidth||Math.floor(se)!==se)continue;const ae=O.get(D,j,K,se,F);H+=ae}}}T.set(H*v,D,P,V,z,F)}return t.makeTensorInfo(T.shape,T.dtype,T.values)}const _V={kernelName:Il,backendName:"cpu",kernelFunc:RV};function AV(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,input:a}=e,o=a;ee([r,a],"avgPoolGrad");const{filterSize:i,strides:c,pad:u}=s,l=Ot(o.shape,i,c,1,u),d=l.strideHeight,p=l.strideWidth,h=l.filterHeight,f=l.filterWidth,g=l.dilationHeight,m=l.dilationWidth,y=l.effectiveFilterHeight,x=l.effectiveFilterWidth,$=x-1-l.padInfo.left,w=y-1-l.padInfo.top,N=ie(o.shape,"float32"),I=1/(h*f),E=t.data.get(r.dataId).values,R=ie(r.shape,"float32",E);for(let k=0;k<l.batchSize;++k)for(let T=0;T<l.inChannels;++T)for(let v=0;v<l.inHeight;++v)for(let O=0;O<l.inWidth;++O){const D=v-w,F=O-$;let P=0;for(let V=0;V<y;V+=g){const z=(D+V)/d;if(!(z<0||z>=l.outHeight||Math.floor(z)!==z))for(let B=0;B<x;B+=m){const W=(F+B)/p;if(W<0||W>=l.outWidth||Math.floor(W)!==W)continue;const U=R.get(k,z,W,T);P+=U}}N.set(P*I,k,v,O,T)}return t.makeTensorInfo(N.shape,N.dtype,N.values)}const OV={kernelName:Sl,backendName:"cpu",kernelFunc:AV};function DV(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,scale:a,offset:o,mean:i,variance:c}=e;S(i.shape.length===c.shape.length,()=>"Batch normalization gradient requires mean and variance to have equal ranks."),S(o==null||i.shape.length===o.shape.length,()=>"Batch normalization gradient requires mean and offset to have equal ranks."),S(a==null||i.shape.length===a.shape.length,()=>"Batch normalization gradient requires mean and scale to have equal ranks."),ee([r,i,c,a,o],"batchNorm");let{varianceEpsilon:u}=s;u==null&&(u=.001);const l=t.data.get(r.dataId).values,d=t.data.get(i.dataId).values,p=t.data.get(c.dataId).values,h=a?t.data.get(a.dataId).values:new Float32Array([1]),f=o?t.data.get(o.dataId).values:new Float32Array([0]),g=new Float32Array(l.length),m=f.length,y=h.length,x=p.length,$=d.length;let w=0,N=0,I=0,E=0;for(let R=0;R<l.length;++R)g[R]=f[w++]+(l[R]-d[N++])*h[I++]/Math.sqrt(p[E++]+u),w>=m&&(w=0),N>=$&&(N=0),I>=y&&(I=0),E>=x&&(E=0);return t.makeTensorInfo(r.shape,r.dtype,g)}const FV={kernelName:Di,backendName:"cpu",kernelFunc:DV};function PV(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{blockShape:a,crops:o}=s;ee([r],"batchToSpaceND");const i=a.reduce((y,x)=>y*x),c=Xa(r.shape,a,i),u=Ya(c.length,a.length),l=Qa(r.shape,a,i),d=qd(o,a.length),p=Kd(l,o,a.length),h=Ee({inputs:{x:r},backend:t,attrs:{shape:c}}),f=ft({inputs:{x:h},backend:t,attrs:{perm:u}}),g=Ee({inputs:{x:f},backend:t,attrs:{shape:l}}),m=gs({inputs:{x:g},backend:t,attrs:{begin:d,size:p}});return t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(f),t.disposeIntermediateTensorInfo(g),m}const LV={kernelName:ii,backendName:"cpu",kernelFunc:PV};function VV(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,weights:a}=e,{size:o}=s,i=t.data.get(r.dataId).values,c=t.data.get(a.dataId).values,u=gp(i,c,a.dtype,a.shape,o);return t.makeTensorInfo([o],a.dtype,u)}const BV={kernelName:ci,backendName:"cpu",kernelFunc:VV};function MV(n){const{inputs:e,backend:t}=n,{s0:s,s1:r}=e,a=t.data.get(s.dataId).values,o=t.data.get(r.dataId).values,i=de(Array.from(a),Array.from(o));return t.makeTensorInfo([i.length],"int32",Int32Array.from(i))}const WV={kernelName:ui,backendName:"cpu",kernelFunc:MV};const zV=xe(Gr,(n,e)=>{const t=e;return n>t.clipValueMax?t.clipValueMax:n<t.clipValueMin?t.clipValueMin:n}),UV={kernelName:Gr,backendName:"cpu",kernelFunc:zV};const GV=n=>{const{x:e}=n.inputs,t=n.backend,s=new Float32Array(M(e.shape)),r=t.data.get(e.dataId),a=r.complexTensorInfos.real,o=r.complexTensorInfos.imag,i=t.data.get(a.dataId).values,c=t.data.get(o.dataId).values;for(let u=0;u<i.length;u++){const l=i[u],d=c[u];s[u]=Math.hypot(l,d)}return t.makeOutput(s,e.shape,"float32")},HV={kernelName:di,backendName:"cpu",kernelFunc:GV};function Hs(n){const{inputs:e,backend:t}=n,{input:s}=e,r=t.data.get(s.dataId).complexTensorInfos.imag,a=t.data.get(r.dataId).values;return t.makeTensorInfo(r.shape,r.dtype,a)}const jV={kernelName:Vi,backendName:"cpu",kernelFunc:Hs};function js(n){const{inputs:e,backend:t,attrs:s}=n,{axis:r}=s,a=fe(r,e[0].shape)[0],o=e.map(g=>g.shape);Gd(o,a);let i=Xt(e.map(g=>g.shape),a);if(M(i)===0)return t.makeTensorInfo(i,e[0].dtype,[]);const c=e.filter(g=>M(g.shape)>0);if(c.length===1)return tn({inputs:{x:c[0]},backend:t});if(c[0].dtype==="complex64"){const g=c.map(w=>ms({inputs:{input:w},backend:t})),m=c.map(w=>Hs({inputs:{input:w},backend:t})),y=js({inputs:g,backend:t,attrs:{axis:a}}),x=js({inputs:m,backend:t,attrs:{axis:a}}),$=wt({inputs:{real:y,imag:x},backend:t});return g.forEach(w=>t.disposeIntermediateTensorInfo(w)),m.forEach(w=>t.disposeIntermediateTensorInfo(w)),t.disposeIntermediateTensorInfo(y),t.disposeIntermediateTensorInfo(x),$}const u=c.map(g=>{const y=[-1,M(g.shape.slice(a))];return Ee({inputs:{x:g},backend:t,attrs:{shape:y}})}),l=u.map(g=>({vals:t.data.get(g.dataId).values,shape:g.shape}));i=Xt(u.map(g=>g.shape),1);const d=u[0].shape[0]===1,p=ax(l,i,e[0].dtype,d),h=Xt(c.map(g=>g.shape),a),f=t.makeTensorInfo(h,e[0].dtype,p);return u.forEach(g=>t.disposeIntermediateTensorInfo(g)),f}const qV={kernelName:pi,backendName:"cpu",kernelFunc:js};function Fb(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,filter:a}=e,{strides:o,pad:i,dataFormat:c,dilations:u,dimRoundingMode:l}=s;ee([r,a],"conv2d");const d=wn(c),p=je(r.shape,a.shape,o,u,i,l,!1,d),h=p.filterHeight,f=p.filterWidth,g=p.dilationHeight,m=p.dilationWidth,y=p.padInfo.left,x=p.padInfo.top,$=p.dataFormat==="channelsLast",w=new Me(p.outShape,r.dtype),N=ne(r.shape),I=ne(a.shape),E=N[0],R=$?N[1]:N[2],k=$?N[2]:1,T=$?1:N[1],v=w.strides[0],O=$?w.strides[1]:w.strides[2],D=$?w.strides[2]:1,F=$?1:w.strides[1],P=t.data.get(r.dataId).values,V=t.data.get(a.dataId).values,z=w.values;for(let B=0;B<p.batchSize;++B){const W=B*E,U=B*v;for(let H=0;H<p.outHeight;++H){const q=U+H*O,j=H*p.strideHeight-x;for(let X=0;X<h;++X){const K=j+X*g;if(K<0||K>=p.inHeight)continue;const J=X*I[0],se=W+K*R;for(let ae=0;ae<p.outWidth;++ae){const re=q+ae*D,ce=ae*p.strideWidth-y;for(let ue=0;ue<f;++ue){const ye=ce+ue*m;if(ye<0||ye>=p.inWidth)continue;const Ne=J+ue*I[1],De=se+ye*k;let Ce=Ne;for(let be=0;be<p.inChannels;++be){const _e=P[De+be*T];for(let Re=0;Re<p.outChannels;++Re)z[re+Re*F]+=_e*V[Ce+Re];Ce+=p.outChannels}}}}}}return t.makeTensorInfo(w.shape,w.dtype,z)}const KV={kernelName:hi,backendName:"cpu",kernelFunc:Fb};function XV(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,dy:a}=e,{strides:o,pad:i,dataFormat:c,dimRoundingMode:u,filterShape:l}=s;ee([r,a],"conv2dBackpropFilter");const d=wn(c),p=je(r.shape,l,o,1,i,u,!1,d),{strideHeight:h,strideWidth:f,filterHeight:g,filterWidth:m}=p,y=p.dataFormat==="channelsLast",x=new Me(p.filterShape,"float32"),$=p.padInfo.left,w=p.padInfo.top,N=t.data.get(r.dataId).values,I=t.data.get(a.dataId).values,E=new Me(r.shape,r.dtype,N),R=new Me(a.shape,a.dtype,I);for(let k=0;k<g;++k){const T=Math.max(0,Math.ceil((w-k)/h)),v=Math.min(p.outHeight,(p.inHeight+w-k)/h);for(let O=0;O<m;++O){const D=Math.max(0,Math.ceil(($-O)/f)),F=Math.min(p.outWidth,(p.inWidth+$-O)/f);for(let P=0;P<p.inChannels;++P)for(let V=0;V<p.outChannels;++V){let z=0;for(let B=0;B<p.batchSize;++B)for(let W=T;W<v;++W){const U=k+W*h-w;for(let H=D;H<F;++H){const q=O+H*f-$;y?z+=E.get(B,U,q,P)*R.get(B,W,H,V):z+=E.get(B,P,U,q)*R.get(B,V,W,H)}}x.set(z,k,O,P,V)}}}return t.makeTensorInfo(x.shape,x.dtype,x.values)}const YV={kernelName:fi,backendName:"cpu",kernelFunc:XV};function QV(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,filter:a}=e,{inputShape:o,strides:i,pad:c,dataFormat:u,dimRoundingMode:l}=s;ee([r,a],"conv2dBackpropInput");const d=ne(a.shape),p=ne(r.shape);let h=wn(u);const f=je(o,a.shape,i,1,c,l,!1,h),g=new Me(f.inShape,"float32"),m=g.values,y=t.data.get(r.dataId).values,x=t.data.get(a.dataId).values,[$,w,N]=d,{batchSize:I,filterHeight:E,filterWidth:R,inChannels:k,inHeight:T,inWidth:v,outChannels:O,outHeight:D,outWidth:F,strideHeight:P,strideWidth:V}=f;h=f.dataFormat;const z=E-1-f.padInfo.top,B=R-1-f.padInfo.left,W=h==="channelsLast",U=g.strides[0],H=W?g.strides[1]:g.strides[2],q=W?g.strides[2]:1,j=W?1:g.strides[1],X=p[0],K=W?p[1]:p[2],J=W?p[2]:1,se=W?1:p[1];for(let ae=0;ae<I;++ae)for(let re=0;re<k;++re)for(let ce=0;ce<T;++ce){const ue=ce-z,ye=Math.max(0,Math.ceil(ue/P)),Ne=Math.min(D,(E+ue)/P);for(let De=0;De<v;++De){const Ce=De-B,be=Math.max(0,Math.ceil(Ce/V)),_e=Math.min(F,(R+Ce)/V);let Re=0;for(let qe=ye;qe<Ne;++qe){const Nn=qe*P-ue;for(let Ct=be;Ct<_e;++Ct){const Xn=Ct*V-Ce,Pt=X*ae+K*qe+J*Ct,rn=$*(E-1-Nn)+w*(R-1-Xn)+N*re;for(let Cn=0;Cn<O;++Cn){const Sn=y[Pt+se*Cn],In=x[rn+Cn];Re+=Sn*In}}}const sn=U*ae+H*ce+q*De+j*re;m[sn]=Re}}return t.makeTensorInfo(g.shape,g.dtype,g.values)}const ZV={kernelName:mi,backendName:"cpu",kernelFunc:QV};function JV(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,filter:a}=e,{strides:o,pad:i,dilations:c}=s;ee([r,a],"conv3d");const u=Un(r.shape,a.shape,o,c,i),{filterDepth:l,filterHeight:d,filterWidth:p,dilationDepth:h,dilationHeight:f,dilationWidth:g,padInfo:m}=u,y=m.front,x=m.left,$=m.top,w=new Me(u.outShape,r.dtype),N=t.data.get(r.dataId).values,I=t.data.get(a.dataId).values,E=w.values,R=ne(r.shape),k=ne(a.shape);for(let T=0;T<u.batchSize;++T){const v=T*R[0],O=T*w.strides[0];for(let D=0;D<u.outDepth;++D){const F=O+D*w.strides[1],P=D*u.strideDepth-y;for(let V=0;V<l;++V){const z=P+V*h;if(z<0||z>=u.inDepth)continue;const B=V*k[0],W=v+z*R[1];for(let U=0;U<u.outHeight;++U){const H=F+U*w.strides[2],q=U*u.strideHeight-$;for(let j=0;j<d;++j){const X=q+j*f;if(X<0||X>=u.inHeight)continue;const K=B+j*k[1],J=W+X*R[2];for(let se=0;se<u.outWidth;++se){const ae=H+se*u.outChannels,re=se*u.strideWidth-x;for(let ce=0;ce<p;++ce){const ue=re+ce*g;if(ue<0||ue>=u.inWidth)continue;const ye=K+ce*k[2],Ne=J+ue*u.inChannels;let De=ye;for(let Ce=0;Ce<u.inChannels;++Ce){const be=N[Ne+Ce];for(let _e=0;_e<u.outChannels;++_e)E[ae+_e]+=be*I[De+_e];De+=u.outChannels}}}}}}}}return t.makeTensorInfo(w.shape,w.dtype,w.values)}const eB={kernelName:gi,backendName:"cpu",kernelFunc:JV};function tB(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,dy:a}=e,{strides:o,pad:i,filterShape:c}=s;ee([r,a],"conv3dBackpropFilterV2");const u=ne(r.shape),l=ne(a.shape),d=Un(r.shape,c,o,1,i),p=d.strideDepth,h=d.strideHeight,f=d.strideWidth,g=d.filterDepth,m=d.filterHeight,y=d.filterWidth,x=new Me(d.filterShape,"float32"),$=x.values,[w,N,I,E]=x.strides,R=t.data.get(a.dataId).values,[k,T,v,O]=l,D=t.data.get(r.dataId).values,[F,P,V,z]=u,B=d.padInfo.front,W=d.padInfo.left,U=d.padInfo.top;for(let H=0;H<g;++H){const q=Math.max(0,Math.ceil((B-H)/p)),j=Math.min(d.outDepth,(d.inDepth+B-H)/p),X=H*w;for(let K=0;K<m;++K){const J=Math.max(0,Math.ceil((U-K)/h)),se=Math.min(d.outHeight,(d.inHeight+U-K)/h),ae=K*N+X;for(let re=0;re<y;++re){const ce=Math.max(0,Math.ceil((W-re)/f)),ue=Math.min(d.outWidth,(d.inWidth+W-re)/f),ye=re*I+ae;for(let Ne=0;Ne<d.inChannels;++Ne){const De=Ne*E+ye;for(let Ce=0;Ce<d.outChannels;++Ce){let be=0;for(let _e=0;_e<d.batchSize;++_e){const Re=_e*F,sn=_e*k;for(let qe=q;qe<j;++qe){const Ct=(H+qe*p-B)*P+Re,Xn=qe*T+sn;for(let Pt=J;Pt<se;++Pt){const Cn=(K+Pt*h-U)*V+Ct,Sn=Pt*v+Xn;for(let In=ce;In<ue;++In){const yu=(re+In*f-W)*z+Cn,xu=In*O+Sn;be+=D[yu+Ne]*R[xu+Ce]}}}}$[De+Ce]=be}}}}}return t.makeTensorInfo(x.shape,x.dtype,x.values)}const nB={kernelName:Tl,backendName:"cpu",kernelFunc:tB};function sB(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,filter:a}=e,{pad:o,strides:i,inputShape:c}=s;ee([r],"conv3dBackpropInputV2");const u=ne(r.shape),l=ne(a.shape),d=Un(c,a.shape,i,1,o),p=new Me(d.inShape,"float32"),h=p.values,[f,g,m,y]=p.strides,x=t.data.get(r.dataId).values,[$,w,N,I]=u,E=t.data.get(a.dataId).values,[R,k,T,v]=l,{batchSize:O,filterDepth:D,filterHeight:F,filterWidth:P,inChannels:V,inDepth:z,inHeight:B,inWidth:W,outChannels:U,outDepth:H,outHeight:q,outWidth:j,strideDepth:X,strideHeight:K,strideWidth:J}=d,se=D-1-d.padInfo.front,ae=F-1-d.padInfo.top,re=P-1-d.padInfo.left;for(let ce=0;ce<O;++ce)for(let ue=0;ue<V;++ue)for(let ye=0;ye<z;++ye){const Ne=ye-se,De=Math.max(0,Math.ceil(Ne/X)),Ce=Math.min(H,(D+Ne)/X);for(let be=0;be<B;++be){const _e=be-ae,Re=Math.max(0,Math.ceil(_e/K)),sn=Math.min(q,(F+_e)/K);for(let qe=0;qe<W;++qe){const Nn=qe-re,Ct=Math.max(0,Math.ceil(Nn/J)),Xn=Math.min(j,(P+Nn)/J);let Pt=0;for(let rn=De;rn<Ce;++rn){const Cn=rn*X-Ne;for(let Sn=Re;Sn<sn;++Sn){const In=Sn*K-_e;for(let ar=Ct;ar<Xn;++ar){const yu=ar*J-Nn,xu=$*ce+w*rn+N*Sn+I*ar,jb=R*(D-1-Cn)+k*(F-1-In)+T*(P-1-yu)+v*ue;for(let ro=0;ro<U;++ro){const qb=x[xu+ro],Kb=E[jb+ro];Pt+=qb*Kb}}}}h[f*ce+g*ye+m*be+y*qe+ue]=Pt}}}return t.makeTensorInfo(p.shape,p.dtype,p.values)}const rB={kernelName:yi,backendName:"cpu",kernelFunc:sB};const aB=xe(Hr,n=>Math.cos(n)),oB={kernelName:Hr,backendName:"cpu",kernelFunc:aB};const iB=xe(jr,n=>Math.cosh(n)),cB={kernelName:jr,backendName:"cpu",kernelFunc:iB};function uB(n){const{inputs:e,backend:t,attrs:s}=n,{image:r,boxes:a,boxInd:o}=e,{cropSize:i,method:c,extrapolationValue:u}=s,[l,d,p,h]=r.shape,f=a.shape[0],[g,m]=i,y=ie([f,g,m,h],"float32"),x=t.data.get(a.dataId).values,$=t.data.get(o.dataId).values,w=t.data.get(r.dataId).values,N=ne(r.shape),I=ne(y.shape);for(let E=0;E<f;E++){const R=E*4,k=x[R],T=x[R+1],v=x[R+2],O=x[R+3],D=$[E];if(D>=l)continue;const F=g>1?(v-k)*(d-1)/(g-1):0,P=m>1?(O-T)*(p-1)/(m-1):0;for(let V=0;V<g;V++){const z=g>1?k*(d-1)+V*F:.5*(k+v)*(d-1);if(z<0||z>d-1){for(let B=0;B<m;B++)for(let W=0;W<h;W++){const U=W+B*I[2]+V*I[1]+E*I[0];y.values[U]=u}continue}if(c==="bilinear"){const B=Math.floor(z),W=Math.ceil(z),U=z-B;for(let H=0;H<m;H++){const q=m>1?T*(p-1)+H*P:.5*(T+O)*(p-1);if(q<0||q>p-1){for(let J=0;J<h;J++){const se=J+H*I[2]+V*I[1]+E*I[0];y.values[se]=u}continue}const j=Math.floor(q),X=Math.ceil(q),K=q-j;for(let J=0;J<h;J++){let se=J+j*N[2]+B*N[1]+D*N[0];const ae=w[se];se=J+X*N[2]+B*N[1]+D*N[0];const re=w[se];se=J+j*N[2]+W*N[1]+D*N[0];const ce=w[se];se=J+X*N[2]+W*N[1]+D*N[0];const ue=w[se],ye=ae+(re-ae)*K,Ne=ce+(ue-ce)*K;se=J+H*I[2]+V*I[1]+E*I[0],y.values[se]=ye+(Ne-ye)*U}}}else for(let B=0;B<m;++B){const W=m>1?T*(p-1)+B*P:.5*(T+O)*(p-1);if(W<0||W>p-1){for(let q=0;q<h;q++){const j=q+B*I[2]+V*I[1]+E*I[0];y.values[j]=u}continue}const U=Math.round(W),H=Math.round(z);for(let q=0;q<h;q++){const j=q+U*N[2]+H*N[1]+D*N[0],X=q+B*I[2]+V*I[1]+E*I[0];y.values[X]=w[j]}}}}return t.makeTensorInfo(y.shape,y.dtype,y.values)}const lB={kernelName:wi,backendName:"cpu",kernelFunc:uB};function dB(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,exclusive:o,reverse:i}=s;ee(r,"cumprod");const c=Le([a],r.shape.length);let u=r;c!=null&&(u=ft({inputs:{x:r},backend:t,attrs:{perm:c}}));const l=Ve(1,r.shape.length)[0];if(l!==u.shape.length-1)throw new Error(`backend.cumprod in CPU expects an inner-most axis=${u.shape.length-1} but got axis=${l}`);const d=pt(u.dtype,"int32"),p=Qo(M(u.shape),d),h=t.data.get(u.dataId).values,f=u.shape[u.shape.length-1],g=i?(y,x)=>y+f-x-1:(y,x)=>y+x;for(let y=0;y<h.length;y+=f)for(let x=0;x<f;x++){const $=g(y,x);if(x===0)p[$]=o?1:h[$];else{const w=g(y,x-1);p[$]=o?h[w]*p[w]:h[$]*p[w]}}const m=t.makeTensorInfo(u.shape,d,p);if(c!=null){const y=Ga(c),x=ft({inputs:{x:m},backend:t,attrs:{perm:y}});return t.disposeIntermediateTensorInfo(m),t.disposeIntermediateTensorInfo(u),x}return m}const pB={kernelName:xi,backendName:"cpu",kernelFunc:dB};function hB(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,exclusive:o,reverse:i}=s;ee(r,"cumsum");const c=Le([a],r.shape.length);let u=r;c!=null&&(u=ft({inputs:{x:r},backend:t,attrs:{perm:c}}));const l=Ve(1,r.shape.length)[0];if(l!==u.shape.length-1)throw new Error(`backend.cumsum in CPU expects an inner-most axis=${u.shape.length-1} but got axis=${l}`);const d=pt(u.dtype,"int32"),p=Ye(M(u.shape),d),h=t.data.get(u.dataId).values,f=u.shape[u.shape.length-1],g=i?(y,x)=>y+f-x-1:(y,x)=>y+x;for(let y=0;y<h.length;y+=f)for(let x=0;x<f;x++){const $=g(y,x);if(x===0)p[$]=o?0:h[$];else{const w=g(y,x-1);p[$]=o?h[w]+p[w]:h[$]+p[w]}}const m=t.makeTensorInfo(u.shape,d,p);if(c!=null){const y=Ga(c),x=ft({inputs:{x:m},backend:t,attrs:{perm:y}});return t.disposeIntermediateTensorInfo(m),t.disposeIntermediateTensorInfo(u),x}return m}const fB={kernelName:bi,backendName:"cpu",kernelFunc:hB};function mB(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,weights:a}=e,{size:o,binaryOutput:i}=s;if(r.shape.length===1){const c=t.data.get(r.dataId).values,u=t.data.get(a.dataId).values,l=gp(c,u,a.dtype,a.shape,o);return t.makeTensorInfo([o],a.dtype,l)}else if(r.shape.length===2){const c=t.bufferSync(r),u=t.bufferSync(a),l=nx(c,u,o,i);return t.makeTensorInfo(l.shape,a.dtype,l.values)}throw new Error(`Error in denseBincount: input must be at most rank 2, but got rank${r.shape.length}.`)}const gB={kernelName:$i,backendName:"cpu",kernelFunc:mB};function yB(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{blockSize:a,dataFormat:o}=s;S(o==="NHWC",()=>`Only NHWC dataFormat supported on CPU for depthToSpace. Got ${o}`);const i=r.shape[0],c=r.shape[1],u=r.shape[2],l=r.shape[3],d=c*a,p=u*a,h=l/(a*a),f=t.data.get(r.dataId).values,g=new Float32Array(i*d*p*h);let m=0;for(let y=0;y<i;++y)for(let x=0;x<d;++x){const $=Math.floor(x/a),w=x%a;for(let N=0;N<p;++N){const I=Math.floor(N/a),E=N%a,R=(w*a+E)*h;for(let k=0;k<h;++k){const v=k+R+l*(I+u*($+c*y));g[m++]=f[v]}}}return t.makeTensorInfo([i,d,p,h],r.dtype,g)}const xB={kernelName:vi,backendName:"cpu",kernelFunc:yB};function Pb(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,filter:a}=e,{strides:o,pad:i,dilations:c,dimRoundingMode:u}=s;ee([r,a],"depthwiseConv2DNative");const l=ne(r.shape),d=ne(a.shape);let p=c;p==null&&(p=[1,1]),S(st(o,p),()=>`Error in depthwiseConv2d: Either strides or dilations must be 1. Got strides ${o} and dilations '${p}'`);const h=je(r.shape,a.shape,o,p,i,u,!0),{filterHeight:f,filterWidth:g,dilationHeight:m,dilationWidth:y,padInfo:x}=h,$=x.left,w=x.top,N=h.outChannels/h.inChannels,I=new Me(h.outShape,r.dtype),E=t.data.get(r.dataId).values,R=t.data.get(a.dataId).values,k=I.values;for(let T=0;T<h.batchSize;++T){const v=T*l[0],O=T*I.strides[0];for(let D=0;D<h.outHeight;++D){const F=O+D*I.strides[1],P=D*h.strideHeight-w;for(let V=0;V<f;++V){const z=P+V*m;if(z<0||z>=h.inHeight)continue;const B=V*d[0],W=v+z*l[1];for(let U=0;U<h.outWidth;++U){const H=F+U*I.strides[2],q=U*h.strideWidth-$;for(let j=0;j<g;++j){const X=q+j*y;if(X<0||X>=h.inWidth)continue;const K=B+j*d[1],J=W+X*h.inChannels;let se=H,ae=K;for(let re=0;re<h.inChannels;++re){const ce=E[J+re];for(let ue=0;ue<N;++ue)k[se+ue]+=ce*R[ae+ue];se+=N,ae+=N}}}}}}return t.makeTensorInfo(I.shape,I.dtype,I.values)}const bB={kernelName:Ni,backendName:"cpu",kernelFunc:Pb};function wB(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,dy:a}=e,{strides:o,dilations:i,pad:c,dimRoundingMode:u,filterShape:l}=s;ee([r,a],"depthwiseConv2dNativeBackpropFilter");const d=je(r.shape,l,o,i,c,u,!0),{strideHeight:p,strideWidth:h,filterHeight:f,filterWidth:g}=d,m=new Me(d.filterShape,"float32"),y=d.padInfo.left,x=d.padInfo.top,$=d.outChannels/d.inChannels,w=t.data.get(r.dataId).values,N=new Me(r.shape,r.dtype,w),I=t.data.get(a.dataId).values,E=new Me(a.shape,a.dtype,I);for(let R=0;R<f;++R){const k=Math.max(0,Math.ceil((x-R)/p)),T=Math.min(d.outHeight,(d.inHeight+x-R)/p);for(let v=0;v<g;++v){const O=Math.max(0,Math.ceil((y-v)/h)),D=Math.min(d.outWidth,(d.inWidth+y-v)/h);for(let F=0;F<d.outChannels;++F){const P=Math.trunc(F/$),V=F%$;let z=0;for(let B=0;B<d.batchSize;++B)for(let W=k;W<T;++W){const U=R+W*p-x;for(let H=O;H<D;++H){const q=v+H*h-y;z+=N.get(B,U,q,P)*E.get(B,W,H,F)}}m.set(z,R,v,P,V)}}}return t.makeTensorInfo(m.shape,m.dtype,m.values)}const $B={kernelName:Ci,backendName:"cpu",kernelFunc:wB};function vB(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,filter:a}=e,{strides:o,dilations:i,pad:c,dimRoundingMode:u,inputShape:l}=s;ee([r,a],"depthwiseConv2DNativeBackpropInput");const d=ne(r.shape),p=ne(a.shape),h=je(l,a.shape,o,i,c,u,!0),f=new Me(h.inShape,"float32"),g=f.values,[m,y,x]=f.strides,$=t.data.get(r.dataId).values,[w,N,I]=d,E=t.data.get(a.dataId).values,[R,k,T]=p,{batchSize:v,filterHeight:O,filterWidth:D,inChannels:F,inHeight:P,inWidth:V,outChannels:z,outHeight:B,outWidth:W,strideHeight:U,strideWidth:H}=h,q=O-1-h.padInfo.top,j=D-1-h.padInfo.left,X=z/F;for(let K=0;K<v;++K)for(let J=0;J<F;++J)for(let se=0;se<P;++se){const ae=se-q,re=Math.max(0,Math.ceil(ae/U)),ce=Math.min(B,(O+ae)/U);for(let ue=0;ue<V;++ue){const ye=ue-j,Ne=Math.max(0,Math.ceil(ye/H)),De=Math.min(W,(D+ye)/H);let Ce=0;for(let be=re;be<ce;++be){const _e=be*U-ae;for(let Re=Ne;Re<De;++Re){const sn=Re*H-ye,qe=w*K+N*be+I*Re,Nn=R*(O-1-_e)+k*(D-1-sn)+T*J;for(let Ct=0;Ct<X;++Ct){const Xn=J*X+Ct,Pt=$[qe+Xn],rn=E[Nn+Ct];Ce+=Pt*rn}}}g[m*K+y*se+x*ue+J]=Ce}}return t.makeTensorInfo(f.shape,f.dtype,f.values)}const NB={kernelName:Si,backendName:"cpu",kernelFunc:vB};function CB(n){const{inputs:e,backend:t}=n,{x:s}=e,r=M(s.shape),a=t.data.get(s.dataId).values,o=ie([r,r],s.dtype),i=o.values;for(let u=0;u<a.length;u++)i[u*r+u]=a[u];const c=[...s.shape,...s.shape];return t.makeTensorInfo(c,o.dtype,o.values)}const SB={kernelName:Ii,backendName:"cpu",kernelFunc:CB};const IB={kernelName:Ti,backendName:"cpu",kernelFunc:({inputs:n,backend:e,attrs:t})=>{const{x:s,filter:r}=n,{strides:a,pad:o,dilations:i}=t,c=e,u=c.data.get(s.dataId).values,l=s.shape.length,d=c.data.get(r.dataId).values,p=r.shape.length,{batchSize:h,inHeight:f,inWidth:g,inChannels:m,outHeight:y,outWidth:x,padInfo:$,strideHeight:w,strideWidth:N,filterHeight:I,filterWidth:E,dilationHeight:R,dilationWidth:k,outShape:T}=Wa(s.shape,r.shape,a,o,"NHWC",i),v=M(T),O=T.length,D=Pe(s.dtype,v);for(let P=0;P<h;++P)for(let V=0;V<y;++V){const z=V*w-$.top;for(let B=0;B<x;++B){const W=B*N-$.left;for(let U=0;U<m;++U){let H=Number.MIN_SAFE_INTEGER;for(let j=0;j<I;++j){const X=z+j*R;if(X>=0&&X<f)for(let K=0;K<E;++K){const J=W+K*k;if(J>=0&&J<g){const se=Wt([P,X,J,U],l,ne(s.shape)),ae=Wt([j,K,U],p,ne(r.shape)),re=u[se]+d[ae];re>H&&(H=re)}}}const q=Wt([P,V,B,U],O,ne(T));D[q]=H}}}return{dataId:c.write(Wn(D,s.dtype),T,s.dtype),shape:T,dtype:s.dtype}}};const TB={kernelName:Pu,backendName:"cpu",kernelFunc:({inputs:n,backend:e,attrs:t})=>{const{x:s,filter:r,dy:a}=n,{strides:o,pad:i,dilations:c}=t,u=e,l=kt(s.shape,u.data.get(s.dataId).values),d=kt(r.shape,u.data.get(r.dataId).values),{batchSize:p,inHeight:h,inWidth:f,inChannels:g,outHeight:m,outWidth:y,padInfo:x,strideHeight:$,strideWidth:w,filterHeight:N,filterWidth:I,dilationHeight:E,dilationWidth:R,outShape:k}=Wa(s.shape,r.shape,o,i,"NHWC",c);S(a.rank===k.length,()=>`Error in ${Pu}, dy must have the same rank as output ${k.length}, but got ${a.rank}`);const T=kt(k,u.data.get(a.dataId).values),v=vl(r.shape,r.dtype);for(let D=0;D<p;++D)for(let F=0;F<m;++F){const P=F*$-x.top;for(let V=0;V<y;++V){const z=V*w-x.left;for(let B=0;B<g;++B){let W=Number.MIN_SAFE_INTEGER,U=0,H=0;for(let q=0;q<N;++q){const j=P+q*E;if(j>=0&&j<h)for(let X=0;X<I;++X){const K=z+X*R;if(K>=0&&K<f){const J=l[D][j][K][B]+d[q][X][B];J>W&&(W=J,U=q,H=X)}}}v[U][H][B]+=T[D][F][V][B]}}}return{dataId:u.write(Wn(v,s.dtype),r.shape,r.dtype),shape:r.shape,dtype:r.dtype}}};const kB={kernelName:Fu,backendName:"cpu",kernelFunc:({inputs:n,backend:e,attrs:t})=>{const{x:s,filter:r,dy:a}=n,{strides:o,pad:i,dilations:c}=t,u=e,l=kt(s.shape,u.data.get(s.dataId).values),d=kt(r.shape,u.data.get(r.dataId).values),{batchSize:p,inHeight:h,inWidth:f,inChannels:g,outHeight:m,outWidth:y,padInfo:x,strideHeight:$,strideWidth:w,filterHeight:N,filterWidth:I,dilationHeight:E,dilationWidth:R,outShape:k}=Wa(s.shape,r.shape,o,i,"NHWC",c);S(a.rank===k.length,()=>`Error in ${Fu}, dy must have the same rank as output ${k.length}, but got ${a.rank}`);const T=kt(k,u.data.get(a.dataId).values),v=vl(s.shape,s.dtype);for(let D=0;D<p;++D)for(let F=0;F<m;++F){const P=F*$-x.top;for(let V=0;V<y;++V){const z=V*w-x.left;for(let B=0;B<g;++B){let W=Number.MIN_SAFE_INTEGER,U=P<0?0:P,H=z<0?0:z;for(let q=0;q<N;++q){const j=P+q*E;if(j>=0&&j<h)for(let X=0;X<I;++X){const K=z+X*R;if(K>=0&&K<f){const J=l[D][j][K][B]+d[q][X][B];J>W&&(W=J,U=j,H=K)}}}v[D][U][H][B]+=T[D][F][V][B]}}}return{dataId:u.write(Wn(v,s.dtype),s.shape,s.dtype),shape:s.shape,dtype:s.dtype}}};function EB(n){const{inputs:e,backend:t,attrs:s}=n,{image:r}=e,{canvas:a,options:o}=s,{contextOptions:i,imageOptions:c}=o||{},u=c?.alpha||1,l=i?.contextType||"2d";if(l!=="2d")throw new Error(`Context type ${i.contextType} is not supported by the CPU backend.`);const d=a.getContext(l,i?.contextAttributes||{});if(d==null)throw new Error(`Could not get the context with ${l} type.`);const[p,h]=r.shape.slice(0,2),f=r.shape.length===2?1:r.shape[2],g=t.data.get(r.dataId).values,m=r.dtype==="float32"?255:1,y=new Uint8ClampedArray(h*p*4);for(let $=0;$<p*h;++$){const w=[0,0,0,255*u];for(let I=0;I<f;I++){const E=g[$*f+I];if(r.dtype==="float32"){if(E<0||E>1)throw new Error(`Tensor values for a float32 Tensor must be in the range [0 - 1] but encountered ${E}.`)}else if(r.dtype==="int32"&&(E<0||E>255))throw new Error(`Tensor values for a int32 Tensor must be in the range [0 - 255] but encountered ${E}.`);f===1?(w[0]=E*m,w[1]=E*m,w[2]=E*m):w[I]=E*m}const N=$*4;y[N+0]=Math.round(w[0]),y[N+1]=Math.round(w[1]),y[N+2]=Math.round(w[2]),y[N+3]=Math.round(w[3])}a.width=h,a.height=p;const x=new ImageData(y,h,p);return d.putImageData(x,0,0),r}const RB={kernelName:ki,backendName:"cpu",kernelFunc:EB};function so(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,keepDims:o}=s;ee(r,"sum");let i;r.dtype==="bool"?i=Mn({inputs:{x:r},backend:t,attrs:{dtype:"int32"}}):i=tn({inputs:{x:r},backend:t});const c=i.shape.length,u=fe(a,i.shape),l=Le(u,c);let d=u,p=i;l!=null&&(p=ft({inputs:{x:i},backend:t,attrs:{perm:l}}),d=Ve(d.length,c)),Je("sum",d,p.shape.length);const[h,f]=Ze(p.shape,d),g=pt(p.dtype,"int32");let m=Bo(t,h,g);const y=M(f),x=t.data.get(m.dataId).values,$=t.data.get(p.dataId).values;for(let w=0;w<x.length;++w){const N=w*y;let I=0;for(let E=0;E<y;++E)I+=$[N+E];x[w]=I}if(o){const w=We(m.shape,u),N=m;m=Ee({inputs:{x:m},backend:t,attrs:{shape:w}}),t.disposeIntermediateTensorInfo(N)}return t.disposeIntermediateTensorInfo(i),l!=null&&t.disposeIntermediateTensorInfo(p),m}const _B={kernelName:wc,backendName:"cpu",kernelFunc:so};function AB(n){const{inputs:e,backend:t,attrs:s}=n,{equation:r}=s,a=e,{allDims:o,summedDims:i,idDims:c}=rp(r,a.length);op(o.length,c,a);const{path:u,steps:l}=ip(i,c),d=l.length;let p=null,h=o.length;const f=[];for(let g=0;g<d;++g){for(const m of l[g]){const{permutationIndices:y,expandDims:x}=ap(h,c[m]);let $;cp(y)?$=a[m]:($=ft({inputs:{x:a[m]},backend:t,attrs:{perm:y}}),f.push($));const w=$.shape.slice();for(let N=0;N<x.length;++N)w.splice(x[N],0,1);we($.shape,w)||($=Ee({inputs:{x:$},backend:t,attrs:{shape:w}}),f.push($)),p===null?p=$:(p=du({inputs:{a:$,b:p},backend:t}),f.push(p))}g<d-1&&(u[g]>=0&&(p=so({inputs:{x:p},backend:t,attrs:{axis:u[g]-(o.length-h),keepDims:!1}}),f.push(p)),h--)}for(const g of f)g!==p&&t.disposeIntermediateTensorInfo(g);return p}const OB={kernelName:Ei,backendName:"cpu",kernelFunc:AB};function DB(n){const{inputs:e,backend:t}=n,{dy:s,y:r}=e;ee([s,r],"eluGrad");const a=new Float32Array(M(r.shape)),o=t.data.get(r.dataId).values,i=t.data.get(s.dataId).values;for(let c=0;c<o.length;++c){const u=o[c];u>=0?a[c]=i[c]:a[c]=i[c]*(u+1)}return t.makeTensorInfo(r.shape,"float32",a)}const FB={kernelName:kl,backendName:"cpu",kernelFunc:DB};const PB=Qd,LB=Zd,VB=Jd,BB=ep,MB=tp,WB=np,zB=xe(Xr,n=>{const e=Math.sign(n),t=Math.abs(n),s=1/(1+PB*t);return e*(1-((((WB*s+MB)*s+BB)*s+VB)*s+LB)*s*Math.exp(-t*t))}),UB={kernelName:Xr,backendName:"cpu",kernelFunc:zB};function Ho(n){const{inputs:e,backend:t,attrs:s}=n,{input:r}=e,{dim:a}=s,o=r.shape.length,i=r.shape.slice();let c=a;return a<0&&(S(-(o+1)<=a,()=>`Axis must be in the interval [${-(o+1)}, ${o}]`),c=o+a+1),i.splice(c,0,1),Ee({inputs:{x:r},backend:t,attrs:{shape:i}})}const GB={kernelName:Ri,backendName:"cpu",kernelFunc:Ho};const HB=Be((n,e)=>n/e),Tp=ze(qr,HB),al={kernelName:qr,backendName:"cpu",kernelFunc:Tp};function Lb(n,e,t){const s=n.shape,r=s[0],a=s[1],o=t.data.get(n.dataId),i=o.complexTensorInfos.real,c=o.complexTensorInfos.imag,u=[r,a],l=M(u),d=He("float32",l),p=He("float32",l);for(let m=0;m<r;m++){const y=gs({inputs:{x:i},backend:t,attrs:{begin:[m,0],size:[1,a]}}),x=gs({inputs:{x:c},backend:t,attrs:{begin:[m,0],size:[1,a]}}),$=wt({inputs:{real:y,imag:x},backend:t}),{real:w,imag:N}=jB($,e,t),I=mn(w,N);for(let E=0;E<a;E++){const R=sp(I,E);d[m*a+E]=R.real,p[m*a+E]=R.imag}t.disposeIntermediateTensorInfo(y),t.disposeIntermediateTensorInfo(x),t.disposeIntermediateTensorInfo($)}const h=t.makeTensorInfo(u,"float32",d),f=t.makeTensorInfo(u,"float32",p),g=wt({inputs:{real:h,imag:f},backend:t});return t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(f),g}function jB(n,e,t){const s=M(n.shape),r=t.data.get(n.dataId),a=t.data.get(r.complexTensorInfos.real.dataId).values,o=t.data.get(r.complexTensorInfos.imag.dataId).values;if(qB(s)){const i=ol(a,o,s,e,t),c=[n.shape[0],n.shape[1]];if(e){const u=t.makeTensorInfo(c,"float32",i.real),l=t.makeTensorInfo(c,"float32",i.imag),d=t.makeTensorInfo([],"float32",xn(s,"float32")),p=tn({inputs:{x:d},backend:t}),h=al.kernelFunc({inputs:{a:u,b:d},backend:t}),f=al.kernelFunc({inputs:{a:l,b:p},backend:t}),g=t.data.get(h.dataId).values,m=t.data.get(f.dataId).values;return t.disposeIntermediateTensorInfo(u),t.disposeIntermediateTensorInfo(l),t.disposeIntermediateTensorInfo(d),t.disposeIntermediateTensorInfo(p),t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(f),{real:g,imag:m}}return i}else{const i=mn(a,o),c=KB(i,s,e);return $y(c)}}function qB(n){return(n&n-1)===0}function ol(n,e,t,s,r){if(t===1)return{real:n,imag:e};const a=mn(n,e),o=t/2,i=vy(a),c=i.real,u=i.imag,l=[c.length],d=r.makeTensorInfo(l,"float32",c),p=r.makeTensorInfo(l,"float32",u),h=wt({inputs:{real:d,imag:p},backend:r}),f=Ny(a),g=f.real,m=f.imag,y=[g.length],x=r.makeTensorInfo(y,"float32",g),$=r.makeTensorInfo(y,"float32",m),w=wt({inputs:{real:x,imag:$},backend:r}),N=ol(c,u,o,s,r),I=N.real,E=N.imag,R=[I.length],k=r.makeTensorInfo(R,"float32",I),T=r.makeTensorInfo(R,"float32",E),v=wt({inputs:{real:k,imag:T},backend:r}),O=ol(g,m,o,s,r),D=O.real,F=O.imag,P=[D.length],V=r.makeTensorInfo(P,"float32",D),z=r.makeTensorInfo(P,"float32",F),B=wt({inputs:{real:V,imag:z},backend:r}),W=Sy(t,s),U=[W.real.length],H=r.makeTensorInfo(U,"float32",W.real),q=r.makeTensorInfo(U,"float32",W.imag),j=wt({inputs:{real:H,imag:q},backend:r}),X=du({inputs:{a:j,b:B},backend:r}),K=Gs({inputs:{a:v,b:X},backend:r}),J=wp({inputs:{a:v,b:X},backend:r}),se=ms({inputs:{input:K},backend:r}),ae=ms({inputs:{input:J},backend:r}),re=Hs({inputs:{input:K},backend:r}),ce=Hs({inputs:{input:J},backend:r}),ue=js({inputs:[se,ae],backend:r,attrs:{axis:0}}),ye=js({inputs:[re,ce],backend:r,attrs:{axis:0}}),Ne=r.data.get(ue.dataId).values,De=r.data.get(ye.dataId).values;return r.disposeIntermediateTensorInfo(d),r.disposeIntermediateTensorInfo(p),r.disposeIntermediateTensorInfo(h),r.disposeIntermediateTensorInfo(x),r.disposeIntermediateTensorInfo($),r.disposeIntermediateTensorInfo(w),r.disposeIntermediateTensorInfo(k),r.disposeIntermediateTensorInfo(T),r.disposeIntermediateTensorInfo(v),r.disposeIntermediateTensorInfo(V),r.disposeIntermediateTensorInfo(z),r.disposeIntermediateTensorInfo(B),r.disposeIntermediateTensorInfo(H),r.disposeIntermediateTensorInfo(q),r.disposeIntermediateTensorInfo(j),r.disposeIntermediateTensorInfo(X),r.disposeIntermediateTensorInfo(K),r.disposeIntermediateTensorInfo(J),r.disposeIntermediateTensorInfo(se),r.disposeIntermediateTensorInfo(re),r.disposeIntermediateTensorInfo(ae),r.disposeIntermediateTensorInfo(ce),r.disposeIntermediateTensorInfo(ue),r.disposeIntermediateTensorInfo(ye),{real:Ne,imag:De}}function KB(n,e,t){const s=new Float32Array(e*2);for(let r=0;r<e;r++){let a=0,o=0;for(let i=0;i<e;i++){const c=Iy(r*i,e,t),u=sp(n,i);a+=u.real*c.real-u.imag*c.imag,o+=u.real*c.imag+u.imag*c.real}t&&(a/=e,o/=e),Cy(s,a,o,r)}return s}function XB(n){const{inputs:e,backend:t}=n,{input:s}=e,r=M(s.shape),a=s.shape[s.shape.length-1],o=r/a,i=Ee({inputs:{x:s},backend:t,attrs:{shape:[o,a]}}),c=Lb(i,!1,t),u=Ee({inputs:{x:c},backend:t,attrs:{shape:s.shape}});return t.disposeIntermediateTensorInfo(i),t.disposeIntermediateTensorInfo(c),u}const YB={kernelName:_i,backendName:"cpu",kernelFunc:XB};function kp(n){const{backend:e,attrs:t}=n,{shape:s,value:r,dtype:a}=t,o=a||ws(r),i=Pe(o,M(s));return ZB(i,r,o),e.makeTensorInfo(s,o,i)}const QB={kernelName:Ai,backendName:"cpu",kernelFunc:kp};function ZB(n,e,t){n.fill(e)}const JB={kernelName:Oi,backendName:"cpu",kernelFunc:({inputs:n,attrs:e,backend:t})=>{const{image:s}=n,r=t,a=He(s.dtype,M(s.shape)),[o,i,c,u]=s.shape,l=r.data.get(s.dataId).values;for(let p=0;p<o;p++){const h=p*c*i*u;for(let f=0;f<i;f++){const g=f*(c*u);for(let m=0;m<c;m++){const y=m*u;for(let x=0;x<u;x++){const $=Math.round(c-m-1),w=h+g+y+x;let N=l[w];if($>=0&&$<c){const I=$*u,E=h+g+I+x;N=l[E]}a[w]=N}}}}return{dataId:r.write(a,s.shape,s.dtype),shape:s.shape,dtype:s.dtype}}};function eM(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,filter:a,bias:o,preluActivationWeights:i}=e,{strides:c,pad:u,dataFormat:l,dilations:d,dimRoundingMode:p,activation:h,leakyreluAlpha:f}=s;let g=Fb({inputs:{x:r,filter:a},backend:t,attrs:{strides:c,pad:u,dataFormat:l,dilations:d,dimRoundingMode:p}});if(o){const m=g;if(l==="NCHW"&&o.shape.length===1&&o.shape[0]!==1){const y=Ee({inputs:{x:o},backend:t,attrs:{shape:[o.shape[0],1,1]}});g=Gs({inputs:{a:g,b:y},backend:t}),t.disposeIntermediateTensorInfo(y)}else g=Gs({inputs:{a:g,b:o},backend:t});t.disposeIntermediateTensorInfo(m)}if(h){const m=g;if(l==="NCHW"&&h==="prelu"&&i.shape.length===1&&i.shape[0]!==1){const y=Ee({inputs:{x:i},backend:t,attrs:{shape:[i.shape[0],1,1]}});g=Go(t,g,h,y,f),t.disposeIntermediateTensorInfo(y)}else g=Go(t,g,h,i,f);t.disposeIntermediateTensorInfo(m)}return g}const tM={kernelName:gr,backendName:"cpu",kernelFunc:eM};function nM(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,filter:a,bias:o,preluActivationWeights:i}=e,{strides:c,pad:u,dataFormat:l,dilations:d,dimRoundingMode:p,activation:h,leakyreluAlpha:f}=s;let g=Pb({inputs:{x:r,filter:a},backend:t,attrs:{strides:c,pad:u,dataFormat:l,dilations:d,dimRoundingMode:p}});if(o){const m=g;g=Gs({inputs:{a:g,b:o},backend:t}),t.disposeIntermediateTensorInfo(m)}if(h){const m=g;g=Go(t,g,h,i,f),t.disposeIntermediateTensorInfo(m)}return g}const sM={kernelName:yr,backendName:"cpu",kernelFunc:nM};function rM(n){const{inputs:e,backend:t}=n,{params:s,indices:r}=e,a=M(s.shape),o=r.shape,i=o[o.length-1],[c,u,l,d]=cu(s,r);if(u===0)return t.makeTensorInfo(c,s.dtype,[]);const p=t.data.get(r.dataId).values,h=t.bufferSync(s),f=hx(p,h,s.dtype,u,i,l,d,s.shape,a);return t.makeTensorInfo(c,s.dtype,f.values)}const aM={kernelName:Pi,backendName:"cpu",kernelFunc:rM};function oM(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,indices:a}=e,{axis:o,batchDims:i}=s;ee([r,a],"gatherV2");const c=fe(o,r.shape)[0],u=t.data.get(a.dataId).values,l=r.shape[c];for(let w=0;w<u.length;++w){const N=u[w];S(N<=l-1&&N>=0,()=>`GatherV2: the index value ${N} is not in [0, ${l-1}]`)}let d=i;i==null&&(d=0);const p=M(a.shape),h=lp(r,a,c,d),f=Ee({inputs:{x:r},backend:t,attrs:{shape:[h.batchSize,h.outerSize,h.dimSize,h.sliceSize]}}),g=Ee({inputs:{x:a},backend:t,attrs:{shape:[h.batchSize,p/h.batchSize]}}),m=[h.batchSize,h.outerSize,p/h.batchSize,h.sliceSize],y=t.bufferSync(g),x=t.bufferSync(f),$=fx(x,y,m);return t.disposeIntermediateTensorInfo(f),t.disposeIntermediateTensorInfo(g),t.makeTensorInfo(h.outputShape,$.dtype,$.values)}const iM={kernelName:Fi,backendName:"cpu",kernelFunc:oM};function cM(n){const{inputs:e,backend:t}=n,{input:s}=e,r=M(s.shape),a=s.shape[s.shape.length-1],o=r/a,i=Ee({inputs:{x:s},backend:t,attrs:{shape:[o,a]}}),c=Lb(i,!0,t),u=Ee({inputs:{x:c},backend:t,attrs:{shape:s.shape}});return t.disposeIntermediateTensorInfo(i),t.disposeIntermediateTensorInfo(c),u}const uM={kernelName:Li,backendName:"cpu",kernelFunc:cM};const lM=xe(ra,n=>Number.isFinite(n)?1:0,"bool"),dM={kernelName:ra,backendName:"cpu",kernelFunc:lM};const pM=xe(aa,n=>Math.abs(n)===1/0?1:0,"bool"),hM={kernelName:aa,backendName:"cpu",kernelFunc:pM};const fM=xe(oa,n=>Number.isNaN(n)?1:0,"bool"),mM={kernelName:oa,backendName:"cpu",kernelFunc:fM};function gM(n){const{backend:e,attrs:t}=n,{start:s,stop:r,num:a}=t,o=bx(s,r,a);return e.makeTensorInfo([o.length],"float32",o)}const yM={kernelName:Mi,backendName:"cpu",kernelFunc:gM};const xM=xe(la,n=>Math.log1p(n)),bM={kernelName:la,backendName:"cpu",kernelFunc:xM};const wM=Be((n,e)=>n&&e),$M=ze(da,wM,null,"bool"),vM={kernelName:da,backendName:"cpu",kernelFunc:$M};const NM=xe(pa,n=>n?0:1,"bool"),CM={kernelName:pa,backendName:"cpu",kernelFunc:NM};const SM=Be((n,e)=>n||e),IM=ze(ha,SM,null,"bool"),TM={kernelName:ha,backendName:"cpu",kernelFunc:IM};function kM(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{depthRadius:a,bias:o,alpha:i,beta:c}=s;ee(r,"LRN");const u=r.shape[3],l=u-1,d=t.data.get(r.dataId).values,p=M(r.shape),h=new Float32Array(p);function f(g){const m=g%u;let y=g-m+Math.max(0,m-a);const x=g-m+Math.min(m+a,l);let $=0;for(;y<=x;y++){const w=d[y];$+=w*w}return $}for(let g=0;g<p;g++){const m=f(g),y=d[g]*Math.pow(o+i*m,-c);h[g]=y}return t.makeTensorInfo(r.shape,r.dtype,h)}const EM={kernelName:Wi,backendName:"cpu",kernelFunc:kM};function RM(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,y:a,dy:o}=e,{depthRadius:i,bias:c,alpha:u,beta:l}=s;ee(o,"LRNGrad");const d=M(o.shape),p=o.shape[3],h=t.data.get(o.dataId).values,f=t.data.get(r.dataId).values,g=t.data.get(a.dataId).values,m=new Float32Array(d),y=d;for(let x=0;x<y;x++){const $=x%p,w=x-$+Math.max(0,$-i),N=x-$+Math.min(p,$+i+1);let I=0;for(let E=w;E<N;E++)I+=Math.pow(f[E],2);I=u*I+c;for(let E=w;E<N;E++){let R=-2*u*l*f[E]*g[x]/I;x===E&&(R+=Math.pow(I,-l)),R*=h[x],m[E]+=R}}return t.makeTensorInfo(o.shape,r.dtype,m)}const _M={kernelName:El,backendName:"cpu",kernelFunc:RM};function Vb(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{reductionIndices:a,keepDims:o}=s,i=t;let c=r.shape;const u=c.length,l=fe(a,c);let d=l;const p=Le(d,u);let h=i.data.get(r.dataId).values;if(p!=null){const w=new Array(u);for(let N=0;N<w.length;N++)w[N]=c[p[N]];h=xp(h,c,r.dtype,p,w),d=Ve(d.length,u),c=w}ee(r,"max"),Je("max",d,u);const[f,g]=Ze(c,d),m=M(g),y=$x(h,m,f,r.dtype),x=i.write(y,f,r.dtype);let $=f;return o&&($=We(f,l)),{dataId:x,shape:$,dtype:r.dtype}}const AM={kernelName:zi,backendName:"cpu",kernelFunc:Vb};function OM(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e;ee(r,"maxPool");const{filterSize:a,strides:o,pad:i,dimRoundingMode:c}=s,u=1;S(st(o,u),()=>`Error in maxPool: Either strides or dilations must be 1. Got strides ${o} and dilations '${u}'`);const l=Ot(r.shape,a,o,u,i,c);let d;if(l.filterWidth===1&&l.filterHeight===1&&we(l.inShape,l.outShape))d=tn({inputs:{x:r},backend:t});else{const p=t.data.get(r.dataId).values,h=ne(r.shape),f=Ip(p,r.shape,r.dtype,h,l,"max");d=t.makeTensorInfo(l.outShape,r.dtype,f.values)}return d}const DM={kernelName:Ui,backendName:"cpu",kernelFunc:OM};function FM(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{filterSize:a,strides:o,pad:i,dimRoundingMode:c,dataFormat:u}=s;ee(r,"maxPool3d");const l=bn(r.shape,a,o,1,i,c,u),d=t.data.get(r.dataId).values,p=Db(d,r.shape,r.dtype,ne(r.shape),l,"max");return t.makeTensorInfo(p.shape,"float32",p.values)}const PM={kernelName:Gi,backendName:"cpu",kernelFunc:FM};function LM(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,input:a}=e,{filterSize:o,strides:i,pad:c,dimRoundingMode:u}=s;ee([r,a],"maxPool3DGrad");const l=bn(a.shape,o,i,1,c,u),d=t.bufferSync(a),p=SV(d,l),h=l.strideDepth,f=l.strideHeight,g=l.strideWidth,m=l.dilationDepth,y=l.dilationHeight,x=l.dilationWidth,$=l.effectiveFilterDepth,w=l.effectiveFilterHeight,N=l.effectiveFilterWidth,I=$-1-l.padInfo.front,E=N-1-l.padInfo.left,R=w-1-l.padInfo.top,k=ie(a.shape,"float32"),T=t.bufferSync(r);for(let v=0;v<l.batchSize;++v)for(let O=0;O<l.inChannels;++O)for(let D=0;D<l.inDepth;++D)for(let F=0;F<l.inHeight;++F)for(let P=0;P<l.inWidth;++P){const V=D-I,z=F-R,B=P-E;let W=0;for(let U=0;U<$;U+=m){const H=(V+U)/h;if(!(H<0||H>=l.outDepth||Math.floor(H)!==H))for(let q=0;q<w;q+=y){const j=(z+q)/f;if(!(j<0||j>=l.outHeight||Math.floor(j)!==j))for(let X=0;X<N;X+=x){const K=(B+X)/g;if(K<0||K>=l.outWidth||Math.floor(K)!==K)continue;const J=$*w*N-1-p.get(v,H,j,K,O),se=U*w*N+q*N+X,ae=J===se?1:0;if(ae===0)continue;const re=T.get(v,H,j,K,O);W+=re*ae}}}k.set(W,v,D,F,P,O)}return t.makeTensorInfo(k.shape,k.dtype,k.values)}const VM={kernelName:_l,backendName:"cpu",kernelFunc:LM};function BM(n){const{inputs:e,backend:t,attrs:s}=n,{dy:r,input:a,output:o}=e,i=a;ee([a,o],"maxPoolGrad");const{filterSize:c,strides:u,pad:l,dimRoundingMode:d}=s,p=Ot(i.shape,c,u,1,l,d),h=t.data.get(i.dataId).values,f=ie(p.outShape,i.dtype,Ob(h,i.shape,i.dtype,p).values),g=p.strideHeight,m=p.strideWidth,y=p.dilationHeight,x=p.dilationWidth,$=p.effectiveFilterHeight,w=p.effectiveFilterWidth,N=w-1-p.padInfo.left,I=$-1-p.padInfo.top,E=ie(i.shape,"float32"),R=t.data.get(r.dataId).values,k=ie(r.shape,"float32",R);for(let T=0;T<p.batchSize;++T)for(let v=0;v<p.inChannels;++v)for(let O=0;O<p.inHeight;++O)for(let D=0;D<p.inWidth;++D){const F=O-I,P=D-N;let V=0;for(let z=0;z<$;z+=y){const B=(F+z)/g;if(!(B<0||B>=p.outHeight||Math.floor(B)!==B))for(let W=0;W<w;W+=x){const U=(P+W)/m;if(U<0||U>=p.outWidth||Math.floor(U)!==U)continue;const H=$*w-1-f.get(T,B,U,v),q=z*w+W,j=H===q?1:0;if(j===0)continue;const X=k.get(T,B,U,v);V+=X*j}}E.set(V,T,O,D,v)}return t.makeTensorInfo(E.shape,E.dtype,E.values)}const MM={kernelName:Rl,backendName:"cpu",kernelFunc:BM};function WM(n,e,t,s,r){const a=ne(e),o=Ip(n,e,t,a,r,"max"),i=Ob(n,e,t,r,!0,s);return[o.values,i.values]}const zM={kernelName:Hi,backendName:"cpu",kernelFunc:({inputs:n,attrs:e,backend:t})=>{const{x:s}=n,{filterSize:r,strides:a,pad:o,includeBatchInIndex:i}=e,c=t;ee(s,"MaxPoolWithArgmax");const u=c.data.get(s.dataId).values,l=Ot(s.shape,r,a,[1,1],o),[d,p]=WM(u,s.shape,s.dtype,i,l),h=c.write(d,l.outShape,s.dtype),f=c.write(p,l.outShape,s.dtype);return[{dataId:h,shape:l.outShape,dtype:s.dtype},{dataId:f,shape:l.outShape,dtype:"int32"}]}};function UM(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,keepDims:o}=s,i=fe(a,r.shape),u=Ze(r.shape,i)[1],l=M(u),d=[],p=t.makeTensorInfo([],"float32",new Float32Array([l]));d.push(p);const h=Mn({inputs:{x:r},backend:t,attrs:{dtype:"float32"}});d.push(h);const f=Tp({inputs:{a:h,b:p},backend:t});d.push(f);const g=so({inputs:{x:f},backend:t,attrs:{axis:a,keepDims:o}});return d.forEach(m=>t.disposeIntermediateTensorInfo(m)),g}const GM={kernelName:ji,backendName:"cpu",kernelFunc:UM};function HM(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{axis:a,keepDims:o}=s;ee(r,"min");const i=fe(a,r.shape);let c=i;const u=Le(c,r.shape.length);let l=r;u!=null&&(l=ft({inputs:{x:r},backend:t,attrs:{perm:u}}),c=Ve(c.length,r.shape.length)),Je("min",c,l.shape.length);const[d,p]=Ze(l.shape,c),h=M(p),f=Ye(M(d),l.dtype),g=t.data.get(l.dataId).values;for(let y=0;y<f.length;++y){const x=y*h;let $=g[x];for(let w=0;w<h;++w){const N=g[x+w];(Number.isNaN(N)||N<$)&&($=N)}f[y]=$}u!=null&&t.disposeIntermediateTensorInfo(l);const m=t.makeTensorInfo(d,l.dtype,f);if(o){const y=We(d,i),x=Ee({inputs:{x:m},backend:t,attrs:{shape:y}});return t.disposeIntermediateTensorInfo(m),x}return m}const jM={kernelName:qi,backendName:"cpu",kernelFunc:HM};function qM(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{paddings:a,mode:o}=s;ee(r,"mirrorPad");const i=a.map(($,w)=>$[0]+r.shape[w]+$[1]),c=a.map($=>$[0]),u=a.map(($,w)=>$[0]+r.shape[w]),l=o==="reflect"?0:1,d=t.data.get(r.dataId).values,p=r.shape.length,h=ne(r.shape),f=M(i),g=i.length,m=ne(i),y=He(r.dtype,f);for(let $=0;$<f;$++){let w=$s($,g,m);for(let I=0;I<g;I++)w[I]<c[I]?w[I]=c[I]*2-w[I]-l:w[I]>=u[I]&&(w[I]=(u[I]-1)*2-w[I]+l);w=w.map((I,E)=>I-c[E]);const N=Wt(w,p,h);y[$]=d[N]}return{dataId:t.write(y,i,r.dtype),shape:i,dtype:r.dtype}}const KM={kernelName:Ki,backendName:"cpu",kernelFunc:qM};const XM=Be(((n,e)=>{const t=n%e;return n<0&&e<0||n>=0&&e>=0?t:(t+e)%e})),YM=ze(ga,XM),QM={kernelName:ga,backendName:"cpu",kernelFunc:YM};function Bb(n){const{inputs:e,backend:t,attrs:s}=n,{logits:r}=e,{dim:a}=s,o=r.shape.length;let i=a;if(i===-1&&(i=o-1),i!==o-1)throw Error(`Softmax along a non-last dimension is not yet supported. Logits was rank ${o} and dim was ${i}`);const c=fe([i],r.shape),u=Vb({inputs:{x:r},backend:t,attrs:{reductionIndices:c,keepDims:!1}}),l=We(u.shape,c),d=Ee({inputs:{x:u},backend:t,attrs:{shape:l}}),p=wp({inputs:{a:r,b:d},backend:t}),h=ux({inputs:{x:p},backend:t}),f=so({inputs:{x:h},backend:t,attrs:{axis:c,keepDims:!1}}),g=Ee({inputs:{x:f},backend:t,attrs:{shape:l}}),m=Tp({inputs:{a:h,b:g},backend:t});return t.disposeIntermediateTensorInfo(u),t.disposeIntermediateTensorInfo(d),t.disposeIntermediateTensorInfo(p),t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(f),t.disposeIntermediateTensorInfo(g),m}const ZM={kernelName:Nc,backendName:"cpu",kernelFunc:Bb};function JM(n){const{inputs:e,backend:t,attrs:s}=n,{logits:r}=e,{numSamples:a,seed:o,normalized:i}=s;ee(r,"multinomial");const c=i?r:Bb({inputs:{logits:r},backend:t,attrs:{dim:-1}}),u=c.shape[0],l=c.shape[1],d=t.data.get(c.dataId).values,p=[u,a],h=Ye(M(p),"int32");for(let f=0;f<u;++f){const g=f*l,m=new Float32Array(l-1);m[0]=d[g];for(let $=1;$<m.length;++$)m[$]=m[$-1]+d[g+$];const y=jc.alea(o.toString()),x=f*a;for(let $=0;$<a;++$){const w=y();h[x+$]=m.length;for(let N=0;N<m.length;N++)if(w<m[N]){h[x+$]=N;break}}}return i||t.disposeIntermediateTensorInfo(c),t.makeTensorInfo(p,"int32",h)}const e4={kernelName:Xi,backendName:"cpu",kernelFunc:JM};const t4=ru;function n4(n){const{inputs:e,backend:t,attrs:s}=n,{boxes:r,scores:a}=e,{maxOutputSize:o,iouThreshold:i,scoreThreshold:c}=s;ee(r,"NonMaxSuppression");const u=t.data.get(r.dataId).values,l=t.data.get(a.dataId).values,{selectedIndices:d}=t4(u,l,o,i,c);return t.makeTensorInfo([d.length],"int32",new Int32Array(d))}const s4={kernelName:Qi,backendName:"cpu",kernelFunc:n4};const r4=au;function a4(n){const{inputs:e,backend:t,attrs:s}=n,{boxes:r,scores:a}=e,{maxOutputSize:o,iouThreshold:i,scoreThreshold:c,padToMaxOutputSize:u}=s;ee(r,"NonMaxSuppressionPadded");const l=t.data.get(r.dataId).values,d=t.data.get(a.dataId).values,{selectedIndices:p,validOutputs:h}=r4(l,d,o,i,c,u);return[t.makeTensorInfo([p.length],"int32",new Int32Array(p)),t.makeTensorInfo([],"int32",new Int32Array([h]))]}const o4={kernelName:Zi,backendName:"cpu",kernelFunc:a4};const i4=ou;function c4(n){const{inputs:e,backend:t,attrs:s}=n,{boxes:r,scores:a}=e,{maxOutputSize:o,iouThreshold:i,scoreThreshold:c,softNmsSigma:u}=s;ee(r,"NonMaxSuppressionWithScore");const l=t.data.get(r.dataId).values,d=t.data.get(a.dataId).values,p=o,h=i,f=c,g=u,{selectedIndices:m,selectedScores:y}=i4(l,d,p,h,f,g);return[t.makeTensorInfo([m.length],"int32",new Int32Array(m)),t.makeTensorInfo([y.length],"float32",new Float32Array(y))]}const u4={kernelName:Ji,backendName:"cpu",kernelFunc:c4};function l4(n){const{inputs:e,backend:t,attrs:s}=n,{indices:r}=e,{dtype:a,depth:o,onValue:i,offValue:c}=s;ee(r,"oneHot");const u=M(r.shape),l=new Float32Array(u*o);l.fill(c);const d=t.data.get(r.dataId).values;for(let p=0;p<u;++p)d[p]>=0&&d[p]<o&&(l[p*o+d[p]]=i);return t.makeTensorInfo([...r.shape,o],a,l)}const d4={kernelName:tc,backendName:"cpu",kernelFunc:l4};function jo(n){const{inputs:e,backend:t}=n,{x:s}=e;if(s.dtype==="string")throw new Error("zerosLike is not supported for string tensors");if(s.dtype==="complex64"){const r=ms({inputs:{input:s},backend:t}),a=jo({inputs:{x:r},backend:t}),o=Hs({inputs:{input:s},backend:t}),i=jo({inputs:{x:o},backend:t}),c=wt({inputs:{real:a,imag:i},backend:t});return t.disposeIntermediateTensorInfo(r),t.disposeIntermediateTensorInfo(a),t.disposeIntermediateTensorInfo(o),t.disposeIntermediateTensorInfo(i),c}else return kp({backend:t,attrs:{shape:s.shape,value:0,dtype:s.dtype}})}const p4={kernelName:Vc,backendName:"cpu",kernelFunc:jo};function Mb(n){const{inputs:e,backend:t}=n,{x:s}=e;if(s.dtype==="string")throw new Error("onesLike is not supported for string tensors");if(s.dtype==="complex64"){const r=ms({inputs:{input:s},backend:t}),a=Mb({inputs:{x:r},backend:t}),o=Hs({inputs:{input:s},backend:t}),i=jo({inputs:{x:o},backend:t}),c=wt({inputs:{real:a,imag:i},backend:t});return t.disposeIntermediateTensorInfo(r),t.disposeIntermediateTensorInfo(a),t.disposeIntermediateTensorInfo(o),t.disposeIntermediateTensorInfo(i),c}else return kp({backend:t,attrs:{shape:s.shape,value:1,dtype:s.dtype}})}const h4={kernelName:ec,backendName:"cpu",kernelFunc:Mb};function Wb(n){const{inputs:e,backend:t,attrs:s}=n,{axis:r}=s;if(e.length===1)return Ho({inputs:{input:e[0]},backend:t,attrs:{dim:r}});const a=e[0].shape,o=e[0].dtype;e.forEach(l=>{Qe(a,l.shape,"All tensors passed to stack must have matching shapes"),S(o===l.dtype,()=>"All tensors passed to stack must have matching dtypes")});const i=[],c=e.map(l=>{const d=Ho({inputs:{input:l},backend:t,attrs:{dim:r}});return i.push(d),d}),u=js({inputs:c,backend:t,attrs:{axis:r}});return i.forEach(l=>t.disposeIntermediateTensorInfo(l)),u}const f4={kernelName:nc,backendName:"cpu",kernelFunc:Wb};function m4(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{paddings:a,constantValue:o}=s;ee(r,"pad");const i=a.map((x,$)=>x[0]+r.shape[$]+x[1]),c=a.map(x=>x[0]),u=t.data.get(r.dataId).values,l=M(r.shape),d=r.shape.length,p=ne(r.shape),h=M(i),f=i.length,g=ne(i),m=He(r.dtype,h);o!==0&&m.fill(o);for(let x=0;x<l;x++){const w=$s(x,d,p).map((I,E)=>I+c[E]),N=Wt(w,f,g);m[N]=u[x]}return{dataId:t.write(m,i,r.dtype),shape:i,dtype:r.dtype}}const zb={kernelName:sc,backendName:"cpu",kernelFunc:m4};const g4=Be((n,e)=>Math.pow(n,e)),y4=ze(ba,g4),x4={kernelName:ba,backendName:"cpu",kernelFunc:y4};function b4(n){const{inputs:e,backend:t,attrs:s}=n,{paramsNestedSplits:r,paramsDenseValues:a,indices:o}=e,{outputRaggedRank:i}=s,c=r.map(y=>t.data.get(y.dataId).values),u=r.map(y=>y.shape),l=t.data.get(a.dataId).values,d=t.data.get(o.dataId).values,[p,h,f]=Tx(c,u,l,a.shape,a.dtype,d,o.shape),g=p.map(y=>t.makeTensorInfo([y.length],"int32",y)),m=t.makeTensorInfo(f,a.dtype,h);return g.concat([m])}const w4={kernelName:oc,backendName:"cpu",kernelFunc:b4};function $4(n){const{inputs:e,backend:t}=n,{starts:s,limits:r,deltas:a}=e,o=t.data.get(s.dataId).values,i=t.data.get(r.dataId).values,c=t.data.get(a.dataId).values,[u,l]=kx(o,s.shape,s.dtype,i,r.shape,c,a.shape),d=t.makeTensorInfo([u.length],"int32",u),p=t.makeTensorInfo([l.length],s.dtype,l);return[d,p]}const v4={kernelName:ic,backendName:"cpu",kernelFunc:$4};function N4(n){const{inputs:e,backend:t,attrs:s}=n,{shape:r,values:a,defaultValue:o,rowPartitionTensors:i}=e,{rowPartitionTypes:c}=s,u=t.data.get(r.dataId).values,l=t.data.get(a.dataId).values,d=t.data.get(o.dataId).values,p=i.map(m=>t.data.get(m.dataId).values),h=i.map(m=>m.shape),[f,g]=Ex(u,r.shape,l,a.shape,a.dtype,d,o.shape,p,h,c);return t.makeTensorInfo(f,a.dtype,g)}const C4={kernelName:cc,backendName:"cpu",kernelFunc:N4};function S4(n){const{backend:e,attrs:t}=n,{start:s,stop:r,dtype:a,step:o}=t,i=Rx(s,r,o,a);return e.makeTensorInfo([i.length],a,i)}const I4={kernelName:uc,backendName:"cpu",kernelFunc:S4};const T4=xe(wa,n=>1/n),k4={kernelName:wa,backendName:"cpu",kernelFunc:T4};function E4(n){const{inputs:e,backend:t,attrs:s}=n,{images:r}=e,{alignCorners:a,halfPixelCenters:o,size:i}=s;ee(r,"resizeBilinear");const c=ne(r.shape),[u,l]=i,[d,p,h,f]=r.shape,g=t.data.get(r.dataId).values,m=new Float32Array(M([d,u,l,f])),y=[a&&u>1?p-1:p,a&&l>1?h-1:h],x=[a&&u>1?u-1:u,a&&l>1?l-1:l];let $=0;const w=y[0]/x[0],N=y[1]/x[1];for(let I=0;I<d;I++)for(let E=0;E<u;E++){let R;o?R=w*(E+.5)-.5:R=w*E;const k=Math.max(0,Math.floor(R)),T=R-k,v=Math.min(p-1,Math.ceil(R)),O=I*c[0]+k*c[1],D=I*c[0]+v*c[1];for(let F=0;F<l;F++){let P;o?P=N*(F+.5)-.5:P=N*F;const V=Math.max(0,Math.floor(P)),z=P-V,B=Math.min(h-1,Math.ceil(P)),W=O+V*c[2],U=D+V*c[2],H=O+B*c[2],q=D+B*c[2];for(let j=0;j<f;j++){const X=g[W+j],K=g[U+j],J=g[H+j],se=g[q+j],ae=X+(J-X)*z,re=K+(se-K)*z,ce=ae+(re-ae)*T;m[$++]=ce}}}return t.makeTensorInfo([d,u,l,f],"float32",m)}const R4={kernelName:hc,backendName:"cpu",kernelFunc:E4};function _4(n){const{inputs:e,backend:t,attrs:s}=n,{images:r,dy:a}=e,{alignCorners:o}=s;ee([a,r],"resizeBilinearGrad");const i=ne(r.shape),[c,u,l,d]=r.shape,[,p,h]=a.shape,f=new Float32Array(c*u*l*d),g=[o&&p>1?u-1:u,o&&h>1?l-1:l],m=[o&&p>1?p-1:p,o&&h>1?h-1:h],y=g[0]/m[0],x=g[1]/m[1],$=t.data.get(a.dataId).values;let w=0;for(let N=0;N<c;N++){const I=N*i[0];for(let E=0;E<p;E++){const R=E*y,k=Math.floor(R),T=Math.min(Math.ceil(R),u-1),v=I+k*i[1],O=I+T*i[1],D=R-k,F=1-D;for(let P=0;P<h;P++){const V=P*x,z=Math.floor(V),B=Math.min(Math.ceil(V),l-1),W=V-z,U=1-W,H=v+z*i[2],q=v+B*i[2],j=O+z*i[2],X=O+B*i[2],K=F*U,J=F*W,se=D*U,ae=D*W;for(let re=0;re<d;re++){const ce=$[w++];f[H+re]+=ce*K,f[q+re]+=ce*J,f[j+re]+=ce*se,f[X+re]+=ce*ae}}}}return t.makeTensorInfo([c,l,u,d],"float32",f)}const A4={kernelName:Ol,backendName:"cpu",kernelFunc:_4};function O4(n){const{inputs:e,backend:t,attrs:s}=n,{images:r}=e,{alignCorners:a,halfPixelCenters:o,size:i}=s;ee(r,"resizeNearestNeighbor");const c=ne(r.shape),[u,l]=i,[d,p,h,f]=r.shape,g=t.data.get(r.dataId).values,m=new Float32Array(d*u*l*f),y=[a&&u>1?p-1:p,a&&l>1?h-1:h],x=[a&&u>1?u-1:u,a&&l>1?l-1:l],$=y[0]/x[0],w=y[1]/x[1];let N=0;for(let I=0;I<d;I++){const E=I*c[0];for(let R=0;R<u;R++){const k=o?$*(R+.5):$*R;let T=Math.min(p-1,a?Math.round(k):Math.floor(k));o&&(T=Math.max(0,T));const v=E+T*c[1];for(let O=0;O<l;O++){const D=o?w*(O+.5):w*O;let F=Math.min(h-1,a?Math.round(D):Math.floor(D));o&&(F=Math.max(0,F));const P=v+F*c[2];for(let V=0;V<f;V++){const z=g[P+V];m[N++]=z}}}}return t.makeTensorInfo([d,u,l,f],r.dtype,m)}const D4={kernelName:pc,backendName:"cpu",kernelFunc:O4};function F4(n){const{inputs:e,backend:t,attrs:s}=n,{images:r,dy:a}=e,{alignCorners:o}=s;ee([a,r],"resizeNearestNeighborGrad");const i=ne(r.shape),c=ne(a.shape),[u,l,d,p]=r.shape,[,h,f]=a.shape,g=new Float32Array(u*l*d*p),m=t.data.get(a.dataId).values,y=[o&&h>1?l-1:l,o&&f>1?d-1:d],x=[o&&h>1?h-1:h,o&&f>1?f-1:f],$=y[0]/x[0],w=y[1]/x[1],N=1/$,I=1/w,E=Math.ceil(N)*2+2,R=Math.ceil(I)*2+2;for(let k=0;k<u;k++){const T=k*i[0];for(let v=0;v<l;v++){const O=T+v*i[1],D=Math.floor(v*N),F=Math.floor(D-E/2);for(let P=0;P<d;P++){const V=O+P*i[2],z=Math.floor(P*I),B=Math.floor(z-R/2);for(let W=0;W<p;W++){let U=0;for(let H=0;H<E;H++){const q=H+F;if(q<0||q>=h)continue;const j=T+q*c[1],X=q*$,K=Math.min(l-1,o?Math.round(X):Math.floor(X));if(v===K)for(let J=0;J<R;J++){const se=J+B;if(se<0||se>=f)continue;const ae=j+se*c[2],re=se*w,ce=Math.min(d-1,o?Math.round(re):Math.floor(re));P===ce&&(U+=m[ae+W])}}g[V+W]=U}}}}return t.makeTensorInfo(r.shape,r.dtype,g)}const P4={kernelName:Al,backendName:"cpu",kernelFunc:F4};function L4(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{dims:a}=s;ee(r,"reverse");const o=r.shape.length,i=fe(a,r.shape);if(o===0)return tn({inputs:{x:r},backend:t});const c=new Me(r.shape,r.dtype),u=t.bufferSync(r);for(let l=0;l<c.size;l++){const d=c.indexToLoc(l),p=d.slice();i.forEach(h=>p[h]=r.shape[h]-1-p[h]),c.set(u.get(...p),...d)}return t.makeTensorInfo(c.shape,c.dtype,c.values)}const V4={kernelName:fc,backendName:"cpu",kernelFunc:L4};const B4={kernelName:Bc,backendName:"cpu",kernelFunc:({inputs:n,attrs:e,backend:t})=>{const{image:s}=n,{radians:r,fillValue:a,center:o}=e,i=t,c=He(s.dtype,M(s.shape)),[u,l,d,p]=s.shape,[h,f]=jd(o,l,d),g=255,m=Math.sin(r),y=Math.cos(r),x=i.data.get(s.dataId).values;for(let w=0;w<u;w++){const N=w*d*l*p;for(let I=0;I<l;I++){const E=I*(d*p);for(let R=0;R<d;R++){const k=R*p;for(let T=0;T<p;T++){const v=[u,I,R,T],O=v[2],D=v[1];let F=(O-h)*y-(D-f)*m,P=(O-h)*m+(D-f)*y;F=Math.round(F+h),P=Math.round(P+f);let V=a;if(typeof a!="number"&&(T===3?V=g:V=a[T]),F>=0&&F<d&&P>=0&&P<l){const B=P*(d*p),W=F*p,U=N+B+W+T;V=x[U]}const z=N+E+k+T;c[z]=V}}}}return{dataId:i.write(c,s.shape,s.dtype),shape:s.shape,dtype:s.dtype}}};const M4=xe(Na,n=>{const e=Math.floor(n);return n-e<.5?Math.floor(n):n-e>.5?Math.ceil(n):e%2===0?e:e+1}),W4={kernelName:Na,backendName:"cpu",kernelFunc:M4};function z4(n){const{inputs:e,backend:t,attrs:s}=n,{indices:r,updates:a}=e,{shape:o}=s,{sliceRank:i,numUpdates:c,sliceSize:u,strides:l,outputSize:d}=Gn(a,r,o),p=!0,h=t.bufferSync(r),f=t.bufferSync(a),g=rs(h,f,o,d,u,c,i,l,0,p);return t.makeTensorInfo(o,g.dtype,g.values)}const U4={kernelName:mc,backendName:"cpu",kernelFunc:z4};function G4(n,e){let t=0,s=n.length,r=0;for(;t<s;)r=Math.floor((t+s)/2),n[r]<e?t=r+1:s=r;return s}function H4(n,e){let t=0,s=n.length,r=0;for(;t<s;)r=Math.floor((t+s)/2),n[r]<=e?t=r+1:s=r;return s}function j4(n,e,t,s,r,a){const o=Pe("int32",t*r);for(let i=0;i<t;++i){const c=n.slice(i*s,(i+1)*s),u=i*r;for(let l=0;l<r;++l)o[u+l]=a==="left"?G4(c,e[l+u]):H4(c,e[l+u])}return o}function q4(n){const{inputs:e,backend:t,attrs:s}=n,{sortedSequence:r,values:a}=e,{side:o}=s,i=t.data.get(r.dataId).values,c=t.data.get(a.dataId).values,u=j4(i,c,r.shape[0],r.shape[1],a.shape[1],o);return t.makeTensorInfo(a.shape,"int32",u)}const K4={kernelName:yc,backendName:"cpu",kernelFunc:q4};function X4(n){const{inputs:e,backend:t}=n,{condition:s,t:r,e:a}=e;ee([s,r,a],"select");const o=s.shape.length,i=t.data.get(s.dataId).values,c=t.data.get(r.dataId).values,u=t.data.get(a.dataId).values,l=pt(r.dtype,a.dtype),d=Ye(M(r.shape),l);let p=0;const h=o===0||o>1||r.shape.length===1?1:M(r.shape.slice(1));for(let f=0;f<i.length;f++)for(let g=0;g<h;g++)i[f]===1?d[p++]=c[f]:d[p++]=u[f];return t.makeTensorInfo(r.shape,l,d)}const Y4={kernelName:xc,backendName:"cpu",kernelFunc:X4};const Q4=Xd,Z4=Yd,J4=xe(Sa,n=>n>=0?Z4*n:Q4*(Math.exp(n)-1)),eW={kernelName:Sa,backendName:"cpu",kernelFunc:J4};const tW=xe(ka,n=>n<0?-1:n>0?1:0),nW={kernelName:ka,backendName:"cpu",kernelFunc:tW};const sW=xe(Ia,n=>Math.sin(n)),rW={kernelName:Ia,backendName:"cpu",kernelFunc:sW};const aW=xe(Ta,n=>Math.sinh(n)),oW={kernelName:Ta,backendName:"cpu",kernelFunc:aW};const iW=11920928955078125e-23,Dh=Math.log(iW)+2,cW=xe(Ra,n=>{const e=n>-Dh,t=n<Dh,s=Math.exp(n);let r;return t?r=s:e?r=n:r=Math.log(1+s),r}),uW={kernelName:Ra,backendName:"cpu",kernelFunc:cW};function lW(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{blockShape:a,paddings:o}=s;ee([r],"spaceToBatchND");const i=M(a),c=[[0,0]];c.push(...o);for(let I=1+a.length;I<r.shape.length;++I)c.push([0,0]);const u=zb.kernelFunc({inputs:{x:r},backend:t,attrs:{paddings:c,constantValue:0}}),l=Xa(u.shape,a,i,!1),d=Ya(l.length,a.length,!1),p=Qa(u.shape,a,i,!1),g=Ee({inputs:{x:u},backend:t,attrs:{shape:l}}),x=ft({inputs:{x:g},backend:t,attrs:{perm:d}}),N=Ee({inputs:{x},backend:t,attrs:{shape:p}});return t.disposeIntermediateTensorInfo(u),t.disposeIntermediateTensorInfo(g),t.disposeIntermediateTensorInfo(x),N}const dW={kernelName:$c,backendName:"cpu",kernelFunc:lW};function pW(n){const{inputs:e,backend:t}=n,{indices:s,values:r,denseShape:a,defaultValue:o}=e;if(a.shape.length!==1)throw new Error(`Dense shape must be a vector, saw:
        ${a.shape}`);if(s.shape.length!==2)throw new Error(`Indices must be a matrix, saw:
        ${s.shape}`);if(r.shape.length!==1)throw new Error(`Values must be a vector, saw:
        ${r.shape}`);if(o.shape.length!==0)throw new Error(`Default value must be a scalar, saw:
        ${o.shape}`);const i=t.data.get(s.dataId).values,c=t.data.get(r.dataId).values,u=t.data.get(a.dataId).values,l=t.data.get(o.dataId).values[0],[d,p,h,f,g]=Dx(i,s.shape,s.dtype,c,r.dtype,u,l);return[t.makeTensorInfo(p,s.dtype,d),t.makeTensorInfo([p[0]],r.dtype,h),t.makeTensorInfo([f.length],"bool",new Uint8Array(f.map(m=>Number(m)))),t.makeTensorInfo([g.length],s.dtype,new Int32Array(g))]}const hW={kernelName:Cc,backendName:"cpu",kernelFunc:pW};function fW(n){const{inputs:e,backend:t}=n,{inputIndices:s,inputShape:r,newShape:a}=e;if(s.shape.length!==2)throw new Error(`Input indices should be a matrix but received shape
        ${s.shape}`);if(r.shape.length!==1)throw new Error(`Input shape should be a vector but received shape
        ${r.shape}`);if(a.shape.length!==1)throw new Error(`Target shape should be a vector but received shape ${a.shape}`);const o=Array.from(t.data.get(r.dataId).values),i=t.data.get(s.dataId).values,c=Array.from(t.data.get(a.dataId).values),[u,l,d]=Fx(i,s.shape,s.dtype,o,c);return[t.makeTensorInfo(l,s.dtype,u),t.makeTensorInfo([d.length],a.dtype,new Int32Array(d))]}const mW={kernelName:Sc,backendName:"cpu",kernelFunc:fW};function gW(n){const{inputs:e,backend:t}=n,{data:s,indices:r,segmentIds:a}=e;if(s.shape.length<1)throw new Error("Data should be at least 1 dimensional but received scalar");if(r.shape.length!==1)throw new Error(`Indices should be a vector but received shape
          ${r.shape}`);if(a.shape.length!==1)throw new Error(`Segment ids should be a vector but received shape
          ${a.shape}`);if(r.shape[0]!==a.shape[0])throw new Error("segmentIds and indices should have same size.");const o=t.data.get(s.dataId).values,i=t.data.get(r.dataId).values,c=t.data.get(a.dataId).values,[u,l]=bp(o,s.shape,s.dtype,i,c,!0);return t.makeTensorInfo(l,s.dtype,u)}const yW={kernelName:Ic,backendName:"cpu",kernelFunc:gW};function xW(n){const{inputs:e,backend:t}=n,{data:s,indices:r,segmentIds:a}=e;if(s.shape.length<1)throw new Error("Data should be at least 1 dimensional but received scalar");if(r.shape.length!==1)throw new Error(`Indices should be a vector but received shape
         ${r.shape}`);if(a.shape.length!==1)throw new Error(`Segment ids should be a vector but received shape
         ${a.shape}`);if(r.shape[0]!==a.shape[0])throw new Error("segmentIds and indices should have same size.");const o=t.data.get(s.dataId).values,i=t.data.get(r.dataId).values,c=t.data.get(a.dataId).values,[u,l]=bp(o,s.shape,s.dtype,i,c);return t.makeTensorInfo(l,s.dtype,u)}const bW={kernelName:Tc,backendName:"cpu",kernelFunc:xW};function wW(n){const{inputs:e,backend:t,attrs:s}=n,{sparseIndices:r,sparseValues:a,defaultValue:o}=e,{outputShape:i}=s,{sliceRank:c,numUpdates:u,sliceSize:l,strides:d,outputSize:p}=Gn(a,r,i),h=!1,f=t.bufferSync(r);let g;switch(a.dtype){case"bool":{const m=t.bufferSync(a),y=!!t.data.get(o.dataId).values[0];g=rs(f,m,i,p,l,u,c,d,y,h);break}case"float32":{const m=t.bufferSync(a),y=t.data.get(o.dataId).values[0];g=rs(f,m,i,p,l,u,c,d,y,h);break}case"int32":{const m=t.bufferSync(a),y=t.data.get(o.dataId).values[0];g=rs(f,m,i,p,l,u,c,d,y,h);break}case"string":{const m=t.bufferSync(a),y=hn(t.data.get(o.dataId).values[0]);g=rs(f,m,i,p,l,u,c,d,y,h);break}default:throw new Error(`Unsupported type ${a.dtype}`)}return t.makeTensorInfo(i,g.dtype,g.values)}const $W={kernelName:kc,backendName:"cpu",kernelFunc:wW};function vW(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{numOrSizeSplits:a,axis:o}=s,i=fe(o,r.shape)[0],c=up(r,a,i),u=new Array(r.shape.length).fill(0),l=r.shape.slice();return c.map(d=>{const p=[...l];p[i]=d;const h=gs({inputs:{x:r},backend:t,attrs:{begin:u,size:p}});return u[i]+=d,h})}const NW={kernelName:vc,backendName:"cpu",kernelFunc:vW};const CW={kernelName:Dl,backendName:"cpu",kernelFunc:({inputs:n,backend:e})=>{const{x:t}=n,s=e;ee(t,"square");const r=s.data.get(t.dataId).values,a=new Float32Array(r.length);for(let i=0;i<r.length;++i){const c=r[i];a[i]=c*c}return{dataId:s.write(a,t.shape,t.dtype),shape:t.shape,dtype:t.dtype}}};const SW=xe(Va,(n,e)=>{const t=e;return isNaN(n)?NaN:n>0?1:t.alpha}),IW={kernelName:Va,backendName:"cpu",kernelFunc:SW};function TW(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{begin:a,end:o,strides:i,beginMask:c,endMask:u,ellipsisMask:l,newAxisMask:d,shrinkAxisMask:p}=s;ee(r,"stridedSlice");const{finalShapeSparse:h,finalShape:f,isIdentity:g,sliceDim0:m,isSimpleSlice:y,begin:x,end:$,strides:w}=Ud(r.shape,a,o,i,c,u,l,d,p);let N;if(g)N=Ee({inputs:{x:r},backend:t,attrs:{shape:f}});else if(m||y){S(r.shape.length>=1,()=>`Input must have rank at least 1, got: ${r.shape.length}`);const I=Bd(x,$,w),E=gs({inputs:{x:r},backend:t,attrs:{begin:x,size:I}});N=Ee({inputs:{x:E},backend:t,attrs:{shape:f}}),t.disposeIntermediateTensorInfo(E)}else{const I=t.bufferSync(r),E=Vx(h,I,w,x);N=t.makeTensorInfo(f,E.dtype,E.values)}return N}const kW={kernelName:Ec,backendName:"cpu",kernelFunc:TW};function EW(n){const{inputs:e,backend:t,attrs:s}=n,{separator:r,nGramWidths:a,leftPad:o,rightPad:i,padWidth:c,preserveShortSequences:u}=s,{data:l,dataSplits:d}=e,p=t.data.get(l.dataId).values,h=t.data.get(d.dataId).values,[f,g]=Bx(p,h,r,a,o,i,c,u);return[t.makeTensorInfo([f.length],"string",f),t.makeTensorInfo(d.shape,"int32",g)]}const RW={kernelName:Rc,backendName:"cpu",kernelFunc:EW};function _W(n){const{inputs:e,backend:t,attrs:s}=n,{skipEmpty:r}=s,{input:a,delimiter:o}=e;if(a.dtype!=="string")throw new Error("Input must be of datatype string");if(a.shape.length!==1)throw new Error(`Input must be a vector, got shape: ${a.shape}`);if(o.shape.length!==0)throw new Error(`Delimiter must be a scalar, got shape: ${o.shape}`);const i=t.data.get(a.dataId).values,c=t.data.get(o.dataId).values[0],[u,l,d]=Mx(i,c,r),p=l.length;return[t.makeTensorInfo([p,2],"int32",u),t.makeTensorInfo([p],"string",l),t.makeTensorInfo([2],"int32",new Int32Array(d))]}const AW={kernelName:_c,backendName:"cpu",kernelFunc:_W};function OW(n){const{inputs:e,backend:t,attrs:s}=n,{numBuckets:r}=s,{input:a}=e;if(a.dtype!=="string")throw new Error("Input must be of datatype string");if(r<=0)throw new Error("Number of buckets must be at least 1");const o=t.data.get(a.dataId).values,i=Wx(o,r);return t.makeTensorInfo(a.shape,"int32",i)}const DW={kernelName:Ac,backendName:"cpu",kernelFunc:OW};const FW=xe(Fa,n=>Math.tan(n)),PW={kernelName:Fa,backendName:"cpu",kernelFunc:FW};const LW=xe(Pa,n=>Math.tanh(n)),VW={kernelName:Pa,backendName:"cpu",kernelFunc:LW};function BW(n){const{inputs:e,backend:t}=n,{tensor:s,indices:r,updates:a}=e,{sliceRank:o,numUpdates:i,sliceSize:c,strides:u,outputSize:l}=Gn(a,r,s.shape),d=!1,p=t.bufferSync(r),h=t.bufferSync(a),f=t.bufferSync(s),g=rs(p,h,s.shape,l,c,i,o,u,f,d);return t.makeTensorInfo(s.shape,g.dtype,g.values)}const MW={kernelName:gc,backendName:"cpu",kernelFunc:BW};function WW(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{reps:a}=s;ee(r,"tile");const o=Ux(t.bufferSync(r),a);return t.makeTensorInfo(o.shape,o.dtype,o.values)}const zW={kernelName:La,backendName:"cpu",kernelFunc:WW};function UW(n){const{inputs:e,backend:t,attrs:s}=n,{x:r}=e,{k:a,sorted:o}=s;ee(r,"topk");const i=t.data.get(r.dataId).values,[c,u]=Hx(i,r.shape,r.dtype,a,o);return[t.makeTensorInfo(c.shape,c.dtype,c.values),t.makeTensorInfo(u.shape,u.dtype,u.values)]}const GW={kernelName:Oc,backendName:"cpu",kernelFunc:UW};function HW(n){const{inputs:e,attrs:t,backend:s}=n,{image:r,transforms:a}=e,{interpolation:o,fillMode:i,fillValue:c,outputShape:u}=t,[l,d,p,h]=r.shape,[f,g]=u??[d,p],m=[l,f,g,h],y=ne(r.shape),x=y[0],$=y[1],w=y[2],N=ne(m),I=N[0],E=N[1],R=N[2],k=He(r.dtype,M(m));k.fill(c);const T=s.data.get(r.dataId).values,v=s.data.get(a.dataId).values;for(let D=0;D<l;++D){const F=a.shape[0]===1?v:v.subarray(D*8,D*8+8);for(let P=0;P<f;++P)for(let V=0;V<g;++V)for(let z=0;z<h;++z){let B;const W=F[6]*V+F[7]*P+1;if(W===0)continue;const U=(F[0]*V+F[1]*P+F[2])/W,H=(F[3]*V+F[4]*P+F[5])/W,q=Fh(U,p,i),j=Fh(H,d,i);switch(o){case"nearest":B=QW(T,d,p,x,$,w,D,j,q,z,c);break;case"bilinear":B=ZW(T,d,p,x,$,w,D,j,q,z,c);break;default:throw new Error(`Error in Transform: Expect 'nearest' or 'bilinear', but got ${o}`)}const X=D*I+P*E+V*R+z;k[X]=B}return s.makeTensorInfo(m,r.dtype,k)}return{dataId:s.write(k,m,r.dtype),shape:r.shape,dtype:r.dtype}}const jW={kernelName:Dc,backendName:"cpu",kernelFunc:HW};function Fh(n,e,t){switch(t){case"reflect":return qW(n,e);case"wrap":return KW(n,e);case"nearest":return YW(n,e);default:return XW(n)}}function qW(n,e){let t=n;if(t<0)if(e<=1)t=0;else{const s=2*e;t<s&&(t=s*Math.trunc(-t/s)+t),t=t<-e?t+s:-t-1}else if(t>e-1)if(e<=1)t=0;else{const s=2*e;t-=s*Math.trunc(t/s),t>=e&&(t=s-t-1)}return On(0,t,e-1)}function KW(n,e){let t=n;if(t<0)if(e<=1)t=0;else{const s=e-1;t+=e*(Math.trunc(-t/s)+1)}else if(t>e-1)if(e<=1)t=0;else{const s=e-1;t-=e*Math.trunc(t/s)}return On(0,t,e-1)}function XW(n,e){return n}function YW(n,e){return On(0,n,e-1)}function pr(n,e,t,s,r,a,o,i,c,u,l){const d=o*s+i*r+c*a+u;return 0<=i&&i<e&&0<=c&&c<t?n[d]:l}function QW(n,e,t,s,r,a,o,i,c,u,l){const d=Math.round(i),p=Math.round(c);return pr(n,e,t,s,r,a,o,d,p,u,l)}function ZW(n,e,t,s,r,a,o,i,c,u,l){const d=Math.floor(i),p=Math.floor(c),h=d+1,f=p+1,g=(f-c)*pr(n,e,t,s,r,a,o,d,p,u,l)+(c-p)*pr(n,e,t,s,r,a,o,d,f,u,l),m=(f-c)*pr(n,e,t,s,r,a,o,h,p,u,l)+(c-p)*pr(n,e,t,s,r,a,o,h,f,u,l);return(h-i)*g+(i-d)*m}function JW(n){const{inputs:e,attrs:t,backend:s}=n,{axis:r}=t,{x:a}=e;ee(a,"unique");const o=s.data.get(a.dataId).values,{outputValues:i,outputShape:c,indices:u}=jx(o,r,a.shape,a.dtype);return[s.makeTensorInfo(c,a.dtype,i),s.makeTensorInfo([u.length],"int32",u)]}const ez={kernelName:Fc,backendName:"cpu",kernelFunc:JW};function tz(n){const{inputs:e,backend:t,attrs:s}=n,{value:r}=e;let{axis:a}=s;a<0&&(a+=r.shape.length);const o=r.shape.length,i=r.shape[a],c=new Array(o-1);let u=0;for(let h=0;h<o;h++)h!==a&&(c[u++]=r.shape[h]);const l=new Array(o).fill(0),d=r.shape.slice();d[a]=1;const p=new Array(i);for(let h=0;h<p.length;h++){l[a]=h;const f=gs({inputs:{x:r},backend:t,attrs:{begin:l,size:d}});p[h]=Ee({inputs:{x:f},backend:t,attrs:{shape:c}}),t.disposeIntermediateTensorInfo(f)}return p}const nz={kernelName:Pc,backendName:"cpu",kernelFunc:tz};function sz(n){const{inputs:e,backend:t,attrs:s}=n,{x:r,segmentIds:a}=e,{numSegments:o}=s;ee(r,"unsortedSegmentSum");const i=r.shape.length,c=a.shape.length,u=[],l=[],d=i-c;let p=a;for(let f=0;f<d;++f){const g=Ho({inputs:{input:p},backend:t,attrs:{dim:f+1}});p=g,l.push(g)}for(let f=0;f<o;++f){const g=xn(f,"int32"),m=t.makeTensorInfo([],"int32",g),y=ix({inputs:{a:m,b:p},backend:t}),x=Mn({inputs:{x:y},backend:t,attrs:{dtype:"float32"}}),$=du({inputs:{a:x,b:r},backend:t}),w=so({inputs:{x:$},backend:t,attrs:{axis:0,keepDims:!1}});u.push(w),l.push(m),l.push(y),l.push(x),l.push($),l.push(w)}const h=Wb({inputs:u,backend:t,attrs:{axis:0}});return l.forEach(f=>t.disposeIntermediateTensorInfo(f)),h}const rz={kernelName:Lc,backendName:"cpu",kernelFunc:sz};const az=[JL,Ok,tV,sV,Bk,aV,iV,uV,dV,hV,mV,yV,bV,vV,CV,TV,EV,_V,OV,QL,FV,LV,BV,Wk,WV,Lk,Uk,UV,Dk,HV,qV,KV,YV,ZV,eB,nB,rB,oB,cB,lB,pB,fB,gB,xB,bB,$B,NB,SB,IB,TB,kB,RB,OB,GL,FB,Gk,UB,Hk,GB,qk,YB,QB,JB,Xk,Qk,tM,sM,aM,iM,Jk,t2,Fk,uM,jV,dM,hM,mM,HL,s2,a2,yM,i2,bM,vM,CM,TM,EM,_M,AM,u2,DM,PM,VM,MM,zM,GM,jM,d2,KM,QM,e4,h2,m2,s4,o4,u4,y2,d4,h4,f4,zb,x4,qL,w2,w4,v4,C4,I4,Pk,al,k4,KL,XL,YL,R4,A4,D4,P4,V4,B4,W4,k2,U4,K4,Y4,eW,R2,nW,rW,oW,_2,ZM,uW,dW,hW,mW,yW,bW,$W,NW,D2,CW,P2,V2,IW,kW,RW,AW,DW,z2,_B,PW,VW,MW,zW,GW,jW,x2,ez,nz,rz,p4];for(const n of az)Mc(n);var hr={exports:{}};const oz=L();oz.registerFlag("KEEP_INTERMEDIATE_TENSORS",()=>!1,n=>{n&&console.warn("Keep intermediate tensors is ON. This will print the values of all intermediate tensors during model inference. Not all models support this mode. For details, check e2e/benchmarks/ model_config.js. This significantly impacts performance.")});var gt;(function(n){n[n.DT_INVALID=0]="DT_INVALID",n[n.DT_FLOAT=1]="DT_FLOAT",n[n.DT_DOUBLE=2]="DT_DOUBLE",n[n.DT_INT32=3]="DT_INT32",n[n.DT_UINT8=4]="DT_UINT8",n[n.DT_INT16=5]="DT_INT16",n[n.DT_INT8=6]="DT_INT8",n[n.DT_STRING=7]="DT_STRING",n[n.DT_COMPLEX64=8]="DT_COMPLEX64",n[n.DT_INT64=9]="DT_INT64",n[n.DT_BOOL=10]="DT_BOOL",n[n.DT_QINT8=11]="DT_QINT8",n[n.DT_QUINT8=12]="DT_QUINT8",n[n.DT_QINT32=13]="DT_QINT32",n[n.DT_BFLOAT16=14]="DT_BFLOAT16",n[n.DT_QINT16=15]="DT_QINT16",n[n.DT_QUINT16=16]="DT_QUINT16",n[n.DT_UINT16=17]="DT_UINT16",n[n.DT_COMPLEX128=18]="DT_COMPLEX128",n[n.DT_HALF=19]="DT_HALF",n[n.DT_RESOURCE=20]="DT_RESOURCE",n[n.DT_VARIANT=21]="DT_VARIANT",n[n.DT_UINT32=22]="DT_UINT32",n[n.DT_UINT64=23]="DT_UINT64",n[n.DT_FLOAT_REF=101]="DT_FLOAT_REF",n[n.DT_DOUBLE_REF=102]="DT_DOUBLE_REF",n[n.DT_INT32_REF=103]="DT_INT32_REF",n[n.DT_UINT8_REF=104]="DT_UINT8_REF",n[n.DT_INT16_REF=105]="DT_INT16_REF",n[n.DT_INT8_REF=106]="DT_INT8_REF",n[n.DT_STRING_REF=107]="DT_STRING_REF",n[n.DT_COMPLEX64_REF=108]="DT_COMPLEX64_REF",n[n.DT_INT64_REF=109]="DT_INT64_REF",n[n.DT_BOOL_REF=110]="DT_BOOL_REF",n[n.DT_QINT8_REF=111]="DT_QINT8_REF",n[n.DT_QUINT8_REF=112]="DT_QUINT8_REF",n[n.DT_QINT32_REF=113]="DT_QINT32_REF",n[n.DT_BFLOAT16_REF=114]="DT_BFLOAT16_REF",n[n.DT_QINT16_REF=115]="DT_QINT16_REF",n[n.DT_QUINT16_REF=116]="DT_QUINT16_REF",n[n.DT_UINT16_REF=117]="DT_UINT16_REF",n[n.DT_COMPLEX128_REF=118]="DT_COMPLEX128_REF",n[n.DT_HALF_REF=119]="DT_HALF_REF",n[n.DT_RESOURCE_REF=120]="DT_RESOURCE_REF",n[n.DT_VARIANT_REF=121]="DT_VARIANT_REF",n[n.DT_UINT32_REF=122]="DT_UINT32_REF",n[n.DT_UINT64_REF=123]="DT_UINT64_REF"})(gt||(gt={}));var Ph;(function(n){(function(e){e[e.LEGACY=0]="LEGACY",e[e.V1=1]="V1",e[e.V2=2]="V2"})(n.CheckpointFormatVersion||(n.CheckpointFormatVersion={}))})(Ph||(Ph={}));const Ep={};function iz(n,e){const t={tfOpName:n,category:"custom",inputs:[],attrs:[],customExecutor:e};Ep[n]=t}function Ub(n){return Ep[n]}function cz(n){delete Ep[n]}function b(n,e,t,s,r){const a=e.inputParams[n];if(a&&a.inputIndexStart!==void 0){const i=a.inputIndexStart,c=a.inputIndexEnd===0?void 0:a.inputIndexEnd===void 0?i+1:a.inputIndexEnd,u=i<0?e.inputNames.length+i:i;if(a.type==="tensor")return Xe(e.inputNames[u],t,s,r);if(a.type==="tensors"){const p=e.inputs.slice(i,c);return e.inputNames.slice(i,c).filter((f,g)=>{var m;return((m=p[g])===null||m===void 0?void 0:m.op)!=="NoOp"}).map(f=>Xe(f,t,s,r))}const l=Xe(e.inputNames[u],t,s,r),d=l.dataSync();return a.type==="number"?d[0]:kt(l.shape,d)}const o=e.attrParams[n];return o&&o.value}function Xe(n,e,t,s){const[r,a]=yt(n,t);if(s!=null){const i=s.getHashTableHandleByName(r);if(i!=null)return i}const o=t.currentContextIds.find(i=>!!e[qo(r,i)]);return o!==void 0?e[qo(r,o)][a]:void 0}function Lh(n,e,t){return e[qo(n,t.currentContextId)]}function on(n,e){const[t,s,r]=yt(n,e);return[qo(t,e&&e.currentContextId),s,r]}function qo(n,e){return e?`${n}-${e}`:n}function yt(n,e){if(n==="")return["",0,void 0];const t=e!=null&&e.parseNodeNameCache!=null;if(t){const a=e.parseNodeNameCache.get(n);if(a!=null)return a}const s=n.split(":");let r;if(s.length===1)r=[n,0,void 0];else{const a=s[0],o=s.length===3?s[1]:void 0,i=Number(s[s.length-1]);r=[a,i,o]}return t&&e.parseNodeNameCache.set(n,r),r}function To(n,e,t){let s=b("pad",n,e,t);if(s==="explicit"){s=b("explicitPaddings",n,e,t);const r=[[0,0],[0,0],[0,0],[0,0]];for(let a=0;a<4;a++)r[a][0]=s[a*2],r[a][1]=s[a*2+1];return r}return s}function cn(n){return n.kept?n:dn(n)}const uz=[{tfOpName:"Add",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"AddV2",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"AddN",category:"arithmetic",inputs:[{start:0,end:0,name:"tensors",type:"tensors"}]},{tfOpName:"BiasAdd",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0},{tfName:"data_format",name:"dataFormat",type:"string",notSupported:!0}]},{tfOpName:"Sub",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"RealDiv",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Div",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"DivNoNan",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"FloorDiv",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Mul",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Maximum",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Minimum",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Pow",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"SquaredDifference",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Mod",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"FloorMod",category:"arithmetic",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]}],lz=Object.freeze(Object.defineProperty({__proto__:null,json:uz},Symbol.toStringTag,{value:"Module"}));const dz=[{tfOpName:"Abs",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Acos",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Asin",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Atan",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Atan2",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"y",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Ceil",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"ClipByValue",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"clipValueMin",type:"number"},{start:2,name:"clipValueMax",type:"number"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Complex",category:"basic_math",inputs:[{start:0,name:"real",type:"tensor"},{start:1,name:"imag",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"ComplexAbs",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Cos",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Cosh",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Elu",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Exp",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Floor",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Log",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Imag",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0},{tfName:"Tout",name:"outputType",type:"dtype",notSupported:!0}]},{tfOpName:"Neg",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Real",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0},{tfName:"Tout",name:"outputType",type:"dtype",notSupported:!0}]},{tfOpName:"Prelu",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"alpha",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Relu",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Relu6",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Selu",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Sigmoid",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Sin",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Sinh",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Sqrt",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Rsqrt",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Square",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Tan",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Tanh",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Sign",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Round",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Expm1",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Log1p",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Reciprocal",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Softplus",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Asinh",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Acosh",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Atanh",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Erf",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"LeakyRelu",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"alpha",name:"alpha",type:"number",defaultValue:.2},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"IsNan",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"IsFinite",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"IsInf",category:"basic_math",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]}],pz=Object.freeze(Object.defineProperty({__proto__:null,json:dz},Symbol.toStringTag,{value:"Module"}));const hz=[{tfOpName:"EmptyTensorList",category:"control",inputs:[{start:0,name:"elementShape",type:"shape"},{start:1,name:"maxNumElements",type:"number"}],attrs:[{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"LoopCond",category:"control",inputs:[{start:0,name:"pred",type:"tensor"}]},{tfOpName:"Switch",category:"control",inputs:[{start:0,name:"data",type:"tensor"},{start:1,name:"pred",type:"tensor"}]},{tfOpName:"Merge",category:"control",inputs:[{start:0,end:0,name:"tensors",type:"tensors"}]},{tfOpName:"Enter",category:"control",inputs:[{start:0,name:"tensor",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0},{tfName:"frame_name",name:"frameName",type:"string"},{tfName:"is_constant",name:"isConstant",type:"bool"}]},{tfOpName:"Exit",category:"control",inputs:[{start:0,name:"tensor",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"NextIteration",category:"control",inputs:[{start:0,name:"tensor",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"TensorArrayV3",category:"control",inputs:[{start:0,name:"size",type:"number"}],attrs:[{tfName:"dtype",name:"dtype",type:"dtype"},{tfName:"element_shape",name:"elementShape",type:"shape"},{tfName:"dynamic_size",name:"dynamicSize",type:"bool"},{tfName:"clear_after_read",name:"clearAfterRead",type:"bool"},{tfName:"identical_element_shapes",name:"identicalElementShapes",type:"bool"},{tfName:"tensor_array_name",name:"name",type:"string"}]},{tfOpName:"TensorArrayWriteV3",category:"control",inputs:[{start:0,name:"tensorArrayId",type:"tensor"},{start:1,name:"index",type:"number"},{start:2,name:"tensor",type:"tensor"},{start:3,name:"flowIn",type:"number"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"TensorArrayReadV3",category:"control",inputs:[{start:0,name:"tensorArrayId",type:"tensor"},{start:1,name:"index",type:"number"},{start:2,name:"flowIn",type:"number"}],attrs:[{tfName:"dtype",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"TensorArrayGatherV3",category:"control",inputs:[{start:0,name:"tensorArrayId",type:"tensor"},{start:1,name:"indices",type:"number[]"},{start:2,name:"flowIn",type:"number"}],attrs:[{tfName:"dtype",name:"dtype",type:"dtype"},{tfName:"element_shape",name:"elementShape",type:"shape"}]},{tfOpName:"TensorArrayScatterV3",category:"control",inputs:[{start:0,name:"tensorArrayId",type:"tensor"},{start:1,name:"indices",type:"number[]"},{start:2,name:"tensor",type:"tensor"},{start:3,name:"flowIn",type:"number"}],attrs:[{tfName:"T",name:"dtype",type:"dtype"}]},{tfOpName:"TensorArrayConcatV3",category:"control",inputs:[{start:0,name:"tensorArrayId",type:"tensor"},{start:1,name:"flowIn",type:"number"}],attrs:[{tfName:"dtype",name:"dtype",type:"dtype"},{tfName:"element_shape_except0",name:"elementShapeExcept0",type:"shape",notSupported:!0}]},{tfOpName:"TensorArraySplitV3",category:"control",inputs:[{start:0,name:"tensorArrayId",type:"tensor"},{start:1,name:"tensor",type:"tensor"},{start:2,name:"lengths",type:"number[]"},{start:3,name:"flowIn",type:"number"}],attrs:[{tfName:"T",name:"dtype",type:"dtype"}]},{tfOpName:"TensorArraySizeV3",category:"control",inputs:[{start:0,name:"tensorArrayId",type:"tensor"},{start:1,name:"flowIn",type:"number"}]},{tfOpName:"TensorArrayCloseV3",category:"control",inputs:[{start:0,name:"tensorArrayId",type:"tensor"}]},{tfOpName:"StatelessIf",category:"control",inputs:[{start:0,name:"cond",type:"tensor"},{start:1,end:0,name:"args",type:"tensors"}],attrs:[{tfName:"then_branch",name:"thenBranch",type:"func"},{tfName:"else_branch",name:"elseBranch",type:"func"}]},{tfOpName:"If",category:"control",inputs:[{start:0,name:"cond",type:"tensor"},{start:1,end:0,name:"args",type:"tensors"}],attrs:[{tfName:"then_branch",name:"thenBranch",type:"func"},{tfName:"else_branch",name:"elseBranch",type:"func"}]},{tfOpName:"StatelessWhile",category:"control",inputs:[{start:0,end:0,name:"args",type:"tensors"}],attrs:[{tfName:"cond",name:"cond",type:"func"},{tfName:"body",name:"body",type:"func"}]},{tfOpName:"While",category:"control",inputs:[{start:0,end:0,name:"args",type:"tensors"}],attrs:[{tfName:"cond",name:"cond",type:"func"},{tfName:"body",name:"body",type:"func"}]},{tfOpName:"TensorListScatter",category:"control",inputs:[{start:0,name:"tensor",type:"tensor"},{start:1,name:"indices",type:"number[]"},{start:2,name:"elementShape",type:"shape"}],attrs:[{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"TensorListScatterV2",category:"control",inputs:[{start:0,name:"tensor",type:"tensor"},{start:1,name:"indices",type:"number[]"},{start:2,name:"elementShape",type:"shape"},{start:3,name:"numElements",type:"number"}],attrs:[{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"TensorListGather",category:"control",inputs:[{start:0,name:"tensorListId",type:"tensor"},{start:1,name:"indices",type:"number[]"},{start:2,name:"elementShape",type:"shape"}],attrs:[{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"TensorListGetItem",category:"control",inputs:[{start:0,name:"tensorListId",type:"tensor"},{start:1,name:"index",type:"number"},{start:2,name:"elementShape",type:"shape"}],attrs:[{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"TensorListSetItem",category:"control",inputs:[{start:0,name:"tensorListId",type:"tensor"},{start:1,name:"index",type:"number"},{start:2,name:"tensor",type:"tensor"}],attrs:[{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"TensorListReserve",category:"control",inputs:[{start:0,name:"elementShape",type:"shape"},{start:1,name:"numElements",type:"number"}],attrs:[{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"TensorListFromTensor",category:"control",inputs:[{start:0,name:"tensor",type:"tensor"},{start:1,name:"elementShape",type:"shape"}],attrs:[{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"TensorListStack",category:"control",inputs:[{start:0,name:"tensorListId",type:"tensor"},{start:1,name:"elementShape",type:"shape"}],attrs:[{tfName:"element_dtype",name:"elementDType",type:"dtype"},{tfName:"num_elements",name:"numElements",type:"dtype"}]},{tfOpName:"TensorListSplit",category:"control",inputs:[{start:0,name:"tensor",type:"tensor"},{start:1,name:"elementShape",type:"shape"},{start:2,name:"lengths",type:"number[]"}],attrs:[{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"TensorListConcat",category:"control",inputs:[{start:0,name:"tensorListId",type:"tensor"}],attrs:[{tfName:"element_shape",name:"elementShape",type:"shape"},{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"TensorListConcatV2",category:"control",inputs:[{start:0,name:"tensorListId",type:"tensor"}],attrs:[{tfName:"element_shape",name:"elementShape",type:"shape"},{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"TensorListPopBack",category:"control",inputs:[{start:0,name:"tensorListId",type:"tensor"},{start:1,name:"elementShape",type:"shape"}],attrs:[{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"TensorListPushBack",category:"control",inputs:[{start:0,name:"tensorListId",type:"tensor"},{start:1,name:"tensor",type:"tensor"}],attrs:[{tfName:"element_dtype",name:"elementDType",type:"dtype"}]},{tfOpName:"TensorListLength",category:"control",inputs:[{start:0,name:"tensorListId",type:"tensor"}]},{tfOpName:"TensorListResize",category:"control",inputs:[{start:0,name:"tensorListId",type:"tensor"},{start:1,name:"size",type:"number"}]}],fz=Object.freeze(Object.defineProperty({__proto__:null,json:hz},Symbol.toStringTag,{value:"Module"}));const mz=[{tfOpName:"AvgPool",category:"convolution",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"strides",name:"strides",type:"number[]"},{tfName:"padding",name:"pad",type:"string"},{tfName:"data_format",name:"dataFormat",type:"string",notSupported:!0},{tfName:"ksize",name:"kernelSize",type:"number[]"},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"MaxPool",category:"convolution",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"strides",name:"strides",type:"number[]"},{tfName:"padding",name:"pad",type:"string"},{tfName:"data_format",name:"dataFormat",type:"string",notSupported:!0},{tfName:"ksize",name:"kernelSize",type:"number[]"},{tfName:"explicit_paddings",name:"explicitPaddings",type:"number[]",defaultValue:[],notSupported:!0},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"MaxPoolWithArgmax",category:"convolution",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"strides",name:"strides",type:"number[]"},{tfName:"padding",name:"pad",type:"string"},{tfName:"ksize",name:"kernelSize",type:"number[]"},{tfName:"include_batch_in_index",name:"includeBatchInIndex",type:"bool"},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"AvgPool3D",category:"convolution",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"strides",name:"strides",type:"number[]"},{tfName:"padding",name:"pad",type:"string"},{tfName:"data_format",name:"dataFormat",type:"string",notSupported:!0},{tfName:"ksize",name:"kernelSize",type:"number[]"},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"MaxPool3D",category:"convolution",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"strides",name:"strides",type:"number[]"},{tfName:"padding",name:"pad",type:"string"},{tfName:"data_format",name:"dataFormat",type:"string",notSupported:!0},{tfName:"ksize",name:"kernelSize",type:"number[]"},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Conv1D",category:"convolution",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"filter",type:"tensor"}],attrs:[{tfName:"stride",name:"stride",type:"number"},{tfName:"padding",name:"pad",type:"string"},{tfName:"data_format",name:"dataFormat",type:"string",defaultValue:"NWC"},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0},{tfName:"dilation",name:"dilation",type:"number",defaultValue:1}]},{tfOpName:"Conv2D",category:"convolution",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"filter",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0},{tfName:"strides",name:"strides",type:"number[]"},{tfName:"padding",name:"pad",type:"string"},{tfName:"useCudnnOnGpu",name:"useCudnnOnGpu",type:"bool"},{tfName:"data_format",name:"dataFormat",type:"string",defaultValue:"NHWC"},{tfName:"explicit_paddings",name:"explicitPaddings",type:"number[]",defaultValue:[]},{tfName:"dilations",name:"dilations",type:"number[]"}]},{tfOpName:"_FusedConv2D",category:"convolution",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"filter",type:"tensor"},{start:2,end:0,name:"args",type:"tensors"}],attrs:[{tfName:"num_args",name:"numArgs",type:"number"},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0},{tfName:"strides",name:"strides",type:"number[]"},{tfName:"padding",name:"pad",type:"string"},{tfName:"explicit_paddings",name:"explicitPaddings",type:"number[]",defaultValue:[]},{tfName:"use_cudnn_on_gpu",name:"useCudnnOnGpu",type:"bool",defaultValue:!0},{tfName:"data_format",name:"dataFormat",type:"string",defaultValue:"NHWC"},{tfName:"dilations",name:"dilations",type:"number[]",defaultValue:[1,1,1,1]},{tfName:"fused_ops",name:"fusedOps",type:"string[]",defaultValue:[]},{tfName:"epsilon",name:"epsilon",type:"number",defaultValue:1e-4},{tfName:"leakyrelu_alpha",name:"leakyreluAlpha",type:"number",defaultValue:.2}]},{tfOpName:"Conv2DBackpropInput",category:"convolution",inputs:[{start:2,name:"x",type:"tensor"},{start:1,name:"filter",type:"tensor"},{start:0,name:"outputShape",type:"number[]"}],attrs:[{tfName:"strides",name:"strides",type:"number[]"},{tfName:"padding",name:"pad",type:"string"},{tfName:"data_format",name:"dataFormat",type:"string",notSupported:!0},{tfName:"explicit_paddings",name:"explicitPaddings",type:"number[]",defaultValue:[]},{tfName:"dilations",name:"dilations",type:"number[]",notSupported:!0}]},{tfOpName:"DepthwiseConv2d",category:"convolution",inputs:[{start:0,name:"input",type:"tensor"},{start:1,name:"filter",type:"tensor"}],attrs:[{tfName:"strides",name:"strides",type:"number[]"},{tfName:"padding",name:"pad",type:"string"},{tfName:"data_format",name:"dataFormat",type:"string",defaultValue:"NHWC"},{tfName:"explicit_paddings",name:"explicitPaddings",type:"number[]",defaultValue:[]},{tfName:"dilations",name:"dilations",type:"number[]"}]},{tfOpName:"DepthwiseConv2dNative",category:"convolution",inputs:[{start:0,name:"input",type:"tensor"},{start:1,name:"filter",type:"tensor"}],attrs:[{tfName:"strides",name:"strides",type:"number[]"},{tfName:"padding",name:"pad",type:"string"},{tfName:"data_format",name:"dataFormat",type:"string",defaultValue:"NHWC"},{tfName:"explicit_paddings",name:"explicitPaddings",type:"number[]",defaultValue:[]},{tfName:"dilations",name:"dilations",type:"number[]"}]},{tfOpName:"FusedDepthwiseConv2dNative",category:"convolution",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"filter",type:"tensor"},{start:2,end:0,name:"args",type:"tensors"}],attrs:[{tfName:"num_args",name:"numArgs",type:"number"},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0},{tfName:"strides",name:"strides",type:"number[]"},{tfName:"padding",name:"pad",type:"string"},{tfName:"data_format",name:"dataFormat",type:"string",defaultValue:"NHWC"},{tfName:"dilations",name:"dilations",type:"number[]",defaultValue:[1,1,1,1]},{tfName:"fused_ops",name:"fusedOps",type:"string[]",defaultValue:[]},{tfName:"explicit_paddings",name:"explicitPaddings",type:"number[]",defaultValue:[]}]},{tfOpName:"Conv3D",category:"convolution",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"filter",type:"tensor"}],attrs:[{tfName:"strides",name:"strides",type:"number[]"},{tfName:"padding",name:"pad",type:"string"},{tfName:"data_format",name:"dataFormat",type:"string",defaultValue:"NHWC"},{tfName:"dilations",name:"dilations",type:"number[]"}]},{tfOpName:"Dilation2D",category:"convolution",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"filter",type:"tensor"}],attrs:[{tfName:"strides",name:"strides",type:"number[]"},{tfName:"rates",name:"dilations",type:"number[]"},{tfName:"padding",name:"pad",type:"string"}]}],gz=Object.freeze(Object.defineProperty({__proto__:null,json:mz},Symbol.toStringTag,{value:"Module"}));const yz=[{tfOpName:"Fill",category:"creation",inputs:[{start:0,name:"shape",type:"number[]"},{start:1,name:"value",type:"number"}],attrs:[{tfName:"T",name:"dtype",type:"dtype"}]},{tfOpName:"LinSpace",category:"creation",inputs:[{start:0,name:"start",type:"number"},{start:1,name:"stop",type:"number"},{start:2,name:"num",type:"number"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"OneHot",category:"creation",inputs:[{start:0,name:"indices",type:"tensor"},{start:1,name:"depth",type:"number"},{start:2,name:"onValue",type:"number",defaultValue:1},{start:3,name:"offValue",type:"number",defaultValue:0}],attrs:[{tfName:"axis",name:"axis",type:"number",notSupported:!0},{tfName:"T",name:"dtype",type:"dtype"}]},{tfOpName:"Ones",category:"creation",inputs:[{start:0,name:"shape",type:"number[]"}],attrs:[{tfName:"T",name:"dtype",type:"dtype"}]},{tfOpName:"OnesLike",category:"creation",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"dtype",name:"dtype",type:"dtype"}]},{tfOpName:"RandomStandardNormal",category:"creation",inputs:[{start:0,name:"shape",type:"number[]"}],attrs:[{tfName:"seed",name:"seed",type:"number",defaultValue:0},{tfName:"seed2",name:"seed2",type:"number",defaultValue:0,notSupported:!0},{tfName:"dtype",name:"dtype",type:"dtype"},{tfName:"T",name:"T",type:"number",notSupported:!0}]},{tfOpName:"RandomUniform",category:"creation",inputs:[{start:0,name:"shape",type:"number[]"}],attrs:[{tfName:"minval",name:"minval",type:"number",defaultValue:0},{tfName:"maxval",name:"maxval",type:"number",defaultValue:1},{tfName:"dtype",name:"dtype",type:"dtype"},{tfName:"seed",name:"seed",type:"number",defaultValue:0},{tfName:"seed2",name:"seed2",type:"number",defaultValue:0,notSupported:!0},{tfName:"T",name:"T",type:"number",notSupported:!0}]},{tfOpName:"RandomUniformInt",category:"creation",inputs:[{start:0,name:"shape",type:"number[]"}],attrs:[{tfName:"minval",name:"minval",type:"number"},{tfName:"maxval",name:"maxval",type:"number"},{tfName:"seed",name:"seed",type:"number",defaultValue:0},{tfName:"seed2",name:"seed2",type:"number",defaultValue:0,notSupported:!0}]},{tfOpName:"Range",category:"creation",inputs:[{start:0,name:"start",type:"number"},{start:1,name:"stop",type:"number"},{start:2,name:"step",type:"number",defaultValue:0}],attrs:[{tfName:"Tidx",name:"dtype",type:"dtype"}]},{tfOpName:"TruncatedNormal",category:"creation",inputs:[{start:0,name:"shape",type:"number[]"}],attrs:[{tfName:"means",name:"mean",type:"number",defaultValue:0},{tfName:"stddev",name:"stdDev",type:"number",defaultValue:1},{tfName:"seed",name:"seed",type:"number"},{tfName:"seed2",name:"seed2",type:"number",defaultValue:0,notSupported:!0},{tfName:"dtype",name:"dtype",type:"dtype"},{tfName:"T",name:"T",type:"number",notSupported:!0}]},{tfOpName:"Zeros",category:"creation",inputs:[{start:0,name:"shape",type:"number[]"}],attrs:[{tfName:"T",name:"dtype",type:"dtype"}]},{tfOpName:"ZerosLike",category:"creation",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype"}]},{tfOpName:"Multinomial",category:"creation",inputs:[{start:0,name:"logits",type:"tensor"},{start:1,name:"numSamples",type:"number"}],attrs:[{tfName:"seed",name:"seed",type:"number"},{tfName:"seed2",name:"seed2",type:"number"},{tfName:"T",name:"dtype",type:"dtype"},{tfName:"output_dtype",name:"output_dtype",type:"dtype"}]}],xz=Object.freeze(Object.defineProperty({__proto__:null,json:yz},Symbol.toStringTag,{value:"Module"}));const bz=[{tfOpName:"NonMaxSuppressionV2",category:"dynamic",inputs:[{start:0,name:"boxes",type:"tensor"},{start:1,name:"scores",type:"tensor"},{start:2,name:"maxOutputSize",type:"number"},{start:3,name:"iouThreshold",type:"number"}]},{tfOpName:"NonMaxSuppressionV3",category:"dynamic",inputs:[{start:0,name:"boxes",type:"tensor"},{start:1,name:"scores",type:"tensor"},{start:2,name:"maxOutputSize",type:"number"},{start:3,name:"iouThreshold",type:"number"},{start:4,name:"scoreThreshold",type:"number"}]},{tfOpName:"NonMaxSuppressionV4",category:"dynamic",inputs:[{start:0,name:"boxes",type:"tensor"},{start:1,name:"scores",type:"tensor"},{start:2,name:"maxOutputSize",type:"number"},{start:3,name:"iouThreshold",type:"number"},{start:4,name:"scoreThreshold",type:"number"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0},{tfName:"T_threshold",name:"threshold",type:"dtype",notSupported:!0},{tfName:"pad_to_max_output_size",name:"padToMaxOutputSize",type:"bool"}]},{tfOpName:"NonMaxSuppressionV5",category:"dynamic",inputs:[{start:0,name:"boxes",type:"tensor"},{start:1,name:"scores",type:"tensor"},{start:2,name:"maxOutputSize",type:"number"},{start:3,name:"iouThreshold",type:"number"},{start:4,name:"scoreThreshold",type:"number"},{start:5,name:"softNmsSigma",type:"number"}]},{tfOpName:"Where",category:"dynamic",inputs:[{start:0,name:"condition",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"ListDiff",category:"dynamic",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"y",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]}],wz=Object.freeze(Object.defineProperty({__proto__:null,json:bz},Symbol.toStringTag,{value:"Module"}));const $z=[{tfOpName:"LowerBound",category:"evaluation",inputs:[{start:0,name:"sortedSequence",type:"tensor"},{start:1,name:"values",type:"tensor"}]},{tfOpName:"TopKV2",category:"evaluation",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"k",type:"number"}],attrs:[{tfName:"sorted",name:"sorted",type:"bool"}]},{tfOpName:"UpperBound",category:"evaluation",inputs:[{start:0,name:"sortedSequence",type:"tensor"},{start:1,name:"values",type:"tensor"}]},{tfOpName:"Unique",category:"evaluation",inputs:[{start:0,name:"x",type:"tensor"}]},{tfOpName:"UniqueV2",category:"evaluation",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number"}]}],vz=Object.freeze(Object.defineProperty({__proto__:null,json:$z},Symbol.toStringTag,{value:"Module"}));const Nz=[{tfOpName:"PlaceholderWithDefault",category:"graph",inputs:[{start:0,name:"default",type:"tensor"}],attrs:[{tfName:"shape",name:"shape",type:"shape"},{tfName:"dtype",name:"dtype",type:"dtype"}]},{tfOpName:"Placeholder",category:"graph",attrs:[{tfName:"shape",name:"shape",type:"shape"},{tfName:"dtype",name:"dtype",type:"dtype"}]},{tfOpName:"Const",category:"graph"},{tfOpName:"Identity",category:"graph",inputs:[{start:0,name:"x",type:"tensor"}]},{tfOpName:"IdentityN",category:"graph",inputs:[{start:0,end:0,name:"x",type:"tensors"}]},{tfOpName:"Snapshot",category:"graph",inputs:[{start:0,name:"x",type:"tensor"}]},{tfOpName:"Rank",category:"graph",inputs:[{start:0,name:"x",type:"tensor"}]},{tfOpName:"Size",category:"graph",inputs:[{start:0,name:"x",type:"tensor"}]},{tfOpName:"Shape",category:"graph",inputs:[{start:0,name:"x",type:"tensor"}]},{tfOpName:"ShapeN",category:"graph",inputs:[{start:0,end:0,name:"x",type:"tensors"}]},{tfOpName:"Print",category:"graph",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"data",type:"tensors"}],attrs:[{tfName:"message",name:"message",type:"string"},{tfName:"first_n",name:"firstN",type:"number",notSupported:!0},{tfName:"summarize",name:"summarize",type:"number",defaultValue:3}]},{tfOpName:"NoOp",category:"graph",inputs:[]},{tfOpName:"StopGradient",category:"graph",inputs:[{start:0,name:"x",type:"tensor"}]},{tfOpName:"FakeQuantWithMinMaxVars",category:"graph",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"min",name:"min",type:"number"},{tfName:"max",name:"max",type:"number"}]}],Cz=Object.freeze(Object.defineProperty({__proto__:null,json:Nz},Symbol.toStringTag,{value:"Module"}));const Sz=[{tfOpName:"HashTable",category:"hash_table",inputs:[],attrs:[{tfName:"shared_name",name:"sharedName",type:"string"},{tfName:"use_node_name_sharing",name:"useNodeNameSharing",type:"bool"},{tfName:"key_dtype",name:"keyDType",type:"dtype"},{tfName:"value_dtype",name:"valueDType",type:"dtype"}]},{tfOpName:"HashTableV2",category:"hash_table",inputs:[],attrs:[{tfName:"shared_name",name:"sharedName",type:"string"},{tfName:"use_node_name_sharing",name:"useNodeNameSharing",type:"bool"},{tfName:"key_dtype",name:"keyDType",type:"dtype"},{tfName:"value_dtype",name:"valueDType",type:"dtype"}]},{tfOpName:"LookupTableImport",category:"hash_table",inputs:[{start:0,name:"tableHandle",type:"tensor"},{start:1,name:"keys",type:"tensor"},{start:2,name:"values",type:"tensor"}],attrs:[{tfName:"Tin",name:"tIn",type:"dtype",notSupported:!0},{tfName:"Tout",name:"tOut",type:"dtype",notSupported:!0}]},{tfOpName:"LookupTableImportV2",category:"hash_table",inputs:[{start:0,name:"tableHandle",type:"tensor"},{start:1,name:"keys",type:"tensor"},{start:2,name:"values",type:"tensor"}],attrs:[{tfName:"Tin",name:"tIn",type:"dtype",notSupported:!0},{tfName:"Tout",name:"tOut",type:"dtype",notSupported:!0}]},{tfOpName:"LookupTableFind",category:"hash_table",inputs:[{start:0,name:"tableHandle",type:"tensor"},{start:1,name:"keys",type:"tensor"},{start:2,name:"defaultValue",type:"tensor"}],attrs:[{tfName:"Tin",name:"tIn",type:"dtype",notSupported:!0},{tfName:"Tout",name:"tOut",type:"dtype",notSupported:!0}]},{tfOpName:"LookupTableFindV2",category:"hash_table",inputs:[{start:0,name:"tableHandle",type:"tensor"},{start:1,name:"keys",type:"tensor"},{start:2,name:"defaultValue",type:"tensor"}],attrs:[{tfName:"Tin",name:"tIn",type:"dtype",notSupported:!0},{tfName:"Tout",name:"tOut",type:"dtype",notSupported:!0}]},{tfOpName:"LookupTableSize",category:"hash_table",inputs:[{start:0,name:"tableHandle",type:"tensor"}]},{tfOpName:"LookupTableSizeV2",category:"hash_table",inputs:[{start:0,name:"tableHandle",type:"tensor"}]},{tfOpName:"InitializeTable",category:"hash_table",inputs:[{start:0,name:"tableHandle",type:"tensor"},{start:1,name:"keys",type:"tensor"},{start:2,name:"values",type:"tensor"}]},{tfOpName:"InitializeTableV2",category:"hash_table",inputs:[{start:0,name:"tableHandle",type:"tensor"},{start:1,name:"keys",type:"tensor"},{start:2,name:"values",type:"tensor"}]}],Iz=Object.freeze(Object.defineProperty({__proto__:null,json:Sz},Symbol.toStringTag,{value:"Module"}));const Tz=[{tfOpName:"ResizeBilinear",category:"image",inputs:[{start:0,name:"images",type:"tensor"},{start:1,name:"size",type:"number[]"}],attrs:[{tfName:"align_corners",name:"alignCorners",type:"bool"},{tfName:"half_pixel_centers",name:"halfPixelCenters",type:"bool"},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"ResizeNearestNeighbor",category:"image",inputs:[{start:0,name:"images",type:"tensor"},{start:1,name:"size",type:"number[]"}],attrs:[{tfName:"align_corners",name:"alignCorners",type:"bool"},{tfName:"half_pixel_centers",name:"halfPixelCenters",type:"bool"},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"CropAndResize",category:"image",inputs:[{start:0,name:"image",type:"tensor"},{start:1,name:"boxes",type:"tensor"},{start:2,name:"boxInd",type:"tensor"},{start:3,name:"cropSize",type:"number[]"}],attrs:[{tfName:"method",name:"method",type:"string"},{tfName:"extrapolation_value",name:"extrapolationValue",type:"number"}]},{tfOpName:"ImageProjectiveTransformV3",category:"image",inputs:[{start:0,name:"images",type:"tensor"},{start:1,name:"transforms",type:"tensor"},{start:2,name:"outputShape",type:"number[]"},{start:3,name:"fillValue",type:"number"}],attrs:[{tfName:"interpolation",name:"interpolation",type:"string"},{tfName:"fill_mode",name:"fillMode",type:"string"}]}],kz=Object.freeze(Object.defineProperty({__proto__:null,json:Tz},Symbol.toStringTag,{value:"Module"}));const Ez=[{tfOpName:"Equal",category:"logical",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"NotEqual",category:"logical",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Greater",category:"logical",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"GreaterEqual",category:"logical",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Less",category:"logical",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"LessEqual",category:"logical",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"LogicalAnd",category:"logical",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"LogicalNot",category:"logical",inputs:[{start:0,name:"a",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"LogicalOr",category:"logical",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Select",category:"logical",inputs:[{start:0,name:"condition",type:"tensor"},{start:1,name:"a",type:"tensor"},{start:2,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"SelectV2",category:"logical",inputs:[{start:0,name:"condition",type:"tensor"},{start:1,name:"a",type:"tensor"},{start:2,name:"b",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"BitwiseAnd",category:"logical",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"y",type:"tensor"}]}],Rz=Object.freeze(Object.defineProperty({__proto__:null,json:Ez},Symbol.toStringTag,{value:"Module"}));const _z=[{tfOpName:"_FusedMatMul",category:"matrices",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"},{start:2,end:0,name:"args",type:"tensors"}],attrs:[{tfName:"num_args",name:"numArgs",type:"number"},{tfName:"fused_ops",name:"fusedOps",type:"string[]",defaultValue:[]},{tfName:"epsilon",name:"epsilon",type:"number",defaultValue:1e-4},{tfName:"transpose_a",name:"transposeA",type:"bool",defaultValue:!1},{tfName:"transpose_b",name:"transposeB",type:"bool",defaultValue:!1},{tfName:"leakyrelu_alpha",name:"leakyreluAlpha",type:"number",defaultValue:.2},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"MatMul",category:"matrices",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"transpose_a",name:"transposeA",type:"bool",defaultValue:!1},{tfName:"transpose_b",name:"transposeB",type:"bool",defaultValue:!1},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"BatchMatMul",category:"matrices",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"adj_x",name:"transposeA",type:"bool",defaultValue:!1},{tfName:"adj_y",name:"transposeB",type:"bool",defaultValue:!1},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"BatchMatMulV2",category:"matrices",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"b",type:"tensor"}],attrs:[{tfName:"adj_x",name:"transposeA",type:"bool",defaultValue:!1},{tfName:"adj_y",name:"transposeB",type:"bool",defaultValue:!1},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Transpose",category:"matrices",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"perm",type:"number[]"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Einsum",category:"matrices",inputs:[{start:0,end:0,name:"tensors",type:"tensors"}],attrs:[{tfName:"equation",name:"equation",type:"string"},{tfName:"N",name:"n",type:"number",defaultValue:2},{tfName:"T",name:"dtype",type:"dtype"}]},{tfOpName:"MatrixBandPart",category:"matrices",inputs:[{start:0,name:"a",type:"tensor"},{start:1,name:"numLower",type:"tensor"},{start:1,name:"numUpper",type:"tensor"}]}],Az=Object.freeze(Object.defineProperty({__proto__:null,json:_z},Symbol.toStringTag,{value:"Module"}));const Oz=[{tfOpName:"EuclideanNorm",category:"normalization",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number[]"}],attrs:[{tfName:"keep_dims",name:"keepDims",type:"bool",defaultValue:!1}]},{tfOpName:"FusedBatchNorm",category:"normalization",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"scale",type:"tensor"},{start:2,name:"offset",type:"tensor"},{start:3,name:"mean",type:"tensor"},{start:4,name:"variance",type:"tensor"}],attrs:[{tfName:"epsilon",name:"epsilon",type:"number",defaultValue:.001},{tfName:"data_format",name:"dataFormat",type:"string",notSupported:!0}]},{tfOpName:"FusedBatchNormV2",category:"normalization",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"scale",type:"tensor"},{start:2,name:"offset",type:"tensor"},{start:3,name:"mean",type:"tensor"},{start:4,name:"variance",type:"tensor"}],attrs:[{tfName:"epsilon",name:"epsilon",type:"number",defaultValue:.001},{tfName:"data_format",name:"dataFormat",type:"string",notSupported:!0}]},{tfOpName:"FusedBatchNormV3",category:"normalization",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"scale",type:"tensor"},{start:2,name:"offset",type:"tensor"},{start:3,name:"mean",type:"tensor"},{start:4,name:"variance",type:"tensor"}],attrs:[{tfName:"epsilon",name:"epsilon",type:"number",defaultValue:.001},{tfName:"data_format",name:"dataFormat",type:"string",notSupported:!0}]},{tfOpName:"LRN",category:"normalization",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"depth_radius",name:"radius",type:"number",defaultValue:5},{tfName:"bias",name:"bias",type:"number",defaultValue:1},{tfName:"alpha",name:"alpha",type:"number",defaultValue:1},{tfName:"beta",name:"beta",type:"number",defaultValue:.5}]},{tfOpName:"Softmax",category:"normalization",inputs:[{start:0,name:"x",type:"tensor"}]},{tfOpName:"LogSoftmax",category:"normalization",inputs:[{start:0,name:"x",type:"tensor"}]}],Dz=Object.freeze(Object.defineProperty({__proto__:null,json:Oz},Symbol.toStringTag,{value:"Module"}));const Fz=[{tfOpName:"Bincount",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"size",type:"number"},{start:2,name:"weights",type:"tensor"}]},{tfOpName:"DenseBincount",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"size",type:"number"},{start:2,name:"weights",type:"tensor"}],attrs:[{tfName:"binary_output",name:"binaryOutput",type:"bool"}]},{tfOpName:"Max",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number[]"}],attrs:[{tfName:"keep_dims",name:"keepDims",type:"bool"}]},{tfOpName:"Mean",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number[]"}],attrs:[{tfName:"keep_dims",name:"keepDims",type:"bool"}]},{tfOpName:"Min",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number[]"}],attrs:[{tfName:"keep_dims",name:"keepDims",type:"bool"}]},{tfOpName:"Sum",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number[]"}],attrs:[{tfName:"keep_dims",name:"keepDims",type:"bool"}]},{tfOpName:"All",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number[]"}],attrs:[{tfName:"keep_dims",name:"keepDims",type:"bool"}]},{tfOpName:"Any",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number[]"}],attrs:[{tfName:"keep_dims",name:"keepDims",type:"bool"}]},{tfOpName:"ArgMax",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number"}]},{tfOpName:"ArgMin",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number"}]},{tfOpName:"Prod",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number[]"}],attrs:[{tfName:"keep_dims",name:"keepDims",type:"bool"},{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"Cumprod",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number"}],attrs:[{tfName:"exclusive",name:"exclusive",type:"bool"},{tfName:"reverse",name:"reverse",type:"bool"}]},{tfOpName:"Cumsum",category:"reduction",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number"}],attrs:[{tfName:"exclusive",name:"exclusive",type:"bool"},{tfName:"reverse",name:"reverse",type:"bool"}]}],Pz=Object.freeze(Object.defineProperty({__proto__:null,json:Fz},Symbol.toStringTag,{value:"Module"}));const Lz=[{tfOpName:"ConcatV2",category:"slice_join",inputs:[{start:0,end:-1,name:"tensors",type:"tensors"},{start:-1,name:"axis",type:"number"}],attrs:[{tfName:"N",name:"n",type:"number",defaultValue:2}]},{tfOpName:"Concat",category:"slice_join",inputs:[{start:1,end:0,name:"tensors",type:"tensors"},{start:0,name:"axis",type:"number"}],attrs:[{tfName:"N",name:"n",type:"number",defaultValue:2}]},{tfOpName:"GatherV2",category:"slice_join",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"indices",type:"tensor"},{start:2,name:"axis",type:"number",defaultValue:0}],attrs:[{tfName:"batch_dims",name:"batchDims",type:"number",defaultValue:0}]},{tfOpName:"Gather",category:"slice_join",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"indices",type:"tensor"}],attrs:[{tfName:"validate_indices",name:"validateIndices",type:"bool",notSupported:!0}]},{tfOpName:"Reverse",category:"slice_join",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"dims",type:"bool[]"}]},{tfOpName:"ReverseV2",category:"slice_join",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number[]"}]},{tfOpName:"Slice",category:"slice_join",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"begin",type:"number[]"},{start:2,name:"size",type:"number[]"}]},{tfOpName:"StridedSlice",category:"slice_join",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"begin",type:"number[]"},{start:2,name:"end",type:"number[]"},{start:3,name:"strides",type:"number[]"}],attrs:[{tfName:"begin_mask",name:"beginMask",type:"number",defaultValue:0},{tfName:"end_mask",name:"endMask",type:"number",defaultValue:0},{tfName:"new_axis_mask",name:"newAxisMask",type:"number",defaultValue:0},{tfName:"ellipsis_mask",name:"ellipsisMask",type:"number",defaultValue:0},{tfName:"shrink_axis_mask",name:"shrinkAxisMask",type:"number",defaultValue:0}]},{tfOpName:"Pack",category:"slice_join",inputs:[{start:0,end:0,name:"tensors",type:"tensors"}],attrs:[{tfName:"axis",name:"axis",type:"number",defaultValue:0}]},{tfOpName:"Unpack",category:"slice_join",inputs:[{start:0,name:"tensor",type:"tensor"}],attrs:[{tfName:"axis",name:"axis",type:"number",defaultValue:0},{tfName:"num",name:"num",type:"number",defaultValue:0,notSupported:!0}]},{tfOpName:"Tile",category:"slice_join",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"reps",type:"number[]"}]},{tfOpName:"Split",category:"slice_join",inputs:[{start:0,name:"axis",type:"number",defaultValue:0},{start:1,name:"x",type:"tensor"}],attrs:[{tfName:"num_split",name:"numOrSizeSplits",type:"number",defaultValue:1}]},{tfOpName:"SplitV",category:"slice_join",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"numOrSizeSplits",type:"number[]"},{start:2,name:"axis",type:"number",defaultValue:0}]},{tfOpName:"ScatterNd",category:"slice_join",inputs:[{start:0,name:"indices",type:"tensor"},{start:1,name:"values",type:"tensor"},{start:2,name:"shape",type:"number[]"}]},{tfOpName:"GatherNd",category:"slice_join",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"indices",type:"tensor"}]},{tfOpName:"SparseToDense",category:"slice_join",inputs:[{start:0,name:"sparseIndices",type:"tensor"},{start:1,name:"outputShape",type:"number[]"},{start:2,name:"sparseValues",type:"tensor"},{start:3,name:"defaultValue",type:"tensor"}],attrs:[{tfName:"validate_indices",name:"validateIndices",type:"bool",defaultValue:!1,notSupported:!0}]},{tfOpName:"TensorScatterUpdate",category:"slice_join",inputs:[{start:0,name:"tensor",type:"tensor"},{start:1,name:"indices",type:"tensor"},{start:2,name:"values",type:"tensor"}]}],Vz=Object.freeze(Object.defineProperty({__proto__:null,json:Lz},Symbol.toStringTag,{value:"Module"}));const Bz=[{tfOpName:"SparseFillEmptyRows",category:"sparse",inputs:[{start:0,name:"indices",type:"tensor"},{start:1,name:"values",type:"tensor"},{start:2,name:"denseShape",type:"tensor"},{start:3,name:"defaultValue",type:"tensor"}]},{tfOpName:"SparseReshape",category:"sparse",inputs:[{start:0,name:"inputIndices",type:"tensor"},{start:1,name:"inputShape",type:"tensor"},{start:2,name:"newShape",type:"tensor"}],attrs:[{tfName:"T",name:"dtype",type:"dtype",notSupported:!0}]},{tfOpName:"SparseSegmentMean",category:"sparse",inputs:[{start:0,name:"data",type:"tensor"},{start:1,name:"indices",type:"tensor"},{start:2,name:"segmentIds",type:"tensor"}]},{tfOpName:"SparseSegmentSum",category:"sparse",inputs:[{start:0,name:"data",type:"tensor"},{start:1,name:"indices",type:"tensor"},{start:2,name:"segmentIds",type:"tensor"}]}],Mz=Object.freeze(Object.defineProperty({__proto__:null,json:Bz},Symbol.toStringTag,{value:"Module"}));const Wz=[{tfOpName:"FFT",category:"spectral",inputs:[{start:0,name:"x",type:"tensor"}]},{tfOpName:"IFFT",category:"spectral",inputs:[{start:0,name:"x",type:"tensor"}]},{tfOpName:"RFFT",category:"spectral",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"fft_length",type:"number",notSupported:!0}]},{tfOpName:"IRFFT",category:"spectral",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"fft_length",type:"number",notSupported:!0}]}],zz=Object.freeze(Object.defineProperty({__proto__:null,json:Wz},Symbol.toStringTag,{value:"Module"}));const Uz=[{tfOpName:"StaticRegexReplace",category:"string",inputs:[{start:0,name:"input",type:"tensor"}],attrs:[{tfName:"pattern",name:"pattern",type:"string"},{tfName:"rewrite",name:"rewrite",type:"string"},{tfName:"replace_global",name:"replaceGlobal",type:"bool"}]},{tfOpName:"StringNGrams",category:"string",inputs:[{start:0,name:"data",type:"tensor"},{start:1,name:"dataSplits",type:"tensor"}],attrs:[{tfName:"separator",name:"separator",type:"string"},{tfName:"ngram_widths",name:"nGramWidths",type:"number[]"},{tfName:"left_pad",name:"leftPad",type:"string"},{tfName:"right_pad",name:"rightPad",type:"string"},{tfName:"pad_width",name:"padWidth",type:"number"},{tfName:"preserve_short_sequences",name:"preserveShortSequences",type:"bool"}],outputs:["ngrams","ngrams_splits"]},{tfOpName:"StringSplit",category:"string",inputs:[{start:0,name:"input",type:"tensor"},{start:1,name:"delimiter",type:"tensor"}],attrs:[{tfName:"skip_empty",name:"skipEmpty",type:"bool"}],outputs:["indices","values","shape"]},{tfOpName:"StringToHashBucketFast",category:"string",inputs:[{start:0,name:"input",type:"tensor"}],attrs:[{tfName:"num_buckets",name:"numBuckets",type:"number"}]}],Gz=Object.freeze(Object.defineProperty({__proto__:null,json:Uz},Symbol.toStringTag,{value:"Module"}));const Hz=[{tfOpName:"Cast",category:"transformation",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"SrcT",name:"sdtype",type:"dtype",notSupported:!0},{tfName:"DstT",name:"dtype",type:"dtype"}]},{tfOpName:"ExpandDims",category:"transformation",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"axis",type:"number"}]},{tfOpName:"MirrorPad",category:"transformation",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"padding",type:"number[]"}],attrs:[{tfName:"mode",name:"mode",type:"string"}]},{tfOpName:"Pad",category:"transformation",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"padding",type:"number[]"}],attrs:[{tfName:"constant_value",name:"constantValue",type:"number",defaultValue:0}]},{tfOpName:"PadV2",category:"transformation",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"padding",type:"number[]"},{start:2,name:"constantValue",type:"number",defaultValue:0}]},{tfOpName:"Reshape",category:"transformation",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"shape",type:"number[]"}]},{tfOpName:"EnsureShape",category:"transformation",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"shape",type:"number[]"}]},{tfOpName:"Squeeze",category:"transformation",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"axis",tfDeprecatedName:"squeeze_dims",name:"axis",type:"number[]"}]},{tfOpName:"SpaceToBatchND",category:"transformation",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"blockShape",type:"number[]"},{start:2,name:"paddings",type:"number[]"}]},{tfOpName:"BatchToSpaceND",category:"transformation",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"blockShape",type:"number[]"},{start:2,name:"crops",type:"number[]"}]},{tfOpName:"DepthToSpace",category:"transformation",inputs:[{start:0,name:"x",type:"tensor"}],attrs:[{tfName:"block_size",name:"blockSize",type:"number"},{tfName:"data_format",name:"dataFormat",type:"string"}]},{tfOpName:"BroadcastTo",category:"transformation",inputs:[{start:0,name:"x",type:"tensor"},{start:1,name:"shape",type:"number[]"}],attrs:[]},{tfOpName:"BroadcastArgs",category:"transformation",inputs:[{start:0,name:"s0",type:"tensor"},{start:1,name:"s1",type:"tensor"}],attrs:[]}],jz=Object.freeze(Object.defineProperty({__proto__:null,json:Hz},Symbol.toStringTag,{value:"Module"}));class Vh{static get Instance(){return this._instance||(this._instance=new this)}constructor(){const e=[lz,pz,fz,gz,xz,wz,vz,Cz,Iz,kz,Rz,Az,Dz,Pz,Vz,Mz,zz,Gz,jz],t=[].concat(...e.map(s=>s.json));this.opMappers=t.reduce((s,r)=>(s[r.tfOpName]=r,s),{})}transformGraph(e,t={}){const s=e.node,r=[],a=[],o=[],i=s.reduce((g,m)=>(g[m.name]=this.mapNode(m),m.op.startsWith("Placeholder")?r.push(g[m.name]):m.op==="Const"?a.push(g[m.name]):(m.input==null||m.input.length===0)&&o.push(g[m.name]),g),{});let c=[];const u=[];let l={},d={};t!=null&&(l=this.mapSignatureEntries(t.inputs),d=this.mapSignatureEntries(t.outputs));const p=Object.keys(i);p.forEach(g=>{const m=i[g];m.inputNames.forEach((y,x)=>{const[$,,w]=on(y),N=i[$];if(N.outputs!=null){const I=N.outputs.indexOf(w);if(I!==-1){const E=`${$}:${I}`;m.inputNames[x]=E}}m.inputs.push(N),N.children.push(m)})}),Object.keys(d).length===0?p.forEach(g=>{const m=i[g];m.children.length===0&&u.push(m)}):Object.keys(d).forEach(g=>{const[m]=on(g),y=i[m];y!=null&&(y.signatureKey=d[g],u.push(y))}),Object.keys(l).length>0?Object.keys(l).forEach(g=>{const[m]=on(g),y=i[m];y&&(y.signatureKey=l[g],c.push(y))}):c=r;let h={};e.library!=null&&e.library.function!=null&&(h=e.library.function.reduce((g,m)=>(g[m.signature.name]=this.mapFunction(m),g),{}));const f={nodes:i,inputs:c,outputs:u,weights:a,placeholders:r,signature:t,functions:h};return o.length>0&&(f.initNodes=o),f}mapSignatureEntries(e){return Object.keys(e||{}).reduce((t,s)=>(t[e[s].name]=s,t),{})}mapNode(e){const t=Ub(e.op)||this.opMappers[e.op]||{};e.attr==null&&(e.attr={});const s={name:e.name,op:e.op,category:t.category,inputNames:(e.input||[]).map(r=>r.startsWith("^")?r.slice(1):r),inputs:[],children:[],inputParams:{},attrParams:{},rawAttrs:e.attr,outputs:t.outputs};return t.inputs!=null&&(s.inputParams=t.inputs.reduce((r,a)=>(r[a.name]={type:a.type,inputIndexStart:a.start,inputIndexEnd:a.end},r),{})),t.attrs!=null&&(s.attrParams=t.attrs.reduce((r,a)=>{const o=a.type;let i;switch(a.type){case"string":i=il(e.attr,a.tfName,a.defaultValue),i===void 0&&a.tfDeprecatedName&&(i=il(e.attr,a.tfDeprecatedName,a.defaultValue));break;case"string[]":i=fl(e.attr,a.tfName,a.defaultValue),i===void 0&&a.tfDeprecatedName&&(i=fl(e.attr,a.tfDeprecatedName,a.defaultValue));break;case"number":i=ul(e.attr,a.tfName,a.defaultValue||0),i===void 0&&a.tfDeprecatedName&&(i=ul(e.attr,a.tfDeprecatedName,a.defaultValue));break;case"number[]":i=hl(e.attr,a.tfName,a.defaultValue),i===void 0&&a.tfDeprecatedName&&(i=hl(e.attr,a.tfDeprecatedName,a.defaultValue));break;case"bool":i=cl(e.attr,a.tfName,a.defaultValue),i===void 0&&a.tfDeprecatedName&&(i=cl(e.attr,a.tfDeprecatedName,a.defaultValue));break;case"bool[]":i=gl(e.attr,a.tfName,a.defaultValue),i===void 0&&a.tfDeprecatedName&&(i=gl(e.attr,a.tfDeprecatedName,a.defaultValue));break;case"shape":i=pl(e.attr,a.tfName,a.defaultValue),i===void 0&&a.tfDeprecatedName&&(i=pl(e.attr,a.tfDeprecatedName,a.defaultValue));break;case"shape[]":i=ml(e.attr,a.tfName,a.defaultValue),i===void 0&&a.tfDeprecatedName&&(i=ml(e.attr,a.tfDeprecatedName,a.defaultValue));break;case"dtype":i=ll(e.attr,a.tfName,a.defaultValue),i===void 0&&a.tfDeprecatedName&&(i=ll(e.attr,a.tfDeprecatedName,a.defaultValue));break;case"dtype[]":i=dl(e.attr,a.tfName,a.defaultValue),i===void 0&&a.tfDeprecatedName&&(i=dl(e.attr,a.tfDeprecatedName,a.defaultValue));break;case"func":i=Bh(e.attr,a.tfName,a.defaultValue),i===void 0&&a.tfDeprecatedName&&(i=Bh(e.attr,a.tfDeprecatedName,a.defaultValue));break;case"tensor":case"tensors":break;default:throw new Error(`Unsupported param type: ${a.type} for op: ${e.op}`)}return r[a.name]={value:i,type:o},r},{})),s}mapFunction(e){const t=e.nodeDef,s=[],r=[];let a={};t!=null&&(a=t.reduce((d,p)=>(d[p.name]=this.mapNode(p),p.op==="Const"&&r.push(d[p.name]),d),{}));const o=[],i=[];e.signature.inputArg.forEach(d=>{const[p]=on(d.name),h={name:p,op:"Placeholder",inputs:[],inputNames:[],category:"graph",inputParams:{},attrParams:{dtype:{value:Rp(d.type),type:"dtype"}},children:[]};h.signatureKey=d.name,o.push(h),a[p]=h}),Object.keys(a).forEach(d=>{const p=a[d];p.inputNames.forEach((h,f)=>{const[g,,m]=on(h),y=a[g];if(y.outputs!=null){const x=y.outputs.indexOf(m);if(x!==-1){const $=`${g}:${x}`;p.inputNames[f]=$}}p.inputs.push(y),y.children.push(p)})});const u=e.ret;e.signature.outputArg.forEach(d=>{const[p,h]=on(u[d.name]),f=a[p];f!=null&&(f.defaultOutput=h,i.push(f))});const l=this.mapArgsToSignature(e);return{nodes:a,inputs:o,outputs:i,weights:r,placeholders:s,signature:l}}mapArgsToSignature(e){return{methodName:e.signature.name,inputs:e.signature.inputArg.reduce((t,s)=>(t[s.name]=this.mapArgToTensorInfo(s),t),{}),outputs:e.signature.outputArg.reduce((t,s)=>(t[s.name]=this.mapArgToTensorInfo(s,e.ret),t),{})}}mapArgToTensorInfo(e,t){let s=e.name;return t!=null&&(s=t[s]),{name:s,dtype:e.type}}}function qz(n){const e=L().global;if(typeof e.atob<"u")return e.atob(n);if(typeof Buffer<"u")return new Buffer(n,"base64").toString();throw new Error("Unable to decode base64 in this environment. Missing built-in atob() or Buffer()")}function Gb(n,e){const t=Array.isArray(n)?String.fromCharCode.apply(null,n):qz(n);return e?t:t.toLowerCase()}function il(n,e,t,s=!1){const r=n[e];return r!=null?Gb(r.s,s):t}function cl(n,e,t){const s=n[e];return s?s.b:t}function ul(n,e,t){const s=n[e]||{},r=s.i!=null?s.i:s.f!=null?s.f:t;return typeof r=="number"?r:parseInt(r,10)}function Rp(n){switch(typeof n=="string"&&(n=gt[n]),n){case gt.DT_FLOAT:case gt.DT_HALF:return"float32";case gt.DT_INT32:case gt.DT_INT64:case gt.DT_INT8:case gt.DT_UINT8:return"int32";case gt.DT_BOOL:return"bool";case gt.DT_DOUBLE:return"float32";case gt.DT_STRING:return"string";case gt.DT_COMPLEX64:case gt.DT_COMPLEX128:return"complex64";default:return null}}function Bh(n,e,t){const s=n[e];return s&&s.func?s.func.name:t}function ll(n,e,t){const s=n[e];return s&&s.type?Rp(s.type):t}function dl(n,e,t){const s=n[e];return s&&s.list&&s.list.type?s.list.type.map(r=>Rp(r)):t}function Hb(n){if(!n.unknownRank)return n.dim!=null?n.dim.map(e=>typeof e.size=="number"?e.size:parseInt(e.size,10)):[]}function pl(n,e,t){const s=n[e];return s&&s.shape?Hb(s.shape):t}function hl(n,e,t){const s=n[e];return s?((s.list.f&&s.list.f.length?s.list.f:s.list.i)||[]).map(r=>typeof r=="number"?r:parseInt(r,10)):t}function fl(n,e,t,s=!1){const r=n[e];return r&&r.list&&r.list.s?r.list.s.map(a=>Gb(a,s)):t}function ml(n,e,t){const s=n[e];return s&&s.list&&s.list.shape?s.list.shape.map(r=>Hb(r)):t}function gl(n,e,t){const s=n[e];return s&&s.list&&s.list.b?s.list.b:t}class Kz{constructor(e,t,s){this.node=e,this.tensorMap=t,this.context=s,this.inputs=[],this.attrs={},this.inputs=e.inputNames.map(r=>this.getInput(r)),e.rawAttrs!=null&&(this.attrs=Object.keys(e.rawAttrs).reduce((r,a)=>(r[a]=this.getAttr(a),r),{}))}getInput(e){return Xe(e,this.tensorMap,this.context)}getAttr(e,t){const s=this.node.rawAttrs[e];if(s.tensor!=null)return Xe(e,this.tensorMap,this.context);if(s.i!=null||s.f!=null)return ul(this.node.rawAttrs,e,t);if(s.s!=null)return il(this.node.rawAttrs,e,t);if(s.b!=null)return cl(this.node.rawAttrs,e,t);if(s.shape!=null)return pl(this.node.rawAttrs,e,t);if(s.type!=null)return ll(this.node.rawAttrs,e,t);if(s.list!=null){if(s.list.i!=null||s.list.f!=null)return hl(this.node.rawAttrs,e,t);if(s.list.s!=null)return fl(this.node.rawAttrs,e,t);if(s.list.shape!=null)return ml(this.node.rawAttrs,e,t);if(s.list.b!=null)return gl(this.node.rawAttrs,e,t);if(s.list.type!=null)return dl(this.node.rawAttrs,e,t)}return t}}const tt=Object.freeze(Object.defineProperty({__proto__:null,OP_SCOPE_SUFFIX:Bl,abs:xt,acos:Of,acosh:Df,add:oe,addN:Ff,all:Pf,any:Lf,argMax:Vf,argMin:Bf,asin:Mf,asinh:Wf,atan:zf,atan2:Uf,atanh:Gf,avgPool:ql,avgPool3d:Hf,basicLSTMCell:jf,batchNorm:za,batchNorm2d:qf,batchNorm3d:Kf,batchNorm4d:Xf,batchToSpaceND:Kl,bincount:Xl,bitwiseAnd:Yf,booleanMaskAsync:Fg,broadcastArgs:Qf,broadcastTo:As,buffer:ie,cast:ke,ceil:Zf,clipByValue:Jf,clone:dn,complex:fn,concat:nt,concat1d:em,concat2d:tm,concat3d:nm,concat4d:sm,conv1d:rm,conv2d:Ua,conv2dTranspose:om,conv3d:im,conv3dTranspose:cm,cos:um,cosh:lm,cosineWindow:Jc,cumprod:dm,cumsum:pm,denseBincount:hm,depthToSpace:fm,depthwiseConv2d:zc,diag:mm,dilation2d:gm,div:Te,divNoNan:ym,dot:xm,dropout:Mg,einsum:es,elu:Zl,enclosingPowerOfTwo:Td,ensureShape:bm,equal:Ql,erf:wm,euclideanNorm:Nm,exp:Ln,expandDims:an,expm1:Cm,eye:ed,fft:Kc,fill:Ks,floor:td,floorDiv:Hl,fused:zg,gather:nd,gatherND:Bg,greater:ja,greaterEqual:sd,ifft:kr,imag:qa,image:qg,inTopKAsync:Wg,irfft:$d,isFinite:Sm,isInf:Im,isNaN:Tm,leakyRelu:rd,less:Fo,lessEqual:Uc,linalg:Kg,linspace:km,localResponseNormalization:Em,log:Vs,log1p:ad,logSigmoid:_m,logSoftmax:Am,logSumExp:id,logicalAnd:Sr,logicalNot:cd,logicalOr:ud,logicalXor:Om,losses:Xg,lowerBound:Dm,matMul:ge,max:is,maxPool:ld,maxPool3d:Fm,maxPoolWithArgmax:Pm,maximum:dd,mean:Ir,meshgrid:Lm,min:Do,minimum:Tr,mirrorPad:Vm,mod:Bm,moments:Mm,movingAverage:Pg,mul:Q,multiRNNCell:Wm,multinomial:zm,neg:Ut,norm:Ha,notEqual:pd,oneHot:Po,ones:Rn,onesLike:Um,op:_,outerProduct:Gm,pad:Xs,pad1d:Hm,pad2d:jm,pad3d:qm,pad4d:Km,pool:Xm,pow:Ls,prelu:fd,print:Gl,prod:Ym,raggedGather:Qm,raggedRange:Zm,raggedTensorToTensor:Jm,rand:eg,randomGamma:sg,randomNormal:xd,randomStandardNormal:rg,randomUniform:qc,randomUniformInt:ag,range:Bs,real:Ms,reciprocal:og,relu:Ka,relu6:bd,reshape:G,reverse:Bn,reverse1d:ig,reverse2d:cg,reverse3d:ug,reverse4d:lg,rfft:Xc,round:wd,rsqrt:dg,scalar:pe,scatterND:Lg,searchSorted:Hc,selu:pg,separableConv2d:hg,setdiff1dAsync:fg,sigmoid:os,sign:mg,signal:jg,sin:gg,sinh:yg,slice:ve,slice1d:xg,slice2d:bg,slice3d:wg,slice4d:$g,softmax:vg,softplus:od,spaceToBatchND:hd,sparse:Yg,sparseToDense:Vg,spectral:Hg,split:Ws,sqrt:Zt,square:At,squaredDifference:vd,squeeze:Yc,stack:en,step:Nd,stridedSlice:Ng,string:Qg,sub:le,sum:Ie,tan:Cg,tanh:Oo,tensor:zt,tensor1d:It,tensor2d:Ds,tensor3d:Cd,tensor4d:Sg,tensor5d:Ig,tensor6d:Tg,tensorScatterUpdate:kg,tile:Os,topk:Eg,transpose:Er,truncatedNormal:Rg,unique:_g,unsortedSegmentSum:Ag,unstack:Hn,upperBound:Og,variable:Dg,where:pn,whereAsync:Id,zeros:Vn,zerosLike:$t},Symbol.toStringTag,{value:"Module"}));const Xz=(n,e,t,s=tt)=>{switch(n.op){case"BiasAdd":case"AddV2":case"Add":return[s.add(b("a",n,e,t),b("b",n,e,t))];case"AddN":return[s.addN(b("tensors",n,e,t))];case"FloorMod":case"Mod":return[s.mod(b("a",n,e,t),b("b",n,e,t))];case"Mul":return[s.mul(b("a",n,e,t),b("b",n,e,t))];case"RealDiv":case"Div":return[s.div(b("a",n,e,t),b("b",n,e,t))];case"DivNoNan":return[s.divNoNan(b("a",n,e,t),b("b",n,e,t))];case"FloorDiv":return[s.floorDiv(b("a",n,e,t),b("b",n,e,t))];case"Sub":return[s.sub(b("a",n,e,t),b("b",n,e,t))];case"Minimum":return[s.minimum(b("a",n,e,t),b("b",n,e,t))];case"Maximum":return[s.maximum(b("a",n,e,t),b("b",n,e,t))];case"Pow":return[s.pow(b("a",n,e,t),b("b",n,e,t))];case"SquaredDifference":return[s.squaredDifference(b("a",n,e,t),b("b",n,e,t))];default:throw TypeError(`Node type ${n.op} is not implemented`)}};const Yz=(n,e,t,s=tt)=>{switch(n.op){case"Abs":case"ComplexAbs":return[s.abs(b("x",n,e,t))];case"Acos":return[s.acos(b("x",n,e,t))];case"Acosh":return[s.acosh(b("x",n,e,t))];case"Asin":return[s.asin(b("x",n,e,t))];case"Asinh":return[s.asinh(b("x",n,e,t))];case"Atan":return[s.atan(b("x",n,e,t))];case"Atan2":return[s.atan2(b("x",n,e,t),b("y",n,e,t))];case"Atanh":return[s.atanh(b("x",n,e,t))];case"Ceil":return[s.ceil(b("x",n,e,t))];case"Complex":return[s.complex(b("real",n,e,t),b("imag",n,e,t))];case"Cos":return[s.cos(b("x",n,e,t))];case"Cosh":return[s.cosh(b("x",n,e,t))];case"Elu":return[s.elu(b("x",n,e,t))];case"Erf":return[s.erf(b("x",n,e,t))];case"Exp":return[s.exp(b("x",n,e,t))];case"Expm1":return[s.expm1(b("x",n,e,t))];case"Floor":return[s.floor(b("x",n,e,t))];case"Log":return[s.log(b("x",n,e,t))];case"Log1p":return[s.log1p(b("x",n,e,t))];case"Imag":return[s.imag(b("x",n,e,t))];case"Neg":return[s.neg(b("x",n,e,t))];case"Reciprocal":return[s.reciprocal(b("x",n,e,t))];case"Real":return[s.real(b("x",n,e,t))];case"Relu":return[s.relu(b("x",n,e,t))];case"Round":return[s.round(b("x",n,e,t))];case"Selu":return[s.selu(b("x",n,e,t))];case"Sigmoid":return[s.sigmoid(b("x",n,e,t))];case"Sin":return[s.sin(b("x",n,e,t))];case"Sign":return[s.sign(b("x",n,e,t))];case"Sinh":return[s.sinh(b("x",n,e,t))];case"Softplus":return[s.softplus(b("x",n,e,t))];case"Sqrt":return[s.sqrt(b("x",n,e,t))];case"Square":return[s.square(b("x",n,e,t))];case"Tanh":return[s.tanh(b("x",n,e,t))];case"Tan":return[s.tan(b("x",n,e,t))];case"ClipByValue":return[s.clipByValue(b("x",n,e,t),b("clipValueMin",n,e,t),b("clipValueMax",n,e,t))];case"Relu6":return[s.relu6(b("x",n,e,t))];case"Rsqrt":return[s.rsqrt(Xe(n.inputNames[0],e,t))];case"LeakyRelu":return[s.leakyRelu(b("x",n,e,t),b("alpha",n,e,t))];case"Prelu":return[s.prelu(b("x",n,e,t),b("alpha",n,e,t))];case"IsNan":return[s.isNaN(Xe(n.inputNames[0],e,t))];case"IsInf":return[s.isInf(Xe(n.inputNames[0],e,t))];case"IsFinite":return[s.isFinite(Xe(n.inputNames[0],e,t))];default:throw TypeError(`Node type ${n.op} is not implemented`)}};function Rt(n,e,t=""){if(!(typeof n=="number"||typeof e=="number")){S(n.length===e.length,()=>t+` Shapes ${n} and ${e} must match`);for(let s=0;s<n.length;s++){const r=n[s],a=e[s];S(r<0||a<0||r===a,()=>t+` Shapes ${n} and ${e} must match`)}}}function Mh(n){return!(typeof n=="number"||n.some(e=>e<0))}function ir(n,e,t){let s=yl(n,t);const r=!Mh(s);if(r&&e.length===0)throw new Error(`Tried to calculate elements of an empty list with non-fully-defined elementShape: ${s}`);if(r&&e.forEach(a=>{s=yl(a.shape,s)}),!Mh(s))throw new Error(`Non-fully-defined elementShape: ${s}`);return s}function yl(n,e){if(typeof n=="number")return e;if(typeof e=="number")return n;if(n.length!==e.length)throw new Error(`Incompatible ranks during merge: ${n} vs. ${e}`);const t=[];for(let s=0;s<n.length;++s){const r=n[s],a=e[s];if(r>=0&&a>=0&&r!==a)throw new Error(`Incompatible shape during merge: ${n} vs. ${e}`);t[s]=r>=0?r:a}return t}class Qz{constructor(e,t,s,r,a,o,i){this.name=e,this.dtype=t,this.maxSize=s,this.elementShape=r,this.identicalElementShapes=a,this.dynamicSize=o,this.clearAfterRead=i,this.tensors=[],this.closed_=!1,this.idTensor=pe(0),Mt(this.idTensor)}get id(){return this.idTensor.id}get closed(){return this.closed_}clearAndClose(e){this.tensors.forEach(t=>{(e==null||!e.has(t.tensor.id))&&t.tensor.dispose()}),this.tensors=[],this.closed_=!0,this.idTensor.dispose()}size(){return this.tensors.length}read(e){if(this.closed_)throw new Error(`TensorArray ${this.name} has already been closed.`);if(e<0||e>=this.size())throw new Error(`Tried to read from index ${e}, but array size is: ${this.size()}`);const t=this.tensors[e];if(t.cleared)throw new Error(`TensorArray ${this.name}: Could not read index ${e} twice because it was cleared after a previous read (perhaps try setting clear_after_read = false?).`);return this.clearAfterRead&&(t.cleared=!0),t.read=!0,t.tensor}readMany(e){return e.map(t=>this.read(t))}write(e,t){if(this.closed_)throw new Error(`TensorArray ${this.name} has already been closed.`);if(e<0||!this.dynamicSize&&e>=this.maxSize)throw new Error(`Tried to write to index ${e}, but array is not resizeable and size is: ${this.maxSize}`);const s=this.tensors[e]||{};if(t.dtype!==this.dtype)throw new Error(`TensorArray ${this.name}: Could not write to TensorArray index ${e},
          because the value dtype is ${t.dtype}, but TensorArray dtype is ${this.dtype}.`);if(this.size()===0&&(this.elementShape==null||this.elementShape.length===0)&&(this.elementShape=t.shape),Rt(this.elementShape,t.shape,`TensorArray ${this.name}: Could not write to TensorArray index ${e}.`),s.read)throw new Error(`TensorArray ${this.name}: Could not write to TensorArray index ${e}, because it has already been read.`);if(s.written)throw new Error(`TensorArray ${this.name}: Could not write to TensorArray index ${e}, because it has already been written.`);s.tensor=t,Mt(t),s.written=!0,this.tensors[e]=s}writeMany(e,t){if(e.length!==t.length)throw new Error(`TensorArray ${this.name}: could not write multiple tensors,because the index size: ${e.length} is not the same as tensors size: ${t.length}.`);e.forEach((s,r)=>this.write(s,t[r]))}gather(e,t){if(t&&t!==this.dtype)throw new Error(`TensorArray dtype is ${this.dtype} but gather requested dtype ${t}`);if(e)e=e.slice(0,this.size());else{e=[];for(let r=0;r<this.size();r++)e.push(r)}if(e.length===0)return zt([],[0].concat(this.elementShape));const s=this.readMany(e);return Rt(this.elementShape,s[0].shape,"TensorArray shape mismatch: "),en(s,0)}concat(e){if(e&&e!==this.dtype)throw new Error(`TensorArray dtype is ${this.dtype} but concat requested dtype ${e}`);if(this.size()===0)return zt([],[0].concat(this.elementShape));const t=[];for(let r=0;r<this.size();r++)t.push(r);const s=this.readMany(t);return Rt(this.elementShape,s[0].shape,`TensorArray shape mismatch: tensor array shape (${this.elementShape}) vs first tensor shape (${s[0].shape})`),nt(s,0)}scatter(e,t){if(t.dtype!==this.dtype)throw new Error(`TensorArray dtype is ${this.dtype} but tensor has dtype ${t.dtype}`);if(e.length!==t.shape[0])throw new Error(`Expected len(indices) == tensor.shape[0], but saw: ${e.length} vs. ${t.shape[0]}`);const s=Math.max(...e);if(!this.dynamicSize&&s>=this.maxSize)throw new Error(`Max index must be < array size (${s}  vs. ${this.maxSize})`);this.writeMany(e,Hn(t,0))}split(e,t){if(t.dtype!==this.dtype)throw new Error(`TensorArray dtype is ${this.dtype} but tensor has dtype ${t.dtype}`);let s=0;const r=e.map(c=>(s+=c,s));if(s!==t.shape[0])throw new Error(`Expected sum of lengths to be equal to
          tensor.shape[0], but sum of lengths is
        ${s}, and tensor's shape is: ${t.shape}`);if(!this.dynamicSize&&e.length!==this.maxSize)throw new Error(`TensorArray's size is not equal to the size of lengths (${this.maxSize} vs. ${e.length}), and the TensorArray is not marked as dynamically resizeable`);const a=s===0?0:t.size/s,o=[];me(()=>{t=G(t,[1,s,a]);for(let c=0;c<e.length;++c){const l=[0,c===0?0:r[c-1],0],d=[1,e[c],a];o[c]=G(ve(t,l,d),this.elementShape)}return o});const i=[];for(let c=0;c<e.length;c++)i[c]=c;this.writeMany(i,o)}}class xs{get id(){return this.idTensor.id}constructor(e,t,s,r=-1){this.tensors=e,this.elementShape=t,this.elementDtype=s,e?.forEach(a=>{if(s!==a.dtype)throw new Error(`Invalid data types; op elements ${s}, but list elements ${a.dtype}`);Rt(t,a.shape,"TensorList shape mismatch: "),Mt(a)}),this.idTensor=pe(0),this.maxNumElements=r,Mt(this.idTensor)}copy(){return new xs([...this.tensors],this.elementShape,this.elementDtype)}clearAndClose(e){this.tensors.forEach(t=>{(e==null||!e.has(t.id))&&t.dispose()}),this.tensors.length=0,this.idTensor.dispose()}size(){return this.tensors.length}stack(e,t,s=-1){if(t!==this.elementDtype)throw new Error(`Invalid data types; op elements ${t}, but list elements ${this.elementDtype}`);if(s!==-1&&this.tensors.length!==s)throw new Error(`Operation expected a list with ${s} elements but got a list with ${this.tensors.length} elements.`);Rt(e,this.elementShape,"TensorList shape mismatch: ");const r=ir(this.elementShape,this.tensors,e);return me(()=>{const a=this.tensors.map(o=>G(o,r));return en(a,0)})}popBack(e,t){if(t!==this.elementDtype)throw new Error(`Invalid data types; op elements ${t}, but list elements ${this.elementDtype}`);if(this.size()===0)throw new Error("Trying to pop from an empty list.");const s=ir(this.elementShape,this.tensors,e),r=this.tensors.pop();return r.kept=!1,Rt(r.shape,e,"TensorList shape mismatch: "),G(r,s)}pushBack(e){if(e.dtype!==this.elementDtype)throw new Error(`Invalid data types; op elements ${e.dtype}, but list elements ${this.elementDtype}`);if(Rt(e.shape,this.elementShape,"TensorList shape mismatch: "),this.maxNumElements===this.size())throw new Error("Trying to push element into a full list.");Mt(e),this.tensors.push(e)}resize(e){if(e<0)throw new Error(`TensorListResize expects size to be non-negative. Got: ${e}`);if(this.maxNumElements!==-1&&e>this.maxNumElements)throw new Error(`TensorListResize input size ${e} is greater maxNumElement ${this.maxNumElements}.`);const t=new xs([],this.elementShape,this.elementDtype,this.maxNumElements);t.tensors.length=e;for(let s=0;s<Math.min(this.tensors.length,e);++s)t.tensors[s]=this.tensors[s];return t}getItem(e,t,s){if(s!==this.elementDtype)throw new Error(`Invalid data types; op elements ${s}, but list elements ${this.elementDtype}`);if(e<0||e>this.tensors.length)throw new Error(`Trying to access element ${e} in a list with ${this.tensors.length} elements.`);if(this.tensors[e]==null)throw new Error(`element at index ${e} is null.`);Rt(this.tensors[e].shape,t,"TensorList shape mismatch: ");const r=ir(this.elementShape,this.tensors,t);return G(this.tensors[e],r)}setItem(e,t){if(t.dtype!==this.elementDtype)throw new Error(`Invalid data types; op elements ${t.dtype}, but list elements ${this.elementDtype}`);if(e<0||this.maxNumElements!==-1&&e>=this.maxNumElements)throw new Error(`Trying to set element ${e} in a list with max ${this.maxNumElements} elements.`);Rt(this.elementShape,t.shape,"TensorList shape mismatch: "),Mt(t),this.tensors[e]!=null&&(this.tensors[e].kept=!1),this.tensors[e]=t}gather(e,t,s){if(t!==this.elementDtype)throw new Error(`Invalid data types; op elements ${t}, but list elements ${this.elementDtype}`);Rt(this.elementShape,s,"TensorList shape mismatch: "),e=e.slice(0,this.size());const r=ir(this.elementShape,this.tensors,s);return e.length===0?zt([],[0].concat(r)):me(()=>{const a=e.map(o=>G(this.tensors[o],r));return en(a,0)})}concat(e,t){if(e&&e!==this.elementDtype)throw new Error(`TensorList dtype is ${this.elementDtype} but concat requested dtype ${e}`);Rt(this.elementShape,t,"TensorList shape mismatch: ");const s=ir(this.elementShape,this.tensors,t);return this.size()===0?zt([],[0].concat(s)):me(()=>{const r=this.tensors.map(a=>G(a,s));return nt(r,0)})}}function Zz(n,e,t){const s=n.dtype;if(n.shape.length<1)throw new Error(`Tensor must be at least a vector, but saw shape: ${n.shape}`);if(n.dtype!==t)throw new Error(`Invalid data types; op elements ${n.dtype}, but list elements ${t}`);const r=n.shape.slice(1);Rt(r,e,"TensorList shape mismatch: ");const a=Hn(n);return new xs(a,e,s)}function Jz(n,e,t,s){return new xs([],n,e,s)}function eU(n,e,t,s){if(e.length!==n.shape[0])throw new Error(`Expected len(indices) == tensor.shape[0], but saw: ${e.length} vs. ${n.shape[0]}`);const r=Math.max(...e);if(s!=null&&s!==-1&&r>=s)throw new Error(`Max index must be < array size (${r}  vs. ${s})`);const a=new xs([],t,n.dtype,s),o=Hn(n,0);return e.forEach((i,c)=>{a.setItem(i,o[c])}),a}function tU(n,e,t){let s=0;const r=e.map(l=>(s+=l,s));if(s!==n.shape[0])throw new Error(`Expected sum of lengths to be equal to
          tensor.shape[0], but sum of lengths is
        ${s}, and tensor's shape is: ${n.shape}`);const a=n.shape.slice(1),o=yl(a,t),i=s===0?0:n.size/s,c=me(()=>{const l=[];n=G(n,[1,s,i]);for(let d=0;d<e.length;++d){const h=[0,d===0?0:r[d-1],0],f=[1,e[d],i];l[d]=G(ve(n,h,f),o)}return n.dispose(),l}),u=new xs([],t,n.dtype,e.length);for(let l=0;l<c.length;l++)u.setItem(l,c[l]);return u}const nU=async(n,e,t)=>{switch(n.op){case"If":case"StatelessIf":{const s=b("thenBranch",n,e,t),r=b("elseBranch",n,e,t),a=b("cond",n,e,t),o=b("args",n,e,t);return(await a.data())[0]?t.functionMap[s].executeFunctionAsync(o,t.tensorArrayMap,t.tensorListMap):t.functionMap[r].executeFunctionAsync(o,t.tensorArrayMap,t.tensorListMap)}case"While":case"StatelessWhile":{const s=b("body",n,e,t),r=b("cond",n,e,t),a=b("args",n,e,t),o=await t.functionMap[r].executeFunctionAsync(a,t.tensorArrayMap,t.tensorListMap),i=a.map(l=>l.id);let c=await o[0].data();o.forEach(l=>{!l.kept&&i.indexOf(l.id)===-1&&l.dispose()});let u=a;for(;c[0];){const l=u;u=await t.functionMap[s].executeFunctionAsync(u,t.tensorArrayMap,t.tensorListMap);const d=u.map(h=>h.id);l.forEach(h=>{!h.kept&&i.indexOf(h.id)===-1&&d.indexOf(h.id)===-1&&h.dispose()});const p=await t.functionMap[r].executeFunctionAsync(u,t.tensorArrayMap,t.tensorListMap);c=await p[0].data(),p.forEach(h=>{!h.kept&&i.indexOf(h.id)===-1&&d.indexOf(h.id)===-1&&h.dispose()})}return u}case"LoopCond":{const s=b("pred",n,e,t);return[cn(s)]}case"Switch":{const s=b("pred",n,e,t);let r=b("data",n,e,t);return r.kept||(r=cn(r)),(await s.data())[0]?[void 0,r]:[r,void 0]}case"Merge":{const s=n.inputNames.find(r=>Xe(r,e,t)!==void 0);if(s){const r=Xe(s,e,t);return[cn(r)]}return}case"Enter":{const s=b("frameName",n,e,t),r=b("tensor",n,e,t);return t.enterFrame(s),[cn(r)]}case"Exit":{const s=b("tensor",n,e,t);return t.exitFrame(),[cn(s)]}case"NextIteration":{const s=b("tensor",n,e,t);return t.nextIteration(),[cn(s)]}case"TensorArrayV3":{const s=b("size",n,e,t),r=b("dtype",n,e,t),a=b("elementShape",n,e,t),o=b("dynamicSize",n,e,t),i=b("clearAfterRead",n,e,t),c=b("identicalElementShapes",n,e,t),u=b("name",n,e,t),l=new Qz(u,r,s,a,c,o,i);return t.addTensorArray(l),[l.idTensor,pe(1)]}case"TensorArrayWriteV3":{const s=b("tensorArrayId",n,e,t),r=b("index",n,e,t),a=b("tensor",n,e,t),o=t.getTensorArray(s.id);return o.write(r,a),[o.idTensor]}case"TensorArrayReadV3":{const s=b("tensorArrayId",n,e,t),r=b("index",n,e,t);return[t.getTensorArray(s.id).read(r)]}case"TensorArrayGatherV3":{const s=b("tensorArrayId",n,e,t),r=b("indices",n,e,t),a=b("dtype",n,e,t);return[t.getTensorArray(s.id).gather(r,a)]}case"TensorArrayScatterV3":{const s=b("tensorArrayId",n,e,t),r=b("indices",n,e,t),a=b("tensor",n,e,t),o=t.getTensorArray(s.id);return o.scatter(r,a),[o.idTensor]}case"TensorArrayConcatV3":{const s=b("tensorArrayId",n,e,t),r=t.getTensorArray(s.id),a=b("dtype",n,e,t);return[r.concat(a)]}case"TensorArraySplitV3":{const s=b("tensorArrayId",n,e,t),r=b("tensor",n,e,t),a=b("lengths",n,e,t),o=t.getTensorArray(s.id);return o.split(a,r),[o.idTensor]}case"TensorArraySizeV3":{const s=b("tensorArrayId",n,e,t),r=t.getTensorArray(s.id);return[pe(r.size(),"int32")]}case"TensorArrayCloseV3":{const s=b("tensorArrayId",n,e,t),r=t.getTensorArray(s.id);return r.clearAndClose(),[r.idTensor]}case"TensorListSetItem":{const s=b("tensorListId",n,e,t),r=b("index",n,e,t),a=b("tensor",n,e,t),o=t.getTensorList(s.id);return o.setItem(r,a),[o.idTensor]}case"TensorListGetItem":{const s=b("tensorListId",n,e,t),r=b("index",n,e,t),a=b("elementShape",n,e,t),o=b("elementDType",n,e,t);return[t.getTensorList(s.id).getItem(r,a,o)]}case"TensorListScatterV2":case"TensorListScatter":{const s=b("indices",n,e,t),r=b("tensor",n,e,t),a=b("elementShape",n,e,t),o=b("numElements",n,e,t),i=eU(r,s,a,o);return t.addTensorList(i),[i.idTensor]}case"TensorListReserve":case"EmptyTensorList":{const s=b("elementShape",n,e,t),r=b("elementDType",n,e,t);let a;n.op==="TensorListReserve"?a="numElements":a="maxNumElements";const o=b(a,n,e,t),i=n.op==="TensorListReserve"?-1:o,c=Jz(s,r,o,i);return t.addTensorList(c),[c.idTensor]}case"TensorListGather":{const s=b("tensorListId",n,e,t),r=b("indices",n,e,t),a=b("elementShape",n,e,t),o=b("elementDType",n,e,t);return[t.getTensorList(s.id).gather(r,o,a)]}case"TensorListStack":{const s=b("tensorListId",n,e,t),r=b("elementShape",n,e,t),a=b("elementDType",n,e,t),o=b("numElements",n,e,t);return[t.getTensorList(s.id).stack(r,a,o)]}case"TensorListFromTensor":{const s=b("tensor",n,e,t),r=b("elementShape",n,e,t),a=b("elementDType",n,e,t),o=Zz(s,r,a);return t.addTensorList(o),[o.idTensor]}case"TensorListConcat":case"TensorListConcatV2":{const s=b("tensorListId",n,e,t),r=t.getTensorList(s.id),a=b("dtype",n,e,t),o=b("elementShape",n,e,t);return[r.concat(a,o)]}case"TensorListPushBack":{const s=b("tensorListId",n,e,t),r=b("tensor",n,e,t),a=t.getTensorList(s.id);return a.pushBack(r),[a.idTensor]}case"TensorListPopBack":{const s=b("tensorListId",n,e,t),r=b("elementShape",n,e,t),a=b("elementDType",n,e,t);return[t.getTensorList(s.id).popBack(r,a)]}case"TensorListSplit":{const s=b("tensor",n,e,t),r=b("elementShape",n,e,t),a=b("lengths",n,e,t),o=tU(s,a,r);return t.addTensorList(o),[o.idTensor]}case"TensorListLength":{const s=b("tensorListId",n,e,t),r=t.getTensorList(s.id);return[pe(r.size(),"int32")]}case"TensorListResize":{const s=b("tensorListId",n,e,t),r=b("size",n,e,t),o=t.getTensorList(s.id).resize(r);return t.addTensorList(o),[o.idTensor]}default:throw TypeError(`Node type ${n.op} is not implemented`)}};function Wh(n,e,t){const[s,r]=b("fusedOps",n,e,t),a=s==="biasadd",o=!a,i=r==="prelu",c=s==="fusedbatchnorm",u=b("numArgs",n,e,t);if(a){if(i&&u!==2)throw new Error("FusedConv2d and DepthwiseConv2d with BiasAdd and Prelu must have two extra arguments: bias and alpha.");if(!i&&a&&u!==1)throw new Error("FusedConv2d and DepthwiseConv2d with BiasAdd must have one extra argument: bias.")}if(c)throw new Error("FusedConv2d and DepthwiseConv2d with FusedBatchNorm is not supported");const l=b("strides",n,e,t),d=To(n,e,t),p=b("dataFormat",n,e,t).toUpperCase(),h=b("dilations",n,e,t);let[f,g]=b("args",n,e,t);o&&(g=f,f=void 0);const m=b("leakyreluAlpha",n,e,t);return{stride:l,pad:d,dataFormat:p,dilations:h,biasArg:f,preluArg:g,activationFunc:r,leakyreluAlpha:m}}const sU=(n,e,t,s=tt)=>{switch(n.op){case"Conv1D":{const r=b("stride",n,e,t),a=b("pad",n,e,t),o=b("dataFormat",n,e,t).toUpperCase(),i=b("dilation",n,e,t);return[s.conv1d(b("x",n,e,t),b("filter",n,e,t),r,a,o,i)]}case"Conv2D":{const r=b("strides",n,e,t),a=To(n,e,t),o=b("dataFormat",n,e,t).toUpperCase(),i=b("dilations",n,e,t);return[s.conv2d(b("x",n,e,t),b("filter",n,e,t),[r[1],r[2]],a,o,[i[1],i[2]])]}case"_FusedConv2D":{const{stride:r,pad:a,dataFormat:o,dilations:i,biasArg:c,preluArg:u,activationFunc:l,leakyreluAlpha:d}=Wh(n,e,t);return[s.fused.conv2d({x:b("x",n,e,t),filter:b("filter",n,e,t),strides:[r[1],r[2]],pad:a,dataFormat:o,dilations:[i[1],i[2]],bias:c,activation:l,preluActivationWeights:u,leakyreluAlpha:d})]}case"FusedDepthwiseConv2dNative":{const{stride:r,pad:a,dataFormat:o,dilations:i,biasArg:c,preluArg:u,activationFunc:l,leakyreluAlpha:d}=Wh(n,e,t);return[s.fused.depthwiseConv2d({x:b("x",n,e,t),filter:b("filter",n,e,t),strides:[r[1],r[2]],pad:a,dataFormat:o,dilations:[i[1],i[2]],bias:c,activation:l,preluActivationWeights:u,leakyreluAlpha:d})]}case"Conv2DBackpropInput":case"Conv2dTranspose":{const r=b("outputShape",n,e,t),a=b("strides",n,e,t),o=To(n,e,t);return[s.conv2dTranspose(b("x",n,e,t),b("filter",n,e,t),r,[a[1],a[2]],o)]}case"DepthwiseConv2dNative":case"DepthwiseConv2d":{const r=b("strides",n,e,t),a=To(n,e,t),o=b("dilations",n,e,t),i=b("dataFormat",n,e,t).toUpperCase();return[s.depthwiseConv2d(b("input",n,e,t),b("filter",n,e,t),[r[1],r[2]],a,i,[o[1],o[2]])]}case"Conv3D":{const r=b("strides",n,e,t),a=b("pad",n,e,t),o=b("dataFormat",n,e,t).toUpperCase(),i=b("dilations",n,e,t);return[s.conv3d(b("x",n,e,t),b("filter",n,e,t),[r[1],r[2],r[3]],a,o,[i[1],i[2],i[3]])]}case"AvgPool":{const r=b("strides",n,e,t),a=b("pad",n,e,t),o=b("kernelSize",n,e,t);return[s.avgPool(b("x",n,e,t),[o[1],o[2]],[r[1],r[2]],a)]}case"MaxPool":{const r=b("strides",n,e,t),a=b("pad",n,e,t),o=b("kernelSize",n,e,t);return[s.maxPool(b("x",n,e,t),[o[1],o[2]],[r[1],r[2]],a)]}case"MaxPoolWithArgmax":{const r=b("strides",n,e,t),a=b("pad",n,e,t),o=b("kernelSize",n,e,t),i=b("includeBatchInIndex",n,e,t),{result:c,indexes:u}=s.maxPoolWithArgmax(b("x",n,e,t),[o[1],o[2]],[r[1],r[2]],a,i);return[c,u]}case"AvgPool3D":{const r=b("strides",n,e,t),a=b("pad",n,e,t),o=b("kernelSize",n,e,t);return[s.avgPool3d(b("x",n,e,t),[o[1],o[2],o[3]],[r[1],r[2],r[3]],a)]}case"MaxPool3D":{const r=b("strides",n,e,t),a=b("pad",n,e,t),o=b("kernelSize",n,e,t);return[s.maxPool3d(b("x",n,e,t),[o[1],o[2],o[3]],[r[1],r[2],r[3]],a)]}case"Dilation2D":{const r=b("strides",n,e,t),a=b("pad",n,e,t),o=b("dilations",n,e,t),i=r[1],c=r[2],u=o[1],l=o[2];return[s.dilation2d(b("x",n,e,t),b("filter",n,e,t),[i,c],a,[u,l],"NHWC")]}default:throw TypeError(`Node type ${n.op} is not implemented`)}};const rU=(n,e,t,s=tt)=>{switch(n.op){case"Fill":{const r=b("shape",n,e,t),a=b("dtype",n,e,t),o=b("value",n,e,t);return[s.fill(r,o,a)]}case"LinSpace":{const r=b("start",n,e,t),a=b("stop",n,e,t),o=b("num",n,e,t);return[s.linspace(r,a,o)]}case"Multinomial":{const r=b("logits",n,e,t),a=b("numSamples",n,e,t),o=b("seed",n,e,t);return[s.multinomial(r,a,o)]}case"OneHot":{const r=b("indices",n,e,t),a=b("depth",n,e,t),o=b("onValue",n,e,t),i=b("offValue",n,e,t),c=b("dtype",n,e,t);return[s.oneHot(r,a,o,i,c)]}case"Ones":return[s.ones(b("shape",n,e,t),b("dtype",n,e,t))];case"OnesLike":return[s.onesLike(b("x",n,e,t))];case"RandomStandardNormal":return[s.randomStandardNormal(b("shape",n,e,t),b("dtype",n,e,t),b("seed",n,e,t))];case"RandomUniform":return[s.randomUniform(b("shape",n,e,t),b("minval",n,e,t),b("maxval",n,e,t),b("dtype",n,e,t))];case"RandomUniformInt":return[s.randomUniformInt(b("shape",n,e,t),b("minval",n,e,t),b("maxval",n,e,t),b("seed",n,e,t))];case"Range":{const r=b("start",n,e,t),a=b("stop",n,e,t),o=b("step",n,e,t);return[s.range(r,a,o,b("dtype",n,e,t))]}case"TruncatedNormal":{const r=b("shape",n,e,t),a=b("mean",n,e,t),o=b("stdDev",n,e,t),i=b("seed",n,e,t);return[s.truncatedNormal(r,a,o,b("dtype",n,e,t),i)]}case"Zeros":return[s.zeros(b("shape",n,e,t),b("dtype",n,e,t))];case"ZerosLike":return[s.zerosLike(b("x",n,e,t))];default:throw TypeError(`Node type ${n.op} is not implemented`)}};function Ou(n,e,t){const s=b("boxes",n,e,t),r=b("scores",n,e,t),a=b("maxOutputSize",n,e,t),o=b("iouThreshold",n,e,t),i=b("scoreThreshold",n,e,t),c=b("softNmsSigma",n,e,t);return{boxes:s,scores:r,maxOutputSize:a,iouThreshold:o,scoreThreshold:i,softNmsSigma:c}}const aU=async(n,e,t,s,r=tt)=>{switch(n.op){case"NonMaxSuppressionV5":{const{boxes:a,scores:o,maxOutputSize:i,iouThreshold:c,scoreThreshold:u,softNmsSigma:l}=Ou(n,e,t),d=await r.image.nonMaxSuppressionWithScoreAsync(a,o,i,c,u,l);return[d.selectedIndices,d.selectedScores]}case"NonMaxSuppressionV4":{const{boxes:a,scores:o,maxOutputSize:i,iouThreshold:c,scoreThreshold:u}=Ou(n,e,t),l=b("padToMaxOutputSize",n,e,t),d=await r.image.nonMaxSuppressionPaddedAsync(a,o,i,c,u,l);return[d.selectedIndices,d.validOutputs]}case"NonMaxSuppressionV3":case"NonMaxSuppressionV2":{const{boxes:a,scores:o,maxOutputSize:i,iouThreshold:c,scoreThreshold:u}=Ou(n,e,t);return[await r.image.nonMaxSuppressionAsync(a,o,i,c,u)]}case"Where":{const a=r.cast(b("condition",n,e,t),"bool"),o=[await r.whereAsync(a)];return a.dispose(),o}case"ListDiff":return r.setdiff1dAsync(b("x",n,e,t),b("y",n,e,t));default:throw TypeError(`Node type ${n.op} is not implemented`)}};const oU=(n,e,t,s=tt)=>{switch(n.op){case"LowerBound":{const r=b("sortedSequence",n,e,t),a=b("values",n,e,t);return[s.lowerBound(r,a)]}case"TopKV2":{const r=b("x",n,e,t),a=b("k",n,e,t),o=b("sorted",n,e,t),i=s.topk(r,a,o);return[i.values,i.indices]}case"UpperBound":{const r=b("sortedSequence",n,e,t),a=b("values",n,e,t);return[s.upperBound(r,a)]}case"Unique":{const r=b("x",n,e,t),a=s.unique(r);return[a.values,a.indices]}case"UniqueV2":{const r=b("x",n,e,t),a=b("axis",n,e,t),o=s.unique(r,a);return[o.values,o.indices]}default:throw TypeError(`Node type ${n.op} is not implemented`)}};const iU=(n,e,t,s=tt)=>{switch(n.op){case"Const":return e[n.name];case"PlaceholderWithDefault":const r=b("default",n,e,t);return[Xe(n.name,e,t)||r];case"Placeholder":return[Xe(n.name,e,t)];case"Identity":case"StopGradient":case"FakeQuantWithMinMaxVars":{const l=b("x",n,e,t);return[cn(l)]}case"IdentityN":return b("x",n,e,t).map(l=>cn(l));case"Snapshot":const a=b("x",n,e,t);return[cn(a)];case"Shape":return[s.tensor1d(b("x",n,e,t).shape,"int32")];case"ShapeN":return b("x",n,e,t).map(l=>s.tensor1d(l.shape));case"Size":return[s.scalar(b("x",n,e,t).size,"int32")];case"Rank":return[s.scalar(b("x",n,e,t).rank,"int32")];case"NoOp":return[s.scalar(1)];case"Print":const o=b("x",n,e,t),i=b("data",n,e,t),c=b("message",n,e,t),u=b("summarize",n,e,t);console.warn("The graph has a tf.print() operation,usually used for debugging, which slows down performance."),console.log(c);for(let l=0;l<i.length;l++)console.log(Array.prototype.slice.call(i[l].dataSync()).slice(0,u));return[o];default:throw TypeError(`Node type ${n.op} is not implemented`)}};class cU{get id(){return this.handle.id}constructor(e,t){this.keyDType=e,this.valueDType=t,this.handle=pe(0),this.tensorMap=new Map,Mt(this.handle)}clearAndClose(){this.tensorMap.forEach(e=>e.dispose()),this.tensorMap.clear(),this.handle.dispose()}size(){return this.tensorMap.size}tensorSize(){return pe(this.size(),"int32")}async import(e,t){this.checkKeyAndValueTensor(e,t);const s=await e.data();return this.tensorMap.forEach(r=>r.dispose()),this.tensorMap.clear(),me(()=>{const r=Hn(t),a=s.length,o=r.length;S(a===o,()=>`The number of elements doesn't match, keys has ${a} elements, the values has ${o} elements.`);for(let i=0;i<a;i++){const c=s[i],u=r[i];Mt(u),this.tensorMap.set(c,u)}return this.handle})}async find(e,t){this.checkKeyAndValueTensor(e,t);const s=await e.data();return me(()=>{const r=[];for(let a=0;a<s.length;a++){const o=s[a],i=this.findWithDefault(o,t);r.push(i)}return en(r)})}findWithDefault(e,t){const s=this.tensorMap.get(e);return s??t}checkKeyAndValueTensor(e,t){if(e.dtype!==this.keyDType)throw new Error(`Expect key dtype ${this.keyDType}, but got ${e.dtype}`);if(t.dtype!==this.valueDType)throw new Error(`Expect value dtype ${this.valueDType}, but got ${t.dtype}`)}}const uU=async(n,e,t,s)=>{switch(n.op){case"HashTable":case"HashTableV2":{const r=s.getHashTableHandleByName(n.name);if(r!=null)return[r];{const a=b("keyDType",n,e,t),o=b("valueDType",n,e,t),i=new cU(a,o);return s.addHashTable(n.name,i),[i.handle]}}case"InitializeTable":case"InitializeTableV2":case"LookupTableImport":case"LookupTableImportV2":{const r=b("tableHandle",n,e,t,s),a=b("keys",n,e,t),o=b("values",n,e,t);return[await s.getHashTableById(r.id).import(a,o)]}case"LookupTableFind":case"LookupTableFindV2":{const r=b("tableHandle",n,e,t,s),a=b("keys",n,e,t),o=b("defaultValue",n,e,t);return[await s.getHashTableById(r.id).find(a,o)]}case"LookupTableSize":case"LookupTableSizeV2":{const r=b("tableHandle",n,e,t,s);return[s.getHashTableById(r.id).tensorSize()]}default:throw TypeError(`Node type ${n.op} is not implemented`)}};const lU=(n,e,t,s=tt)=>{switch(n.op){case"ResizeBilinear":{const r=b("images",n,e,t),a=b("size",n,e,t),o=b("alignCorners",n,e,t),i=b("halfPixelCenters",n,e,t);return[s.image.resizeBilinear(r,[a[0],a[1]],o,i)]}case"ResizeNearestNeighbor":{const r=b("images",n,e,t),a=b("size",n,e,t),o=b("alignCorners",n,e,t),i=b("halfPixelCenters",n,e,t);return[s.image.resizeNearestNeighbor(r,[a[0],a[1]],o,i)]}case"CropAndResize":{const r=b("image",n,e,t),a=b("boxes",n,e,t),o=b("boxInd",n,e,t),i=b("cropSize",n,e,t),c=b("method",n,e,t),u=b("extrapolationValue",n,e,t);return[s.image.cropAndResize(r,a,o,i,c,u)]}case"ImageProjectiveTransformV3":{const r=b("images",n,e,t),a=b("transforms",n,e,t),o=b("outputShape",n,e,t),i=b("fillValue",n,e,t),c=b("interpolation",n,e,t),u=b("fillMode",n,e,t);return[s.image.transform(r,a,c.toLowerCase(),u.toLowerCase(),i,o)]}default:throw TypeError(`Node type ${n.op} is not implemented`)}};const dU=(n,e,t,s=tt)=>{switch(n.op){case"Equal":return[s.equal(b("a",n,e,t),b("b",n,e,t))];case"NotEqual":return[s.notEqual(b("a",n,e,t),b("b",n,e,t))];case"Greater":return[s.greater(b("a",n,e,t),b("b",n,e,t))];case"GreaterEqual":return[s.greaterEqual(b("a",n,e,t),b("b",n,e,t))];case"Less":return[s.less(b("a",n,e,t),b("b",n,e,t))];case"LessEqual":return[s.lessEqual(b("a",n,e,t),b("b",n,e,t))];case"LogicalAnd":return[s.logicalAnd(b("a",n,e,t),b("b",n,e,t))];case"LogicalNot":return[s.logicalNot(b("a",n,e,t))];case"LogicalOr":return[s.logicalOr(b("a",n,e,t),b("b",n,e,t))];case"Select":case"SelectV2":return[s.where(b("condition",n,e,t),b("a",n,e,t),b("b",n,e,t))];case"BitwiseAnd":return[s.bitwiseAnd(b("a",n,e,t),b("b",n,e,t))];default:throw TypeError(`Node type ${n.op} is not implemented`)}};const pU=(n,e,t,s=tt)=>{switch(n.op){case"BatchMatMul":case"BatchMatMulV2":case"MatMul":return[s.matMul(b("a",n,e,t),b("b",n,e,t),b("transposeA",n,e,t),b("transposeB",n,e,t))];case"Einsum":return[s.einsum(b("equation",n,e,t),...b("tensors",n,e,t))];case"Transpose":return[s.transpose(b("x",n,e,t),b("perm",n,e,t))];case"_FusedMatMul":const[r,a]=b("fusedOps",n,e,t),o=r==="biasadd",i=a==="prelu",c=b("numArgs",n,e,t),u=b("leakyreluAlpha",n,e,t);if(o){if(i&&c!==2)throw new Error("Fused MatMul with BiasAdd and Prelu must have two extra arguments: bias and alpha.");if(!i&&c!==1)throw new Error("Fused MatMul with BiasAdd must have one extra argument: bias.")}const[l,d]=b("args",n,e,t);return[s.fused.matMul({a:b("a",n,e,t),b:b("b",n,e,t),transposeA:b("transposeA",n,e,t),transposeB:b("transposeB",n,e,t),bias:l,activation:a,preluActivationWeights:d,leakyreluAlpha:u})];case"MatrixBandPart":return[s.linalg.bandPart(b("a",n,e,t),b("numLower",n,e,t),b("numUpper",n,e,t))];default:throw TypeError(`Node type ${n.op} is not implemented`)}};const hU=(n,e,t,s=tt)=>{switch(n.op){case"EuclideanNorm":return[s.euclideanNorm(b("x",n,e,t),b("axis",n,e,t),b("keepDims",n,e,t))];case"FusedBatchNorm":case"FusedBatchNormV2":return[s.batchNorm(b("x",n,e,t),b("mean",n,e,t),b("variance",n,e,t),b("offset",n,e,t),b("scale",n,e,t),b("epsilon",n,e,t))];case"FusedBatchNormV3":return[s.batchNorm(b("x",n,e,t),b("mean",n,e,t),b("variance",n,e,t),b("offset",n,e,t),b("scale",n,e,t),b("epsilon",n,e,t))];case"LRN":return[s.localResponseNormalization(b("x",n,e,t),b("radius",n,e,t),b("bias",n,e,t),b("alpha",n,e,t),b("beta",n,e,t))];case"Softmax":return[s.softmax(b("x",n,e,t))];case"LogSoftmax":return[s.logSoftmax(b("x",n,e,t))];default:throw TypeError(`Node type ${n.op} is not implemented`)}};const fU=(n,e,t,s=tt)=>{switch(n.op){case"RaggedGather":{const{outputNestedSplits:r,outputDenseValues:a}=s.raggedGather(b("paramsNestedSplits",n,e,t),b("paramsDenseValues",n,e,t),b("indices",n,e,t),b("outputRaggedRank",n,e,t));return r.concat(a)}case"RaggedRange":{const{rtNestedSplits:r,rtDenseValues:a}=s.raggedRange(b("starts",n,e,t),b("limits",n,e,t),b("splits",n,e,t));return[r,a]}case"RaggedTensorToTensor":return[s.raggedTensorToTensor(b("shape",n,e,t),b("values",n,e,t),b("defaultValue",n,e,t),b("rowPartitionTensors",n,e,t),b("rowPartitionTypes",n,e,t))];default:throw TypeError(`Node type ${n.op} is not implemented`)}};const mU=(n,e,t,s=tt)=>{switch(n.op){case"Max":{const i=b("axis",n,e,t),c=b("keepDims",n,e,t);return[s.max(b("x",n,e,t),i,c)]}case"Mean":{const i=b("axis",n,e,t),c=b("keepDims",n,e,t);return[s.mean(b("x",n,e,t),i,c)]}case"Min":{const i=b("axis",n,e,t),c=b("keepDims",n,e,t);return[s.min(b("x",n,e,t),i,c)]}case"Sum":{const i=b("axis",n,e,t),c=b("keepDims",n,e,t);return[s.sum(b("x",n,e,t),i,c)]}case"All":{const i=b("axis",n,e,t),c=b("keepDims",n,e,t);return[s.all(b("x",n,e,t),i,c)]}case"Any":{const i=b("axis",n,e,t),c=b("keepDims",n,e,t);return[s.any(b("x",n,e,t),i,c)]}case"ArgMax":{const i=b("axis",n,e,t);return[s.argMax(b("x",n,e,t),i)]}case"ArgMin":{const i=b("axis",n,e,t);return[s.argMin(b("x",n,e,t),i)]}case"Prod":{const i=b("axis",n,e,t),c=b("keepDims",n,e,t);return[s.prod(b("x",n,e,t),i,c)]}case"Cumprod":{const i=b("axis",n,e,t),c=b("exclusive",n,e,t),u=b("reverse",n,e,t);return[s.cumprod(b("x",n,e,t),i,c,u)]}case"Cumsum":{const i=b("axis",n,e,t),c=b("exclusive",n,e,t),u=b("reverse",n,e,t);return[s.cumsum(b("x",n,e,t),i,c,u)]}case"Bincount":const r=b("x",n,e,t),a=b("weights",n,e,t),o=b("size",n,e,t);return[s.bincount(r,a,o)];case"DenseBincount":{const i=b("x",n,e,t),c=b("weights",n,e,t),u=b("size",n,e,t),l=b("binaryOutput",n,e,t);return[s.denseBincount(i,c,u,l)]}default:throw TypeError(`Node type ${n.op} is not implemented`)}};const gU=(n,e,t,s=tt)=>{switch(n.op){case"ConcatV2":case"Concat":{const r=b("n",n,e,t),a=b("axis",n,e,t);let o=b("tensors",n,e,t);return o=o.slice(0,r),[s.concat(o,a)]}case"Gather":{const r=b("x",n,e,t),a=b("indices",n,e,t);return[s.gather(r,s.cast(a,"int32"),0)]}case"GatherV2":{const r=b("axis",n,e,t),a=b("batchDims",n,e,t),o=b("x",n,e,t),i=b("indices",n,e,t);return[s.gather(o,s.cast(i,"int32"),r,a)]}case"Reverse":{const r=b("dims",n,e,t),a=[];for(let i=0;i<r.length;i++)r[i]&&a.push(i);const o=b("x",n,e,t);return[s.reverse(o,a)]}case"ReverseV2":{const r=b("axis",n,e,t),a=b("x",n,e,t);return[s.reverse(a,r)]}case"Slice":{const r=b("begin",n,e,t),a=b("size",n,e,t);return[s.slice(b("x",n,e,t),r,a)]}case"StridedSlice":{const r=b("begin",n,e,t),a=b("end",n,e,t),o=b("strides",n,e,t),i=b("beginMask",n,e,t),c=b("endMask",n,e,t),u=b("ellipsisMask",n,e,t),l=b("newAxisMask",n,e,t),d=b("shrinkAxisMask",n,e,t),p=b("x",n,e,t);return[s.stridedSlice(p,r,a,o,i,c,u,l,d)]}case"Pack":return me(()=>{const r=b("axis",n,e,t),a=b("tensors",n,e,t),o=a[0].shape,i=s.squeeze(a[0]).shape,c=a.map(u=>{const l=we(u.shape,o);if(!l&&!we(s.squeeze(u).shape,i))throw new Error("the input tensors shape does not match");return l?u:s.reshape(u,o)});return[s.stack(c,r)]});case"Unpack":{const r=b("axis",n,e,t),a=b("tensor",n,e,t);return s.unstack(a,r)}case"Tile":{const r=b("reps",n,e,t);return[s.tile(b("x",n,e,t),r)]}case"Split":case"SplitV":{const r=b("axis",n,e,t),a=b("numOrSizeSplits",n,e,t),o=b("x",n,e,t);return s.split(o,a,r)}case"ScatterNd":{const r=b("indices",n,e,t),a=b("values",n,e,t),o=b("shape",n,e,t);return[s.scatterND(r,a,o)]}case"GatherNd":{const r=b("x",n,e,t),a=b("indices",n,e,t);return[s.gatherND(r,a)]}case"SparseToDense":{const r=b("sparseIndices",n,e,t),a=b("outputShape",n,e,t),o=b("sparseValues",n,e,t),i=b("defaultValue",n,e,t);return[s.sparseToDense(r,o,a,o.dtype===i.dtype?i:s.cast(i,o.dtype))]}case"TensorScatterUpdate":{const r=b("indices",n,e,t),a=b("values",n,e,t),o=b("tensor",n,e,t);return[s.tensorScatterUpdate(o,r,a)]}default:throw TypeError(`Node type ${n.op} is not implemented`)}};const yU=(n,e,t,s=tt)=>{switch(n.op){case"SparseFillEmptyRows":{const{outputIndices:r,outputValues:a,emptyRowIndicator:o,reverseIndexMap:i}=s.sparse.sparseFillEmptyRows(b("indices",n,e,t),b("values",n,e,t),b("denseShape",n,e,t),b("defaultValue",n,e,t));return[r,a,o,i]}case"SparseReshape":{const{outputIndices:r,outputShape:a}=s.sparse.sparseReshape(b("inputIndices",n,e,t),b("inputShape",n,e,t),b("newShape",n,e,t));return[r,a]}case"SparseSegmentMean":return[s.sparse.sparseSegmentMean(b("data",n,e,t),b("indices",n,e,t),b("segmentIds",n,e,t))];case"SparseSegmentSum":return[s.sparse.sparseSegmentSum(b("data",n,e,t),b("indices",n,e,t),b("segmentIds",n,e,t))];default:throw TypeError(`Node type ${n.op} is not implemented`)}};const xU=(n,e,t,s=tt)=>{switch(n.op){case"FFT":return[s.fft(b("x",n,e,t))];case"IFFT":return[s.ifft(b("x",n,e,t))];case"RFFT":return[s.rfft(b("x",n,e,t))];case"IRFFT":return[s.irfft(b("x",n,e,t))];default:throw TypeError(`Node type ${n.op} is not implemented`)}};const bU=(n,e,t,s=tt)=>{switch(n.op){case"StaticRegexReplace":return[s.string.staticRegexReplace(b("input",n,e,t),b("pattern",n,e,t),b("rewrite",n,e,t),b("replaceGlobal",n,e,t))];case"StringNGrams":{const{nGrams:r,nGramsSplits:a}=s.string.stringNGrams(b("data",n,e,t),b("dataSplits",n,e,t),b("separator",n,e,t),b("nGramWidths",n,e,t),b("leftPad",n,e,t),b("rightPad",n,e,t),b("padWidth",n,e,t),b("preserveShortSequences",n,e,t));return[r,a]}case"StringSplit":{const{indices:r,values:a,shape:o}=s.string.stringSplit(b("input",n,e,t),b("delimiter",n,e,t),b("skipEmpty",n,e,t));return[r,a,o]}case"StringToHashBucketFast":return[s.string.stringToHashBucketFast(b("input",n,e,t),b("numBuckets",n,e,t))];default:throw TypeError(`Node type ${n.op} is not implemented`)}};const wU=(n,e,t,s=tt)=>{switch(n.op){case"Cast":return[s.cast(b("x",n,e,t),b("dtype",n,e,t))];case"ExpandDims":{const r=b("axis",n,e,t);return[s.expandDims(b("x",n,e,t),r)]}case"Squeeze":{const r=b("axis",n,e,t);return[s.squeeze(b("x",n,e,t),r)]}case"Reshape":return[s.reshape(b("x",n,e,t),b("shape",n,e,t))];case"EnsureShape":return[s.ensureShape(b("x",n,e,t),b("shape",n,e,t))];case"MirrorPad":return[s.mirrorPad(b("x",n,e,t),b("padding",n,e,t),b("mode",n,e,t))];case"PadV2":case"Pad":return[s.pad(b("x",n,e,t),b("padding",n,e,t),b("constantValue",n,e,t))];case"SpaceToBatchND":{const r=b("blockShape",n,e,t),a=b("paddings",n,e,t);return[s.spaceToBatchND(b("x",n,e,t),r,a)]}case"BatchToSpaceND":{const r=b("blockShape",n,e,t),a=b("crops",n,e,t);return[s.batchToSpaceND(b("x",n,e,t),r,a)]}case"DepthToSpace":{const r=b("blockSize",n,e,t),a=b("dataFormat",n,e,t).toUpperCase();return[s.depthToSpace(b("x",n,e,t),r,a)]}case"BroadcastTo":return[s.broadcastTo(b("x",n,e,t),b("shape",n,e,t))];case"BroadcastArgs":return[s.broadcastArgs(b("s0",n,e,t),b("s1",n,e,t))];default:throw TypeError(`Node type ${n.op} is not implemented`)}};function zh(n,e,t,s,r=me){const a=((o,i,c)=>{switch(o.category){case"arithmetic":return r(()=>Xz(o,i,c));case"basic_math":return r(()=>Yz(o,i,c));case"control":return nU(o,i,c);case"convolution":return r(()=>sU(o,i,c));case"creation":return r(()=>rU(o,i,c));case"dynamic":return aU(o,i,c);case"evaluation":return r(()=>oU(o,i,c));case"image":return r(()=>lU(o,i,c));case"graph":return r(()=>iU(o,i,c));case"logical":return r(()=>dU(o,i,c));case"matrices":return r(()=>pU(o,i,c));case"normalization":return r(()=>hU(o,i,c));case"ragged":return r(()=>fU(o,i,c));case"reduction":return r(()=>mU(o,i,c));case"slice_join":return r(()=>gU(o,i,c));case"sparse":return r(()=>yU(o,i,c));case"spectral":return r(()=>xU(o,i,c));case"string":return r(()=>bU(o,i,c));case"transformation":return r(()=>wU(o,i,c));case"hash_table":return uU(o,i,c,s);case"custom":const u=Ub(o.op);if(u&&u.customExecutor)return u.customExecutor(new Kz(o,i,c));throw TypeError(`Custom op ${o.op} is not registered.`);default:throw TypeError(`Unknown op '${o.op}'. File an issue at https://github.com/tensorflow/tfjs/issues so we can add it, or register a custom execution with tf.registerOp()`)}})(n,e,t);return Fn(a)?a.then(o=>[].concat(o)):[].concat(a)}class Uh{constructor(e={},t={},s={},r={},a){this.weightMap=e,this.tensorArrayMap=t,this.tensorListMap=s,this.functionMap=r,this.parseNodeNameCache=a,this.rootContext={id:0,frameName:"",iterationId:0},this.contexts=[this.rootContext],this.lastId=0,this.generateCurrentContextIds()}newFrame(e,t){return{id:e,frameName:t,iterationId:0}}set currentContext(e){this.contexts!==e&&(this.contexts=e,this.generateCurrentContextIds())}get currentContext(){return this.contexts}get currentContextId(){return this._currentContextIds[0]}get currentContextIds(){return this._currentContextIds}generateCurrentContextIds(){const e=[];for(let t=0;t<this.contexts.length-1;t++){const s=this.contexts.slice(0,this.contexts.length-t);e.push(this.contextIdforContexts(s))}e.push(""),this._currentContextIds=e}contextIdforContexts(e){return e?e.map(t=>t.id===0&&t.iterationId===0?"":`${t.frameName}-${t.iterationId}`).join("/"):""}enterFrame(e){this.contexts&&(this.lastId++,this.contexts=this.contexts.slice(),this.contexts.push(this.newFrame(this.lastId,e)),this._currentContextIds.unshift(this.contextIdforContexts(this.contexts)))}exitFrame(){if(this.contexts&&this.contexts.length>1)this.contexts=this.contexts.slice(),this.contexts.splice(-1),this.currentContextIds.shift();else throw new Error("Cannot exit frame, the context is empty")}nextIteration(){if(this.contexts&&this.contexts.length>0){this.contexts=this.contexts.slice(),this.lastId++;const e=Object.assign({},this.contexts[this.contexts.length-1]);e.iterationId+=1,e.id=this.lastId,this.contexts.splice(-1,1,e),this._currentContextIds.splice(0,1,this.contextIdforContexts(this.contexts))}else throw new Error("Cannot increase frame iteration, the context is empty")}getWeight(e){return this.weightMap[e]}addTensorArray(e){this.tensorArrayMap[e.id]=e}getTensorArray(e){return this.tensorArrayMap[e]}addTensorList(e){this.tensorListMap[e.id]=e}getTensorList(e){return this.tensorListMap[e]}dispose(e){for(const t in this.tensorArrayMap)this.tensorArrayMap[t].clearAndClose(e);for(const t in this.tensorListMap)this.tensorListMap[t].clearAndClose(e)}}function Gh(n,e,t,s){const r=new Set,a=[];let o=null,i=null;const c=new Set,u=new Set(Object.keys(n).map(p=>yt(p)[0]));s=s||[];const l=new Set(s.map(p=>yt(p.name)[0])),d=[...e];for(;d.length>0;){const p=d.pop();if((ns(p)||kU(p)||EU(p))&&o==null&&(o=p,i=o.children.map(h=>h.name).filter(h=>r.has(h))),r.add(p.name),t[p.name]==null&&!u.has(p.name)&&!l.has(p.name)){if(p.inputs.length===0){a.push(p.name);continue}p.inputs.forEach(h=>{c.has(h.name)||(c.add(h.name),d.push(h))})}}return{inputs:n,outputs:e,usedNodes:r,missingInputs:a,dynamicNode:o,syncInputs:i}}function $U(n,e){const{usedNodes:t,inputs:s}=e,r=Object.keys(s).map(m=>yt(m)[0]).map(m=>n.nodes[m]),a=n.initNodes||[],o=m=>t.has(typeof m=="string"?m:m.name);function i(m){return[...new Map(m.map(y=>[y.name,y])).values()]}const c=i([...r,...n.weights,...a]).filter(o),u=i([...c,...Object.values(n.nodes)]).filter(o),l=new Map(u.map(m=>[m.name,m])),d={};for(const m of u){d[m.name]=d[m.name]||0;for(const y of m.children)o(y)||(d[y.name]=Number.POSITIVE_INFINITY),d[y.name]=(d[y.name]||0)+1}const p=Object.entries(d).filter(([,m])=>m===0).map(([m])=>m),h=[...p];for(;p.length>0;){const m=p.pop(),y=l.get(m);for(const x of y.children.filter(o))--d[x.name]===0&&(h.push(x.name),p.push(x.name))}const f=h.map(m=>l.get(m)),g=vU(f,c);return NU(g,c),g}function vU(n,e){const t=new Map(n.map(o=>[o.name,o])),s=e.map(o=>o.name),r=new Set(s);for(;s.length>0;){const o=s.pop(),i=t.get(o);for(const c of i.children)!t.has(c.name)||r.has(c.name)||(r.add(c.name),s.push(c.name))}return n.filter(o=>r.has(o.name))}class go extends Error{constructor(e){super(`NodesExecutionOrderError: ${e}`)}}function NU(n,e){const t=new Map(n.map((i,c)=>[i.name,c])),s=new Set(e.map(i=>i.name)),r=i=>s.has(typeof i=="string"?i:i.name),a=new Set(n.map(i=>i.name)),o=i=>a.has(typeof i=="string"?i:i.name);for(const i of n){for(const c of i.children.filter(o)){if(!t.has(c.name))throw new go(`Child ${c.name} of node ${i.name} is unreachable.`);if(t.get(i.name)>t.get(c.name))throw new go(`Node ${i.name} is scheduled to run after its child ${c.name}.`)}if(!r(i))for(const c of i.inputs){if(!t.has(c.name))throw new go(`Input ${c.name} of node ${i.name} is unreachable.`);if(t.get(c.name)>t.get(i.name))throw new go(`Node ${i.name} is scheduled to run before its input ${c.name}.`)}}}function CU(n){const e=new Map(n.map((i,c)=>[i.name,c])),t=Number.MAX_SAFE_INTEGER,s=n.map((i,c)=>ns(i)?t:c),r=i=>{const c=s[e.get(i.name)];return c??-1},a=n.map((i,c)=>i.children.map(r).reduce((u,l)=>Math.max(u,l),s[c])),o=new Map;for(let i=0;i<n.length;++i){const c=a[i];if(c===t)continue;const u=n[i],l=n[c];o.has(l.name)||o.set(l.name,[]),o.get(l.name).push(u)}return o}const SU=new Set(["Switch","Merge","Enter","Exit","NextIteration","StatelessIf","StatelessWhile","if","While"]),IU=new Set(["NonMaxSuppressionV2","NonMaxSuppressionV3","NonMaxSuppressionV5","Where"]),TU=new Set(["HashTable","HashTableV2","LookupTableImport","LookupTableImportV2","LookupTableFind","LookupTableFindV2","LookupTableSize","LookupTableSizeV2"]);function ns(n){return SU.has(n.op)}function kU(n){return IU.has(n.op)}function EU(n){return TU.has(n.op)}class Ko{get weightIds(){return this.parent?this.parent.weightIds:this._weightIds}get functionExecutorMap(){return this.parent?this.parent.functionExecutorMap:this._functionExecutorMap}get weightMap(){return this.parent?this.parent.weightMap:this._weightMap}set weightMap(e){const t=Object.keys(e).map(s=>e[s].map(r=>r.id));this._weightIds=[].concat(...t),this._weightMap=e}set resourceManager(e){this._resourceManager=e}get inputs(){return this._inputs.map(e=>({name:e.name,shape:e.attrParams.shape?e.attrParams.shape.value:void 0,dtype:e.attrParams.dtype?e.attrParams.dtype.value:void 0}))}get outputs(){return this._outputs.map(e=>({name:e.name,shape:e.attrParams.shape?e.attrParams.shape.value:void 0,dtype:e.attrParams.dtype?e.attrParams.dtype.value:void 0}))}get inputNodes(){return this._inputs.map(e=>e.signatureKey||e.name)}get outputNodes(){return this._outputs.map(e=>{const t=e.signatureKey||e.name;return e.defaultOutput?`${t}:${e.defaultOutput}`:t})}get functions(){return Object.keys(this._functions).reduce((e,t)=>(e[t]=this._functions[t].signature,e),{})}constructor(e,t){this.graph=e,this.parent=t,this.compiledMap=new Map,this.parseNodeNameCache=new Map,this._weightMap={},this.SEPARATOR=",",this._functions={},this._functionExecutorMap={},this.keepIntermediateTensors=!1,this._outputs=e.outputs,this._inputs=e.inputs,this._initNodes=e.initNodes,this._signature=e.signature,this._functions=e.functions,e.functions!=null&&Object.keys(e.functions).forEach(s=>{this._functionExecutorMap[s]=new Ko(e.functions[s],this)})}getCompilationKey(e,t){const s=e.map(a=>a.name).sort(),r=t.map(a=>a.name).sort();return s.join(this.SEPARATOR)+"--"+r.join(this.SEPARATOR)}compile(e,t){const s=Gh(e,t,this.weightMap,this._initNodes),{missingInputs:r,dynamicNode:a,syncInputs:o}=s;if(a!=null)throw new Error(`This execution contains the node '${a.name}', which has the dynamic op '${a.op}'. Please use model.executeAsync() instead. Alternatively, to avoid the dynamic ops, specify the inputs [${o}]`);if(r.length>0){const u=t.map(d=>d.name),l=Object.keys(e);throw new Error(`Cannot compute the outputs [${u}] from the provided inputs [${l}]. Missing the following inputs: [${r}]`)}const i=$U(this.graph,s),c=CU(i);return{orderedNodes:i,nodeLiveUntilMap:c}}cloneAndKeepTensor(e){if(e==null)return null;const t=e.clone();return Mt(t),t}cloneTensorList(e){return e?e.map(s=>this.cloneAndKeepTensor(s)):null}cloneTensorMap(e){return Object.fromEntries(Object.entries(e).map(([t,s])=>[t,this.cloneTensorList(s)]))}execute(e,t){this.disposeIntermediateTensors(),e=this.mapInputs(e);const s=Object.keys(e).sort();this.checkInputs(e),this.checkInputShapeAndType(e),t=this.mapOutputs(t),this.checkOutputs(t);const r=s.map(p=>this.graph.nodes[yt(p)[0]]),a=t.map(p=>yt(p)[0]),o=new Set(a);let i=a.map(p=>this.graph.nodes[p]);i.length===0&&(i=this._outputs);const c=this.getCompilationKey(r,i);let u=this.compiledMap.get(c);u==null&&(u=this.compile(e,i),this.compiledMap.set(c,u));try{this.keepIntermediateTensors=L().getBool("KEEP_INTERMEDIATE_TENSORS")}catch(p){this.keepIntermediateTensors=!1,console.warn(p.message)}const l={},d={};return me(()=>{const p=new Uh(this.weightMap,l,d,this.functionExecutorMap,this.parseNodeNameCache),h=Object.assign({},this.weightMap);this.keepIntermediateTensors&&(this.clonedTensorsMap=this.cloneTensorMap(this.weightMap)),Object.keys(e).forEach(y=>{const[x,$]=yt(y,p),w=[];w[$]=e[y],h[x]=w,this.keepIntermediateTensors&&(this.clonedTensorsMap[x]=this.cloneTensorList(w))});const f=this.getFrozenTensorIds(h),{orderedNodes:g,nodeLiveUntilMap:m}=u;for(const y of g){if(h[y.name])continue;const x=zh(y,h,p,this._resourceManager);if(Fn(x))throw new Error(`The execution of the op '${y.op}' returned a promise. Please use model.executeAsync() instead.`);h[y.name]=x,this.keepIntermediateTensors&&(this.clonedTensorsMap[y.name]=this.cloneTensorList(x)),this.checkTensorForDisposalWithNodeLiveUntilInfo(y,h,p,f,o,m.get(y.name))}return this.parent==null&&p.dispose(f),t.map(y=>Xe(y,h,p))})}getFrozenTensorIds(e){const t=[].concat.apply([],Object.keys(e).map(s=>e[s]).map(s=>s.map(r=>r.id)));return new Set(t)}checkTensorForDisposal(e,t,s,r,a,o,i){if(!(ns(t)||o.has(e))){for(const c of s[e])c!=null&&(i[c.id]=(i[c.id]||0)+t.children.length);for(const c of t.inputs){if(ns(c))continue;const u=Lh(c.name,s,r);if(u!=null)for(const l of u){if(!l||l.kept||a.has(l.id))continue;const d=i[l.id];d===1?(l.dispose(),delete i[l.id]):d!=null&&i[l.id]--}}}}checkTensorForDisposalWithNodeLiveUntilInfo(e,t,s,r,a,o){function i(c){return ns(c)||a.has(c.name)}if(!(ns(e)||o==null))for(const c of o){if(i(c))continue;const u=Lh(c.name,t,s);for(const l of u)!l||l.kept||r.has(l.id)||l.dispose()}}async executeAsync(e,t){return this._executeAsync(e,t)}disposeIntermediateTensors(){this.clonedTensorsMap&&(Object.values(this.clonedTensorsMap).forEach(e=>{for(const t of e)t&&!t.isDisposed&&t.dispose()}),this.clonedTensorsMap=null)}getIntermediateTensors(){return this.clonedTensorsMap}async _executeAsync(e,t,s=!1,r={},a={}){this.disposeIntermediateTensors(),s||(e=this.mapInputs(e),this.checkInputs(e),this.checkInputShapeAndType(e),t=this.mapOutputs(t),this.checkOutputs(t));try{this.keepIntermediateTensors=L().getBool("KEEP_INTERMEDIATE_TENSORS")}catch(p){this.keepIntermediateTensors=!1,console.warn(p.message)}const o=new Uh(this.weightMap,r,a,this.functionExecutorMap,this.parseNodeNameCache);this.keepIntermediateTensors&&(this.clonedTensorsMap=this.cloneTensorMap(this.weightMap));const i=await this.executeWithControlFlow(e,o,t,s),c=t.map(p=>Xe(p,i,o)),u=c.map(p=>p.id),l=Object.keys(e).map(p=>e[p].id),d=new Set([...u,...l,...this.weightIds]);return Object.values(i).forEach(p=>{p.forEach(h=>{h&&!h.isDisposed&&!d.has(h.id)&&h.dispose()})}),this.parent==null&&o.dispose(d),c}async executeFunctionAsync(e,t,s){const r=e.reduce((a,o,i)=>(a[this.inputs[i].name]=o,a),{});return this._executeAsync(r,this.outputNodes,!0,t,s)}async executeWithControlFlow(e,t,s,r){const a=Object.keys(e),o=a.map(w=>this.graph.nodes[yt(w)[0]]),i=s.map(w=>yt(w)[0]),c=new Set(i);let u=i.map(w=>this.graph.nodes[w]);u.length===0&&(u=this._outputs);const{usedNodes:l,missingInputs:d,dynamicNode:p,syncInputs:h}=Gh(e,u,this.weightMap,this._initNodes),f=[...o,...this.graph.weights,...this._initNodes||[]].map(w=>({node:w,contexts:t.currentContext})),g=Object.assign({},this.weightMap);Object.keys(e).forEach(w=>{const[N,I]=yt(w),E=[];E[I]=e[w],g[N]=E});const m={},y=this.getFrozenTensorIds(g),x={};for(;f.length>0;){const w=this.processStack(o,f,t,g,x,y,c,m,l);await Promise.all(w)}p==null&&!r&&console.warn("This model execution did not contain any nodes with control flow or dynamic output shapes. You can use model.execute() instead.");const $=u.filter(w=>!ns(w)&&!Xe(w.name,g,t)).map(w=>w.name);if($.length>0){let w="";throw p!=null&&(w=`Alternatively, to avoid the dynamic ops, use model.execute() and specify the inputs [${h}]`),new Error(`Cannot compute the outputs [${$}] from the provided inputs [${a}]. Consider providing the following inputs: [${d}]. ${w}`)}return g}processStack(e,t,s,r,a,o,i,c,u){const l=[];for(;t.length>0;){const d=t.pop();s.currentContext=d.contexts;let p="";if(d.node.op==="Enter"&&b("isConstant",d.node,r,s)&&([p]=on(d.node.name,s)),r[d.node.name]==null){const h=zh(d.node,r,s,this._resourceManager);p||([p]=on(d.node.name,s));const f=s.currentContext;Fn(h)?l.push(h.then(g=>(r[p]=g,this.keepIntermediateTensors&&(this.clonedTensorsMap[p]=this.cloneTensorList(g)),s.currentContext=f,this.checkTensorForDisposal(p,d.node,r,s,o,i,c),this.processChildNodes(d.node,t,s,r,a,u),g))):(r[p]=h,this.keepIntermediateTensors&&(this.clonedTensorsMap[p]=this.cloneTensorList(h)),this.checkTensorForDisposal(p,d.node,r,s,o,i,c),this.processChildNodes(d.node,t,s,r,a,u))}else this.processChildNodes(d.node,t,s,r,a,u)}return l}processChildNodes(e,t,s,r,a,o){e.children.forEach(i=>{const[c]=on(i.name,s);a[c]||!o.has(i.name)||(i.op==="Merge"?i.inputNames.some(u=>!!Xe(u,r,s))&&(a[c]=!0,t.push({contexts:s.currentContext,node:i})):i.inputNames.every(u=>!!Xe(u,r,s))&&(a[c]=!0,t.push({contexts:s.currentContext,node:i})))})}dispose(){Object.keys(this.weightMap).forEach(e=>this.weightMap[e].forEach(t=>t.dispose()))}checkInputShapeAndType(e){Object.keys(e).forEach(t=>{const s=e[t],[r]=yt(t),a=this.graph.nodes[r];if(a.attrParams.shape&&a.attrParams.shape.value){const o=a.attrParams.shape.value,i=o.length===s.shape.length&&s.shape.every((c,u)=>o[u]===-1||o[u]===c);S(i,()=>`The shape of dict['${a.name}'] provided in model.execute(dict) must be [${o}], but was [${s.shape}]`)}a.attrParams.dtype&&a.attrParams.dtype.value&&S(s.dtype===a.attrParams.dtype.value,()=>`The dtype of dict['${a.name}'] provided in model.execute(dict) must be ${a.attrParams.dtype.value}, but was ${s.dtype}`)})}mapInputs(e){var t,s;const r={};for(const a in e){const o=(s=(t=this._signature)===null||t===void 0?void 0:t.inputs)===null||s===void 0?void 0:s[a];o!=null?r[o.name]=e[a]:r[a]=e[a]}return r}checkInputs(e){const t=Object.keys(e).filter(s=>{const[r]=yt(s);return this.graph.nodes[r]==null});if(t.length>0)throw new Error(`The dict provided in model.execute(dict) has keys: [${t}] that are not part of graph`)}mapOutputs(e){return e.map(t=>{var s,r;const a=(r=(s=this._signature)===null||s===void 0?void 0:s.outputs)===null||r===void 0?void 0:r[t];return a!=null?a.name:t},{})}checkOutputs(e){e.forEach(t=>{const[s]=yt(t);if(!this.graph.nodes[s])throw new Error(`The output '${t}' is not found in the graph`)})}}class RU{constructor(e={},t={}){this.hashTableNameToHandle=e,this.hashTableMap=t}addHashTable(e,t){this.hashTableNameToHandle[e]=t.handle,this.hashTableMap[t.id]=t}getHashTableHandleByName(e){return this.hashTableNameToHandle[e]}getHashTableById(e){return this.hashTableMap[e]}dispose(){for(const e in this.hashTableMap)this.hashTableMap[e].clearAndClose(),delete this.hashTableMap[e];for(const e in this.hashTableNameToHandle)this.hashTableNameToHandle[e].dispose(),delete this.hashTableNameToHandle[e]}}const _U="?tfjs-format=file",AU="model.json";class _p{get modelVersion(){return this.version}get inputNodes(){return this.executor.inputNodes}get outputNodes(){return this.executor.outputNodes}get inputs(){return this.executor.inputs}get outputs(){return this.executor.outputs}get weights(){return this.executor.weightMap}get metadata(){return this.artifacts.userDefinedMetadata}get modelSignature(){return this.signature}get modelStructuredOutputKeys(){return this.structuredOutputKeys}constructor(e,t={},s=Ld){this.modelUrl=e,this.loadOptions=t,this.version="n/a",this.io=s,t==null&&(this.loadOptions={}),this.resourceManager=new RU}findIOHandler(){const e=this.modelUrl;if(e.load!=null)this.handler=e;else if(this.loadOptions.requestInit!=null)this.handler=this.io.browserHTTPRequest(e,this.loadOptions);else{const t=this.io.getLoadHandlers(e,this.loadOptions);if(t.length===0)t.push(this.io.browserHTTPRequest(e,this.loadOptions));else if(t.length>1)throw new Error(`Found more than one (${t.length}) load handlers for URL '${[e]}'`);this.handler=t[0]}}load(){if(this.findIOHandler(),this.handler.load==null)throw new Error("Cannot proceed with model loading because the IOHandler provided does not have the `load` method implemented.");const e=this.handler.load();return Fn(e)?e.then(t=>t.getWeightStream==null?this.loadSync(t):this.loadStreaming(t)):this.loadSync(e)}loadSync(e){const t=this.io.decodeWeights(e.weightData,e.weightSpecs);return this.loadWithWeightMap(e,t)}async loadStreaming(e){if(e.getWeightStream==null)throw new Error("Model artifacts missing streamWeights function");const t=await Cf(e.getWeightStream(),e.weightSpecs);return this.loadWithWeightMap(e,t)}loadWithWeightMap(e,t){this.artifacts=e;const s=this.artifacts.modelTopology;let r=this.artifacts.signature;if(this.artifacts.userDefinedMetadata!=null){const a=this.artifacts.userDefinedMetadata;a.signature!=null&&(r=a.signature),a.structuredOutputKeys!=null&&(this.structuredOutputKeys=a.structuredOutputKeys)}if(this.signature=r,this.version=`${s.versions.producer}.${s.versions.minConsumer}`,this.executor=new Ko(Vh.Instance.transformGraph(s,this.signature)),this.executor.weightMap=this.convertTensorMapToTensorsMap(t),this.executor.resourceManager=this.resourceManager,e.modelInitializer!=null&&e.modelInitializer.node!=null){const a=Vh.Instance.transformGraph(e.modelInitializer);this.initializer=new Ko(a),this.initializer.weightMap=this.executor.weightMap,this.initializer.resourceManager=this.resourceManager,this.initializerSignature=e.initializerSignature}return!0}async save(e,t){if(typeof e=="string"){const s=this.io.getSaveHandlers(e);if(s.length===0)throw new Error(`Cannot find any save handlers for URL '${e}'`);if(s.length>1)throw new Error(`Found more than one (${s.length}) save handlers for URL '${e}'`);e=s[0]}if(e.save==null)throw new Error("GraphModel.save() cannot proceed because the IOHandler provided does not have the `save` attribute defined.");return e.save(this.artifacts)}addStructuredOutputNames(e){if(this.structuredOutputKeys){const t=e instanceof Fe?[e]:e,s={};return t.forEach((r,a)=>s[this.structuredOutputKeys[a]]=r),s}return e}predict(e,t){const s=this.execute(e,this.outputNodes);return this.addStructuredOutputNames(s)}async predictAsync(e,t){const s=await this.executeAsync(e,this.outputNodes);return this.addStructuredOutputNames(s)}normalizeInputs(e){var t;if(!(e instanceof Fe)&&!Array.isArray(e)){const a=(t=this.signature)===null||t===void 0?void 0:t.inputs;if(a!=null)for(const o in a){const i=a[o];i.resourceId!=null&&(e[o]=this.resourceIdToCapturedInput[i.resourceId])}return e}e=Array.isArray(e)?e:[e];const s=Object.keys(this.resourceIdToCapturedInput).length;if(e.length+s!==this.inputNodes.length)throw new Error(`Input tensor count mismatch, the graph model has ${this.inputNodes.length-s} non-resource placeholders, while there are ${e.length} input tensors provided.`);let r=0;return this.inputNodes.reduce((a,o)=>{var i,c,u;const l=(u=(c=(i=this.signature)===null||i===void 0?void 0:i.inputs)===null||c===void 0?void 0:c[o])===null||u===void 0?void 0:u.resourceId;return l!=null?a[o]=this.resourceIdToCapturedInput[l]:a[o]=e[r++],a},{})}normalizeOutputs(e){return e=e||this.outputNodes,Array.isArray(e)?e:[e]}executeInitializerGraph(){return this.initializer==null?[]:this.initializerSignature==null?this.initializer.execute({},[]):this.initializer.execute({},Object.keys(this.initializerSignature.outputs))}async executeInitializerGraphAsync(){return this.initializer==null?[]:this.initializerSignature==null?this.initializer.executeAsync({},[]):this.initializer.executeAsync({},Object.keys(this.initializerSignature.outputs))}setResourceIdToCapturedInput(e){if(this.resourceIdToCapturedInput={},this.initializerSignature){const t=this.initializerSignature.outputs,s=Object.keys(t);for(let r=0;r<s.length;r++){const a=s[r],o=t[a];this.resourceIdToCapturedInput[o.resourceId]=e[r]}}}execute(e,t){this.resourceIdToCapturedInput==null&&this.setResourceIdToCapturedInput(this.executeInitializerGraph()),e=this.normalizeInputs(e),t=this.normalizeOutputs(t);const s=this.executor.execute(e,t);return s.length>1?s:s[0]}async executeAsync(e,t){this.resourceIdToCapturedInput==null&&this.setResourceIdToCapturedInput(await this.executeInitializerGraphAsync()),e=this.normalizeInputs(e),t=this.normalizeOutputs(t);const s=await this.executor.executeAsync(e,t);return s.length>1?s:s[0]}getIntermediateTensors(){return this.executor.getIntermediateTensors()}disposeIntermediateTensors(){this.executor.disposeIntermediateTensors()}convertTensorMapToTensorsMap(e){return Object.keys(e).reduce((t,s)=>(t[s]=[e[s]],t),{})}dispose(){this.executor.dispose(),this.initializer&&(this.initializer.dispose(),this.resourceIdToCapturedInput&&ut(this.resourceIdToCapturedInput)),this.resourceManager.dispose()}}async function OU(n,e={},t=Ld){if(n==null)throw new Error("modelUrl in loadGraphModel() cannot be null. Please provide a url or an IOHandler that loads the model");e==null&&(e={}),e.fromTFHub&&typeof n=="string"&&(n=FU(n));const s=new _p(n,e,t);return await s.load(),s}function DU(n){if(n==null)throw new Error("modelUrl in loadGraphModelSync() cannot be null. Please provide model artifacts or an IOHandler that loads the model");let e;if(n instanceof Array){const[s,r]=n;if(!s)throw new Error("modelJSON must be the first element of the array");if(!r||!(r instanceof ArrayBuffer))throw new Error("An ArrayBuffer of weights must be the second element of the array");if(!("modelTopology"in s))throw new Error("Model JSON is missing 'modelTopology'");if(!("weightsManifest"in s))throw new Error("Model JSON is missing 'weightsManifest'");const a=Ao(s.weightsManifest),o=zl(s,a,r);e=Lo(o)}else if("load"in n)e=n;else if("modelTopology"in n&&"weightSpecs"in n&&"weightData"in n)e=Lo(n);else throw new Error("Unknown model format");const t=new _p(e);return t.load(),t}function FU(n){return n.endsWith("/")||(n=n+"/"),`${n}${AU}${_U}`}const PU="4.22.0";const LU=Object.freeze(Object.defineProperty({__proto__:null,GraphModel:_p,deregisterOp:cz,loadGraphModel:OU,loadGraphModelSync:DU,registerOp:iz,version_converter:PU},Symbol.toStringTag,{value:"Module"})),VU=xl(LU),BU=xl(WI);var MU=hr.exports,Hh;function WU(){return Hh||(Hh=1,(function(n,e){(function(t,s){s(e,VU,BU)})(MU,(function(t,s,r){const a={1:{name:"/m/01g317",id:1,displayName:"person"},2:{name:"/m/0199g",id:2,displayName:"bicycle"},3:{name:"/m/0k4j",id:3,displayName:"car"},4:{name:"/m/04_sv",id:4,displayName:"motorcycle"},5:{name:"/m/05czz6l",id:5,displayName:"airplane"},6:{name:"/m/01bjv",id:6,displayName:"bus"},7:{name:"/m/07jdr",id:7,displayName:"train"},8:{name:"/m/07r04",id:8,displayName:"truck"},9:{name:"/m/019jd",id:9,displayName:"boat"},10:{name:"/m/015qff",id:10,displayName:"traffic light"},11:{name:"/m/01pns0",id:11,displayName:"fire hydrant"},13:{name:"/m/02pv19",id:13,displayName:"stop sign"},14:{name:"/m/015qbp",id:14,displayName:"parking meter"},15:{name:"/m/0cvnqh",id:15,displayName:"bench"},16:{name:"/m/015p6",id:16,displayName:"bird"},17:{name:"/m/01yrx",id:17,displayName:"cat"},18:{name:"/m/0bt9lr",id:18,displayName:"dog"},19:{name:"/m/03k3r",id:19,displayName:"horse"},20:{name:"/m/07bgp",id:20,displayName:"sheep"},21:{name:"/m/01xq0k1",id:21,displayName:"cow"},22:{name:"/m/0bwd_0j",id:22,displayName:"elephant"},23:{name:"/m/01dws",id:23,displayName:"bear"},24:{name:"/m/0898b",id:24,displayName:"zebra"},25:{name:"/m/03bk1",id:25,displayName:"giraffe"},27:{name:"/m/01940j",id:27,displayName:"backpack"},28:{name:"/m/0hnnb",id:28,displayName:"umbrella"},31:{name:"/m/080hkjn",id:31,displayName:"handbag"},32:{name:"/m/01rkbr",id:32,displayName:"tie"},33:{name:"/m/01s55n",id:33,displayName:"suitcase"},34:{name:"/m/02wmf",id:34,displayName:"frisbee"},35:{name:"/m/071p9",id:35,displayName:"skis"},36:{name:"/m/06__v",id:36,displayName:"snowboard"},37:{name:"/m/018xm",id:37,displayName:"sports ball"},38:{name:"/m/02zt3",id:38,displayName:"kite"},39:{name:"/m/03g8mr",id:39,displayName:"baseball bat"},40:{name:"/m/03grzl",id:40,displayName:"baseball glove"},41:{name:"/m/06_fw",id:41,displayName:"skateboard"},42:{name:"/m/019w40",id:42,displayName:"surfboard"},43:{name:"/m/0dv9c",id:43,displayName:"tennis racket"},44:{name:"/m/04dr76w",id:44,displayName:"bottle"},46:{name:"/m/09tvcd",id:46,displayName:"wine glass"},47:{name:"/m/08gqpm",id:47,displayName:"cup"},48:{name:"/m/0dt3t",id:48,displayName:"fork"},49:{name:"/m/04ctx",id:49,displayName:"knife"},50:{name:"/m/0cmx8",id:50,displayName:"spoon"},51:{name:"/m/04kkgm",id:51,displayName:"bowl"},52:{name:"/m/09qck",id:52,displayName:"banana"},53:{name:"/m/014j1m",id:53,displayName:"apple"},54:{name:"/m/0l515",id:54,displayName:"sandwich"},55:{name:"/m/0cyhj_",id:55,displayName:"orange"},56:{name:"/m/0hkxq",id:56,displayName:"broccoli"},57:{name:"/m/0fj52s",id:57,displayName:"carrot"},58:{name:"/m/01b9xk",id:58,displayName:"hot dog"},59:{name:"/m/0663v",id:59,displayName:"pizza"},60:{name:"/m/0jy4k",id:60,displayName:"donut"},61:{name:"/m/0fszt",id:61,displayName:"cake"},62:{name:"/m/01mzpv",id:62,displayName:"chair"},63:{name:"/m/02crq1",id:63,displayName:"couch"},64:{name:"/m/03fp41",id:64,displayName:"potted plant"},65:{name:"/m/03ssj5",id:65,displayName:"bed"},67:{name:"/m/04bcr3",id:67,displayName:"dining table"},70:{name:"/m/09g1w",id:70,displayName:"toilet"},72:{name:"/m/07c52",id:72,displayName:"tv"},73:{name:"/m/01c648",id:73,displayName:"laptop"},74:{name:"/m/020lf",id:74,displayName:"mouse"},75:{name:"/m/0qjjc",id:75,displayName:"remote"},76:{name:"/m/01m2v",id:76,displayName:"keyboard"},77:{name:"/m/050k8",id:77,displayName:"cell phone"},78:{name:"/m/0fx9l",id:78,displayName:"microwave"},79:{name:"/m/029bxz",id:79,displayName:"oven"},80:{name:"/m/01k6s3",id:80,displayName:"toaster"},81:{name:"/m/0130jx",id:81,displayName:"sink"},82:{name:"/m/040b_t",id:82,displayName:"refrigerator"},84:{name:"/m/0bt_c3",id:84,displayName:"book"},85:{name:"/m/01x3z",id:85,displayName:"clock"},86:{name:"/m/02s195",id:86,displayName:"vase"},87:{name:"/m/01lsmm",id:87,displayName:"scissors"},88:{name:"/m/0kmg4",id:88,displayName:"teddy bear"},89:{name:"/m/03wvsk",id:89,displayName:"hair drier"},90:{name:"/m/012xff",id:90,displayName:"toothbrush"}};class o{constructor(c,u){this.modelPath=u||`https://storage.googleapis.com/tfjs-models/savedmodel/${this.getPrefix(c)}/model.json`}getPrefix(c){return c==="lite_mobilenet_v2"?`ssd${c}`:`ssd_${c}`}async load(){this.model=await s.loadGraphModel(this.modelPath);const c=r.zeros([1,300,300,3],"int32"),u=await this.model.executeAsync(c);await Promise.all(u.map((l=>l.data()))),u.map((l=>l.dispose())),c.dispose()}async infer(c,u,l){const d=r.tidy((()=>(c instanceof r.Tensor||(c=r.browser.fromPixels(c)),r.expandDims(c)))),p=d.shape[1],h=d.shape[2],f=await this.model.executeAsync(d),g=f[0].dataSync(),m=f[1].dataSync();d.dispose(),r.dispose(f);const[y,x]=this.calculateMaxScores(g,f[0].shape[1],f[0].shape[2]),$=r.getBackend();r.getBackend()==="webgl"&&r.setBackend("cpu");const w=r.tidy((()=>{const I=r.tensor2d(m,[f[1].shape[1],f[1].shape[3]]);return r.image.nonMaxSuppression(I,y,u,l,l)})),N=w.dataSync();return w.dispose(),$!==r.getBackend()&&r.setBackend($),this.buildDetectedObjects(h,p,m,y,N,x)}buildDetectedObjects(c,u,l,d,p,h){const f=p.length,g=[];for(let m=0;m<f;m++){const y=[];for(let I=0;I<4;I++)y[I]=l[4*p[m]+I];const x=y[0]*u,$=y[1]*c,w=y[2]*u,N=y[3]*c;y[0]=$,y[1]=x,y[2]=N-$,y[3]=w-x,g.push({bbox:y,class:a[h[p[m]]+1].displayName,score:d[p[m]]})}return g}calculateMaxScores(c,u,l){const d=[],p=[];for(let h=0;h<u;h++){let f=Number.MIN_VALUE,g=-1;for(let m=0;m<l;m++)c[h*l+m]>f&&(f=c[h*l+m],g=m);d[h]=f,p[h]=g}return[d,p]}async detect(c,u=20,l=.5){return this.infer(c,u,l)}dispose(){this.model!=null&&this.model.dispose()}}t.ObjectDetection=o,t.load=async function(i={}){if(r==null)throw new Error("Cannot find TensorFlow.js. If you are using a <script> tag, please also include @tensorflow/tfjs on the page before using this model.");const c=i.base||"lite_mobilenet_v2",u=i.modelUrl;if(["mobilenet_v1","mobilenet_v2","lite_mobilenet_v2"].indexOf(c)===-1)throw new Error(`ObjectDetection constructed with invalid base model ${c}. Valid names are 'mobilenet_v1', 'mobilenet_v2' and 'lite_mobilenet_v2'.`);const l=new o(c,u);return await l.load(),l},t.version="2.2.3",Object.defineProperty(t,"__esModule",{value:!0})}))})(hr,hr.exports)),hr.exports}var zU=WU();async function UU(){return await Hu("webgl").catch(()=>!1)||await Hu("cpu"),await bf(),zU.load({base:"lite_mobilenet_v2",modelUrl:"/vision/model.json"})}export{UU as openDetector};
