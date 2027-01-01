(()=>{var bh=0,rc=1,wh=2;var Xr=1,Th=2,Js=3,ii=0,Jt=1,an=2,ls=0,js=1,ac=2,oc=3,lc=4,Ah=5;var cs=100,Eh=101,Rh=102,Ch=103,Ih=104,Ph=200,Lh=201,Nh=202,Dh=203,cc=204,uc=205,Uh=206,Fh=207,Oh=208,Bh=209,zh=210,kh=211,Gh=212,Vh=213,Hh=214,Ya=0,Ka=1,$a=2,Ls=3,Za=4,Ja=5,ja=6,Qa=7,hc=0,Wh=1,Xh=2,si=0,dc=1,fc=2,pc=3,qr=4,mc=5,gc=6,_c=7,ql="attached",qh="detached",xc=300,Ri=301,Hi=302,Wi=303,Yr=304,zn=1e3,mn=1001,Ns=1002,ft=1003,Qs=1004;var Kr=1005;var At=1006,xo=1007;var Wn=1008;var vn=1009,vc=1010,yc=1011,er=1012,vo=1013,Xn=1014,kt=1015,dn=1016,yo=1017,Mo=1018,us=1020,Mc=35902,Sc=35899,bc=1021,wc=1022,Cn=1023,Jn=1026,ri=1027,So=1028,bo=1029,Xi=1030,wo=1031;var To=1033,$r=33776,Zr=33777,Jr=33778,jr=33779,Ao=35840,Eo=35841,Ro=35842,Co=35843,Io=36196,Po=37492,Lo=37496,No=37488,Do=37489,Qr=37490,Uo=37491,Fo=37808,Oo=37809,Bo=37810,zo=37811,ko=37812,Go=37813,Vo=37814,Ho=37815,Wo=37816,Xo=37817,qo=37818,Yo=37819,Ko=37820,$o=37821,Zo=36492,Jo=36494,jo=36495,Qo=36283,el=36284,ea=36285,tl=36286;var es=2300,ts=2301,Xa=2302,Yl=2303,Kl=2400,$l=2401,Zl=2402,Yh=2500;var Tc=0,ta=1,tr=2,Kh=3200;var nl=0,$h=1,Ci="",vt="srgb",Zt="srgb-linear",Mr="linear",ut="srgb";var qa=7680;var Zh=519,Jh=512,jh=513,Qh=514,Ac=515,ed=516,td=517,Ec=518,Rc=519,Cc=35044;var Ic="300 es",En=2e3,Ds=2001;function yf(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}var Mf={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Mf.Float16Array=Float16Array);function Sf(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Us(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function nd(){let s=Us("canvas");return s.style.display="block",s}var Lu={},Fs=null;function Sr(...s){let e="THREE."+s.shift();Fs?Fs("log",e,...s):console.log(e,...s)}function id(s){let e=s[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=s[1];t&&t.isStackTrace?s[0]+=" "+t.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Pe(...s){s=id(s);let e="THREE."+s.shift();if(Fs)Fs("warn",e,...s);else{let t=s[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...s)}}function ze(...s){s=id(s);let e="THREE."+s.shift();if(Fs)Fs("error",e,...s);else{let t=s[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...s)}}function Rn(...s){let e=s.join(" ");e in Lu||(Lu[e]=!0,Pe(...s))}function sd(s,e,t){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var rd={[Ya]:Ya,[$a]:ja,[Za]:Za,[Ls]:Ja,[Ka]:Ka,[ja]:$a,[Qa]:Qa,[Ja]:Ls},jn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,e);e.target=null}}},tn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Nu=1234567,vr=Math.PI/180,ns=180/Math.PI;function ai(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(tn[s&255]+tn[s>>8&255]+tn[s>>16&255]+tn[s>>24&255]+"-"+tn[e&255]+tn[e>>8&255]+"-"+tn[e>>16&15|64]+tn[e>>24&255]+"-"+tn[t&63|128]+tn[t>>8&255]+"-"+tn[t>>16&255]+tn[t>>24&255]+tn[n&255]+tn[n>>8&255]+tn[n>>16&255]+tn[n>>24&255]).toLowerCase()}function Ke(s,e,t){return Math.max(e,Math.min(t,s))}function Pc(s,e){return(s%e+e)%e}function bf(s,e,t,n,i){return n+(s-e)*(i-n)/(t-e)}function wf(s,e,t){return s!==e?(t-s)/(e-s):0}function yr(s,e,t){return(1-t)*s+t*e}function Tf(s,e,t,n){return yr(s,e,1-Math.exp(-t*n))}function Af(s,e=1){return e-Math.abs(Pc(s,e*2)-e)}function Ef(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function Rf(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function Cf(s,e){return s+Math.floor(Math.random()*(e-s+1))}function If(s,e){return s+Math.random()*(e-s)}function Pf(s){return s*(.5-Math.random())}function Lf(s){s!==void 0&&(Nu=s);let e=Nu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Nf(s){return s*vr}function Df(s){return s*ns}function Uf(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function Ff(s){return Math.pow(2,Math.ceil(Math.log2(s)))}function na(s){return Math.pow(2,Math.floor(Math.log2(s)))}function Of(s,e,t,n,i){let r=Math.cos,a=Math.sin,l=r(t/2),o=a(t/2),c=r((e+n)/2),u=a((e+n)/2),h=r((e-n)/2),d=a((e-n)/2),f=r((n-e)/2),_=a((n-e)/2);switch(i){case"XYX":s.set(l*u,o*h,o*d,l*c);break;case"YZY":s.set(o*d,l*u,o*h,l*c);break;case"ZXZ":s.set(o*h,o*d,l*u,l*c);break;case"XZX":s.set(l*u,o*_,o*f,l*c);break;case"YXY":s.set(o*f,l*u,o*_,l*c);break;case"ZYZ":s.set(o*_,o*f,l*u,l*c);break;default:Pe("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function il(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Lc(s,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return s;let t=il(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/t,-1)}function Nc(s,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return s;let t=il(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*t)}var sl={DEG2RAD:vr,RAD2DEG:ns,generateUUID:ai,clamp:Ke,euclideanModulo:Pc,mapLinear:bf,inverseLerp:wf,lerp:yr,damp:Tf,pingpong:Af,smoothstep:Ef,smootherstep:Rf,randInt:Cf,randFloat:If,randFloatSpread:Pf,seededRandom:Lf,degToRad:Nf,radToDeg:Df,isPowerOfTwo:Uf,ceilPowerOfTwo:Ff,floorPowerOfTwo:na,setQuaternionFromProperEuler:Of,normalize:Nc,denormalize:Lc},Oe=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*i+e.x,this.y=r*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Wt=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,a,l){let o=n[i+0],c=n[i+1],u=n[i+2],h=n[i+3],d=r[a+0],f=r[a+1],_=r[a+2],v=r[a+3];if(h!==v||o!==d||c!==f||u!==_){let g=o*d+c*f+u*_+h*v;g<0&&(d=-d,f=-f,_=-_,v=-v,g=-g);let p=1-l;if(g<.9995){let x=Math.acos(g),R=Math.sin(x);p=Math.sin(p*x)/R,l=Math.sin(l*x)/R,o=o*p+d*l,c=c*p+f*l,u=u*p+_*l,h=h*p+v*l}else{o=o*p+d*l,c=c*p+f*l,u=u*p+_*l,h=h*p+v*l;let x=1/Math.sqrt(o*o+c*c+u*u+h*h);o*=x,c*=x,u*=x,h*=x}}e[t]=o,e[t+1]=c,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,i,r,a){let l=n[i],o=n[i+1],c=n[i+2],u=n[i+3],h=r[a],d=r[a+1],f=r[a+2],_=r[a+3];return e[t]=l*_+u*h+o*f-c*d,e[t+1]=o*_+u*d+c*h-l*f,e[t+2]=c*_+u*f+l*d-o*h,e[t+3]=u*_-l*h-o*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,r=e._z,a=e._order,l=Math.cos,o=Math.sin,c=l(n/2),u=l(i/2),h=l(r/2),d=o(n/2),f=o(i/2),_=o(r/2);switch(a){case"XYZ":this._x=d*u*h+c*f*_,this._y=c*f*h-d*u*_,this._z=c*u*_+d*f*h,this._w=c*u*h-d*f*_;break;case"YXZ":this._x=d*u*h+c*f*_,this._y=c*f*h-d*u*_,this._z=c*u*_-d*f*h,this._w=c*u*h+d*f*_;break;case"ZXY":this._x=d*u*h-c*f*_,this._y=c*f*h+d*u*_,this._z=c*u*_+d*f*h,this._w=c*u*h-d*f*_;break;case"ZYX":this._x=d*u*h-c*f*_,this._y=c*f*h+d*u*_,this._z=c*u*_-d*f*h,this._w=c*u*h+d*f*_;break;case"YZX":this._x=d*u*h+c*f*_,this._y=c*f*h+d*u*_,this._z=c*u*_-d*f*h,this._w=c*u*h-d*f*_;break;case"XZY":this._x=d*u*h-c*f*_,this._y=c*f*h-d*u*_,this._z=c*u*_+d*f*h,this._w=c*u*h+d*f*_;break;default:Pe("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],r=t[8],a=t[1],l=t[5],o=t[9],c=t[2],u=t[6],h=t[10],d=n+l+h;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-o)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>l&&n>h){let f=2*Math.sqrt(1+n-l-h);this._w=(u-o)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(l>h){let f=2*Math.sqrt(1+l-n-h);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(o+u)/f}else{let f=2*Math.sqrt(1+h-n-l);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(o+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ke(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,r=e._z,a=e._w,l=t._x,o=t._y,c=t._z,u=t._w;return this._x=n*u+a*l+i*c-r*o,this._y=i*u+a*o+r*l-n*c,this._z=r*u+a*c+n*o-i*l,this._w=a*u-n*l-i*o-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,i=e._y,r=e._z,a=e._w,l=this.dot(e);l<0&&(n=-n,i=-i,r=-r,a=-a,l=-l);let o=1-t;if(l<.9995){let c=Math.acos(l),u=Math.sin(c);o=Math.sin(o*c)/u,t=Math.sin(t*c)/u,this._x=this._x*o+n*t,this._y=this._y*o+i*t,this._z=this._z*o+r*t,this._w=this._w*o+a*t,this._onChangeCallback()}else this._x=this._x*o+n*t,this._y=this._y*o+i*t,this._z=this._z*o+r*t,this._w=this._w*o+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},k=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Du.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Du.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,r=e.x,a=e.y,l=e.z,o=e.w,c=2*(a*i-l*n),u=2*(l*t-r*i),h=2*(r*n-a*t);return this.x=t+o*c+a*h-l*u,this.y=n+o*u+l*c-r*h,this.z=i+o*h+r*u-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this.z=Ke(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this.z=Ke(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,r=e.z,a=t.x,l=t.y,o=t.z;return this.x=i*o-r*l,this.y=r*a-n*o,this.z=n*l-i*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return yl.copy(this).projectOnVector(e),this.sub(yl)}reflect(e){return this.sub(yl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},yl=new k,Du=new Wt,He=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,i,r,a,l,o,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,l,o,c)}set(e,t,n,i,r,a,l,o,c){let u=this.elements;return u[0]=e,u[1]=i,u[2]=l,u[3]=t,u[4]=r,u[5]=o,u[6]=n,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,a=n[0],l=n[3],o=n[6],c=n[1],u=n[4],h=n[7],d=n[2],f=n[5],_=n[8],v=i[0],g=i[3],p=i[6],x=i[1],R=i[4],b=i[7],E=i[2],M=i[5],m=i[8];return r[0]=a*v+l*x+o*E,r[3]=a*g+l*R+o*M,r[6]=a*p+l*b+o*m,r[1]=c*v+u*x+h*E,r[4]=c*g+u*R+h*M,r[7]=c*p+u*b+h*m,r[2]=d*v+f*x+_*E,r[5]=d*g+f*R+_*M,r[8]=d*p+f*b+_*m,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],l=e[5],o=e[6],c=e[7],u=e[8];return t*a*u-t*l*c-n*r*u+n*l*o+i*r*c-i*a*o}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],l=e[5],o=e[6],c=e[7],u=e[8],h=u*a-l*c,d=l*o-u*r,f=c*r-a*o,_=t*h+n*d+i*f;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/_;return e[0]=h*v,e[1]=(i*c-u*n)*v,e[2]=(l*n-i*a)*v,e[3]=d*v,e[4]=(u*t-i*o)*v,e[5]=(i*r-l*t)*v,e[6]=f*v,e[7]=(n*o-c*t)*v,e[8]=(a*t-n*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,a,l){let o=Math.cos(r),c=Math.sin(r);return this.set(n*o,n*c,-n*(o*a+c*l)+a+e,-i*c,i*o,-i*(-c*a+o*l)+l+t,0,0,1),this}scale(e,t){return Rn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ml.makeScale(e,t)),this}rotate(e){return Rn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ml.makeRotation(-e)),this}translate(e,t){return Rn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ml.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ml=new He,Uu=new He().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Fu=new He().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Bf(){let s={enabled:!0,workingColorSpace:Zt,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ut&&(i.r=vi(i.r),i.g=vi(i.g),i.b=vi(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ut&&(i.r=Ps(i.r),i.g=Ps(i.g),i.b=Ps(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Ci?Mr:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Zt]:{primaries:e,whitePoint:n,transfer:Mr,toXYZ:Uu,fromXYZ:Fu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:vt},outputColorSpaceConfig:{drawingBufferColorSpace:vt}},[vt]:{primaries:e,whitePoint:n,transfer:ut,toXYZ:Uu,fromXYZ:Fu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:vt}}}),s}var Ze=Bf();function vi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ps(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var _s,eo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{_s===void 0&&(_s=Us("canvas")),_s.width=e.width,_s.height=e.height;let i=_s.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=_s}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Us("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=vi(r[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(vi(t[n]/255)*255):t[n]=vi(t[n]);return{data:t,width:e.width,height:e.height}}else return Pe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},zf=0,Os=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:zf++}),this.uuid=ai(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,l=i.length;a<l;a++)i[a].isDataTexture?r.push(Sl(i[a].image)):r.push(Sl(i[a]))}else r=Sl(i);n.url=r}return t||(e.images[this.uuid]=n),n}};function Sl(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?eo.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Pe("Texture: Unable to serialize Texture."),{})}var kf=0,bl=new k,Xt=class s extends jn{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,n=mn,i=mn,r=At,a=Wn,l=Cn,o=vn,c=s.DEFAULT_ANISOTROPY,u=Ci){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:kf++}),this.uuid=ai(),this.name="",this.source=new Os(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=l,this.internalFormat=null,this.type=o,this.offset=new Oe(0,0),this.repeat=new Oe(1,1),this.center=new Oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new He,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(bl).x}get height(){return this.source.getSize(bl).y}get depth(){return this.source.getSize(bl).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Pe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){Pe(`Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==xc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case zn:e.x=e.x-Math.floor(e.x);break;case mn:e.x=e.x<0?0:1;break;case Ns:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case zn:e.y=e.y-Math.floor(e.y);break;case mn:e.y=e.y<0?0:1;break;case Ns:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Xt.DEFAULT_IMAGE=null;Xt.DEFAULT_MAPPING=xc;Xt.DEFAULT_ANISOTROPY=1;var nt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=Ke(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r,o=e.elements,c=o[0],u=o[4],h=o[8],d=o[1],f=o[5],_=o[9],v=o[2],g=o[6],p=o[10];if(Math.abs(u-d)<.01&&Math.abs(h-v)<.01&&Math.abs(_-g)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+v)<.1&&Math.abs(_+g)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let R=(c+1)/2,b=(f+1)/2,E=(p+1)/2,M=(u+d)/4,m=(h+v)/4,y=(_+g)/4;return R>b&&R>E?R<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(R),i=M/n,r=m/n):b>E?b<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(b),n=M/i,r=y/i):E<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(E),n=m/r,i=y/r),this.set(n,i,r,t),this}let x=Math.sqrt((g-_)*(g-_)+(h-v)*(h-v)+(d-u)*(d-u));return Math.abs(x)<.001&&(x=1),this.x=(g-_)/x,this.y=(h-v)/x,this.z=(d-u)/x,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this.z=Ke(this.z,e.z,t.z),this.w=Ke(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this.z=Ke(this.z,e,t),this.w=Ke(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},to=class extends jn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:At,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new nt(0,0,e,t),this.scissorTest=!1,this.viewport=new nt(0,0,e,t),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new Xt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:At,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let l=this.textures[r],o=l.images?l.images[0]:l.image;o.width=e,o.height=t,o.depth=n,l.isData3DTexture!==!0&&(l.isArrayTexture=o.depth>1)}let i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=e,i.image.height=t,i.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let i=Object.assign({},e.textures[t].image);this.textures[t].source=new Os(i)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},bn=class extends to{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},br=class extends Xt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=ft,this.minFilter=ft,this.wrapR=mn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var no=class extends Xt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=ft,this.minFilter=ft,this.wrapR=mn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var We=class s{static{this.prototype.isMatrix4=!0}constructor(e,t,n,i,r,a,l,o,c,u,h,d,f,_,v,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,l,o,c,u,h,d,f,_,v,g)}set(e,t,n,i,r,a,l,o,c,u,h,d,f,_,v,g){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=i,p[1]=r,p[5]=a,p[9]=l,p[13]=o,p[2]=c,p[6]=u,p[10]=h,p[14]=d,p[3]=f,p[7]=_,p[11]=v,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,i=1/xs.setFromMatrixColumn(e,0).length(),r=1/xs.setFromMatrixColumn(e,1).length(),a=1/xs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,r=e.z,a=Math.cos(n),l=Math.sin(n),o=Math.cos(i),c=Math.sin(i),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let d=a*u,f=a*h,_=l*u,v=l*h;t[0]=o*u,t[4]=-o*h,t[8]=c,t[1]=f+_*c,t[5]=d-v*c,t[9]=-l*o,t[2]=v-d*c,t[6]=_+f*c,t[10]=a*o}else if(e.order==="YXZ"){let d=o*u,f=o*h,_=c*u,v=c*h;t[0]=d+v*l,t[4]=_*l-f,t[8]=a*c,t[1]=a*h,t[5]=a*u,t[9]=-l,t[2]=f*l-_,t[6]=v+d*l,t[10]=a*o}else if(e.order==="ZXY"){let d=o*u,f=o*h,_=c*u,v=c*h;t[0]=d-v*l,t[4]=-a*h,t[8]=_+f*l,t[1]=f+_*l,t[5]=a*u,t[9]=v-d*l,t[2]=-a*c,t[6]=l,t[10]=a*o}else if(e.order==="ZYX"){let d=a*u,f=a*h,_=l*u,v=l*h;t[0]=o*u,t[4]=_*c-f,t[8]=d*c+v,t[1]=o*h,t[5]=v*c+d,t[9]=f*c-_,t[2]=-c,t[6]=l*o,t[10]=a*o}else if(e.order==="YZX"){let d=a*o,f=a*c,_=l*o,v=l*c;t[0]=o*u,t[4]=v-d*h,t[8]=_*h+f,t[1]=h,t[5]=a*u,t[9]=-l*u,t[2]=-c*u,t[6]=f*h+_,t[10]=d-v*h}else if(e.order==="XZY"){let d=a*o,f=a*c,_=l*o,v=l*c;t[0]=o*u,t[4]=-h,t[8]=c*u,t[1]=d*h+v,t[5]=a*u,t[9]=f*h-_,t[2]=_*h-f,t[6]=l*u,t[10]=v*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Gf,e,Vf)}lookAt(e,t,n){let i=this.elements;return Mn.subVectors(e,t),Mn.lengthSq()===0&&(Mn.z=1),Mn.normalize(),Ni.crossVectors(n,Mn),Ni.lengthSq()===0&&(Math.abs(n.z)===1?Mn.x+=1e-4:Mn.z+=1e-4,Mn.normalize(),Ni.crossVectors(n,Mn)),Ni.normalize(),ma.crossVectors(Mn,Ni),i[0]=Ni.x,i[4]=ma.x,i[8]=Mn.x,i[1]=Ni.y,i[5]=ma.y,i[9]=Mn.y,i[2]=Ni.z,i[6]=ma.z,i[10]=Mn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,a=n[0],l=n[4],o=n[8],c=n[12],u=n[1],h=n[5],d=n[9],f=n[13],_=n[2],v=n[6],g=n[10],p=n[14],x=n[3],R=n[7],b=n[11],E=n[15],M=i[0],m=i[4],y=i[8],I=i[12],C=i[1],D=i[5],O=i[9],N=i[13],F=i[2],H=i[6],W=i[10],G=i[14],se=i[3],j=i[7],te=i[11],ge=i[15];return r[0]=a*M+l*C+o*F+c*se,r[4]=a*m+l*D+o*H+c*j,r[8]=a*y+l*O+o*W+c*te,r[12]=a*I+l*N+o*G+c*ge,r[1]=u*M+h*C+d*F+f*se,r[5]=u*m+h*D+d*H+f*j,r[9]=u*y+h*O+d*W+f*te,r[13]=u*I+h*N+d*G+f*ge,r[2]=_*M+v*C+g*F+p*se,r[6]=_*m+v*D+g*H+p*j,r[10]=_*y+v*O+g*W+p*te,r[14]=_*I+v*N+g*G+p*ge,r[3]=x*M+R*C+b*F+E*se,r[7]=x*m+R*D+b*H+E*j,r[11]=x*y+R*O+b*W+E*te,r[15]=x*I+R*N+b*G+E*ge,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],a=e[1],l=e[5],o=e[9],c=e[13],u=e[2],h=e[6],d=e[10],f=e[14],_=e[3],v=e[7],g=e[11],p=e[15],x=o*f-c*d,R=l*f-c*h,b=l*d-o*h,E=a*f-c*u,M=a*d-o*u,m=a*h-l*u;return t*(v*x-g*R+p*b)-n*(_*x-g*E+p*M)+i*(_*R-v*E+p*m)-r*(_*b-v*M+g*m)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[1],a=e[5],l=e[9],o=e[2],c=e[6],u=e[10];return t*(a*u-l*c)-n*(r*u-l*o)+i*(r*c-a*o)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],l=e[5],o=e[6],c=e[7],u=e[8],h=e[9],d=e[10],f=e[11],_=e[12],v=e[13],g=e[14],p=e[15],x=t*l-n*a,R=t*o-i*a,b=t*c-r*a,E=n*o-i*l,M=n*c-r*l,m=i*c-r*o,y=u*v-h*_,I=u*g-d*_,C=u*p-f*_,D=h*g-d*v,O=h*p-f*v,N=d*p-f*g,F=x*N-R*O+b*D+E*C-M*I+m*y;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/F;return e[0]=(l*N-o*O+c*D)*H,e[1]=(i*O-n*N-r*D)*H,e[2]=(v*m-g*M+p*E)*H,e[3]=(d*M-h*m-f*E)*H,e[4]=(o*C-a*N-c*I)*H,e[5]=(t*N-i*C+r*I)*H,e[6]=(g*b-_*m-p*R)*H,e[7]=(u*m-d*b+f*R)*H,e[8]=(a*O-l*C+c*y)*H,e[9]=(n*C-t*O-r*y)*H,e[10]=(_*M-v*b+p*x)*H,e[11]=(h*b-u*M-f*x)*H,e[12]=(l*I-a*D-o*y)*H,e[13]=(t*D-n*I+i*y)*H,e[14]=(v*R-_*E-g*x)*H,e[15]=(u*E-h*R+d*x)*H,this}scale(e){let t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),r=1-n,a=e.x,l=e.y,o=e.z,c=r*a,u=r*l;return this.set(c*a+n,c*l-i*o,c*o+i*l,0,c*l+i*o,u*l+n,u*o-i*a,0,c*o-i*l,u*o+i*a,r*o*o+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,a){return this.set(1,n,r,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,r=t._x,a=t._y,l=t._z,o=t._w,c=r+r,u=a+a,h=l+l,d=r*c,f=r*u,_=r*h,v=a*u,g=a*h,p=l*h,x=o*c,R=o*u,b=o*h,E=n.x,M=n.y,m=n.z;return i[0]=(1-(v+p))*E,i[1]=(f+b)*E,i[2]=(_-R)*E,i[3]=0,i[4]=(f-b)*M,i[5]=(1-(d+p))*M,i[6]=(g+x)*M,i[7]=0,i[8]=(_+R)*m,i[9]=(g-x)*m,i[10]=(1-(d+v))*m,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements;e.x=i[12],e.y=i[13],e.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=xs.set(i[0],i[1],i[2]).length(),l=xs.set(i[4],i[5],i[6]).length(),o=xs.set(i[8],i[9],i[10]).length();r<0&&(a=-a),Dn.copy(this);let c=1/a,u=1/l,h=1/o;return Dn.elements[0]*=c,Dn.elements[1]*=c,Dn.elements[2]*=c,Dn.elements[4]*=u,Dn.elements[5]*=u,Dn.elements[6]*=u,Dn.elements[8]*=h,Dn.elements[9]*=h,Dn.elements[10]*=h,t.setFromRotationMatrix(Dn),n.x=a,n.y=l,n.z=o,this}makePerspective(e,t,n,i,r,a,l=En,o=!1){let c=this.elements,u=2*r/(t-e),h=2*r/(n-i),d=(t+e)/(t-e),f=(n+i)/(n-i),_,v;if(o)_=r/(a-r),v=a*r/(a-r);else if(l===En)_=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(l===Ds)_=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return c[0]=u,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,r,a,l=En,o=!1){let c=this.elements,u=2/(t-e),h=2/(n-i),d=-(t+e)/(t-e),f=-(n+i)/(n-i),_,v;if(o)_=1/(a-r),v=a/(a-r);else if(l===En)_=-2/(a-r),v=-(a+r)/(a-r);else if(l===Ds)_=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return c[0]=u,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=h,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=_,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},xs=new k,Dn=new We,Gf=new k(0,0,0),Vf=new k(1,1,1),Ni=new k,ma=new k,Mn=new k,Ou=new We,Bu=new Wt,kn=class s{constructor(e=0,t=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,r=i[0],a=i[4],l=i[8],o=i[1],c=i[5],u=i[9],h=i[2],d=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(Ke(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ke(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(l,f),this._z=Math.atan2(o,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ke(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(o,r));break;case"ZYX":this._y=Math.asin(-Ke(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(o,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Ke(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(l,f));break;case"XZY":this._z=Math.asin(-Ke(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(l,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:Pe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ou.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ou,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Bu.setFromEuler(this),this.setFromQuaternion(Bu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};kn.DEFAULT_ORDER="XYZ";var Bs=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Hf=0,zu=new k,vs=new Wt,di=new We,ga=new k,cr=new k,Wf=new k,Xf=new Wt,ku=new k(1,0,0),Gu=new k(0,1,0),Vu=new k(0,0,1),Hu={type:"added"},qf={type:"removed"},ys={type:"childadded",child:null},wl={type:"childremoved",child:null},Tl=!0,Al=!0,Ft=class s extends jn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Hf++}),this.uuid=ai(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new k,t=new kn,n=new Wt,i=new k(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new We},normalMatrix:{value:new He}}),this.matrix=new We,this.matrixWorld=new We,this.matrixAutoUpdate=Tl,this.matrixWorldAutoUpdate=Al,this.matrixWorldNeedsUpdate=!1,this.layers=new Bs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vs.setFromAxisAngle(e,t),this.quaternion.multiply(vs),this}rotateOnWorldAxis(e,t){return vs.setFromAxisAngle(e,t),this.quaternion.premultiply(vs),this}rotateX(e){return this.rotateOnAxis(ku,e)}rotateY(e){return this.rotateOnAxis(Gu,e)}rotateZ(e){return this.rotateOnAxis(Vu,e)}translateOnAxis(e,t){return zu.copy(e).applyQuaternion(this.quaternion),this.position.add(zu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ku,e)}translateY(e){return this.translateOnAxis(Gu,e)}translateZ(e){return this.translateOnAxis(Vu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(di.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ga.copy(e):ga.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),cr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?di.lookAt(cr,ga,this.up):di.lookAt(ga,cr,this.up),this.quaternion.setFromRotationMatrix(di),i&&(di.extractRotation(i.matrixWorld),vs.setFromRotationMatrix(di),this.quaternion.premultiply(vs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ze("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Hu),ys.child=e,this.dispatchEvent(ys),ys.child=null):ze("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(qf),wl.child=e,this.dispatchEvent(wl),wl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),di.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),di.multiply(e.parent.matrixWorld)),e.applyMatrix4(di),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Hu),ys.child=e,this.dispatchEvent(ys),ys.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cr,e,Wf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cr,Xf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,i=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*i,r[13]+=n-r[1]*t-r[5]*n-r[9]*i,r[14]+=i-r[2]*t-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,l=r.length;a<l;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(l=>({...l,boundingBox:l.boundingBox?l.boundingBox.toJSON():void 0,boundingSphere:l.boundingSphere?l.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(l=>({...l})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(l,o){return l[o.uuid]===void 0&&(l[o.uuid]=o.toJSON(e)),o.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);let l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){let o=l.shapes;if(Array.isArray(o))for(let c=0,u=o.length;c<u;c++){let h=o[c];r(e.shapes,h)}else r(e.shapes,o)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let l=[];for(let o=0,c=this.material.length;o<c;o++)l.push(r(e.materials,this.material[o]));i.material=l}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let l=0;l<this.children.length;l++)i.children.push(this.children[l].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let l=0;l<this.animations.length;l++){let o=this.animations[l];i.animations.push(r(e.animations,o))}}if(t){let l=a(e.geometries),o=a(e.materials),c=a(e.textures),u=a(e.images),h=a(e.shapes),d=a(e.skeletons),f=a(e.animations),_=a(e.nodes);l.length>0&&(n.geometries=l),o.length>0&&(n.materials=o),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),_.length>0&&(n.nodes=_)}return n.object=i,n;function a(l){let o=[];for(let c in l){let u=l[c];delete u.metadata,o.push(u)}return o}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Rn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Tl}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Rn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Tl=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Rn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Al}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Rn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Al=e}};Ft.DEFAULT_UP=new k(0,1,0);var sn=class extends Ft{constructor(){super(),this.isGroup=!0,this.type="Group"}},Yf={type:"move"},zs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new sn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new sn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new sn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,a=null,l=this._targetRay,o=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let g=t.getJointPose(v,n),p=this._getHandJoint(c,v);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,_=.005;c.inputState.pinching&&d>f+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else o!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,o.eventsEnabled&&o.dispatchEvent({type:"gripUpdated",data:e,target:this})));l!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(l.matrix.fromArray(i.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,i.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(i.linearVelocity)):l.hasLinearVelocity=!1,i.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(i.angularVelocity)):l.hasAngularVelocity=!1,this.dispatchEvent(Yf)))}return l!==null&&(l.visible=i!==null),o!==null&&(o.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new sn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ad={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Un={h:0,s:0,l:0},$i={h:0,s:0,l:0};function El(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var Ce=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=vt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ze.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=Ze.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ze.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=Ze.workingColorSpace){if(e=Pc(e,1),t=Ke(t,0,1),n=Ke(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=El(a,r,e+1/3),this.g=El(a,r,e),this.b=El(a,r,e-1/3)}return Ze.colorSpaceToWorking(this,i),this}setStyle(e,t=vt){function n(r){r!==void 0&&parseFloat(r)<1&&Pe("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=i[1],l=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Pe("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Pe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=vt){let n=ad[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Pe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=vi(e.r),this.g=vi(e.g),this.b=vi(e.b),this}copyLinearToSRGB(e){return this.r=Ps(e.r),this.g=Ps(e.g),this.b=Ps(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=vt){return Ze.workingToColorSpace(nn.copy(this),e),Math.round(Ke(nn.r*255,0,255))*65536+Math.round(Ke(nn.g*255,0,255))*256+Math.round(Ke(nn.b*255,0,255))}getHexString(e=vt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ze.workingColorSpace){Ze.workingToColorSpace(nn.copy(this),t);let n=nn.r,i=nn.g,r=nn.b,a=Math.max(n,i,r),l=Math.min(n,i,r),o,c,u=(l+a)/2;if(l===a)o=0,c=0;else{let h=a-l;switch(c=u<=.5?h/(a+l):h/(2-a-l),a){case n:o=(i-r)/h+(i<r?6:0);break;case i:o=(r-n)/h+2;break;case r:o=(n-i)/h+4;break}o/=6}return e.h=o,e.s=c,e.l=u,e}getRGB(e,t=Ze.workingColorSpace){return Ze.workingToColorSpace(nn.copy(this),t),e.r=nn.r,e.g=nn.g,e.b=nn.b,e}getStyle(e=vt){Ze.workingToColorSpace(nn.copy(this),e);let t=nn.r,n=nn.g,i=nn.b;return e!==vt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(Un),this.setHSL(Un.h+e,Un.s+t,Un.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Un),e.getHSL($i),Un.s===0&&(Un.h=$i.h),$i.s===0&&($i.h=Un.h);let n=yr(Un.h,$i.h,t),i=yr(Un.s,$i.s,t),r=yr(Un.l,$i.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},nn=new Ce;Ce.NAMES=ad;var wr=class extends Ft{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new kn,this.environmentIntensity=1,this.environmentRotation=new kn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Fn=new k,fi=new k,Rl=new k,pi=new k,Ms=new k,Ss=new k,Wu=new k,Cl=new k,Il=new k,Pl=new k,Ll=new nt,Nl=new nt,Dl=new nt,Tr=class s{constructor(e=new k,t=new k,n=new k){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Fn.subVectors(e,t),i.cross(Fn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){Fn.subVectors(i,t),fi.subVectors(n,t),Rl.subVectors(e,t);let a=Fn.dot(Fn),l=Fn.dot(fi),o=Fn.dot(Rl),c=fi.dot(fi),u=fi.dot(Rl),h=a*c-l*l;if(h===0)return r.set(0,0,0),null;let d=1/h,f=(c*o-l*u)*d,_=(a*u-l*o)*d;return r.set(1-f-_,_,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,pi)===null?!1:pi.x>=0&&pi.y>=0&&pi.x+pi.y<=1}static getInterpolation(e,t,n,i,r,a,l,o){return this.getBarycoord(e,t,n,i,pi)===null?(o.x=0,o.y=0,"z"in o&&(o.z=0),"w"in o&&(o.w=0),null):(o.setScalar(0),o.addScaledVector(r,pi.x),o.addScaledVector(a,pi.y),o.addScaledVector(l,pi.z),o)}static getInterpolatedAttribute(e,t,n,i,r,a){return Ll.setScalar(0),Nl.setScalar(0),Dl.setScalar(0),Ll.fromBufferAttribute(e,t),Nl.fromBufferAttribute(e,n),Dl.fromBufferAttribute(e,i),a.setScalar(0),a.addScaledVector(Ll,r.x),a.addScaledVector(Nl,r.y),a.addScaledVector(Dl,r.z),a}static isFrontFacing(e,t,n,i){return Fn.subVectors(n,t),fi.subVectors(e,t),Fn.cross(fi).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Fn.subVectors(this.c,this.b),fi.subVectors(this.a,this.b),Fn.cross(fi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return s.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,r=this.c,a,l;Ms.subVectors(i,n),Ss.subVectors(r,n),Cl.subVectors(e,n);let o=Ms.dot(Cl),c=Ss.dot(Cl);if(o<=0&&c<=0)return t.copy(n);Il.subVectors(e,i);let u=Ms.dot(Il),h=Ss.dot(Il);if(u>=0&&h<=u)return t.copy(i);let d=o*h-u*c;if(d<=0&&o>=0&&u<=0&&o-u>0)return a=o/(o-u),t.copy(n).addScaledVector(Ms,a);Pl.subVectors(e,r);let f=Ms.dot(Pl),_=Ss.dot(Pl);if(_>=0&&f<=_)return t.copy(r);let v=f*c-o*_;if(v<=0&&c>=0&&_<=0)return l=c/(c-_),t.copy(n).addScaledVector(Ss,l);let g=u*_-f*h;if(g<=0&&h-u>=0&&f-_>=0)return Wu.subVectors(r,i),l=(h-u)/(h-u+(f-_)),t.copy(i).addScaledVector(Wu,l);let p=1/(g+v+d);return a=v*p,l=d*p,t.copy(n).addScaledVector(Ms,a).addScaledVector(Ss,l)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},wn=class{constructor(e=new k(1/0,1/0,1/0),t=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(On.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(On.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=On.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,l=r.count;a<l;a++)e.isMesh===!0?e.getVertexPosition(a,On):On.fromBufferAttribute(r,a),On.applyMatrix4(e.matrixWorld),this.expandByPoint(On);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),_a.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),_a.copy(n.boundingBox)),_a.applyMatrix4(e.matrixWorld),this.union(_a)}let i=e.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,On),On.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ur),xa.subVectors(this.max,ur),bs.subVectors(e.a,ur),ws.subVectors(e.b,ur),Ts.subVectors(e.c,ur),!Ul(Kf,bs,ws,Ts,xa)))return!1;Di.subVectors(ws,bs),Ui.subVectors(Ts,ws),Zi.subVectors(bs,Ts);let t=[0,-Di.z,Di.y,0,-Ui.z,Ui.y,0,-Zi.z,Zi.y,Di.z,0,-Di.x,Ui.z,0,-Ui.x,Zi.z,0,-Zi.x,-Di.y,Di.x,0,-Ui.y,Ui.x,0,-Zi.y,Zi.x,0];return Ul(t,bs,ws,Ts,xa)?(va.crossVectors(Di,Ui),t=[va.x,va.y,va.z],Ul(t,bs,ws,Ts,xa)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,On).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(On).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(mi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),mi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),mi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),mi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),mi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),mi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),mi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),mi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(mi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},mi=[new k,new k,new k,new k,new k,new k,new k,new k],On=new k,_a=new wn,bs=new k,ws=new k,Ts=new k,Di=new k,Ui=new k,Zi=new k,ur=new k,xa=new k,va=new k,Ji=new k,Kf=[1,0,0,0,1,0,0,0,1];function Ul(s,e,t,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Ji.fromArray(s,r);let l=i.x*Math.abs(Ji.x)+i.y*Math.abs(Ji.y)+i.z*Math.abs(Ji.z),o=e.dot(Ji),c=t.dot(Ji),u=n.dot(Ji);if(Math.max(-Math.max(o,c,u),Math.min(o,c,u))>l)return!1}return!0}var zt=new k,ya=new Oe,$f=0,ct=class extends jn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:$f++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Cc,this.updateRanges=[],this.gpuType=kt,this.version=0,this._normalizationScale=e!==void 0?il(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ya.fromBufferAttribute(this,t),ya.applyMatrix3(e),this.setXY(t,ya.x,ya.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyMatrix3(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyMatrix4(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyNormalMatrix(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.transformDirection(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Lc(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Nc(e,this.array)}};var ks=class extends ct{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Gs=class extends ct{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var ht=class extends ct{constructor(e,t,n){super(new Float32Array(e),t,n)}},Zf=new wn,hr=new k,Fl=new k,gn=class{constructor(e=new k,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Zf.setFromPoints(e).getCenter(n);let i=0;for(let r=0,a=e.length;r<a;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;hr.subVectors(e,this.center);let t=hr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(hr,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Fl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(hr.copy(e.center).add(Fl)),this.expandByPoint(hr.copy(e.center).sub(Fl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Jf=0,An=new We,Ol=new Ft,As=new k,Sn=new wn,dr=new wn,Kn=new k,Ma=new k,Sa=new k,Pt=class s extends jn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Jf++}),this.uuid=ai(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(yf(e)?Gs:ks)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new He().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return An.makeRotationFromQuaternion(e),this.applyMatrix4(An),this}rotateX(e){return An.makeRotationX(e),this.applyMatrix4(An),this}rotateY(e){return An.makeRotationY(e),this.applyMatrix4(An),this}rotateZ(e){return An.makeRotationZ(e),this.applyMatrix4(An),this}translate(e,t,n){return An.makeTranslation(e,t,n),this.applyMatrix4(An),this}scale(e,t,n){return An.makeScale(e,t,n),this.applyMatrix4(An),this}lookAt(e){return Ol.lookAt(e),Ol.updateMatrix(),this.applyMatrix4(Ol.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(As).negate(),this.translate(As.x,As.y,As.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,r=e.length;i<r;i++){let a=e[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ht(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&Pe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ze("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let r=t[n];Sn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ma.addVectors(this.boundingBox.min,Sn.min),Sa.addVectors(this.boundingBox.max,Sn.max),this.boundingBox.expandByPoint(Ma),this.boundingBox.expandByPoint(Sa)):(this.boundingBox.expandByPoint(Sn.min),this.boundingBox.expandByPoint(Sn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ze('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ze("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(e){let n=this.boundingSphere.center;if(Sn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let l=t[r];dr.setFromBufferAttribute(l),this.morphTargetsRelative?(Ma.addVectors(Sn.min,dr.min),Sa.addVectors(Sn.max,dr.max),Sn.expandByPoint(Ma),Sn.expandByPoint(Sa)):(Sn.expandByPoint(dr.min),Sn.expandByPoint(dr.max))}Sn.getCenter(n);let i=0;for(let r=0,a=e.count;r<a;r++)Kn.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(Kn));if(t)for(let r=0,a=t.length;r<a;r++){let l=t[r],o=this.morphTargetsRelative;for(let c=0,u=l.count;c<u;c++)Kn.fromBufferAttribute(l,c),o&&(As.fromBufferAttribute(e,c),Kn.add(As)),i=Math.max(i,n.distanceToSquared(Kn))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&ze('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ze("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new ct(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let l=[],o=[],c=new Uint8Array(n.count);for(let I=0;I<n.count;I++)l[I]=new k,o[I]=new k;let u=new k,h=new k,d=new k,f=new Oe,_=new Oe,v=new Oe,g=new k,p=new k;function x(I,C,D){c[I]=c[C]=c[D]=1,u.fromBufferAttribute(n,I),h.fromBufferAttribute(n,C),d.fromBufferAttribute(n,D),f.fromBufferAttribute(r,I),_.fromBufferAttribute(r,C),v.fromBufferAttribute(r,D),h.sub(u),d.sub(u),_.sub(f),v.sub(f);let O=1/(_.x*v.y-v.x*_.y);isFinite(O)&&(g.copy(h).multiplyScalar(v.y).addScaledVector(d,-_.y).multiplyScalar(O),p.copy(d).multiplyScalar(_.x).addScaledVector(h,-v.x).multiplyScalar(O),l[I].add(g),l[C].add(g),l[D].add(g),o[I].add(p),o[C].add(p),o[D].add(p))}let R=this.groups;R.length===0&&(R=[{start:0,count:e.count}]);for(let I=0,C=R.length;I<C;++I){let D=R[I],O=D.start,N=D.count;for(let F=O,H=Math.min(e.count,O+N);F<H;F+=3)x(e.getX(F+0),e.getX(F+1),e.getX(F+2))}let b=new k,E=new k,M=new k,m=new k;function y(I){M.fromBufferAttribute(i,I),m.copy(M);let C=l[I];b.copy(C),b.sub(M.multiplyScalar(M.dot(C))).normalize(),b.lengthSq()===0&&(Math.abs(m.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(m,b).normalize()),E.crossVectors(m,C);let O=E.dot(o[I])<0?-1:1;a.setXYZW(I,b.x,b.y,b.z,O)}for(let I=0,C=n.count;I<C;++I)c[I]&&y(I);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new ct(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new k,r=new k,a=new k,l=new k,o=new k,c=new k,u=new k,h=new k;if(e)for(let d=0,f=e.count;d<f;d+=3){let _=e.getX(d+0),v=e.getX(d+1),g=e.getX(d+2);i.fromBufferAttribute(t,_),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,g),u.subVectors(a,r),h.subVectors(i,r),u.cross(h),l.fromBufferAttribute(n,_),o.fromBufferAttribute(n,v),c.fromBufferAttribute(n,g),l.add(u),o.add(u),c.add(u),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(v,o.x,o.y,o.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)i.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),u.subVectors(a,r),h.subVectors(i,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Kn.fromBufferAttribute(e,t),Kn.normalize(),e.setXYZ(t,Kn.x,Kn.y,Kn.z)}toNonIndexed(){function e(l,o){let c=l.array,u=l.itemSize,h=l.normalized,d=new c.constructor(o.length*u),f=0,_=0;for(let v=0,g=o.length;v<g;v++){l.isInterleavedBufferAttribute?f=o[v]*l.data.stride+l.offset:f=o[v]*u;for(let p=0;p<u;p++)d[_++]=c[f++]}return new ct(d,u,h)}if(this.index===null)return Pe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,n=this.index.array,i=this.attributes;for(let l in i){let o=i[l],c=e(o,n);t.setAttribute(l,c)}let r=this.morphAttributes;for(let l in r){let o=[],c=r[l];for(let u=0,h=c.length;u<h;u++){let d=c[u],f=e(d,n);o.push(f)}t.morphAttributes[l]=o}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let l=0,o=a.length;l<o;l++){let c=a[l];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let o=this.parameters;for(let c in o)o[c]!==void 0&&(e[c]=o[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let o in n){let c=n[o];e.data.attributes[o]=c.toJSON(e.data)}let i={},r=!1;for(let o in this.morphAttributes){let c=this.morphAttributes[o],u=[];for(let h=0,d=c.length;h<d;h++){let f=c[h];u.push(f.toJSON(e.data))}u.length>0&&(i[o]=u,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let l=this.boundingSphere;return l!==null&&(e.data.boundingSphere=l.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let c in i){let u=i[c];this.setAttribute(c,u.clone(t))}let r=e.morphAttributes;for(let c in r){let u=[],h=r[c];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,u=a.length;c<u;c++){let h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}let l=e.boundingBox;l!==null&&(this.boundingBox=l.clone());let o=e.boundingSphere;return o!==null&&(this.boundingSphere=o.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Vs=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Cc,this.updateRanges=[],this.version=0,this.uuid=ai()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Xu(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Xu(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Xu(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=ai()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var hn=new k,Hs=class s{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i,this._normalizationScale=e!==void 0?il(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyMatrix4(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyNormalMatrix(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.transformDirection(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Sr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new ct(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new s(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Sr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Lc(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Nc(e,this.data.array)}},Bl=new k,jf=new k,Qf=new He,Bn=class{constructor(e=new k(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=Bl.subVectors(n,t).cross(jf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let i=e.delta(Bl),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(i,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Qf.getNormalMatrix(e),i=this.coplanarPoint(Bl).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},ep=0,_n=class extends jn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ep++}),this.uuid=ai(),this.name="",this.type="Material",this.blending=js,this.side=ii,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=cc,this.blendDst=uc,this.blendEquation=cs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ce(0,0,0),this.blendAlpha=0,this.depthFunc=Ls,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Zh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=qa,this.stencilZFail=qa,this.stencilZPass=qa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Pe(`Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){Pe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let l in r){let o=r[l];delete o.metadata,a.push(o)}return a}if(t){let r=i(e.textures),a=i(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ce().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Bn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Oe().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Oe().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var gi=new k,zl=new k,ba=new k,wa=new k,Bi=class{constructor(e=new k,t=new k(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,gi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=gi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(gi.copy(this.origin).addScaledVector(this.direction,t),gi.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){zl.copy(e).add(t).multiplyScalar(.5),ba.copy(t).sub(e).normalize(),wa.copy(this.origin).sub(zl);let r=e.distanceTo(t)*.5,a=-this.direction.dot(ba),l=wa.dot(this.direction),o=-wa.dot(ba),c=wa.lengthSq(),u=Math.abs(1-a*a),h,d,f,_;if(u>0)if(h=a*o-l,d=a*l-o,_=r*u,h>=0)if(d>=-_)if(d<=_){let v=1/u;h*=v,d*=v,f=h*(h+a*d+2*l)+d*(a*h+d+2*o)+c}else d=r,h=Math.max(0,-(a*d+l)),f=-h*h+d*(d+2*o)+c;else d=-r,h=Math.max(0,-(a*d+l)),f=-h*h+d*(d+2*o)+c;else d<=-_?(h=Math.max(0,-(-a*r+l)),d=h>0?-r:Math.min(Math.max(-r,-o),r),f=-h*h+d*(d+2*o)+c):d<=_?(h=0,d=Math.min(Math.max(-r,-o),r),f=d*(d+2*o)+c):(h=Math.max(0,-(a*r+l)),d=h>0?r:Math.min(Math.max(-r,-o),r),f=-h*h+d*(d+2*o)+c);else d=a>0?-r:r,h=Math.max(0,-(a*d+l)),f=-h*h+d*(d+2*o)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(zl).addScaledVector(ba,d),f}intersectSphere(e,t){if(e.radius<0)return null;gi.subVectors(e.center,this.origin);let n=gi.dot(this.direction),i=gi.dot(gi)-n*n,r=e.radius*e.radius;if(i>r)return null;let a=Math.sqrt(r-i),l=n-a,o=n+a;return o<0?null:l<0?this.at(o,t):this.at(l,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,a,l,o,c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,i=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,i=(e.min.x-d.x)*c),u>=0?(r=(e.min.y-d.y)*u,a=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,a=(e.min.y-d.y)*u),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),h>=0?(l=(e.min.z-d.z)*h,o=(e.max.z-d.z)*h):(l=(e.max.z-d.z)*h,o=(e.min.z-d.z)*h),n>o||l>i)||((l>n||n!==n)&&(n=l),(o<i||i!==i)&&(i=o),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,gi)!==null}intersectTriangle(e,t,n,i,r){let a=this.origin,l=this.direction,o=l.x,c=l.y,u=l.z,h=e.x-a.x,d=e.y-a.y,f=e.z-a.z,_=t.x-a.x,v=t.y-a.y,g=t.z-a.z,p=n.x-a.x,x=n.y-a.y,R=n.z-a.z,b=Math.abs(o),E=Math.abs(c),M=Math.abs(u),m,y,I,C,D,O,N,F,H,W,G,se;if(b>=E&&b>=M?(I=o,O=h,H=_,se=p,o>=0?(m=c,y=u,C=d,D=f,N=v,F=g,W=x,G=R):(m=u,y=c,C=f,D=d,N=g,F=v,W=R,G=x)):E>=M?(I=c,O=d,H=v,se=x,c>=0?(m=u,y=o,C=f,D=h,N=g,F=_,W=R,G=p):(m=o,y=u,C=h,D=f,N=_,F=g,W=p,G=R)):(I=u,O=f,H=g,se=R,u>=0?(m=o,y=c,C=h,D=d,N=_,F=v,W=p,G=x):(m=c,y=o,C=d,D=h,N=v,F=_,W=x,G=p)),I===0)return null;let j=m/I,te=y/I,ge=1/I,he=C-j*O,De=D-te*O,Q=N-j*H,fe=F-te*H,Me=W-j*se,Ue=G-te*se,ve=Me*fe-Ue*Q,ke=he*Ue-De*Me,It=Q*De-fe*he;if(i){if(ve<0||ke<0||It<0)return null}else if((ve<0||ke<0||It<0)&&(ve>0||ke>0||It>0))return null;let Be=ve+ke+It;if(Be===0)return null;let at=ge*(ve*O+ke*H+It*se);return(Be>0?at<0:at>0)?null:this.at(at/Be,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Tn=class extends _n{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ce(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.combine=hc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},qu=new We,ji=new Bi,Ta=new gn,Yu=new k,Aa=new k,Ea=new k,Ra=new k,Ku=new k,$u=new k,Zu=new k,Ca=new Oe,Ia=new Oe,Pa=new Oe,kl=new nt,La=new nt,Ju=new k,Na=new k,Dt=class extends Ft{constructor(e=new Pt,t=new Tn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let l=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let i=this.geometry,r=i.attributes[e],a=i.morphAttributes[e],l=i.morphTargetsRelative;n.fromBufferAttribute(r,t);let o=this.morphTargetInfluences;if(a&&o){La.setScalar(0);for(let c=0,u=a.length;c<u;c++){let h=o[c];h!==0&&(kl.fromBufferAttribute(a[c],t),l?La.addScaledVector(kl,h):La.addScaledVector(kl.sub(n),h))}n.add(La)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ta.copy(n.boundingSphere),Ta.applyMatrix4(r),ji.copy(e.ray).recast(e.near),!(Ta.containsPoint(ji.origin)===!1&&(ji.intersectSphere(Ta,Yu)===null||ji.origin.distanceToSquared(Yu)>(e.far-e.near)**2))&&(qu.copy(r).invert(),ji.copy(e.ray).applyMatrix4(qu),!(n.boundingBox!==null&&ji.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ji)))}_computeIntersections(e,t,n){let i,r=this.geometry,a=this.material,l=r.index,o=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(l!==null)if(Array.isArray(a))for(let _=0,v=d.length;_<v;_++){let g=d[_],p=a[g.materialIndex],x=Math.max(g.start,f.start),R=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let b=x,E=R;b<E;b+=3){let M=l.getX(b),m=l.getX(b+1),y=l.getX(b+2);i=Da(this,p,e,n,c,u,h,M,m,y),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{let _=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let g=_,p=v;g<p;g+=3){let x=l.getX(g),R=l.getX(g+1),b=l.getX(g+2);i=Da(this,a,e,n,c,u,h,x,R,b),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}else if(o!==void 0)if(Array.isArray(a))for(let _=0,v=d.length;_<v;_++){let g=d[_],p=a[g.materialIndex],x=Math.max(g.start,f.start),R=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let b=x,E=R;b<E;b+=3){let M=b,m=b+1,y=b+2;i=Da(this,p,e,n,c,u,h,M,m,y),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{let _=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let g=_,p=v;g<p;g+=3){let x=g,R=g+1,b=g+2;i=Da(this,a,e,n,c,u,h,x,R,b),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}}};function tp(s,e,t,n,i,r,a,l){let o;if(e.side===Jt?o=n.intersectTriangle(a,r,i,!0,l):o=n.intersectTriangle(i,r,a,e.side===ii,l),o===null)return null;Na.copy(l),Na.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(Na);return c<t.near||c>t.far?null:{distance:c,point:Na.clone(),object:s}}function Da(s,e,t,n,i,r,a,l,o,c){s.getVertexAttribute("position",l,Aa),s.getVertexAttribute("position",o,Ea),s.getVertexAttribute("position",c,Ra);let u=tp(s,e,t,n,Aa,Ea,Ra,Ju);if(u){let h=new k;Tr.getBarycoord(Ju,Aa,Ea,Ra,h),i&&(s.getVertexAttribute("uv",l,Ca),s.getVertexAttribute("uv",o,Ia),s.getVertexAttribute("uv",c,Pa),u.uv=new Oe().addScaledVector(Ca,h.x).addScaledVector(Ia,h.y).addScaledVector(Pa,h.z)),r&&(s.getVertexAttribute("uv1",l,Ca),s.getVertexAttribute("uv1",o,Ia),s.getVertexAttribute("uv1",c,Pa),u.uv1=new Oe().addScaledVector(Ca,h.x).addScaledVector(Ia,h.y).addScaledVector(Pa,h.z)),a&&(s.getVertexAttribute("normal",l,Ku),s.getVertexAttribute("normal",o,$u),s.getVertexAttribute("normal",c,Zu),u.normal=new k().addScaledVector(Ku,h.x).addScaledVector($u,h.y).addScaledVector(Zu,h.z),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a:l,b:o,c,normal:new k,materialIndex:0};Tr.getNormal(Aa,Ea,Ra,d.normal),u.face=d,u.barycoord=h}return u}var fr=new nt,ju=new nt,Qu=new nt,eh=new nt,pr=new nt,Ua=new k,Gl=new gn,th=new We,Vl=new Bi,yi=class extends Dt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=ql,this.bindMatrix=new We,this.bindMatrixInverse=new We,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new wn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Ua),this.boundingBox.expandByPoint(Ua)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new gn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Ua),this.boundingSphere.expandByPoint(Ua)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Gl.copy(this.boundingSphere),Gl.applyMatrix4(i),e.ray.intersectsSphere(Gl)!==!1&&(th.copy(i).invert(),Vl.copy(e.ray).applyMatrix4(th),!(this.boundingBox!==null&&Vl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Vl)))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e==="position"?this.applyBoneTransform(t,n):(e==="normal"||e==="tangent")&&(pr.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,pr),n.x=pr.x,n.y=pr.y,n.z=pr.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new nt,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===ql?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===qh?this.bindMatrixInverse.copy(this.bindMatrix).invert():Pe("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;ju.fromBufferAttribute(i.attributes.skinIndex,e),Qu.fromBufferAttribute(i.attributes.skinWeight,e),t.isVector4?(fr.copy(t),t.set(0,0,0,0)):(fr.set(t.x,t.y,t.z,1),t.set(0,0,0)),fr.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=Qu.getComponent(r);if(a!==0){let l=ju.getComponent(r);eh.copy(fr).applyMatrix4(n.boneInverses[l]).applyMatrix4(n.bones[l].matrixWorld),t.addScaledVector(eh,a)}}return t.isVector4&&(t.w=fr.w),t.applyMatrix4(this.bindMatrixInverse)}},Ws=class extends Ft{constructor(){super(),this.isBone=!0,this.type="Bone"}},Qn=class extends Xt{constructor(e=null,t=1,n=1,i,r,a,l,o,c=ft,u=ft,h,d){super(null,a,l,o,c,u,i,r,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},nh=new We,np=new We,Ar=class s{constructor(e=[],t=[]){this.uuid=ai(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Pe("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new We)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new We;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let l=e[r]?e[r].matrixWorld:np;nh.multiplyMatrices(l,t[r]),nh.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Qn(t,e,e,Cn,kt);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let r=e.bones[n],a=t[r];a===void 0&&(Pe("Skeleton: No bone found with UUID:",r),a=new Ws),this.bones.push(a),this.boneInverses.push(new We().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,r=t.length;i<r;i++){let a=t[i];e.bones.push(a.uuid);let l=n[i];e.boneInverses.push(l.toArray())}return e}},Mi=class extends ct{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Es=new We,ih=new We,Fa=[],sh=new wn,ip=new We,mr=new Dt,gr=new gn,Er=class extends Dt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Mi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,ip)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new wn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Es),sh.copy(e.boundingBox).applyMatrix4(Es),this.boundingBox.union(sh)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new gn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Es),gr.copy(e.boundingSphere).applyMatrix4(Es),this.boundingSphere.union(gr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let l=0;l<n.length;l++)n[l]=i[a+l]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(mr.geometry=this.geometry,mr.material=this.material,mr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),gr.copy(this.boundingSphere),gr.applyMatrix4(n),e.ray.intersectsSphere(gr)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Es),ih.multiplyMatrices(n,Es),mr.matrixWorld=ih,mr.raycast(e,Fa);for(let a=0,l=Fa.length;a<l;a++){let o=Fa[a];o.instanceId=r,o.object=this,t.push(o)}Fa.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Mi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Qn(new Float32Array(i*this.count),i,this.count,So,kt));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let l=this.geometry.morphTargetsRelative?1:1-a,o=i*e;return r[o]=l,r.set(n,o+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Qi=new gn,sp=new Oe(.5,.5),Oa=new k,zi=class{constructor(e=new Bn,t=new Bn,n=new Bn,i=new Bn,r=new Bn,a=new Bn){this.planes=[e,t,n,i,r,a]}set(e,t,n,i,r,a){let l=this.planes;return l[0].copy(e),l[1].copy(t),l[2].copy(n),l[3].copy(i),l[4].copy(r),l[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=En,n=!1){let i=this.planes,r=e.elements,a=r[0],l=r[1],o=r[2],c=r[3],u=r[4],h=r[5],d=r[6],f=r[7],_=r[8],v=r[9],g=r[10],p=r[11],x=r[12],R=r[13],b=r[14],E=r[15];if(i[0].setComponents(c-a,f-u,p-_,E-x).normalize(),i[1].setComponents(c+a,f+u,p+_,E+x).normalize(),i[2].setComponents(c+l,f+h,p+v,E+R).normalize(),i[3].setComponents(c-l,f-h,p-v,E-R).normalize(),n)i[4].setComponents(o,d,g,b).normalize(),i[5].setComponents(c-o,f-d,p-g,E-b).normalize();else if(i[4].setComponents(c-o,f-d,p-g,E-b).normalize(),t===En)i[5].setComponents(c+o,f+d,p+g,E+b).normalize();else if(t===Ds)i[5].setComponents(o,d,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Qi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Qi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Qi)}intersectsSprite(e){Qi.center.set(0,0,0);let t=sp.distanceTo(e.center);return Qi.radius=.7071067811865476+t,Qi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Qi)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(Oa.x=i.normal.x>0?e.max.x:e.min.x,Oa.y=i.normal.y>0?e.max.y:e.min.y,Oa.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Oa)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},rh=new We,io=class s{constructor(){this.coordinateSystem=En,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let i=0;i<t.length;i++){let r=t[i];rh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new zi),n[i].setFromProjectionMatrix(rh,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let i=0;i<e._count;i++)t[i]===void 0&&(t[i]=new zi),t[i].copy(n[i]);return this._count=e._count,this}clone(){return new s().copy(this)}};var Xs=class extends _n{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ce(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},so=new k,ro=new k,ah=new We,_r=new Bi,Ba=new gn,Hl=new k,oh=new k,is=class extends Ft{constructor(e=new Pt,t=new Xs){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)so.fromBufferAttribute(t,i-1),ro.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=so.distanceTo(ro);e.setAttribute("lineDistance",new ht(n,1))}else Pe("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ba.copy(n.boundingSphere),Ba.applyMatrix4(i),Ba.radius+=r,e.ray.intersectsSphere(Ba)===!1)return;ah.copy(i).invert(),_r.copy(e.ray).applyMatrix4(ah);let l=r/i.getMaxScaleOnAxis(),o=l*l,c=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){let f=Math.max(0,a.start),_=Math.min(u.count,a.start+a.count);for(let v=f,g=_-1;v<g;v+=c){let p=u.getX(v),x=u.getX(v+1),R=za(this,e,_r,o,p,x,v);R&&t.push(R)}if(this.isLineLoop){let v=u.getX(_-1),g=u.getX(f),p=za(this,e,_r,o,v,g,_-1);p&&t.push(p)}}else{let f=Math.max(0,a.start),_=Math.min(d.count,a.start+a.count);for(let v=f,g=_-1;v<g;v+=c){let p=za(this,e,_r,o,v,v+1,v);p&&t.push(p)}if(this.isLineLoop){let v=za(this,e,_r,o,_-1,f,_-1);v&&t.push(v)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let l=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}};function za(s,e,t,n,i,r,a){let l=s.geometry.attributes.position;if(so.fromBufferAttribute(l,i),ro.fromBufferAttribute(l,r),t.distanceSqToSegment(so,ro,Hl,oh)>n)return;Hl.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Hl);if(!(c<e.near||c>e.far))return{distance:c,point:oh.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var lh=new k,ch=new k,Rr=class extends is{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,r=t.count;i<r;i+=2)lh.fromBufferAttribute(t,i),ch.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+lh.distanceTo(ch);e.setAttribute("lineDistance",new ht(n,1))}else Pe("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Cr=class extends is{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},qs=class extends _n{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ce(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},uh=new We,Jl=new Bi,ka=new gn,Ga=new k,Ir=class extends Ft{constructor(e=new Pt,t=new qs){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ka.copy(n.boundingSphere),ka.applyMatrix4(i),ka.radius+=r,e.ray.intersectsSphere(ka)===!1)return;uh.copy(i).invert(),Jl.copy(e.ray).applyMatrix4(uh);let l=r/i.getMaxScaleOnAxis(),o=l*l,c=n.index,h=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let _=d,v=f;_<v;_++){let g=c.getX(_);Ga.fromBufferAttribute(h,g),hh(Ga,g,o,i,e,t,this)}}else{let d=Math.max(0,a.start),f=Math.min(h.count,a.start+a.count);for(let _=d,v=f;_<v;_++)Ga.fromBufferAttribute(h,_),hh(Ga,_,o,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let l=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}};function hh(s,e,t,n,i,r,a){let l=Jl.distanceSqToPoint(s);if(l<t){let o=new k;Jl.closestPointToPoint(s,o),o.applyMatrix4(n);let c=i.ray.origin.distanceTo(o);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(l),point:o,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Pr=class extends Xt{constructor(e=[],t=Ri,n,i,r,a,l,o,c,u){super(e,t,n,i,r,a,l,o,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ss=class extends Xt{constructor(e,t,n,i,r,a,l,o,c){super(e,t,n,i,r,a,l,o,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Si=class extends Xt{constructor(e,t,n=Xn,i,r,a,l=ft,o=ft,c,u=Jn,h=1){if(u!==Jn&&u!==ri)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:h};super(d,i,r,a,l,o,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Os(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Lr=class extends Si{constructor(e,t=Xn,n=Ri,i,r,a=ft,l=ft,o,c=Jn){let u={width:e,height:e,depth:1},h=[u,u,u,u,u,u];super(e,e,t,n,i,r,a,l,o,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Nr=class extends Xt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Gn=class s extends Pt{constructor(e=1,t=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let l=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let o=[],c=[],u=[],h=[],d=0,f=0;_("z","y","x",-1,-1,n,t,e,a,r,0),_("z","y","x",1,-1,n,t,-e,a,r,1),_("x","z","y",1,1,e,n,t,i,a,2),_("x","z","y",1,-1,e,n,-t,i,a,3),_("x","y","z",1,-1,e,t,n,i,r,4),_("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(o),this.setAttribute("position",new ht(c,3)),this.setAttribute("normal",new ht(u,3)),this.setAttribute("uv",new ht(h,2));function _(v,g,p,x,R,b,E,M,m,y,I){let C=b/m,D=E/y,O=b/2,N=E/2,F=M/2,H=m+1,W=y+1,G=0,se=0,j=new k;for(let te=0;te<W;te++){let ge=te*D-N;for(let he=0;he<H;he++){let De=he*C-O;j[v]=De*x,j[g]=ge*R,j[p]=F,c.push(j.x,j.y,j.z),j[v]=0,j[g]=0,j[p]=M>0?1:-1,u.push(j.x,j.y,j.z),h.push(he/m),h.push(1-te/y),G+=1}}for(let te=0;te<y;te++)for(let ge=0;ge<m;ge++){let he=d+ge+H*te,De=d+ge+H*(te+1),Q=d+(ge+1)+H*(te+1),fe=d+(ge+1)+H*te;o.push(he,De,fe),o.push(De,Q,fe),se+=6}l.addGroup(f,se,I),f+=se,d+=G}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},Dr=class s extends Pt{constructor(e=1,t=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:i,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));let a=[],l=[],o=[],c=[],u=t/2,h=Math.PI/2*e,d=t,f=2*h+d,_=n*2+r,v=i+1,g=new k,p=new k;for(let x=0;x<=_;x++){let R=0,b=0,E=0,M=0;if(x<=n){let I=x/n,C=I*Math.PI/2;b=-u-e*Math.cos(C),E=e*Math.sin(C),M=-e*Math.cos(C),R=I*h}else if(x<=n+r){let I=(x-n)/r;b=-u+I*t,E=e,M=0,R=h+I*d}else{let I=(x-n-r)/n,C=I*Math.PI/2;b=u+e*Math.sin(C),E=e*Math.cos(C),M=e*Math.sin(C),R=h+d+I*h}let m=Math.max(0,Math.min(1,R/f)),y=0;x===0?y=-.5/i:x===_&&(y=.5/i);for(let I=0;I<=i;I++){let C=I/i,D=C*Math.PI*2,O=Math.sin(D),N=Math.cos(D);p.x=-E*N,p.y=b,p.z=E*O,l.push(p.x,p.y,p.z),g.set(-E*N,M,E*O),g.normalize(),o.push(g.x,g.y,g.z),c.push(C+y,m)}if(x>0){let I=(x-1)*v;for(let C=0;C<i;C++){let D=I+C,O=I+C+1,N=x*v+C,F=x*v+C+1;a.push(D,O,N),a.push(O,F,N)}}}this.setIndex(a),this.setAttribute("position",new ht(l,3)),this.setAttribute("normal",new ht(o,3)),this.setAttribute("uv",new ht(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Ur=class s extends Pt{constructor(e=1,t=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);let r=[],a=[],l=[],o=[],c=new k,u=new Oe;a.push(0,0,0),l.push(0,0,1),o.push(.5,.5);for(let h=0,d=3;h<=t;h++,d+=3){let f=n+h/t*i;c.x=e*Math.cos(f),c.y=e*Math.sin(f),a.push(c.x,c.y,c.z),l.push(0,0,1),u.x=(a[d]/e+1)/2,u.y=(a[d+1]/e+1)/2,o.push(u.x,u.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new ht(a,3)),this.setAttribute("normal",new ht(l,3)),this.setAttribute("uv",new ht(o,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.segments,e.thetaStart,e.thetaLength)}},ki=class s extends Pt{constructor(e=1,t=1,n=1,i=32,r=1,a=!1,l=0,o=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:l,thetaLength:o};let c=this;i=Math.floor(i),r=Math.floor(r);let u=[],h=[],d=[],f=[],_=0,v=[],g=n/2,p=0;x(),a===!1&&(e>0&&R(!0),t>0&&R(!1)),this.setIndex(u),this.setAttribute("position",new ht(h,3)),this.setAttribute("normal",new ht(d,3)),this.setAttribute("uv",new ht(f,2));function x(){let b=new k,E=new k,M=0,m=(t-e)/n;for(let y=0;y<=r;y++){let I=[],C=y/r,D=C*(t-e)+e;for(let O=0;O<=i;O++){let N=O/i,F=N*o+l,H=Math.sin(F),W=Math.cos(F);E.x=D*H,E.y=-C*n+g,E.z=D*W,h.push(E.x,E.y,E.z),b.set(H,m,W).normalize(),d.push(b.x,b.y,b.z),f.push(N,1-C),I.push(_++)}v.push(I)}for(let y=0;y<i;y++)for(let I=0;I<r;I++){let C=v[I][y],D=v[I+1][y],O=v[I+1][y+1],N=v[I][y+1];(e>0||I!==0)&&(u.push(C,D,N),M+=3),(t>0||I!==r-1)&&(u.push(D,O,N),M+=3)}c.addGroup(p,M,0),p+=M}function R(b){let E=_,M=new Oe,m=new k,y=0,I=b===!0?e:t,C=b===!0?1:-1;for(let O=1;O<=i;O++)h.push(0,g*C,0),d.push(0,C,0),f.push(.5,.5),_++;let D=_;for(let O=0;O<=i;O++){let F=O/i*o+l,H=Math.cos(F),W=Math.sin(F);m.x=I*W,m.y=g*C,m.z=I*H,h.push(m.x,m.y,m.z),d.push(0,C,0),M.x=H*.5+.5,M.y=W*.5*C+.5,f.push(M.x,M.y),_++}for(let O=0;O<i;O++){let N=E+O,F=D+O;b===!0?u.push(F,F+1,N):u.push(F+1,F,N),y+=3}c.addGroup(p,y,b===!0?1:2),p+=y}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Fr=class s extends Pt{constructor(e=[new Oe(0,-.5),new Oe(.5,0),new Oe(0,.5)],t=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:i},t=Math.floor(t),i=Ke(i,0,Math.PI*2);let r=[],a=[],l=[],o=[],c=[],u=1/t,h=new k,d=new Oe,f=new k,_=new k,v=new k,g=0,p=0;for(let x=0;x<=e.length-1;x++)switch(x){case 0:g=e[x+1].x-e[x].x,p=e[x+1].y-e[x].y,f.x=p*1,f.y=-g,f.z=p*0,v.copy(f),f.normalize(),o.push(f.x,f.y,f.z);break;case e.length-1:v.normalize(),o.push(v.x,v.y,v.z);break;default:g=e[x+1].x-e[x].x,p=e[x+1].y-e[x].y,f.x=p*1,f.y=-g,f.z=p*0,_.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),o.push(f.x,f.y,f.z),v.copy(_)}for(let x=0;x<=t;x++){let R=n+x*u*i,b=Math.sin(R),E=Math.cos(R);for(let M=0;M<=e.length-1;M++){h.x=e[M].x*b,h.y=e[M].y,h.z=e[M].x*E,a.push(h.x,h.y,h.z),d.x=x/t,d.y=M/(e.length-1),l.push(d.x,d.y);let m=o[3*M+0]*b,y=o[3*M+1],I=o[3*M+0]*E;c.push(m,y,I)}}for(let x=0;x<t;x++)for(let R=0;R<e.length-1;R++){let b=R+x*e.length,E=b,M=b+e.length,m=b+e.length+1,y=b+1;r.push(E,M,y),r.push(m,y,M)}this.setIndex(r),this.setAttribute("position",new ht(a,3)),this.setAttribute("uv",new ht(l,2)),this.setAttribute("normal",new ht(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.points,e.segments,e.phiStart,e.phiLength)}};var rs=class s extends Pt{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let r=e/2,a=t/2,l=Math.floor(n),o=Math.floor(i),c=l+1,u=o+1,h=e/l,d=t/o,f=[],_=[],v=[],g=[];for(let p=0;p<u;p++){let x=p*d-a;for(let R=0;R<c;R++){let b=R*h-r;_.push(b,-x,0),v.push(0,0,1),g.push(R/l),g.push(1-p/o)}}for(let p=0;p<o;p++)for(let x=0;x<l;x++){let R=x+c*p,b=x+c*(p+1),E=x+1+c*(p+1),M=x+1+c*p;f.push(R,b,M),f.push(b,E,M)}this.setIndex(f),this.setAttribute("position",new ht(_,3)),this.setAttribute("normal",new ht(v,3)),this.setAttribute("uv",new ht(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.widthSegments,e.heightSegments)}};var Ys=class s extends Pt{constructor(e=1,t=32,n=16,i=0,r=Math.PI*2,a=0,l=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:l},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let o=Math.min(a+l,Math.PI),c=0,u=[],h=new k,d=new k,f=[],_=[],v=[],g=[];for(let p=0;p<=n;p++){let x=[],R=p/n,b=a+R*l,E=e*Math.cos(b),M=Math.sqrt(e*e-E*E),m=0;p===0&&a===0?m=.5/t:p===n&&o===Math.PI&&(m=-.5/t);for(let y=0;y<=t;y++){let I=y/t,C=i+I*r;h.x=-M*Math.cos(C),h.y=E,h.z=M*Math.sin(C),_.push(h.x,h.y,h.z),d.copy(h).normalize(),v.push(d.x,d.y,d.z),g.push(I+m,1-R),x.push(c++)}u.push(x)}for(let p=0;p<n;p++)for(let x=0;x<t;x++){let R=u[p][x+1],b=u[p][x],E=u[p+1][x],M=u[p+1][x+1];(p!==0||a>0)&&f.push(R,b,M),(p!==n-1||o<Math.PI)&&f.push(b,E,M)}this.setIndex(f),this.setAttribute("position",new ht(_,3)),this.setAttribute("normal",new ht(v,3)),this.setAttribute("uv",new ht(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function hs(s){let e={};for(let t in s){e[t]={};for(let n in s[t]){let i=s[t][n];if(dh(i))i.isRenderTargetTexture?(Pe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone();else if(Array.isArray(i))if(dh(i[0])){let r=[];for(let a=0,l=i.length;a<l;a++)r[a]=i[a].clone();e[t][n]=r}else e[t][n]=i.slice();else e[t][n]=i}}return e}function on(s){let e={};for(let t=0;t<s.length;t++){let n=hs(s[t]);for(let i in n)e[i]=n[i]}return e}function dh(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function rp(s){let e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function Dc(s){let e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ze.workingColorSpace}var od={clone:hs,merge:on},ap=`void main() {
gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,op=`void main() {
gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0);
}`,ei=class extends _n{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ap,this.fragmentShader=op,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=hs(e.uniforms),this.uniformsGroups=rp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let i=e.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=t[i.value]||null;break;case"c":this.uniforms[n].value=new Ce().setHex(i.value);break;case"v2":this.uniforms[n].value=new Oe().fromArray(i.value);break;case"v3":this.uniforms[n].value=new k().fromArray(i.value);break;case"v4":this.uniforms[n].value=new nt().fromArray(i.value);break;case"m3":this.uniforms[n].value=new He().fromArray(i.value);break;case"m4":this.uniforms[n].value=new We().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ao=class extends ei{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},rn=class extends _n{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ce(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ce(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=nl,this.normalScale=new Oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ct=class extends rn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Oe(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Ce(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ce(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ce(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return Ke(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Rn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Rn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var oo=class extends _n{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Kh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},lo=class extends _n{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Oi(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function xr(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function lp(s){function e(i,r){return s[i]-s[r]}let t=s.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function fh(s,e,t){let n=s.length,i=new s.constructor(n);for(let r=0,a=0;a!==n;++r){let l=t[r]*e;for(let o=0;o!==e;++o)i[a++]=s[l+o]}return i}function cp(s,e,t,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=s[i++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=s[i++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=s[i++];while(r!==void 0)}var ti=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<i)){for(let l=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===l)break;if(r=i,i=t[++n],e<i)break e}a=t.length;break t}if(!(e>=r)){let l=t[1];e<l&&(n=2,r=l);for(let o=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===o)break;if(i=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let l=n+a>>>1;e<t[l]?a=l:n=l+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let a=0;a!==i;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},co=class extends ti{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Kl,endingEnd:Kl}}intervalChanged_(e,t,n){let i=this.parameterPositions,r=e-2,a=e+1,l=i[r],o=i[a];if(l===void 0)switch(this.getSettings_().endingStart){case $l:r=e,l=2*t-n;break;case Zl:r=i.length-2,l=t+i[r]-i[r+1];break;default:r=e,l=n}if(o===void 0)switch(this.getSettings_().endingEnd){case $l:a=e,o=2*n-t;break;case Zl:a=1,o=n+i[1]-i[0];break;default:a=e-1,o=t}let c=(n-t)*.5,u=this.valueSize;this._weightPrev=c/(t-l),this._weightNext=c/(o-n),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=e*l,c=o-l,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,f=this._weightNext,_=(n-t)/(i-t),v=_*_,g=v*_,p=-d*g+2*d*v-d*_,x=(1+d)*g+(-1.5-2*d)*v+(-.5+d)*_+1,R=(-1-f)*g+(1.5+f)*v+.5*_,b=f*g-f*v;for(let E=0;E!==l;++E)r[E]=p*a[u+E]+x*a[c+E]+R*a[o+E]+b*a[h+E];return r}},uo=class extends ti{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=e*l,c=o-l,u=(n-t)/(i-t),h=1-u;for(let d=0;d!==l;++d)r[d]=a[c+d]*h+a[o+d]*u;return r}},ho=class extends ti{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},fo=class extends ti{interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=e*l,c=o-l,u=this.inTangents,h=this.outTangents;if(!u||!h){let _=(n-t)/(i-t),v=1-_;for(let g=0;g!==l;++g)r[g]=a[c+g]*v+a[o+g]*_;return r}let d=l*2,f=e-1;for(let _=0;_!==l;++_){let v=a[c+_],g=a[o+_],p=f*d+_*2,x=h[p],R=h[p+1],b=e*d+_*2,E=u[b],M=u[b+1],m=hp(n,t,x,E,i);r[_]=ld(m,v,R,M,g)}return r}};function ld(s,e,t,n,i){let r=1-s;return r*r*r*e+3*r*r*s*t+3*r*s*s*n+s*s*s*i}function up(s,e,t,n,i){let r=1-s;return 3*r*r*(t-e)+6*r*s*(n-t)+3*s*s*(i-n)}function hp(s,e,t,n,i){let r=(s-e)/(i-e);for(let a=0;a<8;a++){let l=ld(r,e,t,n,i)-s;if(Math.abs(l)<1e-10)break;let o=up(r,e,t,n,i);if(Math.abs(o)<1e-10)break;r=Math.max(0,Math.min(1,r-l/o))}return r}var xn=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Oi(t,this.TimeBufferType),this.values=Oi(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Oi(e.times,Array),values:Oi(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i),xr(e.settings)&&(n.settings={inTangents:Oi(e.settings.inTangents,Array),outTangents:Oi(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ho(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new uo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new co(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new fo(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case es:t=this.InterpolantFactoryMethodDiscrete;break;case ts:t=this.InterpolantFactoryMethodLinear;break;case Xa:t=this.InterpolantFactoryMethodSmooth;break;case Yl:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Pe("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return es;case this.InterpolantFactoryMethodLinear:return ts;case this.InterpolantFactoryMethodSmooth:return Xa;case this.InterpolantFactoryMethodBezier:return Yl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e;xr(this.settings)&&(ph(this.settings.inTangents,e),ph(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e;xr(this.settings)&&(mh(this.settings.inTangents,e),mh(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let l=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*l,a*l)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ze("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,r=n.length;r===0&&(ze("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let l=0;l!==r;l++){let o=n[l];if(typeof o=="number"&&isNaN(o)){ze("KeyframeTrack: Time is not a valid number.",this,l,o),e=!1;break}if(a!==null&&a>o){ze("KeyframeTrack: Out of order keys.",this,l,o,a),e=!1;break}a=o}if(i!==void 0&&Sf(i))for(let l=0,o=i.length;l!==o;++l){let c=i[l];if(isNaN(c)){ze("KeyframeTrack: Value is not a valid number.",this,l,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Xa,r=e.length-1,a=1;for(let l=1;l<r;++l){let o=!1,c=e[l],u=e[l+1];if(c!==u&&(l!==1||c!==e[0]))if(i)o=!0;else{let h=l*n,d=h-n,f=h+n;for(let _=0;_!==n;++_){let v=t[h+_];if(v!==t[d+_]||v!==t[f+_]){o=!0;break}}}if(o){if(l!==a){e[a]=e[l];let h=l*n,d=a*n;for(let f=0;f!==n;++f)t[d+f]=t[h+f]}++a}}if(r>0){e[a]=e[r];for(let l=r*n,o=a*n,c=0;c!==n;++c)t[o+c]=t[l+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,xr(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function ph(s,e){for(let t=0,n=s.length;t!==n;t+=2)s[t]+=e}function mh(s,e){for(let t=0,n=s.length;t!==n;t+=2)s[t]*=e}xn.prototype.ValueTypeName="";xn.prototype.TimeBufferType=Float32Array;xn.prototype.ValueBufferType=Float32Array;xn.prototype.DefaultInterpolation=ts;var bi=class extends xn{constructor(e,t,n){super(e,t,n)}};bi.prototype.ValueTypeName="bool";bi.prototype.ValueBufferType=Array;bi.prototype.DefaultInterpolation=es;bi.prototype.InterpolantFactoryMethodLinear=void 0;bi.prototype.InterpolantFactoryMethodSmooth=void 0;var Or=class extends xn{constructor(e,t,n,i){super(e,t,n,i)}};Or.prototype.ValueTypeName="color";var wi=class extends xn{constructor(e,t,n,i){super(e,t,n,i)}};wi.prototype.ValueTypeName="number";var po=class extends ti{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=(n-t)/(i-t),c=e*l;for(let u=c+l;c!==u;c+=4)Wt.slerpFlat(r,0,a,c-l,a,c,o);return r}},Ti=class extends xn{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new po(this.times,this.values,this.getValueSize(),e)}};Ti.prototype.ValueTypeName="quaternion";Ti.prototype.InterpolantFactoryMethodSmooth=void 0;var Ai=class extends xn{constructor(e,t,n){super(e,t,n)}};Ai.prototype.ValueTypeName="string";Ai.prototype.ValueBufferType=Array;Ai.prototype.DefaultInterpolation=es;Ai.prototype.InterpolantFactoryMethodLinear=void 0;Ai.prototype.InterpolantFactoryMethodSmooth=void 0;var Gi=class extends xn{constructor(e,t,n,i){super(e,t,n,i)}};Gi.prototype.ValueTypeName="vector";var Br=class{constructor(e="",t=-1,n=[],i=Yh){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=ai(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let a=0,l=n.length;a!==l;++a)t.push(fp(n[a]).scale(i));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=n.length;r!==a;++r)t.push(xn.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let r=t.length,a=[];for(let l=0;l<r;l++){let o=[],c=[];o.push((l+r-1)%r,l,(l+1)%r),c.push(0,1,0);let u=lp(o);o=fh(o,1,u),c=fh(c,1,u),!i&&o[0]===0&&(o.push(r),c.push(c[0])),a.push(new wi(".morphTargetInfluences["+t[l].name+"]",o,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let l=0,o=e.length;l<o;l++){let c=e[l],u=c.name.match(r);if(u&&u.length>1){let h=u[1],d=i[h];d||(i[h]=d=[]),d.push(c)}}let a=[];for(let l in i)a.push(this.CreateFromMorphTargetSequence(l,i[l],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function dp(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return wi;case"vector":case"vector2":case"vector3":case"vector4":return Gi;case"color":return Or;case"quaternion":return Ti;case"bool":case"boolean":return bi;case"string":return Ai}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function fp(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=dp(s.type);if(s.times===void 0){let n=[],i=[];cp(s.keys,n,i,"value"),s.times=n,s.values=i}let t;return e.parse!==void 0?t=e.parse(s):t=new e(s.name,s.times,s.values,s.interpolation),xr(s.settings)&&(t.settings={inTangents:Oi(s.settings.inTangents,Float32Array),outTangents:Oi(s.settings.outTangents,Float32Array)}),t}var Zn={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(gh(s)||(this.files[s]=e))},get:function(s){if(this.enabled!==!1&&!gh(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function gh(s){try{let e=s.slice(s.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var mo=class{constructor(e,t,n){let i=this,r=!1,a=0,l=0,o,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(u){l++,r===!1&&i.onStart!==void 0&&i.onStart(u,a,l),r=!0},this.itemEnd=function(u){a++,i.onProgress!==void 0&&i.onProgress(u,a,l),a===l&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(u){i.onError!==void 0&&i.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),o?o(u):u},this.setURLModifier=function(u){return o=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){let h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=c.length;h<d;h+=2){let f=c[h],_=c[h+1];if(f.global&&(f.lastIndex=0),f.test(u))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},cd=new mo,Vn=class{constructor(e){this.manager=e!==void 0?e:cd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Vn.DEFAULT_MATERIAL_NAME="__DEFAULT";var _i={},jl=class extends Error{constructor(e,t){super(e),this.response=t}},as=class extends Vn{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Zn.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(_i[e]!==void 0){_i[e].push({onLoad:t,onProgress:n,onError:i});return}_i[e]=[],_i[e].push({onLoad:t,onProgress:n,onError:i});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),l=this.mimeType,o=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Pe("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let u=_i[e],h=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,_=f!==0,v=0,g=new ReadableStream({start(p){x();function x(){h.read().then(({done:R,value:b})=>{if(R)p.close();else{v+=b.byteLength;let E=new ProgressEvent("progress",{lengthComputable:_,loaded:v,total:f});for(let M=0,m=u.length;M<m;M++){let y=u[M];y.onProgress&&y.onProgress(E)}p.enqueue(b),x()}},R=>{p.error(R)})}}});return new Response(g)}else throw new jl(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(o){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(u=>new DOMParser().parseFromString(u,l));case"json":return c.json();default:if(l==="")return c.text();{let h=/charset="?([^;"\s]*)"?/i.exec(l),d=h&&h[1]?h[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(_=>f.decode(_))}}}).then(c=>{Zn.add(`file:${e}`,c);let u=_i[e];delete _i[e];for(let h=0,d=u.length;h<d;h++){let f=u[h];f.onLoad&&f.onLoad(c)}}).catch(c=>{let u=_i[e];if(u===void 0)throw this.manager.itemError(e),c;delete _i[e];for(let h=0,d=u.length;h<d;h++){let f=u[h];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Rs=new WeakMap,go=class extends Vn{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Zn.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=Rs.get(a);h===void 0&&(h=[],Rs.set(a,h)),h.push({onLoad:t,onError:i})}return a}let l=Us("img");function o(){u(),t&&t(this);let h=Rs.get(this)||[];for(let d=0;d<h.length;d++){let f=h[d];f.onLoad&&f.onLoad(this)}Rs.delete(this),r.manager.itemEnd(e)}function c(h){u(),i&&i(h),Zn.remove(`image:${e}`);let d=Rs.get(this)||[];for(let f=0;f<d.length;f++){let _=d[f];_.onError&&_.onError(h)}Rs.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){l.removeEventListener("load",o,!1),l.removeEventListener("error",c,!1)}return l.addEventListener("load",o,!1),l.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(l.crossOrigin=this.crossOrigin),Zn.add(`image:${e}`,l),r.manager.itemStart(e),l.fetchPriority=this.priority,l.src=e,l}};var zr=class extends Vn{constructor(e){super(e)}load(e,t,n,i){let r=this,a=new Qn,l=new as(this.manager);return l.setPriority(this.priority),l.setCache(this.cache),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setPath(this.path),l.setWithCredentials(r.withCredentials),l.load(e,function(o){let c;try{c=r.parse(o)}catch(u){i!==void 0?i(u):ze(u);return}r._applyTexData(a,c),t&&t(a,c)},n,i),a}createDataTexture(e){let t=new Qn;return this._applyTexData(t,this.parse(e)),t}_applyTexData(e,t){t.image!==void 0?e.image=t.image:t.data!==void 0&&(e.image.width=t.width,e.image.height=t.height,e.image.data=t.data),e.wrapS=t.wrapS!==void 0?t.wrapS:mn,e.wrapT=t.wrapT!==void 0?t.wrapT:mn,e.magFilter=t.magFilter!==void 0?t.magFilter:At,e.minFilter=t.minFilter!==void 0?t.minFilter:At,e.anisotropy=t.anisotropy!==void 0?t.anisotropy:1,t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.mipmaps!==void 0&&(e.mipmaps=t.mipmaps,e.minFilter=Wn),t.mipmapCount===1&&(e.minFilter=At),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),e.needsUpdate=!0}},ni=class extends Vn{constructor(e){super(e)}load(e,t,n,i){let r=new Xt,a=new go(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(l){r.image=l,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}},Ks=class extends Ft{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ce(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}};var Wl=new We,_h=new k,xh=new k,$s=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Oe(512,512),this.mapType=vn,this.map=null,this.mapPass=null,this.matrix=new We,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new zi,this._frameExtents=new Oe(1,1),this._viewportCount=1,this._viewports=[new nt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;_h.setFromMatrixPosition(e.matrixWorld),t.position.copy(_h),xh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(xh),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,i){Wl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Wl,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=i?i.z/r.x:1,l=i?i.w/r.y:1,o=i?i.x/r.x:0,c=i?i.y/r.y:0;e.coordinateSystem===Ds||e.reversedDepth?t.set(.5*a,0,0,.5*a+o,0,.5*l,0,.5*l+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+o,0,.5*l,0,.5*l+c,0,0,.5,.5,0,0,0,1),t.multiply(Wl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Va=new k,Ha=new Wt,$n=new k,kr=class extends Ft{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new We,this.projectionMatrix=new We,this.projectionMatrixInverse=new We,this.coordinateSystem=En,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Va,Ha,$n),$n.x===1&&$n.y===1&&$n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Va,Ha,$n.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let i=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(Va,Ha,$n),$n.x===1&&$n.y===1&&$n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Va,Ha,$n.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}},Fi=new k,vh=new Oe,yh=new Oe,Ht=class extends kr{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ns*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(vr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ns*2*Math.atan(Math.tan(vr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Fi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Fi.x,Fi.y).multiplyScalar(-e/Fi.z),Fi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Fi.x,Fi.y).multiplyScalar(-e/Fi.z)}getViewSize(e,t){return this.getViewBounds(e,vh,yh),t.subVectors(yh,vh)}setViewOffset(e,t,n,i,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(vr*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let o=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/o,t-=a.offsetY*n/c,i*=a.width/o,n*=a.height/c}let l=this.filmOffset;l!==0&&(r+=e*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Ql=class extends $s{constructor(){super(new Ht(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=ns*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||i!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=i,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Gr=class extends Ks{constructor(e,t,n=0,i=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ft.DEFAULT_UP),this.updateMatrix(),this.target=new Ft,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Ql}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},ec=class extends $s{constructor(){super(new Ht(90,1,.5,500)),this.isPointLightShadow=!0}},Vr=class extends Ks{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new ec}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},os=class extends kr{constructor(e=-1,t=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-e,a=n+e,l=i+t,o=i-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,l-=u*this.view.offsetY,o=l-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,l,o,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},tc=class extends $s{constructor(){super(new os(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Hn=class extends Ks{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ft.DEFAULT_UP),this.updateMatrix(),this.target=new Ft,this.shadow=new tc}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Ei=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Xl=new WeakMap,Hr=class extends Vn{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Pe("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Pe("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Zn.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{Xl.has(a)===!0?(i&&i(Xl.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let l={};l.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",l.headers=this.requestHeader,l.priority=this.priority,l.cache=this.cache,l.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let o=fetch(e,l).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Zn.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){i&&i(c),Xl.set(o,c),Zn.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Zn.add(`image-bitmap:${e}`,o),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Cs=-90,Is=1,Zs=class extends Ft{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Ht(Cs,Is,e,t);i.layers=this.layers,this.add(i);let r=new Ht(Cs,Is,e,t);r.layers=this.layers,this.add(r);let a=new Ht(Cs,Is,e,t);a.layers=this.layers,this.add(a);let l=new Ht(Cs,Is,e,t);l.layers=this.layers,this.add(l);let o=new Ht(Cs,Is,e,t);o.layers=this.layers,this.add(o);let c=new Ht(Cs,Is,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,r,a,l,o]=t;for(let c of t)this.remove(c);if(e===En)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),l.up.set(0,1,0),l.lookAt(0,0,1),o.up.set(0,1,0),o.lookAt(0,0,-1);else if(e===Ds)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),l.up.set(0,-1,0),l.lookAt(0,0,1),o.up.set(0,-1,0),o.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,l,o,c,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;let v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,3,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,4,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=v,e.setRenderTarget(n,5,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(h,d,f),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}},_o=class extends Ht{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Uc="\\[\\]\\.:\\/",pp=new RegExp("["+Uc+"]","g"),Fc="[^"+Uc+"]",mp="[^"+Uc.replace("\\.","")+"]",gp=/((?:WC+[\/:])*)/.source.replace("WC",Fc),_p=/(WCOD+)?/.source.replace("WCOD",mp),xp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Fc),vp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Fc),yp=new RegExp("^"+gp+_p+xp+vp+"$"),Mp=["material","materials","bones","map"],Wa=["__proto__","constructor","prototype"],nc=class{constructor(e,t,n){let i=n||xt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},xt=class s{constructor(e,t,n){this.path=t,this.parsedPath=n||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,n):new s(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(pp,"")}static parseTrackName(e){let t=yp.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Mp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let l=r[a];if(l.name===t||l.uuid===t)return l;let o=n(l.children);if(o)return o}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,r=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Pe("PropertyBinding: No target node found for track: "+this.path+".");return}if(Wa.includes(n)||Wa.includes(t.objectIndex)||Wa.includes(i)||Wa.includes(r)){ze("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){ze("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ze("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ze("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ze("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ze("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){ze("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){ze("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[i];if(a===void 0){let c=t.nodeName;ze("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e);return}let l=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?l=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(l=this.Versioning.MatrixWorldNeedsUpdate);let o=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){ze("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ze("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){ze("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}o=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(o=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(o=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[o],this.setValue=this.SetterByBindingTypeAndVersioning[o][l]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};xt.Composite=nc;xt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};xt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};xt.prototype.GetterByBindingType=[xt.prototype._getValue_direct,xt.prototype._getValue_array,xt.prototype._getValue_arrayElement,xt.prototype._getValue_toArray];xt.prototype.SetterByBindingTypeAndVersioning=[[xt.prototype._setValue_direct,xt.prototype._setValue_direct_setNeedsUpdate,xt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[xt.prototype._setValue_array,xt.prototype._setValue_array_setNeedsUpdate,xt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[xt.prototype._setValue_arrayElement,xt.prototype._setValue_arrayElement_setNeedsUpdate,xt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[xt.prototype._setValue_fromArray,xt.prototype._setValue_fromArray_setNeedsUpdate,xt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ux=new Float32Array(1);var Mh=new We,Wr=class{constructor(e,t,n=0,i=1/0){this.ray=new Bi(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new Bs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):ze("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Mh.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Mh),this}intersectObject(e,t=!0,n=[]){return ic(e,this,n,t),n.sort(Sh),n}intersectObjects(e,t=!0,n=[]){for(let i=0,r=e.length;i<r;i++)ic(e[i],this,n,t);return n.sort(Sh),n}};function Sh(s,e){return s.distance-e.distance}function ic(s,e,t,n){let i=!0;if(s.layers.test(e.layers)&&s.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){let r=s.children;for(let a=0,l=r.length;a<l;a++)ic(r[a],e,t,!0)}}var sc=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,i){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,i){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=i,this}};var xi=Sp();function Sp(){let s=new ArrayBuffer(4),e=new Float32Array(s),t=new Uint32Array(s),n=new Uint32Array(512),i=new Uint32Array(512);for(let o=0;o<256;++o){let c=o-127;c<-27?(n[o]=0,n[o|256]=32768,i[o]=24,i[o|256]=24):c<-14?(n[o]=1024>>-c-14,n[o|256]=1024>>-c-14|32768,i[o]=-c-1,i[o|256]=-c-1):c<=15?(n[o]=c+15<<10,n[o|256]=c+15<<10|32768,i[o]=13,i[o|256]=13):c<128?(n[o]=31744,n[o|256]=64512,i[o]=24,i[o|256]=24):(n[o]=31744,n[o|256]=64512,i[o]=13,i[o|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),l=new Uint32Array(64);for(let o=1;o<1024;++o){let c=o<<13,u=0;for(;(c&8388608)===0;)c<<=1,u-=8388608;c&=-8388609,u+=947912704,r[o]=c|u}for(let o=1024;o<2048;++o)r[o]=939524096+(o-1024<<13);for(let o=1;o<31;++o)a[o]=o<<23;a[31]=1199570944,a[32]=2147483648;for(let o=33;o<63;++o)a[o]=2147483648+(o-32<<23);a[63]=3347054592;for(let o=1;o<64;++o)o!==32&&(l[o]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:a,offsetTable:l}}function bp(s){Math.abs(s)>65504&&Pe("DataUtils.toHalfFloat(): Value out of range."),s=Ke(s,-65504,65504),xi.floatView[0]=s;let e=xi.uint32View[0],t=e>>23&511;return xi.baseTable[t]+((e&8388607)>>xi.shiftTable[t])}function wp(s){let e=s>>10;return xi.uint32View[0]=xi.mantissaTable[xi.offsetTable[e]+(s&1023)]+xi.exponentTable[e],xi.floatView[0]}var Vi=class{static toHalfFloat(e){return bp(e)}static fromHalfFloat(e){return wp(e)}};function Oc(s,e,t,n){let i=Tp(n);switch(t){case bc:return s*e;case So:return s*e/i.components*i.byteLength;case bo:return s*e/i.components*i.byteLength;case Xi:return s*e*2/i.components*i.byteLength;case wo:return s*e*2/i.components*i.byteLength;case wc:return s*e*3/i.components*i.byteLength;case Cn:return s*e*4/i.components*i.byteLength;case To:return s*e*4/i.components*i.byteLength;case $r:case Zr:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Jr:case jr:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Eo:case Co:return Math.max(s,16)*Math.max(e,8)/4;case Ao:case Ro:return Math.max(s,8)*Math.max(e,8)/2;case Io:case Po:case No:case Do:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Lo:case Qr:case Uo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Fo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Oo:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case Bo:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case zo:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case ko:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case Go:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case Vo:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case Ho:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case Wo:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case Xo:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case qo:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case Yo:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case Ko:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case $o:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case Zo:case Jo:case jo:return Math.ceil(s/4)*Math.ceil(e/4)*16;case Qo:case el:return Math.ceil(s/4)*Math.ceil(e/4)*8;case ea:case tl:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Tp(s){switch(s){case vn:case vc:return{byteLength:1,components:1};case er:case yc:case dn:return{byteLength:2,components:1};case yo:case Mo:return{byteLength:2,components:4};case Xn:case vo:case kt:return{byteLength:4,components:1};case Mc:case Sc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Pe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Pd(){let s=null,e=!1,t=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),t(r,a)}return{start:function(){e!==!0&&t!==null&&s!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function Ep(s){let e=new WeakMap;function t(o,c){let u=o.array,h=o.usage,d=u.byteLength,f=s.createBuffer();s.bindBuffer(c,f),s.bufferData(c,u,h),o.onUploadCallback();let _;if(u instanceof Float32Array)_=s.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)_=s.HALF_FLOAT;else if(u instanceof Uint16Array)_=s.UNSIGNED_SHORT;else if(u instanceof Int16Array)_=s.SHORT;else if(u instanceof Uint32Array)_=s.UNSIGNED_INT;else if(u instanceof Int32Array)_=s.INT;else if(u instanceof Int8Array)_=s.BYTE;else if(u instanceof Uint8Array)_=s.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)_=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:f,type:_,bytesPerElement:u.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,c,u){let h=c.array,d=c.updateRanges;if(s.bindBuffer(u,o),d.length===0)s.bufferSubData(u,0,h);else{d.sort(i);let f=0;for(let _=1;_<d.length;_++){let v=d[f],g=d[_];g.start<=v.start+v.count+1?v.count=Math.max(v.count,g.start+g.count-v.start):(++f,d[f]=g)}d.length=f+1;for(let _=0,v=d.length;_<v;_++){let g=d[_];s.bufferSubData(u,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(o,c){return o.start-c.start}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function a(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(s.deleteBuffer(c.buffer),e.delete(o))}function l(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let u=e.get(o);if(u===void 0)e.set(o,t(o,c));else if(u.version<o.version){if(u.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,o,c),u.version=o.version}}return{get:r,remove:a,update:l}}var Rp=`#ifdef USE_ALPHAHASH
if (diffuseColor.a < getAlphaHashThreshold(vPosition)) discard;
#endif`,Cp=`#ifdef USE_ALPHAHASH
const float ALPHA_HASH_SCALE = 0.05;
float hash2D(vec2 value) {
return fract(1.0e4 * sin(17.0 * value.x + 0.1 * value.y) * (0.1 + abs(sin(13.0 * value.y + value.x))));
}
float hash3D(vec3 value) {
return hash2D(vec2(hash2D(value.xy), value.z));
}
float getAlphaHashThreshold(vec3 position) {
float maxDeriv = max(
length(dFdx(position.xyz)),
length(dFdy(position.xyz))
);
float pixScale = 1.0 / (ALPHA_HASH_SCALE * maxDeriv);
vec2 pixScales = vec2(
exp2(floor(log2(pixScale))),
exp2(ceil(log2(pixScale)))
);
vec2 alpha = vec2(
hash3D(floor(pixScales.x * position.xyz)),
hash3D(floor(pixScales.y * position.xyz))
);
float lerpFactor = fract(log2(pixScale));
float x = (1.0 - lerpFactor) * alpha.x + lerpFactor * alpha.y;
float a = min(lerpFactor, 1.0 - lerpFactor);
vec3 cases = vec3(
x * x / (2.0 * a * (1.0 - a)),
(x - 0.5 * a) / (1.0 - a),
1.0 - ((1.0 - x) * (1.0 - x) / (2.0 * a * (1.0 - a)))
);
float threshold = (x < (1.0 - a))
? ((x < a) ? cases.x : cases.y)
: cases.z;
return clamp(threshold , 1.0e-6, 1.0);
}
#endif`,Ip=`#ifdef USE_ALPHAMAP
diffuseColor.a *= texture2D(alphaMap, vAlphaMapUv).g;
#endif`,Pp=`#ifdef USE_ALPHAMAP
uniform sampler2D alphaMap;
#endif`,Lp=`#ifdef USE_ALPHATEST
#ifdef ALPHA_TO_COVERAGE
diffuseColor.a = smoothstep(alphaTest, alphaTest + fwidth(diffuseColor.a), diffuseColor.a);
if (diffuseColor.a == 0.0) discard;
#else
if (diffuseColor.a < alphaTest) discard;
#endif
#endif`,Np=`#ifdef USE_ALPHATEST
uniform float alphaTest;
#endif`,Dp=`#ifdef USE_AOMAP
float ambientOcclusion = (texture2D(aoMap, vAoMapUv).r - 1.0) * aoMapIntensity + 1.0;
#if defined(STANDARD)
reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
#else
reflectedLight.indirectDiffuse *= ambientOcclusion;
#endif
#if defined(USE_CLEARCOAT) 
clearcoatSpecularIndirect *= computeSpecularOcclusion(saturate(dot(geometryClearcoatNormal, geometryViewDir)), ambientOcclusion, material.clearcoatRoughness);
#endif
#if defined(USE_SHEEN) 
sheenSpecularIndirect *= ambientOcclusion;
#endif
#if defined(STANDARD)
float dotNV = saturate(dot(geometryNormal, geometryViewDir));
float specularOcclusion = computeSpecularOcclusion(dotNV, ambientOcclusion, material.roughness);
reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
#endif
#endif`,Up=`#ifdef USE_AOMAP
uniform sampler2D aoMap;
uniform float aoMapIntensity;
#endif`,Fp=`#ifdef USE_BATCHING
#if ! defined(GL_ANGLE_multi_draw)
#define gl_DrawID _gl_DrawID
uniform int _gl_DrawID;
#endif
uniform highp sampler2D batchingTexture;
uniform highp usampler2D batchingIdTexture;
mat4 getBatchingMatrix(const in float i) {
int size = textureSize(batchingTexture, 0).x;
int j = int(i) * 4;
int x = j % size;
int y = j / size;
vec4 v1 = texelFetch(batchingTexture, ivec2(x, y), 0);
vec4 v2 = texelFetch(batchingTexture, ivec2(x + 1, y), 0);
vec4 v3 = texelFetch(batchingTexture, ivec2(x + 2, y), 0);
vec4 v4 = texelFetch(batchingTexture, ivec2(x + 3, y), 0);
return mat4(v1, v2, v3, v4);
}
float getIndirectIndex(const in int i) {
int size = textureSize(batchingIdTexture, 0).x;
int x = i % size;
int y = i / size;
return float(texelFetch(batchingIdTexture, ivec2(x, y), 0).r);
}
#endif
#ifdef USE_BATCHING_COLOR
uniform sampler2D batchingColorTexture;
vec4 getBatchingColor(const in float i) {
int size = textureSize(batchingColorTexture, 0).x;
int j = int(i);
int x = j % size;
int y = j / size;
return texelFetch(batchingColorTexture, ivec2(x, y), 0);
}
#endif`,Op=`#ifdef USE_BATCHING
mat4 batchingMatrix = getBatchingMatrix(getIndirectIndex(gl_DrawID));
#endif`,Bp=`vec3 transformed = vec3(position);
#ifdef USE_ALPHAHASH
vPosition = vec3(position);
#endif`,zp=`vec3 objectNormal = vec3(normal);
#ifdef USE_TANGENT
vec3 objectTangent = vec3(tangent.xyz);
#endif`,kp=`float G_BlinnPhong_Implicit() {
return 0.25;
}
float D_BlinnPhong(const in float shininess, const in float dotNH) {
return RECIPROCAL_PI * (shininess * 0.5 + 1.0) * pow(dotNH, shininess);
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
vec3 halfDir = normalize(lightDir + viewDir);
float dotNH = saturate(dot(normal, halfDir));
float dotVH = saturate(dot(viewDir, halfDir));
vec3 F = F_Schlick(specularColor, 1.0, dotVH);
float G = G_BlinnPhong_Implicit();
float D = D_BlinnPhong(shininess, dotNH);
return F * (G * D);
} // validated`,Gp=`#ifdef USE_IRIDESCENCE
const mat3 XYZ_TO_REC709 = mat3(
3.2404542, -0.9692660,  0.0556434,
-1.5371385,  1.8760108, -0.2040259,
-0.4985314,  0.0415560,  1.0572252
);
vec3 Fresnel0ToIor(vec3 fresnel0) {
vec3 sqrtF0 = sqrt(fresnel0);
return (vec3(1.0) + sqrtF0) / (vec3(1.0) - sqrtF0);
}
vec3 IorToFresnel0(vec3 transmittedIor, float incidentIor) {
return pow2((transmittedIor - vec3(incidentIor)) / (transmittedIor + vec3(incidentIor)));
}
float IorToFresnel0(float transmittedIor, float incidentIor) {
return pow2((transmittedIor - incidentIor) / (transmittedIor + incidentIor));
}
vec3 evalSensitivity(float OPD, vec3 shift) {
float phase = 2.0 * PI * OPD * 1.0e-9;
vec3 val = vec3(5.4856e-13, 4.4201e-13, 5.2481e-13);
vec3 pos = vec3(1.6810e+06, 1.7953e+06, 2.2084e+06);
vec3 var = vec3(4.3278e+09, 9.3046e+09, 6.6121e+09);
vec3 xyz = val * sqrt(2.0 * PI * var) * cos(pos * phase + shift) * exp(- pow2(phase) * var);
xyz.x += 9.7470e-14 * sqrt(2.0 * PI * 4.5282e+09) * cos(2.2399e+06 * phase + shift[ 0 ]) * exp(- 4.5282e+09 * pow2(phase));
xyz /= 1.0685e-7;
vec3 rgb = XYZ_TO_REC709 * xyz;
return rgb;
}
vec3 evalIridescence(float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0) {
vec3 I;
float iridescenceIOR = mix(outsideIOR, eta2, smoothstep(0.0, 0.03, thinFilmThickness));
float sinTheta2Sq = pow2(outsideIOR / iridescenceIOR) * (1.0 - pow2(cosTheta1));
float cosTheta2Sq = 1.0 - sinTheta2Sq;
if (cosTheta2Sq < 0.0) {
return vec3(1.0);
}
float cosTheta2 = sqrt(cosTheta2Sq);
float R0 = IorToFresnel0(iridescenceIOR, outsideIOR);
float R12 = F_Schlick(R0, 1.0, cosTheta1);
float T121 = 1.0 - R12;
float phi12 = 0.0;
if (iridescenceIOR < outsideIOR) phi12 = PI;
float phi21 = PI - phi12;
vec3 baseIOR = Fresnel0ToIor(clamp(baseF0, 0.0, 0.9999));		vec3 R1 = IorToFresnel0(baseIOR, iridescenceIOR);
vec3 R23 = F_Schlick(R1, 1.0, cosTheta2);
vec3 phi23 = vec3(0.0);
if (baseIOR[ 0 ] < iridescenceIOR) phi23[ 0 ] = PI;
if (baseIOR[ 1 ] < iridescenceIOR) phi23[ 1 ] = PI;
if (baseIOR[ 2 ] < iridescenceIOR) phi23[ 2 ] = PI;
float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
vec3 phi = vec3(phi21) + phi23;
vec3 R123 = clamp(R12 * R23, 1e-5, 0.9999);
vec3 r123 = sqrt(R123);
vec3 Rs = pow2(T121) * R23 / (vec3(1.0) - R123);
vec3 C0 = R12 + Rs;
I = C0;
vec3 Cm = Rs - T121;
for (int m = 1; m <= 2; ++ m) {
Cm *= r123;
vec3 Sm = 2.0 * evalSensitivity(float(m) * OPD, float(m) * phi);
I += Cm * Sm;
}
return max(I, vec3(0.0));
}
#endif`,Vp=`#ifdef USE_BUMPMAP
uniform sampler2D bumpMap;
uniform float bumpScale;
vec2 dHdxy_fwd() {
vec2 dSTdx = dFdx(vBumpMapUv);
vec2 dSTdy = dFdy(vBumpMapUv);
float Hll = bumpScale * texture2D(bumpMap, vBumpMapUv).x;
float dBx = bumpScale * texture2D(bumpMap, vBumpMapUv + dSTdx).x - Hll;
float dBy = bumpScale * texture2D(bumpMap, vBumpMapUv + dSTdy).x - Hll;
return vec2(dBx, dBy);
}
vec3 perturbNormalArb(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection) {
vec3 vSigmaX = normalize(dFdx(surf_pos.xyz));
vec3 vSigmaY = normalize(dFdy(surf_pos.xyz));
vec3 vN = surf_norm;
vec3 R1 = cross(vSigmaY, vN);
vec3 R2 = cross(vN, vSigmaX);
float fDet = dot(vSigmaX, R1) * faceDirection;
vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
return normalize(abs(fDet) * surf_norm - vGrad);
}
#endif`,Hp=`#if NUM_CLIPPING_PLANES > 0
vec4 plane;
#ifdef ALPHA_TO_COVERAGE
float distanceToPlane, distanceGradient;
float clipOpacity = 1.0;
#pragma unroll_loop_start
for (int i = 0; i < UNION_CLIPPING_PLANES; i ++) {
plane = clippingPlanes[ i ];
distanceToPlane = - dot(vClipPosition, plane.xyz) + plane.w;
distanceGradient = fwidth(distanceToPlane) / 2.0;
clipOpacity *= smoothstep(- distanceGradient, distanceGradient, distanceToPlane);
if (clipOpacity == 0.0) discard;
}
#pragma unroll_loop_end
#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
float unionClipOpacity = 1.0;
#pragma unroll_loop_start
for (int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++) {
plane = clippingPlanes[ i ];
distanceToPlane = - dot(vClipPosition, plane.xyz) + plane.w;
distanceGradient = fwidth(distanceToPlane) / 2.0;
unionClipOpacity *= 1.0 - smoothstep(- distanceGradient, distanceGradient, distanceToPlane);
}
#pragma unroll_loop_end
clipOpacity *= 1.0 - unionClipOpacity;
#endif
diffuseColor.a *= clipOpacity;
if (diffuseColor.a == 0.0) discard;
#else
#pragma unroll_loop_start
for (int i = 0; i < UNION_CLIPPING_PLANES; i ++) {
plane = clippingPlanes[ i ];
if (dot(vClipPosition, plane.xyz) > plane.w) discard;
}
#pragma unroll_loop_end
#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
bool clipped = true;
#pragma unroll_loop_start
for (int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++) {
plane = clippingPlanes[ i ];
clipped = (dot(vClipPosition, plane.xyz) > plane.w) && clipped;
}
#pragma unroll_loop_end
if (clipped) discard;
#endif
#endif
#endif`,Wp=`#if NUM_CLIPPING_PLANES > 0
varying vec3 vClipPosition;
uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Xp=`#if NUM_CLIPPING_PLANES > 0
varying vec3 vClipPosition;
#endif`,qp=`#if NUM_CLIPPING_PLANES > 0
vClipPosition = - mvPosition.xyz;
#endif`,Yp=`#if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
diffuseColor *= vColor;
#endif`,Kp=`#if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
varying vec4 vColor;
#endif`,$p=`#if defined(USE_COLOR) || defined(USE_COLOR_ALPHA) || defined(USE_INSTANCING_COLOR) || defined(USE_BATCHING_COLOR)
varying vec4 vColor;
#endif`,Zp=`#if defined(USE_COLOR) || defined(USE_COLOR_ALPHA) || defined(USE_INSTANCING_COLOR) || defined(USE_BATCHING_COLOR)
vColor = vec4(1.0);
#endif
#ifdef USE_COLOR_ALPHA
vColor *= color;
#elif defined(USE_COLOR)
vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
vColor *= getBatchingColor(getIndirectIndex(gl_DrawID));
#endif`,Jp=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate(a) clamp(a, 0.0, 1.0)
#endif
#define whiteComplement(a) (1.0 - saturate(a))
float pow2(const in float x) { return x*x; }
vec3 pow2(const in vec3 x) { return x*x; }
float pow3(const in float x) { return x*x*x; }
float pow4(const in float x) { float x2 = x*x; return x2*x2; }
float max3(const in vec3 v) { return max(max(v.x, v.y), v.z); }
float average(const in vec3 v) { return dot(v, vec3(0.3333333)); }
highp float rand(const in vec2 uv) {
const highp float a = 12.9898, b = 78.233, c = 43758.5453;
highp float dt = dot(uv.xy, vec2(a,b)), sn = mod(dt, PI);
return fract(sin(sn) * c);
}
#ifdef HIGH_PRECISION
float precisionSafeLength(vec3 v) { return length(v); }
#else
float precisionSafeLength(vec3 v) {
float maxComponent = max3(abs(v));
return length(v / maxComponent) * maxComponent;
}
#endif
struct IncidentLight {
vec3 color;
vec3 direction;
bool visible;
};
struct ReflectedLight {
vec3 directDiffuse;
vec3 directSpecular;
vec3 indirectDiffuse;
vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
varying vec3 vPosition;
#endif
vec3 transformDirection(in vec3 dir, in mat4 matrix) {
return normalize((matrix * vec4(dir, 0.0)).xyz);
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix(in vec3 normal, in mat4 viewMatrix) {
return normalize((vec4(normal, 0.0) * viewMatrix).xyz);
}
vec3 transformDirectionByInverseViewMatrix(in vec3 dir, in mat4 viewMatrix) {
return normalize((vec4(dir, 0.0) * viewMatrix).xyz);
}
bool isPerspectiveMatrix(mat4 m) {
return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv(in vec3 dir) {
float u = atan(dir.z, dir.x) * RECIPROCAL_PI2 + 0.5;
float v = asin(clamp(dir.y, - 1.0, 1.0)) * RECIPROCAL_PI + 0.5;
return vec2(u, v);
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick(const in vec3 f0, const in float f90, const in float dotVH) {
float fresnel = exp2((- 5.55473 * dotVH - 6.98316) * dotVH);
return f0 * (1.0 - fresnel) + (f90 * fresnel);
}
float F_Schlick(const in float f0, const in float f90, const in float dotVH) {
float fresnel = exp2((- 5.55473 * dotVH - 6.98316) * dotVH);
return f0 * (1.0 - fresnel) + (f90 * fresnel);
} // validated`,jp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
mat3 bm = mat3(batchingMatrix);
transformedNormal /= vec3(dot(bm[ 0 ], bm[ 0 ]), dot(bm[ 1 ], bm[ 1 ]), dot(bm[ 2 ], bm[ 2 ]));
transformedNormal = bm * transformedNormal;
#ifdef USE_TANGENT
transformedTangent = bm * transformedTangent;
#endif
#endif
#ifdef USE_INSTANCING
mat3 im = mat3(instanceMatrix);
transformedNormal /= vec3(dot(im[ 0 ], im[ 0 ]), dot(im[ 1 ], im[ 1 ]), dot(im[ 2 ], im[ 2 ]));
transformedNormal = im * transformedNormal;
#ifdef USE_TANGENT
transformedTangent = im * transformedTangent;
#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
transformedTangent = (modelViewMatrix * vec4(transformedTangent, 0.0)).xyz;
#endif`,Qp=`#ifdef USE_DISPLACEMENTMAP
uniform sampler2D displacementMap;
uniform float displacementScale;
uniform float displacementBias;
#endif`,em=`#ifdef USE_DISPLACEMENTMAP
transformed += normalize(objectNormal) * (texture2D(displacementMap, vDisplacementMapUv).x * displacementScale + displacementBias);
#endif`,tm=`#ifdef USE_EMISSIVEMAP
vec4 emissiveColor = texture2D(emissiveMap, vEmissiveMapUv);
#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
emissiveColor = sRGBTransferEOTF(emissiveColor);
#endif
totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,nm=`#ifdef USE_EMISSIVEMAP
uniform sampler2D emissiveMap;
#endif`,im="gl_FragColor = linearToOutputTexel(gl_FragColor);",sm=`vec4 LinearTransferOETF(in vec4 value) {
return value;
}
vec4 sRGBTransferEOTF(in vec4 value) {
return vec4(mix(pow(value.rgb * 0.9478672986 + vec3(0.0521327014), vec3(2.4)), value.rgb * 0.0773993808, vec3(lessThanEqual(value.rgb, vec3(0.04045)))), value.a);
}
vec4 sRGBTransferOETF(in vec4 value) {
return vec4(mix(pow(value.rgb, vec3(0.41666)) * 1.055 - vec3(0.055), value.rgb * 12.92, vec3(lessThanEqual(value.rgb, vec3(0.0031308)))), value.a);
}`,rm=`#ifdef USE_ENVMAP
#ifdef ENV_WORLDPOS
vec3 cameraToFrag;
if (isOrthographic) {
cameraToFrag = normalize(vec3(- viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ]));
} else {
cameraToFrag = normalize(vWorldPosition - cameraPosition);
}
vec3 worldNormal = transformNormalByInverseViewMatrix(normal, viewMatrix);
#ifdef ENVMAP_MODE_REFLECTION
vec3 reflectVec = reflect(cameraToFrag, worldNormal);
#else
vec3 reflectVec = refract(cameraToFrag, worldNormal, refractionRatio);
#endif
#else
vec3 reflectVec = vReflect;
#endif
#ifdef ENVMAP_TYPE_CUBE
vec4 envColor = textureCube(envMap, envMapRotation * reflectVec);
#ifdef ENVMAP_BLENDING_MULTIPLY
outgoingLight = mix(outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity);
#elif defined(ENVMAP_BLENDING_MIX)
outgoingLight = mix(outgoingLight, envColor.xyz, specularStrength * reflectivity);
#elif defined(ENVMAP_BLENDING_ADD)
outgoingLight += envColor.xyz * specularStrength * reflectivity;
#endif
#endif
#endif`,am=`#ifdef USE_ENVMAP
uniform float envMapIntensity;
uniform mat3 envMapRotation;
uniform samplerCube envMap;
#ifdef ENVMAP_TYPE_PMREM
float roughnessToMip(const in float roughness) {
float r = clamp(roughness, 0.0, 1.0);
return ENVMAP_MAX_LOD * r * (2.0 - r);
}
#endif
#endif`,om=`#ifdef USE_ENVMAP
uniform float reflectivity;
#if defined(USE_BUMPMAP) || defined(USE_NORMALMAP) || defined(PHONG) || defined(LAMBERT)
#define ENV_WORLDPOS
#endif
#ifdef ENV_WORLDPOS
varying vec3 vWorldPosition;
uniform float refractionRatio;
#else
varying vec3 vReflect;
#endif
#endif`,lm=`#ifdef USE_ENVMAP
#if defined(USE_BUMPMAP) || defined(USE_NORMALMAP) || defined(PHONG) || defined(LAMBERT)
#define ENV_WORLDPOS
#endif
#ifdef ENV_WORLDPOS

varying vec3 vWorldPosition;
#else
varying vec3 vReflect;
uniform float refractionRatio;
#endif
#endif`,cm=`#ifdef USE_ENVMAP
#ifdef ENV_WORLDPOS
vWorldPosition = worldPosition.xyz;
#else
vec3 cameraToVertex;
if (isOrthographic) {
cameraToVertex = normalize(vec3(- viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ]));
} else {
cameraToVertex = normalize(worldPosition.xyz - cameraPosition);
}
vec3 worldNormal = transformNormalByInverseViewMatrix(transformedNormal, viewMatrix);
#ifdef ENVMAP_MODE_REFLECTION
vReflect = reflect(cameraToVertex, worldNormal);
#else
vReflect = refract(cameraToVertex, worldNormal, refractionRatio);
#endif
#endif
#endif`,um=`#ifdef USE_FOG
vFogDepth = - mvPosition.z;
#endif`,hm=`#ifdef USE_FOG
varying float vFogDepth;
#endif`,dm=`#ifdef USE_FOG
#ifdef FOG_EXP2
float fogFactor = 1.0 - exp(- fogDensity * fogDensity * vFogDepth * vFogDepth);
#else
float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
#endif
gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
#endif`,fm=`#ifdef USE_FOG
uniform vec3 fogColor;
varying float vFogDepth;
#ifdef FOG_EXP2
uniform float fogDensity;
#else
uniform float fogNear;
uniform float fogFar;
#endif
#endif`,pm=`#ifdef USE_GRADIENTMAP
uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance(vec3 normal, vec3 lightDirection) {
float dotNL = dot( normal, lightDirection );
vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
#ifdef USE_GRADIENTMAP
return vec3(textureLod(gradientMap, coord, 0.0).r);
#else
vec2 fw = fwidth(coord) * 0.5;
return mix(vec3(0.7), vec3(1.0), smoothstep(0.7 - fw.x, 0.7 + fw.x, coord.x));
#endif
}`,mm=`#ifdef USE_LIGHTMAP
uniform sampler2D lightMap;
uniform float lightMapIntensity;
#endif`,gm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,_m=`varying vec3 vViewPosition;
struct LambertMaterial {
vec3 diffuseColor;
float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
vec3 irradiance = dotNL * directLight.color;
reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,xm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance(const in vec3 ambientLightColor) {
vec3 irradiance = ambientLightColor;
return irradiance;
}
float getDistanceAttenuation(const in float lightDistance, const in float cutoffDistance, const in float decayExponent) {
float distanceFalloff = 1.0 / max(pow(lightDistance, decayExponent), 0.01);
if (cutoffDistance > 0.0) {
distanceFalloff *= pow2(saturate(1.0 - pow4(lightDistance / cutoffDistance)));
}
return distanceFalloff;
}
float getSpotAttenuation(const in float coneCosine, const in float penumbraCosine, const in float angleCosine) {
return smoothstep(coneCosine, penumbraCosine, angleCosine);
}
#if NUM_SUN_LIGHTS > 0
struct SunLight {
vec3 direction;
vec3 color;
};
uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
void getSunLightInfo(const in SunLight sunLight, out IncidentLight light) {
light.color = sunLight.color;
light.direction = sunLight.direction;
light.visible = true;
}
#endif
#if NUM_DIR_LIGHTS > 0
struct DirectionalLight {
vec3 direction;
vec3 color;
};
uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
void getDirectionalLightInfo(const in DirectionalLight directionalLight, out IncidentLight light) {
light.color = directionalLight.color;
light.direction = directionalLight.direction;
light.visible = true;
}
#endif
#if NUM_POINT_LIGHTS > 0
struct PointLight {
vec3 position;
vec3 color;
float distance;
float decay;
};
uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
void getPointLightInfo(const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light) {
vec3 lVector = pointLight.position - geometryPosition;
light.direction = normalize(lVector);
float lightDistance = length(lVector);
light.color = pointLight.color;
light.color *= getDistanceAttenuation(lightDistance, pointLight.distance, pointLight.decay);
light.visible = (light.color != vec3(0.0));
}
#endif
#if NUM_SPOT_LIGHTS > 0
struct SpotLight {
vec3 position;
vec3 direction;
vec3 color;
float distance;
float decay;
float coneCos;
float penumbraCos;
};
uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
void getSpotLightInfo(const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light) {
vec3 lVector = spotLight.position - geometryPosition;
light.direction = normalize(lVector);
float angleCos = dot(light.direction, spotLight.direction);
float spotAttenuation = getSpotAttenuation(spotLight.coneCos, spotLight.penumbraCos, angleCos);
if (spotAttenuation > 0.0) {
float lightDistance = length(lVector);
light.color = spotLight.color * spotAttenuation;
light.color *= getDistanceAttenuation(lightDistance, spotLight.distance, spotLight.decay);
light.visible = (light.color != vec3(0.0));
} else {
light.color = vec3(0.0);
light.visible = false;
}
}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
struct RectAreaLight {
vec3 color;
vec3 position;
vec3 halfWidth;
vec3 halfHeight;
};
uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
struct HemisphereLight {
vec3 direction;
vec3 skyColor;
vec3 groundColor;
};
uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
vec3 getHemisphereLightIrradiance(const in HemisphereLight hemiLight, const in vec3 normal) {
float dotNL = dot( normal, hemiLight.direction );
float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
vec3 irradiance = mix(hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight);
return irradiance;
}
vec3 getHemisphereLightRadiance(const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness) {
float alpha = pow2(roughness);
float t = 2.0 * alpha / (1.0 + alpha);
float dotRL = dot(radianceVec, hemiLight.direction);
float pixelHalfWidth = 0.5 * length(vec2(dFdx(dotRL), dFdy(dotRL)));
float lobeWidth2 = pow2(t) * (1.0 - pow2(dotRL));
float upper = sqrt(pow2(dotRL + pixelHalfWidth) + lobeWidth2);
float lower = sqrt(pow2(dotRL - pixelHalfWidth) + lobeWidth2);
float hemiSpecularWeight = saturate(dotRL / max(upper + lower, 2e-4) + 0.5);
return mix(hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight) * RECIPROCAL_PI;
}
#endif
vec3 getIndirectLightRadiance(const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness) {
vec3 radiance = getAmbientLightIrradiance(ambientLightColor) * RECIPROCAL_PI;
#if (NUM_HEMI_LIGHTS > 0)
vec3 radianceVec = normalize(mix(lookupVec, lookupNormal, pow4(roughness)));
#pragma unroll_loop_start
for (int i = 0; i < NUM_HEMI_LIGHTS; i ++) {
radiance += getHemisphereLightRadiance(hemisphereLights[ i ], radianceVec, roughness);
}
#pragma unroll_loop_end
#endif
return radiance;
}
#include <lightprobes_pars_fragment>`,vm=`#ifdef USE_ANISOTROPY
vec3 getAnisotropyBentNormal(const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy) {
vec3 bentNormal = cross(bitangent, viewDir);
bentNormal = normalize(cross(bentNormal, bitangent));
return normalize(mix(bentNormal, normal, pow2(pow2(1.0 - anisotropy * (1.0 - roughness)))));
}
#endif
#ifdef USE_ENVMAP
vec3 getIBLIrradiance(const in vec3 normal) {
#ifdef ENVMAP_TYPE_PMREM
vec3 worldNormal = transformNormalByInverseViewMatrix(normal, viewMatrix);
vec4 envMapColor = textureLod(envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD);
return PI * envMapColor.rgb * envMapIntensity;
#else
return vec3(0.0);
#endif
}
vec3 getIBLRadiance(const in vec3 viewDir, const in vec3 normal, const in float roughness) {
#ifdef ENVMAP_TYPE_PMREM
vec3 reflectVec = reflect(- viewDir, normal);
reflectVec = normalize(mix(reflectVec, normal, pow4(roughness)));
reflectVec = transformDirectionByInverseViewMatrix(reflectVec, viewMatrix);
vec4 envMapColor = textureLod(envMap, envMapRotation * reflectVec, roughnessToMip(roughness));
return envMapColor.rgb * envMapIntensity;
#else
return vec3(0.0);
#endif
}
#ifdef USE_RETROREFLECTION
vec3 getIBLRetroRadiance(const in vec3 viewDir, const in vec3 normal, const in float roughness) {
#ifdef ENVMAP_TYPE_PMREM
vec3 retroVec = normalize(mix(viewDir, normal, pow4(roughness)));
retroVec = transformDirectionByInverseViewMatrix(retroVec, viewMatrix);
vec4 envMapColor = textureLod(envMap, envMapRotation * retroVec, roughnessToMip(roughness));
return envMapColor.rgb * envMapIntensity;
#else
return vec3(0.0);
#endif
}
#endif
#ifdef USE_ANISOTROPY
vec3 getIBLAnisotropyRadiance(const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy) {
#ifdef ENVMAP_TYPE_PMREM
return getIBLRadiance(viewDir, getAnisotropyBentNormal(viewDir, normal, roughness, bitangent, anisotropy), roughness);
#else
return vec3(0.0);
#endif
}
#ifdef USE_RETROREFLECTION
vec3 getIBLAnisotropyRetroRadiance(const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy) {
#ifdef ENVMAP_TYPE_PMREM
return getIBLRetroRadiance(viewDir, getAnisotropyBentNormal(viewDir, normal, roughness, bitangent, anisotropy), roughness);
#else
return vec3(0.0);
#endif
}
#endif
#endif
#endif`,ym=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Mm=`varying vec3 vViewPosition;
struct ToonMaterial {
vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
vec3 irradiance = getGradientIrradiance(geometryNormal, directLight.direction) * directLight.color;
reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Sm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,bm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
vec3 diffuseColor;
vec3 specularColor;
float specularShininess;
float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
vec3 irradiance = dotNL * directLight.color;
reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,wm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * (1.0 - metalnessFactor);
material.metalness = metalnessFactor;
vec3 dxy = max(abs(dFdx(nonPerturbedNormal)), abs(dFdy(nonPerturbedNormal)));
float geometryRoughness = max(max(dxy.x, dxy.y), dxy.z);
material.roughness = max(roughnessFactor, 0.045);
material.roughness += geometryRoughness;
material.roughness = min(material.roughness, 1.0);
#ifdef USE_DIFFUSE_ROUGHNESS
float diffuseRoughnessFactor = diffuseRoughness;
#ifdef USE_DIFFUSE_ROUGHNESSMAP
diffuseRoughnessFactor *= texture2D(diffuseRoughnessMap, vDiffuseRoughnessMapUv).r;
#endif
material.diffuseRoughness = saturate(diffuseRoughnessFactor);
#endif
#ifdef IOR
material.ior = ior;
#ifdef USE_SPECULAR
float specularIntensityFactor = specularIntensity;
vec3 specularColorFactor = specularColor;
#ifdef USE_SPECULAR_COLORMAP
specularColorFactor *= texture2D(specularColorMap, vSpecularColorMapUv).rgb;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
specularIntensityFactor *= texture2D(specularIntensityMap, vSpecularIntensityMapUv).a;
#endif
material.specularF90 = mix(specularIntensityFactor, 1.0, metalnessFactor);
#else
float specularIntensityFactor = 1.0;
vec3 specularColorFactor = vec3(1.0);
material.specularF90 = 1.0;
#endif
material.specularColor = min(pow2((material.ior - 1.0) / (material.ior + 1.0)) * specularColorFactor, vec3(1.0)) * specularIntensityFactor;
material.specularColorBlended = mix(material.specularColor, diffuseColor.rgb, metalnessFactor);
#else
material.specularColor = vec3(0.04);
material.specularColorBlended = mix(material.specularColor, diffuseColor.rgb, metalnessFactor);
material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
material.clearcoat = clearcoat;
material.clearcoatRoughness = clearcoatRoughness;
material.clearcoatF0 = vec3(0.04);
material.clearcoatF90 = 1.0;
#ifdef USE_CLEARCOATMAP
material.clearcoat *= texture2D(clearcoatMap, vClearcoatMapUv).x;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
material.clearcoatRoughness *= texture2D(clearcoatRoughnessMap, vClearcoatRoughnessMapUv).y;
#endif
material.clearcoat = saturate(material.clearcoat);	material.clearcoatRoughness = max(material.clearcoatRoughness, 0.045);
material.clearcoatRoughness += geometryRoughness;
material.clearcoatRoughness = min(material.clearcoatRoughness, 1.0);
#endif
#ifdef USE_DISPERSION
material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
material.iridescence = iridescence;
material.iridescenceIOR = iridescenceIOR;
#ifdef USE_IRIDESCENCEMAP
material.iridescence *= texture2D(iridescenceMap, vIridescenceMapUv).r;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D(iridescenceThicknessMap, vIridescenceThicknessMapUv).g + iridescenceThicknessMinimum;
#else
material.iridescenceThickness = iridescenceThicknessMaximum;
#endif
#endif
#ifdef USE_SHEEN
material.sheenColor = sheenColor;
#ifdef USE_SHEEN_COLORMAP
material.sheenColor *= texture2D(sheenColorMap, vSheenColorMapUv).rgb;
#endif
material.sheenRoughness = clamp(sheenRoughness, 0.0001, 1.0);
#ifdef USE_SHEEN_ROUGHNESSMAP
material.sheenRoughness *= texture2D(sheenRoughnessMap, vSheenRoughnessMapUv).a;
#endif
#endif
#ifdef USE_ANISOTROPY
#ifdef USE_ANISOTROPYMAP
mat2 anisotropyMat = mat2(anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x);
vec3 anisotropyPolar = texture2D(anisotropyMap, vAnisotropyMapUv).rgb;
vec2 anisotropyV = anisotropyMat * normalize(2.0 * anisotropyPolar.rg - vec2(1.0)) * anisotropyPolar.b;
#else
vec2 anisotropyV = anisotropyVector;
#endif
material.anisotropy = length(anisotropyV);
if(material.anisotropy == 0.0) {
anisotropyV = vec2(1.0, 0.0);
} else {
anisotropyV /= material.anisotropy;
material.anisotropy = saturate(material.anisotropy);
}
material.alphaT = mix(pow2(material.roughness), 1.0, pow2(material.anisotropy));
material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Tm=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
vec3 diffuseColor;
vec3 diffuseContribution;
vec3 specularColor;
vec3 specularColorBlended;
float roughness;
float metalness;
float specularF90;
float dispersion;
vec2 dfg;
vec3 multiScatteringCompensation;
#ifdef USE_DIFFUSE_ROUGHNESS
float diffuseRoughness;
#endif
#ifdef USE_RETROREFLECTION
float retroreflectivity;
#endif
#ifdef USE_CLEARCOAT
float clearcoat;
float clearcoatRoughness;
vec3 clearcoatF0;
float clearcoatF90;
#endif
#ifdef USE_IRIDESCENCE
float iridescence;
float iridescenceIOR;
float iridescenceThickness;
vec3 iridescenceFresnel;
vec3 iridescenceF0Dielectric;
vec3 iridescenceF0Metallic;
#endif
#ifdef USE_SHEEN
vec3 sheenColor;
float sheenRoughness;
#endif
#ifdef IOR
float ior;
#endif
#ifdef USE_TRANSMISSION
float transmission;
float transmissionAlpha;
float thickness;
float attenuationDistance;
vec3 attenuationColor;
#endif
#ifdef USE_ANISOTROPY
float anisotropy;
float alphaT;
vec3 anisotropyT;
vec3 anisotropyB;
#endif
};
vec3 clearcoatSpecularDirect = vec3(0.0);
vec3 clearcoatSpecularIndirect = vec3(0.0);
vec3 sheenSpecularDirect = vec3(0.0);
vec3 sheenSpecularIndirect = vec3(0.0);
vec3 Schlick_to_F0(const in vec3 f, const in float f90, const in float dotVH) {
float x = clamp(1.0 - dotVH, 0.0, 1.0);
float x2 = x * x;
float x5 = clamp(x * x2 * x2, 0.0, 0.9999);
return (f - vec3(f90) * x5) / (1.0 - x5);
}
#ifdef USE_DIFFUSE_ROUGHNESS
const float EON_EPSILON = 1e-7;
float FON_DirectionalAlbedo(const in float mu, const in float roughness, const in float A) {
float muComp = 1.0 - mu;
float gOverPi = muComp * (0.0571085289 + muComp * (0.491881867 + muComp * (- 0.332181442 + muComp * 0.0714429953)));
return A * (1.0 + roughness * gOverPi);
}
vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
vec3 rho = saturate(diffuseColor);
if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
float dotNL = saturate( dot( normal, lightDir ) );
float dotNV = saturate(dot(normal, viewDir));
float s = dot( lightDir, viewDir ) - dotNL * dotNV;
float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
float A = 1.0 / (1.0 + (0.5 - 2.0 / (3.0 * PI)) * roughness);
vec3 singleScatter = rho * RECIPROCAL_PI * A * (1.0 + roughness * sOverT);
float averageAlbedo = A * (1.0 + (2.0 / 3.0 - 28.0 / (15.0 * PI)) * roughness);
float albedoV = FON_DirectionalAlbedo(dotNV, roughness, A);
float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
vec3 rhoMultiScatter = rho * rho * averageAlbedo / max(vec3(EON_EPSILON), vec3(1.0) - rho * (1.0 - averageAlbedo));
vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
* max(EON_EPSILON, 1.0 - albedoV)
* max(EON_EPSILON, 1.0 - albedoL)
/ max(EON_EPSILON, 1.0 - averageAlbedo);
return singleScatter + multiScatter;
}
vec3 EON_DirectionalAlbedo(const in vec3 diffuseColor, const in float roughness, const in float dotNV) {
vec3 rho = saturate(diffuseColor);
if (roughness <= EON_EPSILON) return rho;
float A = 1.0 / (1.0 + (0.5 - 2.0 / (3.0 * PI)) * roughness);
float directionalAlbedo = FON_DirectionalAlbedo(dotNV, roughness, A);
float averageAlbedo = A * (1.0 + (2.0 / 3.0 - 28.0 / (15.0 * PI)) * roughness);
vec3 rhoMultiScatter = rho * rho * averageAlbedo / max(vec3(EON_EPSILON), vec3(1.0) - rho * (1.0 - averageAlbedo));
return rho * directionalAlbedo + rhoMultiScatter * (1.0 - directionalAlbedo);
}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
float a2 = pow2(alpha);
float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
return 0.5 / max(gv + gl, EPSILON);
}
float D_GGX(const in float alpha, const in float dotNH) {
float a2 = pow2(alpha);
float denom = pow2(dotNH) * (a2 - 1.0) + 1.0;
return RECIPROCAL_PI * a2 / pow2(denom);
}
#ifdef USE_ANISOTROPY
float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
return 0.5 / max(gv + gl, EPSILON);
}
float D_GGX_Anisotropic(const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH) {
float a2 = alphaT * alphaB;
highp vec3 v = vec3(alphaB * dotTH, alphaT * dotBH, a2 * dotNH);
highp float v2 = dot(v, v);
float w2 = a2 / v2;
return RECIPROCAL_PI * a2 * pow2 (w2);
}
#endif
#ifdef USE_CLEARCOAT
vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
vec3 f0 = material.clearcoatF0;
float f90 = material.clearcoatF90;
float roughness = max(material.clearcoatRoughness, 0.045);
float alpha = pow2(roughness);
vec3 halfDir = normalize(lightDir + viewDir);
float dotNL = saturate( dot( normal, lightDir ) );
float dotNV = saturate(dot(normal, viewDir));
float dotNH = saturate(dot(normal, halfDir));
float dotVH = saturate(dot(viewDir, halfDir));
vec3 F = F_Schlick(f0, f90, dotVH);
float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
float D = D_GGX(alpha, dotNH);
return F * (V * D);
}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
vec3 f0 = material.specularColorBlended;
float f90 = material.specularF90;
float roughness = max(material.roughness, 0.045);
float alpha = pow2(roughness);
vec3 halfDir = normalize(lightDir + viewDir);
float dotNL = saturate( dot( normal, lightDir ) );
float dotNV = saturate(dot(normal, viewDir));
float dotNH = saturate(dot(normal, halfDir));
float dotVH = saturate(dot(viewDir, halfDir));
vec3 F = F_Schlick(f0, f90, dotVH);
#ifdef USE_IRIDESCENCE
F = mix(F, material.iridescenceFresnel, material.iridescence);
#endif
#ifdef USE_ANISOTROPY
float dotTL = dot(material.anisotropyT, lightDir);
float dotTV = dot(material.anisotropyT, viewDir);
float dotTH = dot(material.anisotropyT, halfDir);
float dotBL = dot(material.anisotropyB, lightDir);
float dotBV = dot(material.anisotropyB, viewDir);
float dotBH = dot(material.anisotropyB, halfDir);
float alphaT = max(material.alphaT, alpha);
float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
float D = D_GGX_Anisotropic(alphaT, alpha, dotNH, dotTH, dotBH);
#else
float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
float D = D_GGX(alpha, dotNH);
#endif
return F * (V * D);
}
vec2 LTC_Uv(const in vec3 N, const in vec3 V, const in float roughness) {
const float LUT_SIZE = 64.0;
const float LUT_SCALE = (LUT_SIZE - 1.0) / LUT_SIZE;
const float LUT_BIAS = 0.5 / LUT_SIZE;
float dotNV = saturate(dot(N, V));
vec2 uv = vec2(roughness, sqrt(1.0 - dotNV));
uv = uv * LUT_SCALE + LUT_BIAS;
return uv;
}
float LTC_ClippedSphereFormFactor(const in vec3 f) {
float l = length(f);
return max((l * l + f.z) / (l + 1.0), 0.0);
}
vec3 LTC_EdgeVectorFormFactor(const in vec3 v1, const in vec3 v2) {
float x = dot(v1, v2);
float y = abs(x);
float a = 0.8543985 + (0.4965155 + 0.0145206 * y) * y;
float b = 3.4175940 + (4.1616724 + y) * y;
float v = a / b;
float theta_sintheta = (x > 0.0) ? v : 0.5 * inversesqrt(max(1.0 - x * x, 1e-7)) - v;
return cross(v1, v2) * theta_sintheta;
}
vec3 LTC_Evaluate(const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ]) {
vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
vec3 lightNormal = cross(v1, v2);
if(dot(lightNormal, P - rectCoords[ 0 ]) < 0.0) return vec3(0.0);
vec3 T1, T2;
T1 = normalize(V - N * dot(V, N));
T2 = - cross(N, T1);
mat3 mat = mInv * transpose(mat3(T1, T2, N));
vec3 coords[ 4 ];
coords[ 0 ] = mat * (rectCoords[ 0 ] - P);
coords[ 1 ] = mat * (rectCoords[ 1 ] - P);
coords[ 2 ] = mat * (rectCoords[ 2 ] - P);
coords[ 3 ] = mat * (rectCoords[ 3 ] - P);
coords[ 0 ] = normalize(coords[ 0 ]);
coords[ 1 ] = normalize(coords[ 1 ]);
coords[ 2 ] = normalize(coords[ 2 ]);
coords[ 3 ] = normalize(coords[ 3 ]);
vec3 vectorFormFactor = vec3(0.0);
vectorFormFactor += LTC_EdgeVectorFormFactor(coords[ 0 ], coords[ 1 ]);
vectorFormFactor += LTC_EdgeVectorFormFactor(coords[ 1 ], coords[ 2 ]);
vectorFormFactor += LTC_EdgeVectorFormFactor(coords[ 2 ], coords[ 3 ]);
vectorFormFactor += LTC_EdgeVectorFormFactor(coords[ 3 ], coords[ 0 ]);
float result = LTC_ClippedSphereFormFactor(vectorFormFactor);
return vec3(result);
}
#if defined(USE_SHEEN)
float D_Charlie(float roughness, float dotNH) {
float alpha = pow2(roughness);
float invAlpha = 1.0 / alpha;
float cos2h = dotNH * dotNH;
float sin2h = max(1.0 - cos2h, 0.0078125);
return (2.0 + invAlpha) * pow(sin2h, invAlpha * 0.5) / (2.0 * PI);
}
float V_Neubelt( float dotNV, float dotNL ) {
return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
vec3 halfDir = normalize(lightDir + viewDir);
float dotNL = saturate( dot( normal, lightDir ) );
float dotNV = saturate(dot(normal, viewDir));
float dotNH = saturate(dot(normal, halfDir));
float D = D_Charlie(sheenRoughness, dotNH);
float V = V_Neubelt( dotNV, dotNL );
return sheenColor * (D * V);
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
float dotNV = saturate(dot(normal, viewDir));
float r2 = roughness * roughness;
float rInv = 1.0 / (roughness + 0.1);
float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
float DG = exp(a * dotNV + b);
return saturate(DG);
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
float dotNV = saturate(dot(normal, viewDir));
vec2 fab = textureLod(dfgLUT, vec2(roughness, dotNV), 0.0).rg;
return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence(const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter) {
#else
void computeMultiscattering(const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter) {
#endif
#ifdef USE_IRIDESCENCE
vec3 Fr = mix(specularColor, iridescenceF0, iridescence);
#else
vec3 Fr = specularColor;
#endif
vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
float Ess = fab.x + fab.y;
float Ems = 1.0 - Ess;
vec3 Favg = Fr + (1.0 - Fr) * 0.047619;	vec3 Fms = FssEss * Favg / (1.0 - Ems * Favg);
singleScatter += FssEss;
multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
vec3 normal = geometryNormal;
vec3 viewDir = geometryViewDir;
vec3 position = geometryPosition;
vec3 lightPos = rectAreaLight.position;
vec3 halfWidth = rectAreaLight.halfWidth;
vec3 halfHeight = rectAreaLight.halfHeight;
vec3 lightColor = rectAreaLight.color;
float roughness = material.roughness;
vec3 rectCoords[ 4 ];
rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
vec2 uv = LTC_Uv(normal, viewDir, roughness);
vec4 t1 = textureLod(ltc_1, uv, 0.0);
vec4 t2 = textureLod(ltc_2, uv, 0.0);
mat3 mInv = mat3(
vec3(t1.x, 0, t1.y),
vec3(    0, 1,    0),
vec3(t1.z, 0, t1.w)
);
vec3 fresnel = (material.specularColorBlended * t2.x + (material.specularF90 - material.specularColorBlended) * t2.y);
reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
#ifdef USE_CLEARCOAT
vec3 Ncc = geometryClearcoatNormal;
vec2 uvClearcoat = LTC_Uv(Ncc, viewDir, material.clearcoatRoughness);
vec4 t1Clearcoat = textureLod(ltc_1, uvClearcoat, 0.0);
vec4 t2Clearcoat = textureLod(ltc_2, uvClearcoat, 0.0);
mat3 mInvClearcoat = mat3(
vec3(t1Clearcoat.x, 0, t1Clearcoat.y),
vec3(             0, 1,             0),
vec3(t1Clearcoat.z, 0, t1Clearcoat.w)
);
vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + (material.clearcoatF90 - material.clearcoatF0) * t2Clearcoat.y;
clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate(Ncc, viewDir, position, mInvClearcoat, rectCoords);
#endif
}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
vec3 irradiance = dotNL * directLight.color;
#ifdef USE_CLEARCOAT
float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
vec3 ccIrradiance = dotNLcc * directLight.color;
clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
#endif
#ifdef USE_SHEEN

sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );

float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );

float sheenEnergyComp = 1.0 - max3(material.sheenColor) * max(sheenAlbedoV, sheenAlbedoL);

irradiance *= sheenEnergyComp;

#endif
vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
#ifdef USE_RETROREFLECTION
vec3 retroViewDir = reflect(- geometryViewDir, geometryNormal);
vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
#endif
reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
vec3 halfDir = normalize(directLight.direction + geometryViewDir);
float dotVH = saturate(dot(geometryViewDir, halfDir));
vec3 F = F_Schlick(material.specularColor, material.specularF90, dotVH);
#ifdef USE_RETROREFLECTION
vec3 retroHalfDir = normalize(directLight.direction + retroViewDir);
float dotRetroVH = saturate(dot(retroViewDir, retroHalfDir));
vec3 retroF = F_Schlick(material.specularColor, material.specularF90, dotRetroVH);
F = mix(F, retroF, saturate(material.retroreflectivity));
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
#else
vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
#endif
reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
vec3 singleScattering = vec3(0.0);
vec3 multiScattering = vec3(0.0);
#ifdef USE_IRIDESCENCE
computeMultiscatteringIridescence(material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering);
#else
computeMultiscattering(material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering);
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
float dotNV = saturate(dot(geometryNormal, geometryViewDir));
vec3 diffuseAlbedo = EON_DirectionalAlbedo(material.diffuseColor, material.diffuseRoughness, dotNV) * (1.0 - material.metalness);
vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * (1.0 - singleScattering - multiScattering);
#else
vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
#endif
#ifdef USE_SHEEN
float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
float sheenEnergyComp = 1.0 - max3(material.sheenColor) * sheenAlbedo;
diffuse *= sheenEnergyComp;
#endif
reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
#endif
vec3 singleScatteringDielectric = vec3(0.0);
vec3 multiScatteringDielectric = vec3(0.0);
vec3 singleScatteringMetallic = vec3(0.0);
vec3 multiScatteringMetallic = vec3(0.0);
#ifdef USE_IRIDESCENCE
computeMultiscatteringIridescence(material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric);
computeMultiscatteringIridescence(material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic);
#else
computeMultiscattering(material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric);
computeMultiscattering(material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic);
#endif
vec3 singleScattering = mix(singleScatteringDielectric, singleScatteringMetallic, material.metalness);
vec3 multiScattering = mix(multiScatteringDielectric, multiScatteringMetallic, material.metalness);
vec3 indirectSpecular = radiance * (singleScattering + multiScattering);
#ifdef USE_SHEEN
float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
float sheenEnergyComp = 1.0 - max3(material.sheenColor) * sheenAlbedo;
indirectSpecular *= sheenEnergyComp;
#endif
reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion(const in float dotNV, const in float ambientOcclusion, const in float roughness) {
return saturate(pow(dotNV + ambientOcclusion, exp2(- 16.0 * roughness - 1.0)) - 1.0 + ambientOcclusion);
}
vec3 computeMultiBounceOcclusion(const in float visibility, const in vec3 albedo) {
vec3 a = 2.0404 * albedo - 0.3324;
vec3 b = - 4.7951 * albedo + 0.6417;
vec3 c = 2.7552 * albedo + 0.6903;
return max(vec3(visibility), ((visibility * a + b) * visibility + c) * visibility);
}`,Am=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = (isOrthographic) ? vec3(0, 0, 1) : normalize(vViewPosition);
vec3 geometryClearcoatNormal = vec3(0.0);
#ifdef USE_CLEARCOAT
geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
float dotNVi = saturate(dot(normal, geometryViewDir));
if (material.iridescenceThickness == 0.0) {
material.iridescence = 0.0;
} else {
material.iridescence = saturate(material.iridescence);
}
if (material.iridescence > 0.0) {
vec3 iridescenceFresnelDielectric = evalIridescence(1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor);
vec3 iridescenceFresnelMetallic = evalIridescence(1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor);
material.iridescenceFresnel = mix(iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness);
material.iridescenceF0Dielectric = Schlick_to_F0(iridescenceFresnelDielectric, 1.0, dotNVi);
material.iridescenceF0Metallic = Schlick_to_F0(iridescenceFresnelMetallic, 1.0, dotNVi);
}
#endif
#ifdef STANDARD
float dotNVms = saturate(dot(geometryNormal, geometryViewDir));
material.dfg = textureLod(dfgLUT, vec2(material.roughness, dotNVms), 0.0).rg;
#if (NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0)
float EssMs = material.dfg.x + material.dfg.y;
material.multiScatteringCompensation = 1.0 + material.specularColorBlended * (1.0 / EssMs - 1.0);
#endif
#endif
IncidentLight directLight;
#if (NUM_POINT_LIGHTS > 0) && defined(RE_Direct)
PointLight pointLight;
#if defined(USE_SHADOWMAP) && NUM_POINT_LIGHT_SHADOWS > 0
PointLightShadow pointLightShadow;
#endif
#pragma unroll_loop_start
for (int i = 0; i < NUM_POINT_LIGHTS; i ++) {
pointLight = pointLights[ i ];
getPointLightInfo(pointLight, geometryPosition, directLight);
#if defined(USE_SHADOWMAP) && (UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS) && (defined(SHADOWMAP_TYPE_PCF) || defined(SHADOWMAP_TYPE_BASIC))
pointLightShadow = pointLightShadows[ i ];
directLight.color *= (directLight.visible && receiveShadow) ? getPointShadow(pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar) : 1.0;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if (NUM_SPOT_LIGHTS > 0) && defined(RE_Direct)
SpotLight spotLight;
vec4 spotColor;
vec3 spotLightCoord;
bool inSpotLightMap;
#if defined(USE_SHADOWMAP) && NUM_SPOT_LIGHT_SHADOWS > 0
SpotLightShadow spotLightShadow;
#endif
#pragma unroll_loop_start
for (int i = 0; i < NUM_SPOT_LIGHTS; i ++) {
spotLight = spotLights[ i ];
getSpotLightInfo(spotLight, geometryPosition, directLight);
#if (UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS)
#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
#elif (UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS)
#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
#else
#define SPOT_LIGHT_MAP_INDEX (UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS)
#endif
#if (SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS)
spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
inSpotLightMap = all(lessThan(abs(spotLightCoord * 2. - 1.), vec3(1.0)));
spotColor = texture2D(spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy);
directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
#endif
#undef SPOT_LIGHT_MAP_INDEX
#if defined(USE_SHADOWMAP) && (UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS)
spotLightShadow = spotLightShadows[ i ];
directLight.color *= (directLight.visible && receiveShadow) ? getShadow(spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ]) : 1.0;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if (NUM_SUN_LIGHTS > 0) && defined(RE_Direct)
SunLight sunLight;
#if defined(USE_SHADOWMAP) && NUM_SUN_LIGHT_SHADOWS > 0
SunLightShadow sunLightShadow;
#endif
#pragma unroll_loop_start
for (int i = 0; i < NUM_SUN_LIGHTS; i ++) {
sunLight = sunLights[ i ];
getSunLightInfo(sunLight, directLight);
#if defined(USE_SHADOWMAP) && (UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS)
sunLightShadow = sunLightShadows[ i ];
directLight.color *= (directLight.visible && receiveShadow) ? getSunShadow(sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX) : 1.0;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if (NUM_DIR_LIGHTS > 0) && defined(RE_Direct)
DirectionalLight directionalLight;
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
DirectionalLightShadow directionalLightShadow;
#endif
#pragma unroll_loop_start
for (int i = 0; i < NUM_DIR_LIGHTS; i ++) {
directionalLight = directionalLights[ i ];
getDirectionalLightInfo(directionalLight, directLight);
#if defined(USE_SHADOWMAP) && (UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS)
directionalLightShadow = directionalLightShadows[ i ];
directLight.color *= (directLight.visible && receiveShadow) ? getShadow(directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ]) : 1.0;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if (NUM_RECT_AREA_LIGHTS > 0) && defined(RE_Direct_RectArea)
RectAreaLight rectAreaLight;
#pragma unroll_loop_start
for (int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++) {
rectAreaLight = rectAreaLights[ i ];
RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if defined(RE_IndirectDiffuse)
vec3 irradiance = getAmbientLightIrradiance(ambientLightColor);
#if (NUM_HEMI_LIGHTS > 0)
#pragma unroll_loop_start
for (int i = 0; i < NUM_HEMI_LIGHTS; i ++) {
irradiance += getHemisphereLightIrradiance(hemisphereLights[ i ], geometryNormal);
}
#pragma unroll_loop_end
#endif
#if NUM_LIGHT_PROBE_GRIDS > 0
vec3 probeWorldPos = ((vec4(geometryPosition, 1.0) - viewMatrix[ 3 ]) * viewMatrix).xyz;
vec3 probeWorldNormal = transformNormalByInverseViewMatrix(geometryNormal, viewMatrix);
int probeGrid = - 1;
#pragma unroll_loop_start
for (int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++) {
if (isInsideLightProbeGrid(probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ])) probeGrid = UNROLLED_LOOP_INDEX;
}
#pragma unroll_loop_end
#pragma unroll_loop_start
for (int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++) {
if (probeGrid == UNROLLED_LOOP_INDEX) irradiance += getLightProbeGridIrradiance(probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal) * probesIntensity[ i ];
}
#pragma unroll_loop_end
#endif
#endif
#if defined(RE_IndirectSpecular)
#ifdef USE_ANISOTROPY
vec3 radianceNormal = getAnisotropyBentNormal(geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy);
#else
vec3 radianceNormal = geometryNormal;
#endif
vec3 radiance = getIndirectLightRadiance(reflect(- geometryViewDir, radianceNormal), radianceNormal, material.roughness);
#ifdef USE_RETROREFLECTION
radiance = mix(radiance, getIndirectLightRadiance(geometryViewDir, radianceNormal, material.roughness), saturate(material.retroreflectivity));
#endif
vec3 clearcoatRadiance = vec3(0.0);
#ifdef USE_CLEARCOAT
clearcoatRadiance += getIndirectLightRadiance(reflect(- geometryViewDir, geometryClearcoatNormal), geometryClearcoatNormal, material.clearcoatRoughness);
#endif
#endif`,Em=`#if defined(RE_IndirectDiffuse)
#ifdef USE_LIGHTMAP
vec4 lightMapTexel = texture2D(lightMap, vLightMapUv);
vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
irradiance += lightMapIrradiance;
#endif
#if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_PMREM)
#if defined(STANDARD) || defined(LAMBERT) || defined(PHONG)
irradiance += getIBLIrradiance(geometryNormal);
#endif
#endif
#endif
#if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
#ifdef USE_ANISOTROPY
vec3 iblRadiance = getIBLAnisotropyRadiance(geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy);
#else
vec3 iblRadiance = getIBLRadiance(geometryViewDir, geometryNormal, material.roughness);
#endif
#ifdef USE_RETROREFLECTION
#ifdef USE_ANISOTROPY
vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance(geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy);
#else
vec3 retroIBLRadiance = getIBLRetroRadiance(geometryViewDir, geometryNormal, material.roughness);
#endif
iblRadiance = mix(iblRadiance, retroIBLRadiance, saturate(material.retroreflectivity));
#endif
radiance += iblRadiance;
#ifdef USE_CLEARCOAT
clearcoatRadiance += getIBLRadiance(geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness);
#endif
#endif`,Rm=`#if defined(RE_IndirectDiffuse)
RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined(RE_IndirectSpecular)
RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Cm=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid(vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution) {
vec3 spacing = (probesMax - probesMin) / probesResolution;
vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step(1.5, probesResolution);
vec3 margin = spacing * 0.01;
return all(greaterThanEqual(samplePos, probesMin - margin)) && all(lessThanEqual(samplePos, probesMax + margin));
}
vec3 getLightProbeGridIrradiance(highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal) {
vec3 res = probesResolution;
vec3 gridRange = probesMax - probesMin;
vec3 probeSpacing = gridRange / res;
vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
vec3 uvw = clamp((samplePos - probesMin) / gridRange, 0.5 / res, 1.0 - 0.5 / res);
float nz          = res.z;
float paddedSlices = nz + 2.0;
float atlasDepth  = 7.0 * paddedSlices;
float uvZBase     = uvw.z * nz + 1.0;
vec4 s0 = textureLod(probesSH, vec3(uvw.xy, (uvZBase                       ) / atlasDepth), 0.0);
vec4 s1 = textureLod(probesSH, vec3(uvw.xy, (uvZBase +       paddedSlices   ) / atlasDepth), 0.0);
vec4 s2 = textureLod(probesSH, vec3(uvw.xy, (uvZBase + 2.0 * paddedSlices   ) / atlasDepth), 0.0);
vec4 s3 = textureLod(probesSH, vec3(uvw.xy, (uvZBase + 3.0 * paddedSlices   ) / atlasDepth), 0.0);
vec4 s4 = textureLod(probesSH, vec3(uvw.xy, (uvZBase + 4.0 * paddedSlices   ) / atlasDepth), 0.0);
vec4 s5 = textureLod(probesSH, vec3(uvw.xy, (uvZBase + 5.0 * paddedSlices   ) / atlasDepth), 0.0);
vec4 s6 = textureLod(probesSH, vec3(uvw.xy, (uvZBase + 6.0 * paddedSlices   ) / atlasDepth), 0.0);
vec3 c0 = s0.xyz;
vec3 c1 = vec3(s0.w, s1.xy);
vec3 c2 = vec3(s1.zw, s2.x);
vec3 c3 = s2.yzw;
vec3 c4 = s3.xyz;
vec3 c5 = vec3(s3.w, s4.xy);
vec3 c6 = vec3(s4.zw, s5.x);
vec3 c7 = s5.yzw;
vec3 c8 = s6.xyz;
float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
vec3 result = c0 * 0.886227;
result += c1 * 2.0 * 0.511664 * y;
result += c2 * 2.0 * 0.511664 * z;
result += c3 * 2.0 * 0.511664 * x;
result += c4 * 2.0 * 0.429043 * x * y;
result += c5 * 2.0 * 0.429043 * y * z;
result += c6 * (0.743125 * z * z - 0.247708);
result += c7 * 2.0 * 0.429043 * x * z;
result += c8 * 0.429043 * (x * x - y * y);
return max(result, vec3(0.0));
}
#endif`,Im=`#if defined(USE_LOGARITHMIC_DEPTH_BUFFER)
gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2(vFragDepth) * logDepthBufFC * 0.5;
#endif`,Pm=`#if defined(USE_LOGARITHMIC_DEPTH_BUFFER)
uniform float logDepthBufFC;
varying float vFragDepth;
varying float vIsPerspective;
#endif`,Lm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
varying float vFragDepth;
varying float vIsPerspective;
#endif`,Nm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
vFragDepth = 1.0 + gl_Position.w;
vIsPerspective = float(isPerspectiveMatrix(projectionMatrix));
#endif`,Dm=`#ifdef USE_MAP
vec4 sampledDiffuseColor = texture2D(map, vMapUv);
#ifdef DECODE_VIDEO_TEXTURE
sampledDiffuseColor = sRGBTransferEOTF(sampledDiffuseColor);
#endif
diffuseColor *= sampledDiffuseColor;
#endif`,Um=`#ifdef USE_MAP
uniform sampler2D map;
#endif`,Fm=`#if defined(USE_MAP) || defined(USE_ALPHAMAP)
#if defined(USE_POINTS_UV)
vec2 uv = vUv;
#else
vec2 uv = (uvTransform * vec3(gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1)).xy;
#endif
#endif
#ifdef USE_MAP
diffuseColor *= texture2D(map, uv);
#endif
#ifdef USE_ALPHAMAP
diffuseColor.a *= texture2D(alphaMap, uv).g;
#endif`,Om=`#if defined(USE_POINTS_UV)
varying vec2 vUv;
#else
#if defined(USE_MAP) || defined(USE_ALPHAMAP)
uniform mat3 uvTransform;
#endif
#endif
#ifdef USE_MAP
uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
uniform sampler2D alphaMap;
#endif`,Bm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
vec4 texelMetalness = texture2D(metalnessMap, vMetalnessMapUv);
metalnessFactor *= texelMetalness.b;
#endif`,zm=`#ifdef USE_METALNESSMAP
uniform sampler2D metalnessMap;
#endif`,km=`#ifdef USE_INSTANCING_MORPH
float morphTargetInfluences[ MORPHTARGETS_COUNT ];
float morphTargetBaseInfluence = texelFetch(morphTexture, ivec2(0, gl_InstanceID), 0).r;
for (int i = 0; i < MORPHTARGETS_COUNT; i ++) {
morphTargetInfluences[i] =  texelFetch(morphTexture, ivec2(i + 1, gl_InstanceID), 0).r;
}
#endif`,Gm=`#if defined(USE_MORPHCOLORS)
#if defined(USE_COLOR_ALPHA)
vColor *= morphTargetBaseInfluence;
#elif defined(USE_COLOR)
vColor.rgb *= morphTargetBaseInfluence;
#endif
for (int i = 0; i < MORPHTARGETS_COUNT; i ++) {
#if defined(USE_COLOR_ALPHA)
if (morphTargetInfluences[ i ] != 0.0) vColor += getMorph(gl_VertexID, i, 2) * morphTargetInfluences[ i ];
#elif defined(USE_COLOR)
if (morphTargetInfluences[ i ] != 0.0) vColor.rgb += getMorph(gl_VertexID, i, 2).rgb * morphTargetInfluences[ i ];
#endif
}
#endif`,Vm=`#ifdef USE_MORPHNORMALS
objectNormal *= morphTargetBaseInfluence;
for (int i = 0; i < MORPHTARGETS_COUNT; i ++) {
if (morphTargetInfluences[ i ] != 0.0) objectNormal += getMorph(gl_VertexID, i, 1).xyz * morphTargetInfluences[ i ];
}
#endif`,Hm=`#ifdef USE_MORPHTARGETS
#ifndef USE_INSTANCING_MORPH
uniform float morphTargetBaseInfluence;
uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
#endif
uniform sampler2DArray morphTargetsTexture;
uniform ivec2 morphTargetsTextureSize;
vec4 getMorph(const in int vertexIndex, const in int morphTargetIndex, const in int offset) {
int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
int y = texelIndex / morphTargetsTextureSize.x;
int x = texelIndex - y * morphTargetsTextureSize.x;
ivec3 morphUV = ivec3(x, y, morphTargetIndex);
return texelFetch(morphTargetsTexture, morphUV, 0);
}
#endif`,Wm=`#ifdef USE_MORPHTARGETS
transformed *= morphTargetBaseInfluence;
for (int i = 0; i < MORPHTARGETS_COUNT; i ++) {
if (morphTargetInfluences[ i ] != 0.0) transformed += getMorph(gl_VertexID, i, 0).xyz * morphTargetInfluences[ i ];
}
#endif`,Xm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
vec3 fdx = dFdx(vViewPosition);
vec3 fdy = dFdy(vViewPosition);
vec3 normal = normalize(cross(fdx, fdy));
#else
vec3 normal = normalize(vNormal);
#ifdef DOUBLE_SIDED
normal *= faceDirection;
#endif
#endif
#if defined(USE_NORMALMAP_TANGENTSPACE) || defined(USE_CLEARCOAT_NORMALMAP) || defined(USE_ANISOTROPY)
#ifdef USE_TANGENT
mat3 tbn = mat3(normalize(vTangent), normalize(vBitangent), normal);
#else
mat3 tbn = getTangentFrame(- vViewPosition, normal,
#if defined(USE_NORMALMAP)
vNormalMapUv
#elif defined(USE_CLEARCOAT_NORMALMAP)
vClearcoatNormalMapUv
#else
vUv
#endif
);
#endif
#ifdef DOUBLE_SIDED
tbn[0] *= faceDirection;
tbn[1] *= faceDirection;
#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
#ifdef USE_TANGENT
mat3 tbn2 = mat3(normalize(vTangent), normalize(vBitangent), normal);
#else
mat3 tbn2 = getTangentFrame(- vViewPosition, normal, vClearcoatNormalMapUv);
#endif
#ifdef DOUBLE_SIDED
tbn2[0] *= faceDirection;
tbn2[1] *= faceDirection;
#endif
#endif
vec3 nonPerturbedNormal = normal;`,qm=`#ifdef USE_NORMALMAP_OBJECTSPACE
normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
#ifdef FLIP_SIDED
normal = - normal;
#endif
#ifdef DOUBLE_SIDED
normal = normal * faceDirection;
#endif
normal = normalize(normalMatrix * normal);
#elif defined(USE_NORMALMAP_TANGENTSPACE)
vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
#if defined(USE_PACKED_NORMALMAP)
mapN = vec3(mapN.xy, sqrt(saturate(1.0 - dot(mapN.xy, mapN.xy))));
#endif
mapN.xy *= normalScale;
normal = normalize(tbn * mapN);
#elif defined(USE_BUMPMAP)
normal = perturbNormalArb(- vViewPosition, normal, dHdxy_fwd(), faceDirection);
#endif`,Ym=`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,Km=`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,$m=`#ifndef FLAT_SHADED
vNormal = normalize(transformedNormal);
#ifdef USE_TANGENT
vTangent = normalize(transformedTangent);
vBitangent = normalize(cross(vNormal, vTangent) * tangent.w);
#ifdef FLIP_SIDED
vBitangent = - vBitangent;
#endif
#endif
#endif`,Zm=`#ifdef USE_NORMALMAP
uniform sampler2D normalMap;
uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
uniform mat3 normalMatrix;
#endif
#if ! defined (USE_TANGENT) && (defined (USE_NORMALMAP_TANGENTSPACE) || defined (USE_CLEARCOAT_NORMALMAP) || defined(USE_ANISOTROPY))
mat3 getTangentFrame(vec3 eye_pos, vec3 surf_norm, vec2 uv) {
vec3 q0 = dFdx(eye_pos.xyz);
vec3 q1 = dFdy(eye_pos.xyz);
vec2 st0 = dFdx(uv.st);
vec2 st1 = dFdy(uv.st);
vec3 N = surf_norm;
vec3 q1perp = cross(q1, N);
vec3 q0perp = cross(N, q0);
vec3 T = q1perp * st0.x + q0perp * st1.x;
vec3 B = q1perp * st0.y + q0perp * st1.y;
float det = max(dot(T, T), dot(B, B));
float scale = (det == 0.0) ? 0.0 : inversesqrt(det);
return mat3(T * scale, B * scale, N);
}
#endif`,Jm=`#ifdef USE_CLEARCOAT
vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,jm=`#ifdef USE_CLEARCOAT_NORMALMAP
vec3 clearcoatMapN = texture2D(clearcoatNormalMap, vClearcoatNormalMapUv).xyz * 2.0 - 1.0;
clearcoatMapN.xy *= clearcoatNormalScale;
clearcoatNormal = normalize(tbn2 * clearcoatMapN);
#endif`,Qm=`#ifdef USE_CLEARCOATMAP
uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
uniform sampler2D clearcoatNormalMap;
uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
uniform sampler2D clearcoatRoughnessMap;
#endif`,eg=`#ifdef USE_IRIDESCENCEMAP
uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
uniform sampler2D iridescenceThicknessMap;
#endif`,tg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4(outgoingLight, diffuseColor.a);`,ng=`vec3 packNormalToRGB(const in vec3 normal) {
return normalize(normal) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal(const in vec3 rgb) {
return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4(1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0);
const vec2 UnpackFactors2 = vec2(UnpackDownscale, 1.0 / PackFactors.g);
const vec3 UnpackFactors3 = vec3(UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b);
const vec4 UnpackFactors4 = vec4(UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a);
vec4 packDepthToRGBA(const in float v) {
if(v <= 0.0)
return vec4(0., 0., 0., 0.);
if(v >= 1.0)
return vec4(1., 1., 1., 1.);
float vuf;
float af = modf(v * PackFactors.a, vuf);
float bf = modf(vuf * ShiftRight8, vuf);
float gf = modf(vuf * ShiftRight8, vuf);
return vec4(vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af);
}
vec3 packDepthToRGB(const in float v) {
if(v <= 0.0)
return vec3(0., 0., 0.);
if(v >= 1.0)
return vec3(1., 1., 1.);
float vuf;
float bf = modf(v * PackFactors.b, vuf);
float gf = modf(vuf * ShiftRight8, vuf);
return vec3(vuf * Inv255, gf * PackUpscale, bf);
}
vec2 packDepthToRG(const in float v) {
if(v <= 0.0)
return vec2(0., 0.);
if(v >= 1.0)
return vec2(1., 1.);
float vuf;
float gf = modf(v * 256., vuf);
return vec2(vuf * Inv255, gf);
}
float unpackRGBAToDepth(const in vec4 v) {
return dot(v, UnpackFactors4);
}
float unpackRGBToDepth(const in vec3 v) {
return dot(v, UnpackFactors3);
}
float unpackRGToDepth(const in vec2 v) {
return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA(const in vec2 v) {
vec4 r = vec4(v.x, fract(v.x * 255.0), v.y, fract(v.y * 255.0));
return vec4(r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w);
}
vec2 unpackRGBATo2Half(const in vec4 v) {
return vec2(v.x + (v.y / 255.0), v.z + (v.w / 255.0));
}
float viewZToOrthographicDepth(const in float viewZ, const in float near, const in float far) {
return (viewZ + near) / (near - far);
}
float orthographicDepthToViewZ(const in float depth, const in float near, const in float far) {
#ifdef USE_REVERSED_DEPTH_BUFFER

return depth * (far - near) - far;
#else
return depth * (near - far) - near;
#endif
}
float viewZToPerspectiveDepth(const in float viewZ, const in float near, const in float far) {
return ((near + viewZ) * far) / ((far - near) * viewZ);
}
float perspectiveDepthToViewZ(const in float depth, const in float near, const in float far) {

#ifdef USE_REVERSED_DEPTH_BUFFER
return (near * far) / ((near - far) * depth - near);
#else
return (near * far) / ((far - near) * depth - far);
#endif
}`,ig=`#ifdef PREMULTIPLIED_ALPHA
gl_FragColor.rgb *= gl_FragColor.a;
#endif`,sg=`vec4 mvPosition = vec4(transformed, 1.0);
#ifdef USE_BATCHING
mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,rg=`#ifdef DITHERING
gl_FragColor.rgb = dithering(gl_FragColor.rgb);
#endif`,ag=`#ifdef DITHERING
vec3 dithering(vec3 color) {
float grid_position = rand(gl_FragCoord.xy);
vec3 dither_shift_RGB = vec3(0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0);
dither_shift_RGB = mix(2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position);
return color + dither_shift_RGB;
}
#endif`,og=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
vec4 texelRoughness = texture2D(roughnessMap, vRoughnessMapUv);
roughnessFactor *= texelRoughness.g;
#endif`,lg=`#ifdef USE_ROUGHNESSMAP
uniform sampler2D roughnessMap;
#endif`,cg=`#if NUM_SPOT_LIGHT_COORDS > 0
varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
#if NUM_SUN_LIGHT_SHADOWS > 0
#define SUN_LIGHT_CASCADES 2
#if defined(SHADOWMAP_TYPE_PCF)
uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
#else
uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
#endif
uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
varying vec4 vSunShadowWorldPosition;
varying vec3 vSunShadowWorldNormal;
struct SunLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
#endif
#if NUM_DIR_LIGHT_SHADOWS > 0
#if defined(SHADOWMAP_TYPE_PCF)
uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
#else
uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
#endif
varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
struct DirectionalLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
#endif
#if NUM_SPOT_LIGHT_SHADOWS > 0
#if defined(SHADOWMAP_TYPE_PCF)
uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
#else
uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
#endif
struct SpotLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
#if defined(SHADOWMAP_TYPE_PCF)
uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
#elif defined(SHADOWMAP_TYPE_BASIC)
uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
#endif
varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
struct PointLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
float shadowCameraNear;
float shadowCameraFar;
};
uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
#endif
#if defined(SHADOWMAP_TYPE_PCF)
float interleavedGradientNoise(vec2 position) {
return fract(52.9829189 * fract(dot(position, vec2(0.06711056, 0.00583715))));
}
vec2 vogelDiskSample(int sampleIndex, int samplesCount, float phi) {
const float goldenAngle = 2.399963229728653;
float r = sqrt((float(sampleIndex) + 0.5) / float(samplesCount));
float theta = float(sampleIndex) * goldenAngle + phi;
return vec2(cos(theta), sin(theta)) * r;
}
#endif
#if defined(SHADOWMAP_TYPE_PCF)
float getShadow(sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord) {
float shadow = 1.0;
shadowCoord.xyz /= shadowCoord.w;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadowCoord.z -= shadowBias;
#else
shadowCoord.z += shadowBias;
#endif
bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
if (frustumTest) {
vec2 texelSize = vec2(1.0) / shadowMapSize;
vec2 radius = shadowRadius * texelSize;
float phi = interleavedGradientNoise(gl_FragCoord.xy) * PI2;
shadow = (
texture(shadowMap, vec3(shadowCoord.xy + vogelDiskSample(0, 5, phi) * radius, shadowCoord.z)) +
texture(shadowMap, vec3(shadowCoord.xy + vogelDiskSample(1, 5, phi) * radius, shadowCoord.z)) +
texture(shadowMap, vec3(shadowCoord.xy + vogelDiskSample(2, 5, phi) * radius, shadowCoord.z)) +
texture(shadowMap, vec3(shadowCoord.xy + vogelDiskSample(3, 5, phi) * radius, shadowCoord.z)) +
texture(shadowMap, vec3(shadowCoord.xy + vogelDiskSample(4, 5, phi) * radius, shadowCoord.z))
) * 0.2;
}
return mix(1.0, shadow, shadowIntensity);
}
#elif defined(SHADOWMAP_TYPE_VSM)
float getShadow(sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord) {
float shadow = 1.0;
shadowCoord.xyz /= shadowCoord.w;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadowCoord.z -= shadowBias;
#else
shadowCoord.z += shadowBias;
#endif
bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
if (frustumTest) {
vec2 distribution = textureLod(shadowMap, shadowCoord.xy, 0.0).rg;
float mean = distribution.x;
float variance = distribution.y * distribution.y;
#ifdef USE_REVERSED_DEPTH_BUFFER
float hard_shadow = step(mean, shadowCoord.z);
#else
float hard_shadow = step(shadowCoord.z, mean);
#endif

if (hard_shadow == 1.0) {
shadow = 1.0;
} else {
variance = max(variance, 0.0000001);
float d = shadowCoord.z - mean;
float p_max = variance / (variance + d * d);
p_max = clamp((p_max - 0.3) / 0.65, 0.0, 1.0);
shadow = max(hard_shadow, p_max);
}
}
return mix(1.0, shadow, shadowIntensity);
}
#else
float getShadow(sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord) {
float shadow = 1.0;
shadowCoord.xyz /= shadowCoord.w;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadowCoord.z -= shadowBias;
#else
shadowCoord.z += shadowBias;
#endif
bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
if (frustumTest) {
float depth = textureLod(shadowMap, shadowCoord.xy, 0.0).r;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadow = step(depth, shadowCoord.z);
#else
shadow = step(shadowCoord.z, depth);
#endif
}
return mix(1.0, shadow, shadowIntensity);
}
#endif
#if NUM_SUN_LIGHT_SHADOWS > 0
float getSunShadow(
#if defined(SHADOWMAP_TYPE_PCF)
sampler2DShadow shadowMap,
#else
sampler2D shadowMap,
#endif
SunLightShadow sunLightShadow,
int shadowIndex
) {
vec4 shadowWorldPosition = vec4(vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0);
float viewDepth = vSunShadowWorldPosition.w;
int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
float shadow = 1.0;
for (int i = SUN_LIGHT_CASCADES - 1; i >= 0; i --) {
vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
if (viewDepth >= cascade.x && viewDepth < cascade.y) {
float cascadeShadow = getShadow(
shadowMap,
sunLightShadow.shadowMapSize,
sunLightShadow.shadowIntensity,
sunLightShadow.shadowBias,
sunLightShadow.shadowRadius,
sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
);
shadow = mix(cascadeShadow, shadow, smoothstep(cascade.z, cascade.y, viewDepth));
}
}
return shadow;
}
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
#if defined(SHADOWMAP_TYPE_PCF)
float getPointShadow(samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar) {
float shadow = 1.0;
vec3 lightToPosition = shadowCoord.xyz;
vec3 bd3D = normalize(lightToPosition);
vec3 absVec = abs(lightToPosition);
float viewSpaceZ = max(max(absVec.x, absVec.y), absVec.z);
if (viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0) {
float lightDistance = length(lightToPosition);
float depthRange = shadowCameraFar - shadowCameraNear;
#ifdef USE_REVERSED_DEPTH_BUFFER
float depthA = - shadowCameraNear / depthRange - shadowBias;
float depthB = shadowCameraNear * shadowCameraFar / (depthRange * lightDistance);
#else
float depthA = shadowCameraFar / depthRange + shadowBias;
float depthB = - shadowCameraNear * shadowCameraFar / (depthRange * lightDistance);
#endif
float texelSize = shadowRadius / shadowMapSize.x;
vec3 absDir = abs(bd3D);
vec3 tangent = absDir.x > absDir.z ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
tangent = normalize(cross(bd3D, tangent));
vec3 bitangent = cross(bd3D, tangent);
float phi = interleavedGradientNoise(gl_FragCoord.xy) * PI2;
shadow = 0.0;
for (int i = 0; i < 5; i ++) {
vec2 offset = vogelDiskSample(i, 5, phi);
vec3 direction = bd3D + (tangent * offset.x + bitangent * offset.y) * texelSize;
vec3 absDirection = abs(direction);
float dp = depthA + depthB / max(max(absDirection.x, absDirection.y), absDirection.z);
shadow += texture(shadowMap, vec4(direction, dp));
}
shadow *= 0.2;
}
return mix(1.0, shadow, shadowIntensity);
}
#elif defined(SHADOWMAP_TYPE_BASIC)
float getPointShadow(samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar) {
float shadow = 1.0;
vec3 lightToPosition = shadowCoord.xyz;
vec3 absVec = abs(lightToPosition);
float viewSpaceZ = max(max(absVec.x, absVec.y), absVec.z);
if (viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0) {
float dp = (shadowCameraFar * (viewSpaceZ - shadowCameraNear)) / (viewSpaceZ * (shadowCameraFar - shadowCameraNear));
dp += shadowBias;
vec3 bd3D = normalize(lightToPosition);
float depth = textureLod(shadowMap, bd3D, 0.0).r;
#ifdef USE_REVERSED_DEPTH_BUFFER
depth = 1.0 - depth;
#endif
shadow = step(dp, depth);
}
return mix(1.0, shadow, shadowIntensity);
}
#endif
#endif
#endif`,ug=`#if NUM_SPOT_LIGHT_COORDS > 0
uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
#if NUM_SUN_LIGHT_SHADOWS > 0
varying vec4 vSunShadowWorldPosition;
varying vec3 vSunShadowWorldNormal;
#endif
#if NUM_DIR_LIGHT_SHADOWS > 0
uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
struct DirectionalLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
#endif
#if NUM_SPOT_LIGHT_SHADOWS > 0
struct SpotLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
struct PointLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
float shadowCameraNear;
float shadowCameraFar;
};
uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
#endif
#endif`,hg=`#if (defined(USE_SHADOWMAP) && (NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0)) || (NUM_SPOT_LIGHT_COORDS > 0)
#ifdef HAS_NORMAL
vec3 shadowWorldNormal = transformNormalByInverseViewMatrix(transformedNormal, viewMatrix);
#else
vec3 shadowWorldNormal = vec3(0.0);
#endif
vec4 shadowWorldPosition;
#endif
#if defined(USE_SHADOWMAP)
#if NUM_SUN_LIGHT_SHADOWS > 0
vSunShadowWorldPosition = vec4(worldPosition.xyz, - mvPosition.z);
vSunShadowWorldNormal = shadowWorldNormal;
#endif
#if NUM_DIR_LIGHT_SHADOWS > 0
#pragma unroll_loop_start
for (int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++) {
shadowWorldPosition = worldPosition + vec4(shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0);
vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
}
#pragma unroll_loop_end
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
#pragma unroll_loop_start
for (int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++) {
shadowWorldPosition = worldPosition + vec4(shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0);
vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
}
#pragma unroll_loop_end
#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
#pragma unroll_loop_start
for (int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++) {
shadowWorldPosition = worldPosition;
#if (defined(USE_SHADOWMAP) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS)
shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
#endif
vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
}
#pragma unroll_loop_end
#endif`,dg=`float getShadowMask() {
float shadow = 1.0;
#ifdef USE_SHADOWMAP
#if NUM_SUN_LIGHT_SHADOWS > 0
SunLightShadow sunLight;
#pragma unroll_loop_start
for (int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++) {
sunLight = sunLightShadows[ i ];
shadow *= receiveShadow ? getSunShadow(sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX) : 1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_DIR_LIGHT_SHADOWS > 0
DirectionalLightShadow directionalLight;
#pragma unroll_loop_start
for (int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++) {
directionalLight = directionalLightShadows[ i ];
shadow *= receiveShadow ? getShadow(directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ]) : 1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_SPOT_LIGHT_SHADOWS > 0
SpotLightShadow spotLight;
#pragma unroll_loop_start
for (int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++) {
spotLight = spotLightShadows[ i ];
shadow *= receiveShadow ? getShadow(spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ]) : 1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0 && (defined(SHADOWMAP_TYPE_PCF) || defined(SHADOWMAP_TYPE_BASIC))
PointLightShadow pointLight;
#pragma unroll_loop_start
for (int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++) {
pointLight = pointLightShadows[ i ];
shadow *= receiveShadow ? getPointShadow(pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar) : 1.0;
}
#pragma unroll_loop_end
#endif
#endif
return shadow;
}`,fg=`#ifdef USE_SKINNING
mat4 boneMatX = getBoneMatrix(skinIndex.x);
mat4 boneMatY = getBoneMatrix(skinIndex.y);
mat4 boneMatZ = getBoneMatrix(skinIndex.z);
mat4 boneMatW = getBoneMatrix(skinIndex.w);
#endif`,pg=`#ifdef USE_SKINNING
uniform mat4 bindMatrix;
uniform mat4 bindMatrixInverse;
uniform highp sampler2D boneTexture;
mat4 getBoneMatrix(const in float i) {
int size = textureSize(boneTexture, 0).x;
int j = int(i) * 4;
int x = j % size;
int y = j / size;
vec4 v1 = texelFetch(boneTexture, ivec2(x, y), 0);
vec4 v2 = texelFetch(boneTexture, ivec2(x + 1, y), 0);
vec4 v3 = texelFetch(boneTexture, ivec2(x + 2, y), 0);
vec4 v4 = texelFetch(boneTexture, ivec2(x + 3, y), 0);
return mat4(v1, v2, v3, v4);
}
#endif`,mg=`#ifdef USE_SKINNING
vec4 skinVertex = bindMatrix * vec4(transformed, 1.0);
vec4 skinned = vec4(0.0);
skinned += boneMatX * skinVertex * skinWeight.x;
skinned += boneMatY * skinVertex * skinWeight.y;
skinned += boneMatZ * skinVertex * skinWeight.z;
skinned += boneMatW * skinVertex * skinWeight.w;
transformed = (bindMatrixInverse * skinned).xyz;
#endif`,gg=`#ifdef USE_SKINNING
mat4 skinMatrix = mat4(0.0);
skinMatrix += skinWeight.x * boneMatX;
skinMatrix += skinWeight.y * boneMatY;
skinMatrix += skinWeight.z * boneMatZ;
skinMatrix += skinWeight.w * boneMatW;
skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
objectNormal = vec4(skinMatrix * vec4(objectNormal, 0.0)).xyz;
#ifdef USE_TANGENT
objectTangent = vec4(skinMatrix * vec4(objectTangent, 0.0)).xyz;
#endif
#endif`,_g=`float specularStrength;
#ifdef USE_SPECULARMAP
vec4 texelSpecular = texture2D(specularMap, vSpecularMapUv);
specularStrength = texelSpecular.r;
#else
specularStrength = 1.0;
#endif`,xg=`#ifdef USE_SPECULARMAP
uniform sampler2D specularMap;
#endif`,vg=`#if defined(TONE_MAPPING)
gl_FragColor.rgb = toneMapping(gl_FragColor.rgb);
#endif`,yg=`#ifndef saturate
#define saturate(a) clamp(a, 0.0, 1.0)
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping(vec3 color) {
return saturate(toneMappingExposure * color);
}
vec3 ReinhardToneMapping(vec3 color) {
color *= toneMappingExposure;
return saturate(color / (vec3(1.0) + color));
}
vec3 CineonToneMapping(vec3 color) {
color *= toneMappingExposure;
color = max(vec3(0.0), color - 0.004);
return pow((color * (6.2 * color + 0.5)) / (color * (6.2 * color + 1.7) + 0.06), vec3(2.2));
}
vec3 RRTAndODTFit(vec3 v) {
vec3 a = v * (v + 0.0245786) - 0.000090537;
vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
return a / b;
}
vec3 ACESFilmicToneMapping(vec3 color) {
const mat3 ACESInputMat = mat3(
vec3(0.59719, 0.07600, 0.02840),		vec3(0.35458, 0.90834, 0.13383),
vec3(0.04823, 0.01566, 0.83777)
);
const mat3 ACESOutputMat = mat3(
vec3(  1.60475, -0.10208, -0.00327),		vec3(-0.53108,  1.10813, -0.07276),
vec3(-0.07367, -0.00605,  1.07602)
);
color *= toneMappingExposure / 0.6;
color = ACESInputMat * color;
color = RRTAndODTFit(color);
color = ACESOutputMat * color;
return saturate(color);
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
vec3(1.6605, - 0.1246, - 0.0182),
vec3(- 0.5876, 1.1329, - 0.1006),
vec3(- 0.0728, - 0.0083, 1.1187)
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
vec3(0.6274, 0.0691, 0.0164),
vec3(0.3293, 0.9195, 0.0880),
vec3(0.0433, 0.0113, 0.8956)
);
vec3 agxDefaultContrastApprox(vec3 x) {
vec3 x2 = x * x;
vec3 x4 = x2 * x2;
return + 15.5 * x4 * x2
- 40.14 * x4 * x
+ 31.96 * x4
- 6.868 * x2 * x
+ 0.4298 * x2
+ 0.1191 * x
- 0.00232;
}
vec3 AgXToneMapping(vec3 color) {
const mat3 AgXInsetMatrix = mat3(
vec3(0.856627153315983, 0.137318972929847, 0.11189821299995),
vec3(0.0951212405381588, 0.761241990602591, 0.0767994186031903),
vec3(0.0482516061458583, 0.101439036467562, 0.811302368396859)
);
const mat3 AgXOutsetMatrix = mat3(
vec3(1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826),
vec3(- 0.11060664309660323, 1.157823702216272, - 0.11060664309660294),
vec3(- 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405)
);
const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
color *= toneMappingExposure;
color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
color = AgXInsetMatrix * color;
color = max(color, 1e-10);	color = log2(color);
color = (color - AgxMinEv) / (AgxMaxEv - AgxMinEv);
color = clamp(color, 0.0, 1.0);
color = agxDefaultContrastApprox(color);
color = AgXOutsetMatrix * color;
color = pow(max(vec3(0.0), color), vec3(2.2));
color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
color = clamp(color, 0.0, 1.0);
return color;
}
vec3 NeutralToneMapping(vec3 color) {
const float StartCompression = 0.8 - 0.04;
const float Desaturation = 0.15;
color *= toneMappingExposure;
float x = min(color.r, min(color.g, color.b));
float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
color -= offset;
float peak = max(color.r, max(color.g, color.b));
if (peak < StartCompression) return color;
float d = 1. - StartCompression;
float newPeak = 1. - d * d / (peak + d - StartCompression);
color *= newPeak / peak;
float g = 1. - 1. / (Desaturation * (peak - newPeak) + 1.);
return mix(color, vec3(newPeak), g);
}
vec3 CustomToneMapping(vec3 color) { return color; }`,Mg=`#ifdef USE_TRANSMISSION
material.transmission = transmission;
material.transmissionAlpha = 1.0;
material.thickness = thickness;
material.attenuationDistance = attenuationDistance;
material.attenuationColor = attenuationColor;
#ifdef USE_TRANSMISSIONMAP
material.transmission *= texture2D(transmissionMap, vTransmissionMapUv).r;
#endif
#ifdef USE_THICKNESSMAP
material.thickness *= texture2D(thicknessMap, vThicknessMapUv).g;
#endif
vec3 pos = vWorldPosition;
vec3 v = normalize(cameraPosition - pos);
vec3 n = transformNormalByInverseViewMatrix(normal, viewMatrix);
vec4 transmitted = getIBLVolumeRefraction(
n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
material.attenuationColor, material.attenuationDistance);
material.transmissionAlpha = mix(material.transmissionAlpha, transmitted.a, material.transmission);
totalDiffuse = mix(totalDiffuse, transmitted.rgb, material.transmission);
#endif`,Sg=`#ifdef USE_TRANSMISSION
uniform float transmission;
uniform float thickness;
uniform float attenuationDistance;
uniform vec3 attenuationColor;
#ifdef USE_TRANSMISSIONMAP
uniform sampler2D transmissionMap;
#endif
#ifdef USE_THICKNESSMAP
uniform sampler2D thicknessMap;
#endif
uniform vec2 transmissionSamplerSize;
uniform sampler2D transmissionSamplerMap;
uniform mat4 modelMatrix;
uniform mat4 projectionMatrix;
varying vec3 vWorldPosition;
float w0(float a) {
return (1.0 / 6.0) * (a * (a * (- a + 3.0) - 3.0) + 1.0);
}
float w1(float a) {
return (1.0 / 6.0) * (a *  a * (3.0 * a - 6.0) + 4.0);
}
float w2(float a){
return (1.0 / 6.0) * (a * (a * (- 3.0 * a + 3.0) + 3.0) + 1.0);
}
float w3(float a) {
return (1.0 / 6.0) * (a * a * a);
}
float g0(float a) {
return w0(a) + w1(a);
}
float g1(float a) {
return w2(a) + w3(a);
}
float h0(float a) {
return - 1.0 + w1(a) / (w0(a) + w1(a));
}
float h1(float a) {
return 1.0 + w3(a) / (w2(a) + w3(a));
}
vec4 bicubic(sampler2D tex, vec2 uv, vec4 texelSize, float lod) {
uv = uv * texelSize.zw + 0.5;
vec2 iuv = floor(uv);
vec2 fuv = fract(uv);
float g0x = g0(fuv.x);
float g1x = g1(fuv.x);
float h0x = h0(fuv.x);
float h1x = h1(fuv.x);
float h0y = h0(fuv.y);
float h1y = h1(fuv.y);
vec2 p0 = (vec2(iuv.x + h0x, iuv.y + h0y) - 0.5) * texelSize.xy;
vec2 p1 = (vec2(iuv.x + h1x, iuv.y + h0y) - 0.5) * texelSize.xy;
vec2 p2 = (vec2(iuv.x + h0x, iuv.y + h1y) - 0.5) * texelSize.xy;
vec2 p3 = (vec2(iuv.x + h1x, iuv.y + h1y) - 0.5) * texelSize.xy;
return g0(fuv.y) * (g0x * textureLod(tex, p0, lod) + g1x * textureLod(tex, p1, lod)) +
g1(fuv.y) * (g0x * textureLod(tex, p2, lod) + g1x * textureLod(tex, p3, lod));
}
vec4 textureBicubic(sampler2D sampler, vec2 uv, float lod) {
vec2 fLodSize = vec2(textureSize(sampler, int(lod)));
vec2 cLodSize = vec2(textureSize(sampler, int(lod + 1.0)));
vec2 fLodSizeInv = 1.0 / fLodSize;
vec2 cLodSizeInv = 1.0 / cLodSize;
vec4 fSample = bicubic(sampler, uv, vec4(fLodSizeInv, fLodSize), floor(lod));
vec4 cSample = bicubic(sampler, uv, vec4(cLodSizeInv, cLodSize), ceil(lod));
return mix(fSample, cSample, fract(lod));
}
vec3 getVolumeTransmissionRay(const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix) {
vec3 refractionVector = refract(- v, normalize(n), 1.0 / ior);
vec3 modelScale;
modelScale.x = length(vec3(modelMatrix[ 0 ].xyz));
modelScale.y = length(vec3(modelMatrix[ 1 ].xyz));
modelScale.z = length(vec3(modelMatrix[ 2 ].xyz));
return normalize(refractionVector) * thickness * modelScale;
}
float applyIorToRoughness(const in float roughness, const in float ior) {
return roughness * clamp(ior * 2.0 - 2.0, 0.0, 1.0);
}
vec4 getTransmissionSample(const in vec2 fragCoord, const in float roughness, const in float ior) {
float lod = log2(transmissionSamplerSize.x) * applyIorToRoughness(roughness, ior);
return textureBicubic(transmissionSamplerMap, fragCoord.xy, lod);
}
vec3 volumeAttenuation(const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance) {
if (isinf(attenuationDistance)) {
return vec3(1.0);
} else {
vec3 attenuationCoefficient = -log(attenuationColor) / attenuationDistance;
vec3 transmittance = exp(- attenuationCoefficient * transmissionDistance);			return transmittance;
}
}
vec4 getIBLVolumeRefraction(const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
const in vec3 attenuationColor, const in float attenuationDistance) {
vec4 transmittedLight;
vec3 transmittance;
#ifdef USE_DISPERSION
float halfSpread = (ior - 1.0) * 0.025 * dispersion;
vec3 iors = vec3(ior - halfSpread, ior, ior + halfSpread);
for (int i = 0; i < 3; i ++) {
vec3 transmissionRay = getVolumeTransmissionRay(n, v, thickness, iors[ i ], modelMatrix);
vec3 refractedRayExit = position + transmissionRay;
vec4 ndcPos = projMatrix * viewMatrix * vec4(refractedRayExit, 1.0);
vec2 refractionCoords = ndcPos.xy / ndcPos.w;
refractionCoords += 1.0;
refractionCoords /= 2.0;
vec4 transmissionSample = getTransmissionSample(refractionCoords, roughness, iors[ i ]);
transmittedLight[ i ] = transmissionSample[ i ];
transmittedLight.a += transmissionSample.a;
transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation(length(transmissionRay), attenuationColor, attenuationDistance)[ i ];
}
transmittedLight.a /= 3.0;
#else
vec3 transmissionRay = getVolumeTransmissionRay(n, v, thickness, ior, modelMatrix);
vec3 refractedRayExit = position + transmissionRay;
vec4 ndcPos = projMatrix * viewMatrix * vec4(refractedRayExit, 1.0);
vec2 refractionCoords = ndcPos.xy / ndcPos.w;
refractionCoords += 1.0;
refractionCoords /= 2.0;
transmittedLight = getTransmissionSample(refractionCoords, roughness, ior);
transmittance = diffuseColor * volumeAttenuation(length(transmissionRay), attenuationColor, attenuationDistance);
#endif
vec3 attenuatedColor = transmittance * transmittedLight.rgb;
vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
float transmittanceFactor = (transmittance.r + transmittance.g + transmittance.b) / 3.0;
return vec4((1.0 - F) * attenuatedColor, 1.0 - (1.0 - transmittedLight.a) * transmittanceFactor);
}
#endif`,bg=`#if defined(USE_UV) || defined(USE_ANISOTROPY)
varying vec2 vUv;
#endif
#ifdef USE_MAP
varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
uniform mat3 transmissionMapTransform;
varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
uniform mat3 thicknessMapTransform;
varying vec2 vThicknessMapUv;
#endif`,wg=`#if defined(USE_UV) || defined(USE_ANISOTROPY)
varying vec2 vUv;
#endif
#ifdef USE_MAP
uniform mat3 mapTransform;
varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
uniform mat3 alphaMapTransform;
varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
uniform mat3 lightMapTransform;
varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
uniform mat3 aoMapTransform;
varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
uniform mat3 bumpMapTransform;
varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
uniform mat3 normalMapTransform;
varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
uniform mat3 displacementMapTransform;
varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
uniform mat3 emissiveMapTransform;
varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
uniform mat3 metalnessMapTransform;
varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
uniform mat3 roughnessMapTransform;
varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
uniform mat3 diffuseRoughnessMapTransform;
varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
uniform mat3 anisotropyMapTransform;
varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
uniform mat3 clearcoatMapTransform;
varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
uniform mat3 clearcoatNormalMapTransform;
varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
uniform mat3 clearcoatRoughnessMapTransform;
varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
uniform mat3 sheenColorMapTransform;
varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
uniform mat3 sheenRoughnessMapTransform;
varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
uniform mat3 iridescenceMapTransform;
varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
uniform mat3 iridescenceThicknessMapTransform;
varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
uniform mat3 specularMapTransform;
varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
uniform mat3 specularColorMapTransform;
varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
uniform mat3 specularIntensityMapTransform;
varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
uniform mat3 transmissionMapTransform;
varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
uniform mat3 thicknessMapTransform;
varying vec2 vThicknessMapUv;
#endif`,Tg=`#if defined(USE_UV) || defined(USE_ANISOTROPY)
vUv = vec3(uv, 1).xy;
#endif
#ifdef USE_MAP
vMapUv = (mapTransform * vec3(MAP_UV, 1)).xy;
#endif
#ifdef USE_ALPHAMAP
vAlphaMapUv = (alphaMapTransform * vec3(ALPHAMAP_UV, 1)).xy;
#endif
#ifdef USE_LIGHTMAP
vLightMapUv = (lightMapTransform * vec3(LIGHTMAP_UV, 1)).xy;
#endif
#ifdef USE_AOMAP
vAoMapUv = (aoMapTransform * vec3(AOMAP_UV, 1)).xy;
#endif
#ifdef USE_BUMPMAP
vBumpMapUv = (bumpMapTransform * vec3(BUMPMAP_UV, 1)).xy;
#endif
#ifdef USE_NORMALMAP
vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
vDisplacementMapUv = (displacementMapTransform * vec3(DISPLACEMENTMAP_UV, 1)).xy;
#endif
#ifdef USE_EMISSIVEMAP
vEmissiveMapUv = (emissiveMapTransform * vec3(EMISSIVEMAP_UV, 1)).xy;
#endif
#ifdef USE_METALNESSMAP
vMetalnessMapUv = (metalnessMapTransform * vec3(METALNESSMAP_UV, 1)).xy;
#endif
#ifdef USE_ROUGHNESSMAP
vRoughnessMapUv = (roughnessMapTransform * vec3(ROUGHNESSMAP_UV, 1)).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
vDiffuseRoughnessMapUv = (diffuseRoughnessMapTransform * vec3(DIFFUSE_ROUGHNESSMAP_UV, 1)).xy;
#endif
#ifdef USE_ANISOTROPYMAP
vAnisotropyMapUv = (anisotropyMapTransform * vec3(ANISOTROPYMAP_UV, 1)).xy;
#endif
#ifdef USE_CLEARCOATMAP
vClearcoatMapUv = (clearcoatMapTransform * vec3(CLEARCOATMAP_UV, 1)).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
vClearcoatNormalMapUv = (clearcoatNormalMapTransform * vec3(CLEARCOAT_NORMALMAP_UV, 1)).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
vClearcoatRoughnessMapUv = (clearcoatRoughnessMapTransform * vec3(CLEARCOAT_ROUGHNESSMAP_UV, 1)).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
vIridescenceMapUv = (iridescenceMapTransform * vec3(IRIDESCENCEMAP_UV, 1)).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
vIridescenceThicknessMapUv = (iridescenceThicknessMapTransform * vec3(IRIDESCENCE_THICKNESSMAP_UV, 1)).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
vSheenColorMapUv = (sheenColorMapTransform * vec3(SHEEN_COLORMAP_UV, 1)).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
vSheenRoughnessMapUv = (sheenRoughnessMapTransform * vec3(SHEEN_ROUGHNESSMAP_UV, 1)).xy;
#endif
#ifdef USE_SPECULARMAP
vSpecularMapUv = (specularMapTransform * vec3(SPECULARMAP_UV, 1)).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
vSpecularColorMapUv = (specularColorMapTransform * vec3(SPECULAR_COLORMAP_UV, 1)).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
vSpecularIntensityMapUv = (specularIntensityMapTransform * vec3(SPECULAR_INTENSITYMAP_UV, 1)).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
vTransmissionMapUv = (transmissionMapTransform * vec3(TRANSMISSIONMAP_UV, 1)).xy;
#endif
#ifdef USE_THICKNESSMAP
vThicknessMapUv = (thicknessMapTransform * vec3(THICKNESSMAP_UV, 1)).xy;
#endif`,Ag=`#if defined(USE_ENVMAP) || defined(DISTANCE) || defined (USE_SHADOWMAP) || defined (USE_TRANSMISSION) || NUM_SPOT_LIGHT_COORDS > 0
vec4 worldPosition = vec4(transformed, 1.0);
#ifdef USE_BATCHING
worldPosition = batchingMatrix * worldPosition;
#endif
#ifdef USE_INSTANCING
worldPosition = instanceMatrix * worldPosition;
#endif
worldPosition = modelMatrix * worldPosition;
#endif`,Eg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
vUv = (uvTransform * vec3(uv, 1)).xy;
gl_Position = vec4(position.xy, 1.0, 1.0);
}`,Rg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
vec4 texColor = texture2D(t2D, vUv);
#ifdef DECODE_VIDEO_TEXTURE
texColor = vec4(mix(pow(texColor.rgb * 0.9478672986 + vec3(0.0521327014), vec3(2.4)), texColor.rgb * 0.0773993808, vec3(lessThanEqual(texColor.rgb, vec3(0.04045)))), texColor.w);
#endif
texColor.rgb *= backgroundIntensity;
gl_FragColor = texColor;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,Cg=`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection(position, modelMatrix);
#include <begin_vertex>
#include <project_vertex>
gl_Position.z = gl_Position.w;
}`,Ig=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection(int axis, float side, vec2 uv) {
vec3 d = vec3(2.0 * uv - 1.0, side);
return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred(vec3 direction) {
vec3 a = abs(direction);
int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
vec3 d = direction / max(max(a.x, a.y), a.z);
float side = d[ axis ];
vec2 uv = 0.5 * (axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy) + 0.5;
float size = float(textureSize(envMap, 0).x);
vec2 p = uv * size - 0.5;
vec2 i = floor(p);
vec2 f = p - i;
vec2 s1 = (1.0 + f * (3.0 + f * (3.0 - 2.0 * f))) / 6.0;
vec2 s0 = 1.0 - s1;
vec2 q = 1.0 - f;
vec2 t0 = (i + 0.5 - q * q * q / (6.0 * s0)) / size;
vec2 t1 = (i + 1.5 + f * f * f / (6.0 * s1)) / size;
return mix(
mix(textureCube(envMap, cubeDirection(axis, side, t0)), textureCube(envMap, cubeDirection(axis, side, vec2(t1.x, t0.y))), s1.x),
mix(textureCube(envMap, cubeDirection(axis, side, vec2(t0.x, t1.y))), textureCube(envMap, cubeDirection(axis, side, t1)), s1.x),
s1.y
);
}
#endif
void main() {
#ifdef ENVMAP_TYPE_PMREM
vec4 texColor = textureLod(envMap, backgroundRotation * vWorldDirection, roughnessToMip(backgroundBlurriness));
#else
vec3 direction = backgroundRotation * vWorldDirection;
vec4 texColor;
if (backgroundBlurriness > 0.0) {
texColor = sampleBlurred(direction);
} else {
texColor = textureCube(envMap, direction);
}
#endif
texColor.rgb *= backgroundIntensity;
gl_FragColor = texColor;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,Pg=`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection(position, modelMatrix);
#include <begin_vertex>
#include <project_vertex>
gl_Position.z = gl_Position.w;
}`,Lg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
vec4 texColor = textureCube(tCube, vec3(tFlip * vWorldDirection.x, vWorldDirection.yz));
gl_FragColor = texColor;
gl_FragColor.a *= opacity;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,Ng=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
#include <uv_vertex>
#include <batching_vertex>
#include <skinbase_vertex>
#include <morphinstance_vertex>
#ifdef USE_DISPLACEMENTMAP
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinnormal_vertex>
#endif
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vHighPrecisionZW = gl_Position.zw;
}`,Dg=`#if DEPTH_PACKING == 3200
uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
vec4 diffuseColor = vec4(1.0);
#include <clipping_planes_fragment>
#if DEPTH_PACKING == 3200
diffuseColor.a = opacity;
#endif
#include <map_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <logdepthbuf_fragment>
#ifdef USE_REVERSED_DEPTH_BUFFER
float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
#else
float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
#endif
#if DEPTH_PACKING == 3200
gl_FragColor = vec4(vec3(1.0 - fragCoordZ), opacity);
#elif DEPTH_PACKING == 3201
gl_FragColor = packDepthToRGBA(fragCoordZ);
#elif DEPTH_PACKING == 3202
gl_FragColor = vec4(packDepthToRGB(fragCoordZ), 1.0);
#elif DEPTH_PACKING == 3203
gl_FragColor = vec4(packDepthToRG(fragCoordZ), 0.0, 1.0);
#endif
}`,Ug=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <batching_vertex>
#include <skinbase_vertex>
#include <morphinstance_vertex>
#ifdef USE_DISPLACEMENTMAP
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinnormal_vertex>
#endif
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <worldpos_vertex>
#include <clipping_planes_vertex>
vWorldPosition = worldPosition.xyz;
}`,Fg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4(1.0);
#include <clipping_planes_fragment>
#include <map_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
float dist = length(vWorldPosition - referencePosition);
dist = (dist - nearDistance) / (farDistance - nearDistance);
dist = saturate(dist);
gl_FragColor = vec4(dist, 0.0, 0.0, 1.0);
}`,Og=`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection(position, modelMatrix);
#include <begin_vertex>
#include <project_vertex>
}`,Bg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
vec3 direction = normalize(vWorldDirection);
vec2 sampleUV = equirectUv(direction);
gl_FragColor = texture2D(tEquirect, sampleUV);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,zg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
vLineDistance = scale * lineDistance;
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <fog_vertex>
}`,kg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4(diffuse, opacity);
#include <clipping_planes_fragment>
if (mod(vLineDistance, totalSize) > dashSize) {
discard;
}
vec3 outgoingLight = vec3(0.0);
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
outgoingLight = diffuseColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
}`,Gg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#if defined (USE_ENVMAP) || defined (USE_SKINNING)
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#endif
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <worldpos_vertex>
#include <envmap_vertex>
#include <fog_vertex>
}`,Vg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4(diffuse, opacity);
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <specularmap_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
#ifdef USE_LIGHTMAP
vec4 lightMapTexel = texture2D(lightMap, vLightMapUv);
reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
#else
reflectedLight.indirectDiffuse += vec3( 1.0 );
#endif
#include <aomap_fragment>
reflectedLight.indirectDiffuse *= diffuseColor.rgb;
vec3 outgoingLight = reflectedLight.indirectDiffuse;
#include <envmap_fragment>
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,Hg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition = - mvPosition.xyz;
#include <worldpos_vertex>
#include <envmap_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,Wg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4(diffuse, opacity);
#include <clipping_planes_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
vec3 totalEmissiveRadiance = emissive;
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <specularmap_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#include <emissivemap_fragment>
#include <lights_lambert_fragment>
#include <lights_fragment_begin>
#include <lights_fragment_maps>
#include <lights_fragment_end>
#include <aomap_fragment>
vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
#include <envmap_fragment>
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,Xg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <fog_vertex>
vViewPosition = - mvPosition.xyz;
}`,qg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4(diffuse, opacity);
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
vec3 viewDir = normalize(vViewPosition);
vec3 x = normalize(vec3(viewDir.z, 0.0, - viewDir.x));
vec3 y = cross(viewDir, x);
vec2 uv = vec2(dot(x, normal), dot(y, normal)) * 0.495 + 0.5;
#ifdef USE_MATCAP
vec4 matcapColor = texture2D(matcap, uv);
#else
vec4 matcapColor = vec4(vec3(mix(0.2, 0.8, uv.y)), 1.0);
#endif
vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,Yg=`#define NORMAL
#if defined(FLAT_SHADED) || defined(USE_BUMPMAP) || defined(USE_NORMALMAP_TANGENTSPACE)
varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphinstance_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#if defined(FLAT_SHADED) || defined(USE_BUMPMAP) || defined(USE_NORMALMAP_TANGENTSPACE)
vViewPosition = - mvPosition.xyz;
#endif
}`,Kg=`#define NORMAL
uniform float opacity;
#if defined(FLAT_SHADED) || defined(USE_BUMPMAP) || defined(USE_NORMALMAP_TANGENTSPACE)
varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4(0.0, 0.0, 0.0, opacity);
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
gl_FragColor = vec4(normalize(normal) * 0.5 + 0.5, diffuseColor.a);
#ifdef OPAQUE
gl_FragColor.a = 1.0;
#endif
}`,$g=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphinstance_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition = - mvPosition.xyz;
#include <worldpos_vertex>
#include <envmap_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,Zg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4(diffuse, opacity);
#include <clipping_planes_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
vec3 totalEmissiveRadiance = emissive;
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <specularmap_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#include <emissivemap_fragment>
#include <lights_phong_fragment>
#include <lights_fragment_begin>
#include <lights_fragment_maps>
#include <lights_fragment_end>
#include <aomap_fragment>
vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
#include <envmap_fragment>
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,Jg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition = - mvPosition.xyz;
#include <worldpos_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
#ifdef USE_TRANSMISSION
vWorldPosition = worldPosition.xyz;
#endif
}`,jg=`#define STANDARD
#ifdef PHYSICAL
#define IOR
#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
uniform float ior;
#endif
#ifdef USE_SPECULAR
uniform float specularIntensity;
uniform vec3 specularColor;
#ifdef USE_SPECULAR_COLORMAP
uniform sampler2D specularColorMap;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
uniform sampler2D specularIntensityMap;
#endif
#endif
#ifdef USE_CLEARCOAT
uniform float clearcoat;
uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
uniform float diffuseRoughness;
#ifdef USE_DIFFUSE_ROUGHNESSMAP
uniform sampler2D diffuseRoughnessMap;
#endif
#endif
#ifdef USE_DISPERSION
uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
uniform float iridescence;
uniform float iridescenceIOR;
uniform float iridescenceThicknessMinimum;
uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
uniform vec3 sheenColor;
uniform float sheenRoughness;
#ifdef USE_SHEEN_COLORMAP
uniform sampler2D sheenColorMap;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
uniform sampler2D sheenRoughnessMap;
#endif
#endif
#ifdef USE_ANISOTROPY
uniform vec2 anisotropyVector;
#ifdef USE_ANISOTROPYMAP
uniform sampler2D anisotropyMap;
#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4(diffuse, opacity);
#include <clipping_planes_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
vec3 totalEmissiveRadiance = emissive;
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <roughnessmap_fragment>
#include <metalnessmap_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#include <clearcoat_normal_fragment_begin>
#include <clearcoat_normal_fragment_maps>
#include <emissivemap_fragment>
#include <lights_physical_fragment>
#include <lights_fragment_begin>
#include <lights_fragment_maps>
#include <lights_fragment_end>
#include <aomap_fragment>
vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
#include <transmission_fragment>
vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
#ifdef USE_SHEEN

outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;

#endif
#ifdef USE_CLEARCOAT
float dotNVcc = saturate(dot(geometryClearcoatNormal, geometryViewDir));
vec3 Fcc = F_Schlick(material.clearcoatF0, material.clearcoatF90, dotNVcc);
outgoingLight = outgoingLight * (1.0 - material.clearcoat * Fcc) + (clearcoatSpecularDirect + clearcoatSpecularIndirect) * material.clearcoat;
#endif
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,Qg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition = - mvPosition.xyz;
#include <worldpos_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,e0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4(diffuse, opacity);
#include <clipping_planes_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
vec3 totalEmissiveRadiance = emissive;
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#include <emissivemap_fragment>
#include <lights_toon_fragment>
#include <lights_fragment_begin>
#include <lights_fragment_maps>
#include <lights_fragment_end>
#include <aomap_fragment>
vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,t0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
varying vec2 vUv;
uniform mat3 uvTransform;
#endif
void main() {
#ifdef USE_POINTS_UV
vUv = (uvTransform * vec3(uv, 1)).xy;
#endif
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <project_vertex>
gl_PointSize = size;
#ifdef USE_SIZEATTENUATION
bool isPerspective = isPerspectiveMatrix(projectionMatrix);
if (isPerspective) gl_PointSize *= (scale / - mvPosition.z);
#endif
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <worldpos_vertex>
#include <fog_vertex>
}`,n0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4(diffuse, opacity);
#include <clipping_planes_fragment>
vec3 outgoingLight = vec3(0.0);
#include <logdepthbuf_fragment>
#include <map_particle_fragment>
#include <color_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
outgoingLight = diffuseColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
}`,i0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphinstance_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,s0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
#include <logdepthbuf_fragment>
gl_FragColor = vec4(color, opacity * (1.0 - getShadowMask()));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
}`,r0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
vec4 mvPosition = modelViewMatrix[ 3 ];
vec2 scale = vec2(length(modelMatrix[ 0 ].xyz), length(modelMatrix[ 1 ].xyz));
#ifndef USE_SIZEATTENUATION
bool isPerspective = isPerspectiveMatrix(projectionMatrix);
if (isPerspective) scale *= - mvPosition.z;
#endif
vec2 alignedPosition = (position.xy - (center - vec2(0.5))) * scale;
vec2 rotatedPosition;
rotatedPosition.x = cos(rotation) * alignedPosition.x - sin(rotation) * alignedPosition.y;
rotatedPosition.y = sin(rotation) * alignedPosition.x + cos(rotation) * alignedPosition.y;
mvPosition.xy += rotatedPosition;
gl_Position = projectionMatrix * mvPosition;
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <fog_vertex>
}`,a0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4(diffuse, opacity);
#include <clipping_planes_fragment>
vec3 outgoingLight = vec3(0.0);
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
outgoingLight = diffuseColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`,Xe={alphahash_fragment:Rp,alphahash_pars_fragment:Cp,alphamap_fragment:Ip,alphamap_pars_fragment:Pp,alphatest_fragment:Lp,alphatest_pars_fragment:Np,aomap_fragment:Dp,aomap_pars_fragment:Up,batching_pars_vertex:Fp,batching_vertex:Op,begin_vertex:Bp,beginnormal_vertex:zp,bsdfs:kp,iridescence_fragment:Gp,bumpmap_pars_fragment:Vp,clipping_planes_fragment:Hp,clipping_planes_pars_fragment:Wp,clipping_planes_pars_vertex:Xp,clipping_planes_vertex:qp,color_fragment:Yp,color_pars_fragment:Kp,color_pars_vertex:$p,color_vertex:Zp,common:Jp,defaultnormal_vertex:jp,displacementmap_pars_vertex:Qp,displacementmap_vertex:em,emissivemap_fragment:tm,emissivemap_pars_fragment:nm,colorspace_fragment:im,colorspace_pars_fragment:sm,envmap_fragment:rm,envmap_common_pars_fragment:am,envmap_pars_fragment:om,envmap_pars_vertex:lm,envmap_physical_pars_fragment:vm,envmap_vertex:cm,fog_vertex:um,fog_pars_vertex:hm,fog_fragment:dm,fog_pars_fragment:fm,gradientmap_pars_fragment:pm,lightmap_pars_fragment:mm,lights_lambert_fragment:gm,lights_lambert_pars_fragment:_m,lights_pars_begin:xm,lights_toon_fragment:ym,lights_toon_pars_fragment:Mm,lights_phong_fragment:Sm,lights_phong_pars_fragment:bm,lights_physical_fragment:wm,lights_physical_pars_fragment:Tm,lights_fragment_begin:Am,lights_fragment_maps:Em,lights_fragment_end:Rm,lightprobes_pars_fragment:Cm,logdepthbuf_fragment:Im,logdepthbuf_pars_fragment:Pm,logdepthbuf_pars_vertex:Lm,logdepthbuf_vertex:Nm,map_fragment:Dm,map_pars_fragment:Um,map_particle_fragment:Fm,map_particle_pars_fragment:Om,metalnessmap_fragment:Bm,metalnessmap_pars_fragment:zm,morphinstance_vertex:km,morphcolor_vertex:Gm,morphnormal_vertex:Vm,morphtarget_pars_vertex:Hm,morphtarget_vertex:Wm,normal_fragment_begin:Xm,normal_fragment_maps:qm,normal_pars_fragment:Ym,normal_pars_vertex:Km,normal_vertex:$m,normalmap_pars_fragment:Zm,clearcoat_normal_fragment_begin:Jm,clearcoat_normal_fragment_maps:jm,clearcoat_pars_fragment:Qm,iridescence_pars_fragment:eg,opaque_fragment:tg,packing:ng,premultiplied_alpha_fragment:ig,project_vertex:sg,dithering_fragment:rg,dithering_pars_fragment:ag,roughnessmap_fragment:og,roughnessmap_pars_fragment:lg,shadowmap_pars_fragment:cg,shadowmap_pars_vertex:ug,shadowmap_vertex:hg,shadowmask_pars_fragment:dg,skinbase_vertex:fg,skinning_pars_vertex:pg,skinning_vertex:mg,skinnormal_vertex:gg,specularmap_fragment:_g,specularmap_pars_fragment:xg,tonemapping_fragment:vg,tonemapping_pars_fragment:yg,transmission_fragment:Mg,transmission_pars_fragment:Sg,uv_pars_fragment:bg,uv_pars_vertex:wg,uv_vertex:Tg,worldpos_vertex:Ag,background_vert:Eg,background_frag:Rg,backgroundCube_vert:Cg,backgroundCube_frag:Ig,cube_vert:Pg,cube_frag:Lg,depth_vert:Ng,depth_frag:Dg,distance_vert:Ug,distance_frag:Fg,equirect_vert:Og,equirect_frag:Bg,linedashed_vert:zg,linedashed_frag:kg,meshbasic_vert:Gg,meshbasic_frag:Vg,meshlambert_vert:Hg,meshlambert_frag:Wg,meshmatcap_vert:Xg,meshmatcap_frag:qg,meshnormal_vert:Yg,meshnormal_frag:Kg,meshphong_vert:$g,meshphong_frag:Zg,meshphysical_vert:Jg,meshphysical_frag:jg,meshtoon_vert:Qg,meshtoon_frag:e0,points_vert:t0,points_frag:n0,shadow_vert:i0,shadow_frag:s0,sprite_vert:r0,sprite_frag:a0},ra=class extends bn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new Pr(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`
varying vec3 vWorldDirection;
vec3 transformDirection(in vec3 dir, in mat4 matrix) {
return normalize((matrix * vec4(dir, 0.0)).xyz);
}
void main() {
vWorldDirection = transformDirection(position, modelMatrix);
#include <begin_vertex>
#include <project_vertex>
}
`,fragmentShader:`
uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
vec3 direction = normalize(vWorldDirection);
vec2 sampleUV = equirectUv(direction);
gl_FragColor = texture2D(tEquirect, sampleUV);
}
`},i=new Gn(5,5,5),r=new ei({name:"CubemapFromEquirect",uniforms:hs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Jt,blending:ls});r.uniforms.tEquirect.value=t;let a=new Dt(i,r),l=t.minFilter;return t.minFilter===Wn&&(t.minFilter=At),new Zs(1,10,this).update(e,a),t.minFilter=l,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(r)}},ol=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Zs(1,10,null),this._boxMesh=new Dt(new Gn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===Ri||e.mapping===Hi?(this._cubemapMaterial===null&&(this._cubemapMaterial=hd(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=ud(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,i),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=hd(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ud(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function ll(s,e,t){return new ra(s,{minFilter:Wn,generateMipmaps:e,type:dn,colorSpace:Zt,depthBuffer:t})}function ir(s,e,t){return new ei({name:s,uniforms:e,vertexShader:Xe.cube_vert,fragmentShader:t,side:Jt,blending:ls,depthTest:!1,depthWrite:!1})}function ud(s){return ir(s+"EquirectangularToCubemap",{envMap:{value:null}},`
varying vec3 vWorldDirection;
uniform sampler2D envMap;
#include <common>
void main() {
vec3 direction = normalize(vWorldDirection);
vec3 dx = dFdx(direction) * 0.25;
vec3 dy = dFdy(direction) * 0.25;
vec3 color = textureLod(envMap, equirectUv(normalize(direction - dx - dy)), 0.0).rgb;
color += textureLod(envMap, equirectUv(normalize(direction + dx - dy)), 0.0).rgb;
color += textureLod(envMap, equirectUv(normalize(direction - dx + dy)), 0.0).rgb;
color += textureLod(envMap, equirectUv(normalize(direction + dx + dy)), 0.0).rgb;
gl_FragColor = vec4(color * 0.25, 1.0);
}
`)}function hd(s){return ir(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`
varying vec3 vWorldDirection;
uniform samplerCube envMap;
uniform float flipEnvMap;
void main() {
gl_FragColor = vec4(textureLod(envMap, vec3(flipEnvMap * vWorldDirection.x, vWorldDirection.yz), 0.0).rgb, 1.0);
}
`)}var o0=256,dd=256,l0=512,kc=class{constructor(e){this._cubeMapGenerator=new ol(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let i=t*9-1,r=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,a=Math.min(Math.max(na(6/r),16),o0),l=Math.min(2*a,dd),o=2/l,c=2/a,u=Math.max(Math.sqrt(Math.max(r*r-c*c/3-o*o/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=ll(a,!1,!1),n.texture.minFilter=At);let h=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=c0());let d=this._blurMaterial.uniforms;return d.envMap.value=h.texture,d.falloff.value=-.5/(u*u),d.level.value=Math.log2(h.width/l),d.sourceSize.value=l,d.radius.value=a>16?Math.ceil(4*u/o):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,i=e.mapping===Ri||e.mapping===Hi?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(na(i),dd),l0);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=ll(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function c0(){return ir("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`
#include <common>
uniform samplerCube envMap;
uniform float falloff;
uniform float level;
uniform int sourceSize;
uniform int radius;
varying vec3 vWorldDirection;
vec3 sampleSource(vec3 tap) {
vec3 a = abs(tap);
float m = max(a.x, max(a.y, a.z));
return textureLod(envMap, tap, m < 1.0 ? level - 2.0 * log2(m) : level).rgb;
}
void main() {
vec3 direction = normalize(vWorldDirection);
float spacing = 2.0 / float(sourceSize);
vec3 color = vec3(0.0);
float weightSum = 0.0;
if (radius > 0) {
vec3 up = abs(direction.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
vec3 tangent = normalize(cross(up, direction));
vec3 bitangent = cross(direction, tangent);
int radius2 = radius * radius;
for (int i = - radius; i <= radius; i ++) {
int jMax = int(sqrt(float(radius2 - i * i) + 0.5));
float ox = float(i) * spacing;
vec3 row = direction + ox * tangent;
for (int j = 0; j <= jMax; j ++) {
float oy = float(j) * spacing;
float r2 = ox * ox + oy * oy;
float theta = atan(sqrt(r2));
float invR = inversesqrt(1.0 + r2);
float weight = exp(falloff * theta * theta) * invR * invR * invR;
vec3 dy = oy * bitangent;
color += weight * sampleSource(row + dy);
weightSum += weight;
if (j > 0) {
color += weight * sampleSource(row - dy);
weightSum += weight;
}
}
}
} else {
for (int axis = 0; axis < 3; axis ++) {
for (int y = 0; y < sourceSize; y ++) {
for (int x = 0; x < sourceSize; x ++) {
vec2 st = (vec2(float(x), float(y)) + 0.5) * spacing - 1.0;
vec3 d = axis == 0 ? vec3(1.0, st) : axis == 1 ? vec3(st.x, 1.0, st.y) : vec3(st, 1.0);
float r2 = dot(d, d);
float solidAngle = inversesqrt(r2 * r2 * r2);
float theta = acos(clamp(dot(direction, d * inversesqrt(r2)), - 1.0, 1.0));
float weight = exp(falloff * theta * theta) * solidAngle;
color += weight * textureLod(envMap, d, level).rgb;
weightSum += weight;
theta = PI - theta;
weight = exp(falloff * theta * theta) * solidAngle;
color += weight * textureLod(envMap, - d, level).rgb;
weightSum += weight;
}
}
}
}
gl_FragColor = vec4(color / weightSum, 1.0);
}
`)}var ye={common:{diffuse:{value:new Ce(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new He}},envmap:{envMap:{value:null},envMapRotation:{value:new He},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new He}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new He}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new He},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new He},normalScale:{value:new Oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new He},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new He}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new He}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new He}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ce(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ce(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0},uvTransform:{value:new He}},sprite:{diffuse:{value:new Ce(16777215)},opacity:{value:1},center:{value:new Oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}}},li={basic:{uniforms:on([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:on([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Ce(0)},envMapIntensity:{value:1}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:on([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Ce(0)},specular:{value:new Ce(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:on([ye.common,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.roughnessmap,ye.metalnessmap,ye.fog,ye.lights,{emissive:{value:new Ce(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:on([ye.common,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.gradientmap,ye.fog,ye.lights,{emissive:{value:new Ce(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:on([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:on([ye.points,ye.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:on([ye.common,ye.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:on([ye.common,ye.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:on([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:on([ye.sprite,ye.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new He},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new He}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distance:{uniforms:on([ye.common,ye.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distance_vert,fragmentShader:Xe.distance_frag},shadow:{uniforms:on([ye.lights,ye.fog,{color:{value:new Ce(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};li.physical={uniforms:on([li.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new He},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new He},clearcoatNormalScale:{value:new Oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new He},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new He},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new He},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new He},sheen:{value:0},sheenColor:{value:new Ce(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new He},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new He},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new He},transmissionSamplerSize:{value:new Oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new He},attenuationDistance:{value:0},attenuationColor:{value:new Ce(0)},specularColor:{value:new Ce(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new He},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new He},anisotropyVector:{value:new Oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new He}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};var rl={r:0,b:0,g:0},u0=new We,Ld=new He;Ld.set(-1,0,0,0,1,0,0,0,1);function h0(s,e,t,n,i,r){let a=new Ce(0),l=i===!0?0:1,o,c,u=null,h=0,d=null,f=new WeakMap,_=null;function v(E){let M=E.isScene===!0?E.background:null;if(M&&M.isTexture){let m=M.mapping;(m===Ri||m===Hi||m===Wi||m===Yr)&&E.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=g(E):M=e.get(M)}return M}function g(E){let M=E.background,m=f.get(E);m===void 0&&(m={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){m.texture.removeEventListener("dispose",m.onTextureDispose),m.texture=null,m.renderTarget.dispose(),m.renderTarget=null}},f.set(E,m));let y=E.backgroundBlurriness;if(m.texture!==M||m.version!==M.pmremVersion||m.blurriness!==y){let I=M.image;if(!(I&&(M.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;_===null&&(_=new kc(s)),m.renderTarget=_.fromTexture(M,y,m.renderTarget),m.texture!==M&&(m.texture!==null&&m.texture.removeEventListener("dispose",m.onTextureDispose),M.addEventListener("dispose",m.onTextureDispose),m.texture=M),m.version=M.pmremVersion,m.blurriness=y}return m.renderTarget.texture}function p(E){let M=!1,m=v(E);m===null?R(a,l):m&&m.isColor&&(R(m,1),M=!0);let y=s.xr.getEnvironmentBlendMode();y==="additive"?t.buffers.color.setClear(0,0,0,1,r):y==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(s.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(E,M){let m=v(M);m&&m.isCubeTexture?(c===void 0&&(c=new Dt(new Gn(1,1,1),new ei({name:"BackgroundCubeMaterial",uniforms:hs(li.backgroundCube.uniforms),vertexShader:li.backgroundCube.vertexShader,fragmentShader:li.backgroundCube.fragmentShader,side:Jt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(y,I,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=m,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(u0.makeRotationFromEuler(M.backgroundRotation)).transpose(),m.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Ld),c.material.toneMapped=Ze.getTransfer(m.colorSpace)!==ut,(u!==m||h!==m.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,u=m,h=m.version,d=s.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null)):m&&m.isTexture&&(o===void 0&&(o=new Dt(new rs(2,2),new ei({name:"BackgroundMaterial",uniforms:hs(li.background.uniforms),vertexShader:li.background.vertexShader,fragmentShader:li.background.fragmentShader,side:ii,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),o.geometry.deleteAttribute("normal"),Object.defineProperty(o.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(o)),o.material.uniforms.t2D.value=m,o.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,o.material.toneMapped=Ze.getTransfer(m.colorSpace)!==ut,m.matrixAutoUpdate===!0&&m.updateMatrix(),o.material.uniforms.uvTransform.value.copy(m.matrix),(u!==m||h!==m.version||d!==s.toneMapping)&&(o.material.needsUpdate=!0,u=m,h=m.version,d=s.toneMapping),o.layers.enableAll(),E.unshift(o,o.geometry,o.material,0,0,null))}function R(E,M){E.getRGB(rl,Dc(s)),t.buffers.color.setClear(rl.r,rl.g,rl.b,M,r)}function b(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),o!==void 0&&(o.geometry.dispose(),o.material.dispose(),o=void 0),f=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return a},setClearColor:function(E,M=1){a.set(E),l=M,R(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(E){l=E,R(a,l)},render:p,addToRenderList:x,dispose:b}}function d0(s,e){let t=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null),r=i,a=!1;function l(D,O,N,F,H){let W=!1,G=h(D,F,N,O);r!==G&&(r=G,c(r.object)),W=f(D,F,N,H),W&&_(D,F,N,H),H!==null&&e.update(H,s.ELEMENT_ARRAY_BUFFER),(W||a)&&(a=!1,b(D,O,N,F),H!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function o(){return s.createVertexArray()}function c(D){return s.bindVertexArray(D)}function u(D){return s.deleteVertexArray(D)}function h(D,O,N,F){let H=F.wireframe===!0,W=n[O.id];W===void 0&&(W={},n[O.id]=W);let G=D.isInstancedMesh===!0?D.id:0,se=W[G];se===void 0&&(se={},W[G]=se);let j=se[N.id];j===void 0&&(j={},se[N.id]=j);let te=j[H];return te===void 0&&(te=d(o()),j[H]=te),te}function d(D){let O=[],N=[],F=[];for(let H=0;H<t;H++)O[H]=0,N[H]=0,F[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:N,attributeDivisors:F,object:D,attributes:{},index:null}}function f(D,O,N,F){let H=r.attributes,W=O.attributes,G=0,se=N.getAttributes();for(let j in se)if(se[j].location>=0){let ge=H[j],he=W[j];if(he===void 0&&(j==="instanceMatrix"&&D.instanceMatrix&&(he=D.instanceMatrix),j==="instanceColor"&&D.instanceColor&&(he=D.instanceColor)),ge===void 0||ge.attribute!==he||he&&ge.data!==he.data)return!0;G++}return r.attributesNum!==G||r.index!==F}function _(D,O,N,F){let H={},W=O.attributes,G=0,se=N.getAttributes();for(let j in se)if(se[j].location>=0){let ge=W[j];ge===void 0&&(j==="instanceMatrix"&&D.instanceMatrix&&(ge=D.instanceMatrix),j==="instanceColor"&&D.instanceColor&&(ge=D.instanceColor));let he={};he.attribute=ge,ge&&ge.data&&(he.data=ge.data),H[j]=he,G++}r.attributes=H,r.attributesNum=G,r.index=F}function v(){let D=r.newAttributes;for(let O=0,N=D.length;O<N;O++)D[O]=0}function g(D){p(D,0)}function p(D,O){let N=r.newAttributes,F=r.enabledAttributes,H=r.attributeDivisors;N[D]=1,F[D]===0&&(s.enableVertexAttribArray(D),F[D]=1),H[D]!==O&&(s.vertexAttribDivisor(D,O),H[D]=O)}function x(){let D=r.newAttributes,O=r.enabledAttributes;for(let N=0,F=O.length;N<F;N++)O[N]!==D[N]&&(s.disableVertexAttribArray(N),O[N]=0)}function R(D,O,N,F,H,W,G){G===!0?s.vertexAttribIPointer(D,O,N,H,W):s.vertexAttribPointer(D,O,N,F,H,W)}function b(D,O,N,F){v();let H=F.attributes,W=N.getAttributes(),G=O.defaultAttributeValues;for(let se in W){let j=W[se];if(j.location>=0){let te=H[se];if(te===void 0&&(se==="instanceMatrix"&&D.instanceMatrix&&(te=D.instanceMatrix),se==="instanceColor"&&D.instanceColor&&(te=D.instanceColor)),te!==void 0){let ge=te.normalized,he=te.itemSize,De=e.get(te);if(De===void 0)continue;let Q=De.buffer,fe=De.type,Me=De.bytesPerElement,Ue=fe===s.INT||fe===s.UNSIGNED_INT||te.gpuType===vo;if(te.isInterleavedBufferAttribute){let ve=te.data,ke=ve.isInterleavedBuffer===!0?ve.stride:ve.itemSize,It=te.offset;if(ve.isInstancedInterleavedBuffer||ve.isInstancedBufferAttribute){for(let Be=0;Be<j.locationSize;Be++)p(j.location+Be,ve.meshPerAttribute);D.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=ve.meshPerAttribute*ve.count)}else for(let Be=0;Be<j.locationSize;Be++)g(j.location+Be);s.bindBuffer(s.ARRAY_BUFFER,Q);for(let Be=0;Be<j.locationSize;Be++)R(j.location+Be,he/j.locationSize,fe,ge,ke*Me,(It+he/j.locationSize*Be)*Me,Ue)}else{if(te.isInstancedBufferAttribute){for(let ve=0;ve<j.locationSize;ve++)p(j.location+ve,te.meshPerAttribute);D.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=te.meshPerAttribute*te.count)}else for(let ve=0;ve<j.locationSize;ve++)g(j.location+ve);s.bindBuffer(s.ARRAY_BUFFER,Q);for(let ve=0;ve<j.locationSize;ve++)R(j.location+ve,he/j.locationSize,fe,ge,he*Me,he/j.locationSize*ve*Me,Ue)}}else if(G!==void 0){let ge=G[se];if(ge!==void 0)switch(ge.length){case 2:s.vertexAttrib2fv(j.location,ge);break;case 3:s.vertexAttrib3fv(j.location,ge);break;case 4:s.vertexAttrib4fv(j.location,ge);break;default:s.vertexAttrib1fv(j.location,ge)}}}}x()}function E(){I();for(let D in n){let O=n[D];for(let N in O){let F=O[N];for(let H in F){let W=F[H];for(let G in W)u(W[G].object),delete W[G];delete F[H]}}delete n[D]}}function M(D){if(n[D.id]===void 0)return;let O=n[D.id];for(let N in O){let F=O[N];for(let H in F){let W=F[H];for(let G in W)u(W[G].object),delete W[G];delete F[H]}}delete n[D.id]}function m(D){for(let O in n){let N=n[O];for(let F in N){let H=N[F];if(H[D.id]===void 0)continue;let W=H[D.id];for(let G in W)u(W[G].object),delete W[G];delete H[D.id]}}}function y(D){for(let O in n){let N=n[O],F=D.isInstancedMesh===!0?D.id:0,H=N[F];if(H!==void 0){for(let W in H){let G=H[W];for(let se in G)u(G[se].object),delete G[se];delete H[W]}delete N[F],Object.keys(N).length===0&&delete n[O]}}}function I(){C(),a=!0,r!==i&&(r=i,c(r.object))}function C(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:l,reset:I,resetDefaultState:C,dispose:E,releaseStatesOfGeometry:M,releaseStatesOfObject:y,releaseStatesOfProgram:m,initAttributes:v,enableAttribute:g,disableUnusedAttributes:x}}function f0(s,e,t){let n;function i(o){n=o}function r(o,c){s.drawArrays(n,o,c),t.update(c,n,1)}function a(o,c,u){u!==0&&(s.drawArraysInstanced(n,o,c,u),t.update(c,n,u))}function l(o,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,o,0,c,0,u);let d=0;for(let f=0;f<u;f++)d+=c[f];t.update(d,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=l}function p0(s,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){let m=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(m){return!(m!==Cn&&n.convert(m)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(m){let y=m===dn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(m!==vn&&m!==kt&&!y&&n.convert(m)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function o(m){if(m==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",u=o(c);u!==c&&(Pe("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&h===!1;t.reversedDepthBuffer===!0&&h===!1&&Pe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&h===!0&&Pe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),x=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),R=s.getParameter(s.MAX_VARYING_VECTORS),b=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),E=s.getParameter(s.MAX_SAMPLES),M=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:o,textureFormatReadable:a,textureTypeReadable:l,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:_,maxTextureSize:v,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:x,maxVaryings:R,maxFragmentUniforms:b,maxSamples:E,samples:M}}function m0(s){let e=this,t=null,n=0,i=!1,r=!1,a=new Bn,l=new He,o={value:null,needsUpdate:!1};this.uniform=o,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let f=h.length!==0||d||n!==0||i;return i=d,n=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,f){let _=h.clippingPlanes,v=h.clipIntersection,g=h.clipShadows,p=s.get(h);if(!i||_===null||_.length===0||r&&!g)r?u(null):c();else{let x=r?0:n,R=x*4,b=p.clippingState||null;o.value=b,b=u(_,d,R,f);for(let E=0;E!==R;++E)b[E]=t[E];p.clippingState=b,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=x}};function c(){o.value!==t&&(o.value=t,o.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,d,f,_){let v=h!==null?h.length:0,g=null;if(v!==0){if(g=o.value,_!==!0||g===null){let p=f+v*4,x=d.matrixWorldInverse;l.getNormalMatrix(x),(g===null||g.length<p)&&(g=new Float32Array(p));for(let R=0,b=f;R!==v;++R,b+=4)a.copy(h[R]).applyMatrix4(x,l),a.normal.toArray(g,b),g[b+3]=a.constant}o.value=g,o.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,g}}var fd=256,g0=3,_0=20,Nd=256,Dd=16,x0=3,v0=new k,y0=new Ce,ds=class s{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new ol(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,i=100,r={}){let{size:a=256,position:l=v0}=r,o=this._renderer;this._setSize(a);let c=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);let h=o.autoClear,d=o.autoClearColor,f=o.autoClearDepth,_=o.autoClearStencil,v=e.background;o.autoClear=!0,o.autoClearColor=!0,o.autoClearDepth=!0,o.autoClearStencil=!0,v===null&&(e.background=o.getClearColor(y0));let g=new Zs(n,i,u);return g.position.copy(l),g.update(o,e),o.autoClear=h,o.autoClearColor=d,o.autoClearDepth=f,o.autoClearStencil=_,e.background=v,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(fd,na(e))}_fromTexture(e,t){e.mapping===Ri||e.mapping===Hi?this._setSize(e.image.length===0?fd:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=ll(e,!1,!1),n=Math.log2(e)-g0;for(let i=0;i<=n;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=ll(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=M0(),this._integrationMaterial=S0());let t=this._cubeSize,n=e.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Dd);for(let a=0;a<=n;a++){let l=s.lodToRoughness(a,n);if(a>n-x0)r.roughness.value=l,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let o=l>0?Math.log2(t)+.5*Math.log2(6/(Nd*Math.pow(l,4)))+.5:0;i.roughness.value=l,i.lodBias.value=o,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=b0());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),i.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}};function M0(){return ir("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`
#define GGX_SAMPLES ${Nd}u
varying vec3 vWorldDirection;
uniform samplerCube envMap;
uniform float roughness;
uniform float lodBias;
#include <common>
float radicalInverse_VdC(uint bits) {
bits = (bits << 16u) | (bits >> 16u);
bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
return float(bits) * 2.3283064365386963e-10;
}
vec2 hammersley(uint i, uint N) {
return vec2(float(i) / float(N), radicalInverse_VdC(i));
}
void main() {
vec3 N = normalize(vWorldDirection);
if (roughness < 0.001) {
gl_FragColor = vec4(textureLod(envMap, N, 0.0).rgb, 1.0);
return;
}
float alpha = roughness * roughness;
float alpha2 = alpha * alpha;
vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
vec3 tangent = normalize(cross(up, N));
vec3 bitangent = cross(N, tangent);
vec3 prefilteredColor = vec3(0.0);
float totalWeight = 0.0;
for (uint i = 0u; i < GGX_SAMPLES; i ++) {
vec2 Xi = hammersley(i, GGX_SAMPLES);
float invQ = 1.0 / (1.0 - Xi.x + alpha2 * Xi.x);
float NdotL = (1.0 - Xi.x - alpha2 * Xi.x) * invQ;
if (NdotL > 0.0) {
float phi = 2.0 * PI * Xi.y;
float sinTheta = 2.0 * alpha * sqrt(Xi.x * (1.0 - Xi.x)) * invQ;
vec3 L = N * NdotL + (tangent * cos(phi) + bitangent * sin(phi)) * sinTheta;
float d = alpha2 * invQ;
float lod = max(log2(d) + lodBias, 0.0);
prefilteredColor += textureLod(envMap, L, lod).rgb * NdotL;
totalWeight += NdotL;
}
}
gl_FragColor = vec4(prefilteredColor / totalWeight, 1.0);
}
`)}function S0(){return ir("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Dd}},`
varying vec3 vWorldDirection;
uniform samplerCube envMap;
uniform float roughness;
uniform float sourceLod;
uniform int sourceSize;
void main() {
vec3 N = normalize(vWorldDirection);
float alpha = roughness * roughness;
float alpha2 = alpha * alpha;
float texelSize = 2.0 / float(sourceSize);
vec3 prefilteredColor = vec3(0.0);
float totalWeight = 0.0;
for (int face = 0; face < 3; face ++) {
for (int y = 0; y < sourceSize; y ++) {
for (int x = 0; x < sourceSize; x ++) {
vec2 uv = (vec2(x, y) + 0.5) * texelSize - 1.0;
vec3 texelDirection = face == 0 ? vec3(1.0, uv) : (face == 1 ? vec3(uv.x, 1.0, uv.y) : vec3(uv, 1.0));
float invDistance = inversesqrt(1.0 + dot(uv, uv));
float NdotL = dot(N, texelDirection);
texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
NdotL = abs(NdotL) * invDistance;
float d = 1.0 + alpha2 + (alpha2 - 1.0) * NdotL;
float weight = NdotL * invDistance * invDistance * invDistance / (d * d);
prefilteredColor += textureLod(envMap, texelDirection, sourceLod).rgb * weight;
totalWeight += weight;
}
}
}
gl_FragColor = vec4(prefilteredColor / totalWeight, 1.0);
}
`)}function b0(){return ir("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`
#define SAMPLES ${_0}
#define GOLDEN_ANGLE 2.39996322973
varying vec3 vWorldDirection;
uniform samplerCube envMap;
uniform float sigma;
#include <common>
void main() {
vec3 outputDirection = normalize(vWorldDirection);
vec3 up = abs(outputDirection.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
vec3 tangent = normalize(cross(up, outputDirection));
vec3 bitangent = cross(outputDirection, tangent);
float thetaMax = min(3.0 * sigma, PI);
float truncation = 1.0 - exp(- 0.5 * thetaMax * thetaMax / (sigma * sigma));
vec3 accumColor = vec3(0.0);
float accumWeight = 0.0;
for (int i = 0; i < SAMPLES; i ++) {
float stratum = (float(i) + 0.5) / float(SAMPLES);
float theta = sigma * sqrt(- 2.0 * log(1.0 - stratum * truncation));
float phi = float(i) * GOLDEN_ANGLE;
vec3 offset = cos(phi) * tangent + sin(phi) * bitangent;
vec3 sampleDirection = cos(theta) * outputDirection + sin(theta) * offset;
float weight = sin(theta) / theta;
accumColor += weight * textureLod(envMap, sampleDirection, 0.0).rgb;
accumWeight += weight;
}
gl_FragColor = vec4(accumColor / accumWeight, 1.0);
}
`)}function w0(s){let e=new WeakMap,t=new WeakMap,n=null;function i(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Wi||f===Yr)if(e.has(d)){let _=e.get(d).texture;return l(_,d.mapping)}else{let _=d.image;if(_&&_.height>0){let v=new ra(_.height);return v.fromEquirectangularTexture(s,d),e.set(d,v),d.addEventListener("dispose",c),l(v.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,_=f===Wi||f===Yr,v=f===Ri||f===Hi;if(_||v){let g=t.get(d),p=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return n===null&&(n=new ds(s)),g=_?n.fromEquirectangular(d,g):n.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),g.texture;if(g!==void 0)return g.texture;{let x=d.image;return _&&x&&x.height>0||v&&x&&o(x)?(n===null&&(n=new ds(s)),g=_?n.fromEquirectangular(d):n.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),d.addEventListener("dispose",u),g.texture):null}}}return d}function l(d,f){return f===Wi?d.mapping=Ri:f===Yr&&(d.mapping=Hi),d}function o(d){let f=0,_=6;for(let v=0;v<_;v++)d[v]!==void 0&&f++;return f===_}function c(d){let f=d.target;f.removeEventListener("dispose",c);let _=e.get(f);_!==void 0&&(e.delete(f),_.dispose())}function u(d){let f=d.target;f.removeEventListener("dispose",u);let _=t.get(f);_!==void 0&&(t.delete(f),_.dispose())}function h(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:h}}function T0(s){let e={};function t(n){if(e[n]!==void 0)return e[n];let i=s.getExtension(n);return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let i=t(n);return i===null&&Rn("WebGLRenderer: "+n+" extension not supported."),i}}}function A0(s,e,t,n){let i={},r=new WeakMap,a=new FinalizationRegistry(_=>delete i[_]);function l(_){o(_.target)}function o(_){_.index!==null&&e.remove(_.index);for(let g in _.attributes)e.remove(_.attributes[g]);_.removeEventListener("dispose",l),delete i[_.id],a.unregister(_);let v=r.get(_);v&&(e.remove(v),r.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function c(_,v){return i[v.id]!==void 0||(v.addEventListener("dispose",l),i[v.id]=new WeakRef(v),a.register(v,v.id,v),t.memory.geometries++),v}function u(_){let v=_.attributes;for(let g in v)e.update(v[g],s.ARRAY_BUFFER)}function h(_){let v=_.index,g=_.attributes.position,p=0;if(g===void 0)return;let x=v!==null?v.count:g.count-1,R=g.count>=65535?Gs:ks,b=new R(Math.ceil(x/3)*6,1),E=b.array;if(v!==null){let m=v.array;p=v.version;for(let y=0,I=0;y<x;y+=3){let C=m[y+0],D=m[y+1],O=m[y+2];E[I++]=C,E[I++]=D,E[I++]=D,E[I++]=O,E[I++]=O,E[I++]=C}}else{p=g.version;for(let m=0,y=0;m<x;m+=3){let I=m+0,C=m+1,D=m+2;E[y++]=I,E[y++]=C,E[y++]=C,E[y++]=D,E[y++]=D,E[y++]=I}}b.version=p;let M=r.get(_);M&&e.remove(M),r.set(_,b)}function d(_){let v=r.get(_);if(v){let g=_.index;g!==null&&v.version<g.version&&h(_)}else h(_);return r.get(_)}function f(){for(let _ in i){let v=i[_].deref();v!==void 0&&o(v)}}return{get:c,update:u,getWireframeAttribute:d,dispose:f}}function E0(s,e,t){let n;function i(h){n=h}let r,a;function l(h){r=h.type,a=h.bytesPerElement}function o(h,d){s.drawElements(n,d,r,h*a),t.update(d,n,1)}function c(h,d,f){f!==0&&(s.drawElementsInstanced(n,d,r,h*a,f),t.update(d,n,f))}function u(h,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,h,0,f);let v=0;for(let g=0;g<f;g++)v+=d[g];t.update(v,n,1)}this.setMode=i,this.setIndex=l,this.render=o,this.renderInstances=c,this.renderMultiDraw=u}function R0(s){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,l){switch(t.calls++,a){case s.TRIANGLES:t.triangles+=l*(r/3);break;case s.LINES:t.lines+=l*(r/2);break;case s.LINE_STRIP:t.lines+=l*(r-1);break;case s.LINE_LOOP:t.lines+=l*r;break;case s.POINTS:t.points+=l*r;break;default:ze("WebGLInfo: Unknown draw mode:",a);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function C0(s,e,t){let n=new WeakMap,i=new nt;function r(a,l,o){let c=a.morphTargetInfluences,u=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,h=u!==void 0?u.length:0,d=n.get(l);if(d===void 0||d.count!==h){let I=function(){m.dispose(),n.delete(l),l.removeEventListener("dispose",I)};d!==void 0&&d.texture.dispose();let f=l.morphAttributes.position!==void 0,_=l.morphAttributes.normal!==void 0,v=l.morphAttributes.color!==void 0,g=l.morphAttributes.position||[],p=l.morphAttributes.normal||[],x=l.morphAttributes.color||[],R=0;f===!0&&(R=1),_===!0&&(R=2),v===!0&&(R=3);let b=l.attributes.position.count*R,E=1;b>e.maxTextureSize&&(E=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);let M=new Float32Array(b*E*4*h),m=new br(M,b,E,h);m.type=kt,m.needsUpdate=!0;let y=R*4;for(let C=0;C<h;C++){let D=g[C],O=p[C],N=x[C],F=b*E*4*C;for(let H=0;H<D.count;H++){let W=H*y;f===!0&&(i.fromBufferAttribute(D,H),M[F+W+0]=i.x,M[F+W+1]=i.y,M[F+W+2]=i.z,M[F+W+3]=0),_===!0&&(i.fromBufferAttribute(O,H),M[F+W+4]=i.x,M[F+W+5]=i.y,M[F+W+6]=i.z,M[F+W+7]=0),v===!0&&(i.fromBufferAttribute(N,H),M[F+W+8]=i.x,M[F+W+9]=i.y,M[F+W+10]=i.z,M[F+W+11]=N.itemSize===4?i.w:1)}}d={count:h,texture:m,size:new Oe(b,E)},n.set(l,d),l.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)o.getUniforms().setValue(s,"morphTexture",a.morphTexture,t);else{let f=0;for(let v=0;v<c.length;v++)f+=c[v];let _=l.morphTargetsRelative?1:1-f;o.getUniforms().setValue(s,"morphTargetBaseInfluence",_),o.getUniforms().setValue(s,"morphTargetInfluences",c)}o.getUniforms().setValue(s,"morphTargetsTexture",d.texture,t),o.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function I0(s,e,t,n,i){let r=new WeakMap;function a(c){let u=i.render.frame,h=c.geometry,d=e.get(c,h);if(r.get(d)!==u&&(e.update(d),r.set(d,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),r.get(c)!==u&&(t.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return d}function l(){r=new WeakMap}function o(c){let u=c.target;u.removeEventListener("dispose",o),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:l}}var P0={[dc]:"LINEAR_TONE_MAPPING",[fc]:"REINHARD_TONE_MAPPING",[pc]:"CINEON_TONE_MAPPING",[qr]:"ACES_FILMIC_TONE_MAPPING",[gc]:"AGX_TONE_MAPPING",[_c]:"NEUTRAL_TONE_MAPPING",[mc]:"CUSTOM_TONE_MAPPING"};function L0(s,e,t,n,i,r){let a=new bn(e,t,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),l=null,o=null,c=null,u=new Pt;u.setAttribute("position",new ht([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new ht([0,2,0,0,2,0],2));let h=new ao({uniforms:{tDiffuse:{value:null}},vertexShader:`
precision highp float;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
attribute vec3 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
vUv = uv;
gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,fragmentShader:`
precision highp float;
uniform sampler2D tDiffuse;
varying vec2 vUv;
#include <tonemapping_pars_fragment>
#include <colorspace_pars_fragment>
void main() {
gl_FragColor = texture2D(tDiffuse, vUv);
#ifdef LINEAR_TONE_MAPPING
gl_FragColor.rgb = LinearToneMapping(gl_FragColor.rgb);
#elif defined(REINHARD_TONE_MAPPING)
gl_FragColor.rgb = ReinhardToneMapping(gl_FragColor.rgb);
#elif defined(CINEON_TONE_MAPPING)
gl_FragColor.rgb = CineonToneMapping(gl_FragColor.rgb);
#elif defined(ACES_FILMIC_TONE_MAPPING)
gl_FragColor.rgb = ACESFilmicToneMapping(gl_FragColor.rgb);
#elif defined(AGX_TONE_MAPPING)
gl_FragColor.rgb = AgXToneMapping(gl_FragColor.rgb);
#elif defined(NEUTRAL_TONE_MAPPING)
gl_FragColor.rgb = NeutralToneMapping(gl_FragColor.rgb);
#elif defined(CUSTOM_TONE_MAPPING)
gl_FragColor.rgb = CustomToneMapping(gl_FragColor.rgb);
#endif
#ifdef SRGB_TRANSFER
gl_FragColor = sRGBTransferOETF(gl_FragColor);
#endif
}`,depthTest:!1,depthWrite:!1}),d=new Dt(u,h),f=new os(-1,1,1,-1,0,1),_=null,v=null,g=!1,p,x=null,R=[],b=!1,E=performance.now();this.setSize=function(M,m){a.setSize(M,m),l!==null&&l.setSize(M,m),o!==null&&o.setSize(M,m);for(let y=0;y<R.length;y++){let I=R[y];I.setSize&&I.setSize(M,m)}},this.setEffects=function(M){R=M,b=R.length>0&&R[0].isRenderPass===!0;let m=a.width,y=a.height;R.length>0&&l===null&&(l=new bn(m,y,{type:dn,depthBuffer:!1,stencilBuffer:!1}),o=new bn(m,y,{type:dn,depthBuffer:!1,stencilBuffer:!1}));let I=i===!0&&R.some(C=>C.needsDepthTexture===!0);I!==(a.depthTexture!==null)&&(I===!0&&c===null&&(c=new Si(m,y),r===!0&&(c.format=ri,c.type=us)),a.dispose(),a.depthTexture=I?c:null,a.resolveDepthBuffer=I,a.storeMultisampledDepthBuffer=I);for(let C=0;C<R.length;C++){let D=R[C];D.setSize&&D.setSize(m,y),I&&D.needsDepthTexture===!0&&D.setDepthTexture&&D.setDepthTexture(c)}},this.begin=function(M,m){if(g||M.toneMapping===si&&R.length===0)return!1;if(x=m,m!==null){let y=m.width,I=m.height;(a.width!==y||a.height!==I)&&this.setSize(y,I)}return b===!1&&M.setRenderTarget(a),p=M.toneMapping,M.toneMapping=si,!0},this.hasRenderPass=function(){return b},this.end=function(M){M.toneMapping=p,g=!0;let m=performance.now(),y=(m-E)/1e3;E=m;let I=a,C=l;for(let D=0;D<R.length;D++){let O=R[D];O.enabled!==!1&&(O.render(M,C,I,y),O.needsSwap!==!1&&(I=C,C=C===l?o:l))}if(_!==M.outputColorSpace||v!==M.toneMapping){_=M.outputColorSpace,v=M.toneMapping,h.defines={},Ze.getTransfer(_)===ut&&(h.defines.SRGB_TRANSFER="");let D=P0[v];D&&(h.defines[D]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=I.texture,M.setRenderTarget(x),M.render(d,f),x=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),l!==null&&l.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),u.dispose(),h.dispose()}}var Ud=new Xt,Fd=new Si(1,1),Od=new Lr(1),Bd=new br,zd=new no,kd=new Pr,pd=[],md=[],gd=new Float32Array(16),_d=new Float32Array(9),xd=new Float32Array(4);function sr(s,e,t){let n=s[0];if(n<=0||n>0)return s;let i=e*t,r=pd[i];if(r===void 0&&(r=new Float32Array(i),pd[i]=r),e!==0){n.toArray(r,0);for(let a=1,l=0;a!==e;++a)l+=t,s[a].toArray(r,l)}return r}function qt(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function Yt(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function ul(s,e){let t=md[e];t===void 0&&(t=new Int32Array(e),md[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function N0(s,e){let t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function D0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(qt(t,e))return;s.uniform2fv(this.addr,e),Yt(t,e)}}function U0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(qt(t,e))return;s.uniform3fv(this.addr,e),Yt(t,e)}}function F0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(qt(t,e))return;s.uniform4fv(this.addr,e),Yt(t,e)}}function O0(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(qt(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),Yt(t,e)}else{if(qt(t,n))return;xd.set(n),s.uniformMatrix2fv(this.addr,!1,xd),Yt(t,n)}}function B0(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(qt(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),Yt(t,e)}else{if(qt(t,n))return;_d.set(n),s.uniformMatrix3fv(this.addr,!1,_d),Yt(t,n)}}function z0(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(qt(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),Yt(t,e)}else{if(qt(t,n))return;gd.set(n),s.uniformMatrix4fv(this.addr,!1,gd),Yt(t,n)}}function k0(s,e){let t=this.cache;e=Number(e),t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function G0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(qt(t,e))return;s.uniform2iv(this.addr,e),Yt(t,e)}}function V0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(qt(t,e))return;s.uniform3iv(this.addr,e),Yt(t,e)}}function H0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(qt(t,e))return;s.uniform4iv(this.addr,e),Yt(t,e)}}function W0(s,e){let t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function X0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(qt(t,e))return;s.uniform2uiv(this.addr,e),Yt(t,e)}}function q0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(qt(t,e))return;s.uniform3uiv(this.addr,e),Yt(t,e)}}function Y0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(qt(t,e))return;s.uniform4uiv(this.addr,e),Yt(t,e)}}function hl(s){return s.version===0&&(s.compareFunction=Rc,s.needsUpdate=!0),s}function K0(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=hl(Fd):r=Ud,t.setTexture2D(e||r,i)}function $0(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||zd,i)}function Z0(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=hl(Od):r=kd,t.setTextureCube(e||r,i)}function J0(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||Bd,i)}function j0(s){switch(s){case 5126:return N0;case 35664:return D0;case 35665:return U0;case 35666:return F0;case 35674:return O0;case 35675:return B0;case 35676:return z0;case 5124:case 35670:return k0;case 35667:case 35671:return G0;case 35668:case 35672:return V0;case 35669:case 35673:return H0;case 5125:return W0;case 36294:return X0;case 36295:return q0;case 36296:return Y0;case 35678:case 36198:case 36298:case 36306:case 35682:return K0;case 35679:case 36299:case 36307:return $0;case 35680:case 36300:case 36308:case 36293:return Z0;case 36289:case 36303:case 36311:case 36292:return J0}}function Q0(s,e){s.uniform1fv(this.addr,e)}function e_(s,e){let t=sr(e,this.size,2);s.uniform2fv(this.addr,t)}function t_(s,e){let t=sr(e,this.size,3);s.uniform3fv(this.addr,t)}function n_(s,e){let t=sr(e,this.size,4);s.uniform4fv(this.addr,t)}function i_(s,e){let t=sr(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function s_(s,e){let t=sr(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function r_(s,e){let t=sr(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function a_(s,e){s.uniform1iv(this.addr,e)}function o_(s,e){s.uniform2iv(this.addr,e)}function l_(s,e){s.uniform3iv(this.addr,e)}function c_(s,e){s.uniform4iv(this.addr,e)}function u_(s,e){s.uniform1uiv(this.addr,e)}function h_(s,e){s.uniform2uiv(this.addr,e)}function d_(s,e){s.uniform3uiv(this.addr,e)}function f_(s,e){s.uniform4uiv(this.addr,e)}function p_(s,e,t){let n=this.cache,i=e.length,r=ul(t,i);qt(n,r)||(s.uniform1iv(this.addr,r),Yt(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=hl(Fd):a=Ud;for(let l=0;l!==i;++l)t.setTexture2D(e[l]||a,r[l])}function m_(s,e,t){let n=this.cache,i=e.length,r=ul(t,i);qt(n,r)||(s.uniform1iv(this.addr,r),Yt(n,r));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||zd,r[a])}function g_(s,e,t){let n=this.cache,i=e.length,r=ul(t,i);qt(n,r)||(s.uniform1iv(this.addr,r),Yt(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=hl(Od):a=kd;for(let l=0;l!==i;++l)t.setTextureCube(e[l]||a,r[l])}function __(s,e,t){let n=this.cache,i=e.length,r=ul(t,i);qt(n,r)||(s.uniform1iv(this.addr,r),Yt(n,r));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||Bd,r[a])}function x_(s){switch(s){case 5126:return Q0;case 35664:return e_;case 35665:return t_;case 35666:return n_;case 35674:return i_;case 35675:return s_;case 35676:return r_;case 5124:case 35670:return a_;case 35667:case 35671:return o_;case 35668:case 35672:return l_;case 35669:case 35673:return c_;case 5125:return u_;case 36294:return h_;case 36295:return d_;case 36296:return f_;case 35678:case 36198:case 36298:case 36306:case 35682:return p_;case 35679:case 36299:case 36307:return m_;case 35680:case 36300:case 36308:case 36293:return g_;case 36289:case 36303:case 36311:case 36292:return __}}var Gc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=j0(t.type)}},Vc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=x_(t.type)}},Hc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let l=i[r];l.setValue(e,t[l.id],n)}}},Bc=/(\w+)(\])?(\[|\.)?/g;function vd(s,e){s.seq.push(e),s.map[e.id]=e}function v_(s,e,t){let n=s.name,i=n.length;for(Bc.lastIndex=0;;){let r=Bc.exec(n),a=Bc.lastIndex,l=r[1],o=r[2]==="]",c=r[3];if(o&&(l=l|0),c===void 0||c==="["&&a+2===i){vd(t,c===void 0?new Gc(l,s,e):new Vc(l,s,e));break}else{let h=t.map[l];h===void 0&&(h=new Hc(l),vd(t,h)),t=h}}}var nr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let l=e.getActiveUniform(t,a),o=e.getUniformLocation(t,l.name);v_(l,o,this)}let i=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(e,t,n,i){let r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,a=t.length;r!==a;++r){let l=t[r],o=n[l.id];o.needsUpdate!==!1&&l.setValue(e,o.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,r=e.length;i!==r;++i){let a=e[i];a.id in t&&n.push(a)}return n}};function yd(s,e,t){let n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}var y_=37297,M_=0;function S_(s,e){let t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=i;a<r;a++){let l=a+1;n.push(`${l===e?">":" "} ${l}: ${t[a]}`)}return n.join(`
`)}var Md=new He;function b_(s){Ze._getMatrix(Md,Ze.workingColorSpace,s);let e=`mat3(${Md.elements.map(t=>t.toFixed(4))})`;switch(Ze.getTransfer(s)){case Mr:return[e,"LinearTransferOETF"];case ut:return[e,"sRGBTransferOETF"];default:return Pe("WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function Sd(s,e,t){let n=s.getShaderParameter(e,s.COMPILE_STATUS),r=(s.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let l=parseInt(a[1]);return t.toUpperCase()+`
`+r+`
`+S_(s.getShaderSource(e),l)}else return r}function w_(s,e){let t=b_(e);return[`vec4 ${s}(vec4 value) {`,`	return ${t[1]}(vec4(${t[0]} * value.rgb, value.a));`,"}"].join(`
`)}var T_={[dc]:"Linear",[fc]:"Reinhard",[pc]:"Cineon",[qr]:"ACESFilmic",[gc]:"AgX",[_c]:"Neutral",[mc]:"Custom"};function A_(s,e){let t=T_[e];return t===void 0?(Pe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+s+"(vec3 color) { return LinearToneMapping(color); }"):"vec3 "+s+"(vec3 color) { return "+t+"ToneMapping(color); }"}var al=new k;function E_(){Ze.getLuminanceCoefficients(al);let s=al.x.toFixed(4),e=al.y.toFixed(4),t=al.z.toFixed(4);return["float luminance(const in vec3 rgb) {",`	const vec3 weights = vec3(${s}, ${e}, ${t});`,"	return dot(weights, rgb);","}"].join(`
`)}function R_(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(sa).join(`
`)}function C_(s){let e=[];for(let t in s){let n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function I_(s,e){let t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(e,i),a=r.name,l=1;r.type===s.FLOAT_MAT2&&(l=2),r.type===s.FLOAT_MAT3&&(l=3),r.type===s.FLOAT_MAT4&&(l=4),t[a]={type:r.type,location:s.getAttribLocation(e,a),locationSize:l}}return t}function sa(s){return s!==""}function bd(s,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function wd(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var P_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Wc(s){return s.replace(P_,L_)}function L_(s,e){let t=Xe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Wc(t)}var N_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Td(s){return s.replace(N_,D_)}function D_(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function Ad(s){let e=`precision ${s.precision} float;
precision ${s.precision} int;
precision ${s.precision} sampler2D;
precision ${s.precision} samplerCube;
precision ${s.precision} sampler3D;
precision ${s.precision} sampler2DArray;
precision ${s.precision} sampler2DShadow;
precision ${s.precision} samplerCubeShadow;
precision ${s.precision} sampler2DArrayShadow;
precision ${s.precision} isampler2D;
precision ${s.precision} isampler3D;
precision ${s.precision} isamplerCube;
precision ${s.precision} isampler2DArray;
precision ${s.precision} usampler2D;
precision ${s.precision} usampler3D;
precision ${s.precision} usamplerCube;
precision ${s.precision} usampler2DArray;
`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var U_={[Xr]:"SHADOWMAP_TYPE_PCF",[Js]:"SHADOWMAP_TYPE_VSM"};function F_(s){return U_[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var O_={[Hi]:"ENVMAP_MODE_REFRACTION"};function B_(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":O_[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var z_={[hc]:"ENVMAP_BLENDING_MULTIPLY",[Wh]:"ENVMAP_BLENDING_MIX",[Xh]:"ENVMAP_BLENDING_ADD"};function k_(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":z_[s.combine]||"ENVMAP_BLENDING_NONE"}function G_(s,e,t,n){let i=s.getContext(),r=t.defines,a=t.vertexShader,l=t.fragmentShader,o=F_(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=B_(t),h=k_(t),d=R_(t),f=C_(r),_=i.createProgram(),v,g,p=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(sa).join(`
`),v.length>0&&(v+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(sa).join(`
`),g.length>0&&(g+=`
`)):(v=[Ad(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(sa).join(`
`),g=[Ad(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==si?"#define TONE_MAPPING":"",t.toneMapping!==si?Xe.tonemapping_pars_fragment:"",t.toneMapping!==si?A_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,w_("linearToOutputTexel",t.outputColorSpace),E_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(sa).join(`
`)),a=Wc(a),a=bd(a,t),a=wd(a,t),l=Wc(l),l=bd(l,t),l=wd(l,t),a=Td(a),l=Td(l),t.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,v=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,g=["#define varying in",t.glslVersion===Ic?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ic?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let x=p+v+a,R=p+g+l,b=yd(i,i.VERTEX_SHADER,x),E=yd(i,i.FRAGMENT_SHADER,R);i.attachShader(_,b),i.attachShader(_,E),t.index0AttributeName!==void 0?i.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&i.bindAttribLocation(_,0,"position"),i.linkProgram(_);function M(C){if(s.debug.checkShaderErrors){let D=i.getProgramInfoLog(_)||"",O=i.getShaderInfoLog(b)||"",N=i.getShaderInfoLog(E)||"",F=D.trim(),H=O.trim(),W=N.trim(),G=!0,se=!0;if(i.getProgramParameter(_,i.LINK_STATUS)===!1)if(G=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,_,b,E);else{let j=Sd(i,b,"vertex"),te=Sd(i,E,"fragment");ze("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(_,i.VALIDATE_STATUS)+`
Material Name: `+C.name+`
Material Type: `+C.type+`
Program Info Log: `+F+`
`+j+`
`+te)}else F!==""?Pe("WebGLProgram: Program Info Log:",F):(H===""||W==="")&&(se=!1);se&&(C.diagnostics={runnable:G,programLog:F,vertexShader:{log:H,prefix:v},fragmentShader:{log:W,prefix:g}})}i.deleteShader(b),i.deleteShader(E),m=new nr(i,_),y=I_(i,_)}let m;this.getUniforms=function(){return m===void 0&&M(this),m};let y;this.getAttributes=function(){return y===void 0&&M(this),y};let I=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=i.getProgramParameter(_,y_)),I},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=M_++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=b,this.fragmentShader=E,this}var V_=0,Xc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let i=this._getShaderCacheForMaterial(e);return i.has(t)===!1&&(i.add(t),t.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new qc(e),t.set(e,n)),n}},qc=class{constructor(e){this.id=V_++,this.code=e,this.usedTimes=0}};function H_(s){return s===Xi||s===Qr||s===ea}function W_(s,e,t,n,i,r){let a=new Bs,l=new Xc,o=new Set,c=[],u=new Map,h=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(m){return o.add(m),m===0?"uv":`uv${m}`}function _(m,y,I,C,D,O){let N=C.fog,F=D.geometry,H=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?C.environment:null,W=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,G=e.get(m.envMap||H,W),se=d[m.type],j=n.precision;m.precision!==null&&(j=n.getMaxPrecision(m.precision),j!==m.precision&&Pe("WebGLProgram.getParameters:",m.precision,"not supported, using",j,"instead."));let te=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,ge=te!==void 0?te.length:0,he=0;F.morphAttributes.position!==void 0&&(he=1),F.morphAttributes.normal!==void 0&&(he=2),F.morphAttributes.color!==void 0&&(he=3);let De,Q,fe,Me;if(se){let oe=li[se];De=oe.vertexShader,Q=oe.fragmentShader}else{De=m.vertexShader,Q=m.fragmentShader;let oe=l.getVertexShaderStage(m),ae=l.getFragmentShaderStage(m);l.update(m,oe,ae),fe=oe.id,Me=ae.id}let Ue=s.getRenderTarget(),ve=s.state.buffers.depth.getReversed(),ke=D.isInstancedMesh===!0,It=D.isBatchedMesh===!0,Be=!!m.map,at=!!m.matcap,gt=!!G,je=gt&&G.isPMREMTexture===!0,Gt=!!m.aoMap,bt=!!m.lightMap,pn=!!m.bumpMap&&m.wireframe===!1,$e=!!m.normalMap,yn=!!m.displacementMap,Ot=!!m.emissiveMap,it=!!m.metalnessMap,ln=!!m.roughnessMap,cn=m.anisotropy>0,V=m.clearcoat>0,Kt=m.diffuseRoughness>0,dt=m.dispersion>0,pt=m.retroreflectivity>0,ue=m.iridescence>0,Et=m.sheen>0,Fe=m.transmission>0,Ve=cn&&!!m.anisotropyMap,P=V&&!!m.clearcoatMap,w=V&&!!m.clearcoatNormalMap,X=V&&!!m.clearcoatRoughnessMap,le=Kt&&!!m.diffuseRoughnessMap,re=ue&&!!m.iridescenceMap,de=ue&&!!m.iridescenceThicknessMap,pe=Et&&!!m.sheenColorMap,ie=Et&&!!m.sheenRoughnessMap,ne=!!m.specularMap,S=!!m.specularColorMap,U=!!m.specularIntensityMap,A=Fe&&!!m.transmissionMap,L=Fe&&!!m.thicknessMap,z=!!m.gradientMap,q=!!m.alphaMap,$=m.alphaTest>0,Z=!!m.alphaHash,ce=!!m.extensions,J=si;m.toneMapped&&(Ue===null||Ue.isXRRenderTarget===!0)&&(J=s.toneMapping);let Se=je?G.isCompressedCubeTexture?G.image[0].mipmaps:G.mipmaps:null,me={shaderID:se,shaderType:m.type,shaderName:m.name,vertexShader:De,fragmentShader:Q,defines:m.defines,customVertexShaderID:fe,customFragmentShaderID:Me,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:j,batching:It,batchingColor:It&&D._colorsTexture!==null,instancing:ke,instancingColor:ke&&D.instanceColor!==null,instancingMorph:ke&&D.morphTexture!==null,outputColorSpace:Ue===null?s.outputColorSpace:Ue.isXRRenderTarget===!0?Ue.texture.colorSpace:Ze.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:Be,matcap:at,envMap:gt,envMapMode:gt&&G.mapping,envMapPMREM:je,envMapMaxLod:je?Se.length-1:null,envMapSize:je?Se[0].width:null,aoMap:Gt,lightMap:bt,bumpMap:pn,normalMap:$e,displacementMap:yn,emissiveMap:Ot,normalMapObjectSpace:$e&&m.normalMapType===$h,normalMapTangentSpace:$e&&m.normalMapType===nl,packedNormalMap:$e&&m.normalMapType===nl&&H_(m.normalMap.format),metalnessMap:it,roughnessMap:ln,anisotropy:cn,anisotropyMap:Ve,clearcoat:V,clearcoatMap:P,clearcoatNormalMap:w,clearcoatRoughnessMap:X,diffuseRoughness:Kt,diffuseRoughnessMap:le,dispersion:dt,retroreflection:pt,iridescence:ue,iridescenceMap:re,iridescenceThicknessMap:de,sheen:Et,sheenColorMap:pe,sheenRoughnessMap:ie,specularMap:ne,specularColorMap:S,specularIntensityMap:U,transmission:Fe,transmissionMap:A,thicknessMap:L,gradientMap:z,opaque:m.transparent===!1&&m.blending===js&&m.alphaToCoverage===!1,alphaMap:q,alphaTest:$,alphaHash:Z,combine:m.combine,mapUv:Be&&f(m.map.channel),aoMapUv:Gt&&f(m.aoMap.channel),lightMapUv:bt&&f(m.lightMap.channel),bumpMapUv:pn&&f(m.bumpMap.channel),normalMapUv:$e&&f(m.normalMap.channel),displacementMapUv:yn&&f(m.displacementMap.channel),emissiveMapUv:Ot&&f(m.emissiveMap.channel),metalnessMapUv:it&&f(m.metalnessMap.channel),roughnessMapUv:ln&&f(m.roughnessMap.channel),anisotropyMapUv:Ve&&f(m.anisotropyMap.channel),clearcoatMapUv:P&&f(m.clearcoatMap.channel),clearcoatNormalMapUv:w&&f(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:X&&f(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:le&&f(m.diffuseRoughnessMap.channel),iridescenceMapUv:re&&f(m.iridescenceMap.channel),iridescenceThicknessMapUv:de&&f(m.iridescenceThicknessMap.channel),sheenColorMapUv:pe&&f(m.sheenColorMap.channel),sheenRoughnessMapUv:ie&&f(m.sheenRoughnessMap.channel),specularMapUv:ne&&f(m.specularMap.channel),specularColorMapUv:S&&f(m.specularColorMap.channel),specularIntensityMapUv:U&&f(m.specularIntensityMap.channel),transmissionMapUv:A&&f(m.transmissionMap.channel),thicknessMapUv:L&&f(m.thicknessMap.channel),alphaMapUv:q&&f(m.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&($e||cn),vertexNormals:!!F.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!F.attributes.uv&&(Be||q),fog:!!N,useFog:m.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||F.attributes.normal===void 0&&$e===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:ve,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:F.attributes.position!==void 0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:ge,morphTextureStride:he,numSunLights:y.sun.length,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numSunLightShadows:y.sunShadowMap.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbeGrids:O.filter(oe=>oe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:m.dithering,shadowMapEnabled:s.shadowMap.enabled&&I.length>0,shadowMapType:s.shadowMap.type,toneMapping:J,decodeVideoTexture:Be&&m.map.isVideoTexture===!0&&Ze.getTransfer(m.map.colorSpace)===ut,decodeVideoTextureEmissive:Ot&&m.emissiveMap.isVideoTexture===!0&&Ze.getTransfer(m.emissiveMap.colorSpace)===ut,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===an,flipSided:m.side===Jt,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:ce&&m.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ce&&m.extensions.multiDraw===!0||It)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return me.vertexUv1s=o.has(1),me.vertexUv2s=o.has(2),me.vertexUv3s=o.has(3),o.clear(),me}function v(m){let y=[];if(m.shaderID?y.push(m.shaderID):(y.push(m.customVertexShaderID),y.push(m.customFragmentShaderID)),m.defines!==void 0)for(let I in m.defines)y.push(I),y.push(m.defines[I]);return m.isRawShaderMaterial===!1&&(g(y,m),p(y,m)),y.push(m.customProgramCacheKey),y.join()}function g(m,y){m.push(y.precision),m.push(y.outputColorSpace),m.push(y.envMapMode),m.push(y.envMapPMREM),m.push(y.envMapMaxLod),m.push(y.envMapSize),m.push(y.mapUv),m.push(y.alphaMapUv),m.push(y.lightMapUv),m.push(y.aoMapUv),m.push(y.bumpMapUv),m.push(y.normalMapUv),m.push(y.displacementMapUv),m.push(y.emissiveMapUv),m.push(y.metalnessMapUv),m.push(y.roughnessMapUv),m.push(y.anisotropyMapUv),m.push(y.clearcoatMapUv),m.push(y.clearcoatNormalMapUv),m.push(y.clearcoatRoughnessMapUv),m.push(y.diffuseRoughnessMapUv),m.push(y.iridescenceMapUv),m.push(y.iridescenceThicknessMapUv),m.push(y.sheenColorMapUv),m.push(y.sheenRoughnessMapUv),m.push(y.specularMapUv),m.push(y.specularColorMapUv),m.push(y.specularIntensityMapUv),m.push(y.transmissionMapUv),m.push(y.thicknessMapUv),m.push(y.combine),m.push(y.fogExp2),m.push(y.sizeAttenuation),m.push(y.morphTargetsCount),m.push(y.numSunLights),m.push(y.numDirLights),m.push(y.numPointLights),m.push(y.numSpotLights),m.push(y.numSpotLightMaps),m.push(y.numHemiLights),m.push(y.numRectAreaLights),m.push(y.numSunLightShadows),m.push(y.numDirLightShadows),m.push(y.numPointLightShadows),m.push(y.numSpotLightShadows),m.push(y.numSpotLightShadowsWithMaps),m.push(y.numLightProbeGrids),m.push(y.shadowMapType),m.push(y.toneMapping),m.push(y.numClippingPlanes),m.push(y.numClipIntersection),m.push(y.depthPacking)}function p(m,y){a.disableAll(),y.instancing&&a.enable(0),y.instancingColor&&a.enable(1),y.instancingMorph&&a.enable(2),y.matcap&&a.enable(3),y.envMap&&a.enable(4),y.normalMapObjectSpace&&a.enable(5),y.normalMapTangentSpace&&a.enable(6),y.clearcoat&&a.enable(7),y.iridescence&&a.enable(8),y.alphaTest&&a.enable(9),y.vertexColors&&a.enable(10),y.vertexAlphas&&a.enable(11),y.vertexUv1s&&a.enable(12),y.vertexUv2s&&a.enable(13),y.vertexUv3s&&a.enable(14),y.vertexTangents&&a.enable(15),y.anisotropy&&a.enable(16),y.alphaHash&&a.enable(17),y.batching&&a.enable(18),y.dispersion&&a.enable(19),y.retroreflection&&a.enable(24),y.diffuseRoughness&&a.enable(25),y.batchingColor&&a.enable(20),y.gradientMap&&a.enable(21),y.packedNormalMap&&a.enable(22),y.vertexNormals&&a.enable(23),m.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reversedDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),y.numLightProbeGrids>0&&a.enable(22),y.hasPositionAttribute&&a.enable(23),m.push(a.mask)}function x(m){let y=d[m.type],I;if(y){let C=li[y];I=od.clone(C.uniforms)}else I=m.uniforms;return I}function R(m,y){let I=u.get(y);return I!==void 0?++I.usedTimes:(I=new G_(s,y,m,i),c.push(I),u.set(y,I)),I}function b(m){if(--m.usedTimes===0){let y=c.indexOf(m);c[y]=c[c.length-1],c.pop(),u.delete(m.cacheKey),m.destroy()}}function E(m){l.remove(m)}function M(){l.dispose()}return{getParameters:_,getProgramCacheKey:v,getUniforms:x,acquireProgram:R,releaseProgram:b,releaseShaderCache:E,programs:c,dispose:M}}function X_(){let s=new WeakMap;function e(a){return s.has(a)}function t(a){let l=s.get(a);return l===void 0&&(l={},s.set(a,l)),l}function n(a){s.delete(a)}function i(a,l,o){s.get(a)[l]=o}function r(){s=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function q_(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.materialVariant!==e.materialVariant?s.materialVariant-e.materialVariant:s.z!==e.z?s.z-e.z:s.id-e.id}function Ed(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function Rd(){let s=[],e=0,t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function l(d,f,_,v,g,p){let x=s[e];return x===void 0?(x={id:d.id,object:d,geometry:f,material:_,materialVariant:a(d),groupOrder:v,renderOrder:d.renderOrder,z:g,group:p},s[e]=x):(x.id=d.id,x.object=d,x.geometry=f,x.material=_,x.materialVariant=a(d),x.groupOrder=v,x.renderOrder=d.renderOrder,x.z=g,x.group=p),e++,x}function o(d,f,_,v,g,p,x){x.reversedDepth===!0&&(g=-g);let R=l(d,f,_,v,g,p);_.transmission>0?n.push(R):_.transparent===!0?i.push(R):t.push(R)}function c(d,f,_,v,g,p){let x=l(d,f,_,v,g,p);_.transmission>0?n.unshift(x):_.transparent===!0?i.unshift(x):t.unshift(x)}function u(d,f){t.length>1&&t.sort(d||q_),n.length>1&&n.sort(f||Ed),i.length>1&&i.sort(f||Ed)}function h(){for(let d=e,f=s.length;d<f;d++){let _=s[d];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:o,unshift:c,finish:h,sort:u}}function Y_(){let s=new WeakMap;function e(n,i){let r=s.get(n),a;return r===void 0?(a=new Rd,s.set(n,[a])):i>=r.length?(a=new Rd,r.push(a)):a=r[i],a}function t(){s=new WeakMap}return{get:e,dispose:t}}function K_(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new k,color:new Ce};break;case"SpotLight":t={position:new k,direction:new k,color:new Ce,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new k,color:new Ce,distance:0,decay:0};break;case"HemisphereLight":t={direction:new k,skyColor:new Ce,groundColor:new Ce};break;case"RectAreaLight":t={color:new Ce,position:new k,halfWidth:new k,halfHeight:new k};break}return s[e.id]=t,t}}}function $_(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Oe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Oe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Oe,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}var Z_=0;function J_(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function j_(s){let e=new K_,t=$_(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new k,r=new We,a=new We;function l(c){let u=0,h=0,d=0,f=0,_=0,v=0,g=0,p=0,x=0,R=0,b=0,E=0,M=0,m=0,y=0,I=0;c.sort(J_);for(let D=0,O=c.length;D<O;D++){let N=c[D],F=N.color,H=N.intensity,W=N.distance,G=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===Xi?G=N.shadow.map.texture:G=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)u+=F.r*H,h+=F.g*H,d+=F.b*H;else if(N.isSunLight){let se=e.get(N);if(se.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let j=N.shadow,te=t.get(N);te.shadowIntensity=j.intensity,te.shadowBias=j.bias,te.shadowNormalBias=j.normalBias,te.shadowRadius=j.radius,te.shadowMapSize.copy(j.mapSize).multiply(j.getFrameExtents()),n.sunShadow[_]=te,n.sunShadowMap[_]=G;let ge=j.getViewportCount();for(let he=0;he<ge;he++)n.sunShadowMatrix[v+he]=j.getMatrix(he),n.sunShadowCascade[v+he]=j._cascadeData[he];v+=ge,_++}n.sun[f]=se,f++}else if(N.isDirectionalLight){let se=e.get(N);if(se.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let j=N.shadow,te=t.get(N);te.shadowIntensity=j.intensity,te.shadowBias=j.bias,te.shadowNormalBias=j.normalBias,te.shadowRadius=j.radius,te.shadowMapSize=j.mapSize,n.directionalShadow[g]=te,n.directionalShadowMap[g]=G,n.directionalShadowMatrix[g]=N.shadow.matrix,E++}n.directional[g]=se,g++}else if(N.isSpotLight){let se=e.get(N);se.position.setFromMatrixPosition(N.matrixWorld),se.color.copy(F).multiplyScalar(H),se.distance=W,se.coneCos=Math.cos(N.angle),se.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),se.decay=N.decay,n.spot[x]=se;let j=N.shadow;if(N.map&&(n.spotLightMap[y]=N.map,y++,j.updateMatrices(N),N.castShadow&&I++),n.spotLightMatrix[x]=j.matrix,N.castShadow){let te=t.get(N);te.shadowIntensity=j.intensity,te.shadowBias=j.bias,te.shadowNormalBias=j.normalBias,te.shadowRadius=j.radius,te.shadowMapSize=j.mapSize,n.spotShadow[x]=te,n.spotShadowMap[x]=G,m++}x++}else if(N.isRectAreaLight){let se=e.get(N);se.color.copy(F).multiplyScalar(H),se.halfWidth.set(N.width*.5,0,0),se.halfHeight.set(0,N.height*.5,0),n.rectArea[R]=se,R++}else if(N.isPointLight){let se=e.get(N);if(se.color.copy(N.color).multiplyScalar(N.intensity),se.distance=N.distance,se.decay=N.decay,N.castShadow){let j=N.shadow,te=t.get(N);te.shadowIntensity=j.intensity,te.shadowBias=j.bias,te.shadowNormalBias=j.normalBias,te.shadowRadius=j.radius,te.shadowMapSize=j.mapSize,te.shadowCameraNear=j.camera.near,te.shadowCameraFar=j.camera.far,n.pointShadow[p]=te,n.pointShadowMap[p]=G,n.pointShadowMatrix[p]=N.shadow.matrix,M++}n.point[p]=se,p++}else if(N.isHemisphereLight){let se=e.get(N);se.skyColor.copy(N.color).multiplyScalar(H),se.groundColor.copy(N.groundColor).multiplyScalar(H),n.hemi[b]=se,b++}}R>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ye.LTC_FLOAT_1,n.rectAreaLTC2=ye.LTC_FLOAT_2):(n.rectAreaLTC1=ye.LTC_HALF_1,n.rectAreaLTC2=ye.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;let C=n.hash;(C.sunLength!==f||C.directionalLength!==g||C.pointLength!==p||C.spotLength!==x||C.rectAreaLength!==R||C.hemiLength!==b||C.numSunShadows!==_||C.numDirectionalShadows!==E||C.numPointShadows!==M||C.numSpotShadows!==m||C.numSpotMaps!==y)&&(n.sun.length=f,n.directional.length=g,n.spot.length=x,n.rectArea.length=R,n.point.length=p,n.hemi.length=b,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=m,n.spotShadowMap.length=m,n.spotLightMatrix.length=m+y-I,n.spotLightMap.length=y,n.numSpotLightShadowsWithMaps=I,C.sunLength=f,C.directionalLength=g,C.pointLength=p,C.spotLength=x,C.rectAreaLength=R,C.hemiLength=b,C.numSunShadows=_,C.numDirectionalShadows=E,C.numPointShadows=M,C.numSpotShadows=m,C.numSpotMaps=y,n.version=Z_++)}function o(c,u){let h=0,d=0,f=0,_=0,v=0,g=0,p=u.matrixWorldInverse;for(let x=0,R=c.length;x<R;x++){let b=c[x];if(b.isSunLight){let E=n.sun[h];E.direction.setFromMatrixPosition(b.matrixWorld),E.direction.transformDirection(p),h++}else if(b.isDirectionalLight){let E=n.directional[d];E.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),E.direction.sub(i),E.direction.transformDirection(p),d++}else if(b.isSpotLight){let E=n.spot[_];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(p),E.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),E.direction.sub(i),E.direction.transformDirection(p),_++}else if(b.isRectAreaLight){let E=n.rectArea[v];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(p),a.identity(),r.copy(b.matrixWorld),r.premultiply(p),a.extractRotation(r),E.halfWidth.set(b.width*.5,0,0),E.halfHeight.set(0,b.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),v++}else if(b.isPointLight){let E=n.point[f];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(p),f++}else if(b.isHemisphereLight){let E=n.hemi[g];E.direction.setFromMatrixPosition(b.matrixWorld),E.direction.transformDirection(p),g++}}}return{setup:l,setupView:o,state:n}}function Cd(s){let e=new j_(s),t=[],n=[],i=[];function r(h){u.camera=h,t.length=0,n.length=0,i.length=0}function a(h){h.isLightProbeGrid?i.push(h):t.push(h)}function l(h){n.push(h)}function o(){e.setup(t),i.sort((h,d)=>h.priority-d.priority||h.id-d.id)}function c(h){e.setupView(t,h)}let u={lightsArray:t,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:o,setupLightsView:c,pushLight:a,pushShadow:l}}function Q_(s){let e=new WeakMap;function t(i,r=0){let a=e.get(i),l;return a===void 0?(l=new Cd(s),e.set(i,[l])):r>=a.length?(l=new Cd(s),a.push(l)):l=a[r],l}function n(){e=new WeakMap}return{get:t,dispose:n}}var ex=`void main() {
gl_Position = vec4(position, 1.0);
}`,tx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
const float samples = float(VSM_SAMPLES);
float mean = 0.0;
float squared_mean = 0.0;
float uvStride = samples <= 1.0 ? 0.0 : 2.0 / (samples - 1.0);
float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
for (float i = 0.0; i < samples; i ++) {
float uvOffset = uvStart + i * uvStride;
#ifdef HORIZONTAL_PASS
vec2 distribution = textureLod(shadow_pass, (gl_FragCoord.xy + vec2(uvOffset, 0.0) * radius) / resolution, 0.0).rg;
mean += distribution.x;
squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
#else
float depth = textureLod(shadow_pass, (gl_FragCoord.xy + vec2(0.0, uvOffset) * radius) / resolution, 0.0).r;
mean += depth;
squared_mean += depth * depth;
#endif
}
mean = mean / samples;
squared_mean = squared_mean / samples;
float std_dev = sqrt(max(0.0, squared_mean - mean * mean));
gl_FragColor = vec4(mean, std_dev, 0.0, 1.0);
}`,nx=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],ix=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],Id=new We,ia=new k,zc=new k;function sx(s,e,t){let n=new zi,i=new Oe,r=new Oe,a=new nt,l=new oo,o=new lo,c={},u=t.maxTextureSize,h={[ii]:Jt,[Jt]:ii,[an]:an},d=new ei({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Oe},radius:{value:4}},vertexShader:ex,fragmentShader:tx}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let _=new Pt;_.setAttribute("position",new ct(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Dt(_,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Xr;let p=this.type;this.render=function(M,m,y){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||M.length===0)return;this.type===Th&&(Pe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Xr);let I=s.getRenderTarget(),C=s.getActiveCubeFace(),D=s.getActiveMipmapLevel(),O=s.state;O.setBlending(ls),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let N=p!==this.type;N&&m.traverse(function(F){F.material&&(Array.isArray(F.material)?F.material.forEach(H=>H.needsUpdate=!0):F.material.needsUpdate=!0)});for(let F=0,H=M.length;F<H;F++){let W=M[F],G=W.shadow;if(G===void 0){Pe("WebGLShadowMap:",W,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;i.copy(G.mapSize);let se=G.getFrameExtents();i.multiply(se),r.copy(G.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(r.x=Math.floor(u/se.x),i.x=r.x*se.x,G.mapSize.x=r.x),i.y>u&&(r.y=Math.floor(u/se.y),i.y=r.y*se.y,G.mapSize.y=r.y));let j=s.state.buffers.depth.getReversed();if(G.camera._reversedDepth=j,G.map===null||N===!0){if(G.map!==null&&(G.map.depthTexture!==null&&(G.map.depthTexture.dispose(),G.map.depthTexture=null),G.map.dispose()),this.type===Js){if(W.isPointLight){Pe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}G.map=new bn(i.x,i.y,{format:Xi,type:dn,minFilter:At,magFilter:At,generateMipmaps:!1}),G.map.texture.name=W.name+".shadowMap",G.map.depthTexture=new Si(i.x,i.y,kt),G.map.depthTexture.name=W.name+".shadowMapDepth",G.map.depthTexture.format=Jn,G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=ft,G.map.depthTexture.magFilter=ft}else W.isPointLight?(G.map=new ra(i.x),G.map.depthTexture=new Lr(i.x,Xn)):(G.map=new bn(i.x,i.y),G.map.depthTexture=new Si(i.x,i.y,Xn)),G.map.depthTexture.name=W.name+".shadowMap",G.map.depthTexture.format=Jn,this.type===Xr?(G.map.depthTexture.compareFunction=j?Ec:Ac,G.map.depthTexture.minFilter=At,G.map.depthTexture.magFilter=At):(G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=ft,G.map.depthTexture.magFilter=ft);G.camera.updateProjectionMatrix()}G.map.isWebGLCubeRenderTarget!==!0&&(G.map.width!==i.x||G.map.height!==i.y)&&G.map.setSize(i.x,i.y);let te=G.map.isWebGLCubeRenderTarget?6:G.getViewportCount();W.isPointLight!==!0&&G.updateMatrices(W,y);let ge=(G.camera.layers.mask&4294967294)!==0?G.camera.layers:y.layers;for(let he=0;he<te;he++){let De=G.getCamera(he);if(W.isPointLight){let Q=G.camera,fe=G.matrix,Me=W.distance||Q.far;Me!==Q.far&&(Q.far=Me,Q.updateProjectionMatrix()),ia.setFromMatrixPosition(W.matrixWorld),Q.position.copy(ia),zc.copy(Q.position),zc.add(nx[he]),Q.up.copy(ix[he]),Q.lookAt(zc),Q.updateMatrixWorld(),fe.makeTranslation(-ia.x,-ia.y,-ia.z),Id.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),G._frustum.setFromProjectionMatrix(Id,Q.coordinateSystem,Q.reversedDepth)}if(G.map.isWebGLCubeRenderTarget)s.setRenderTarget(G.map,he),s.clear();else{he===0&&(s.setRenderTarget(G.map),s.clear());let Q=G.getViewport(he);a.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),O.viewport(a)}n=G.getFrustum(he),b(m,y,De,W,ge,this.type)}G.isPointLightShadow!==!0&&this.type===Js&&x(G,y),G.needsUpdate=!1}p=this.type,g.needsUpdate=!1,s.setRenderTarget(I,C,D)};function x(M,m){let y=e.update(v);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null?M.mapPass=new bn(i.x,i.y,{format:Xi,type:dn}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,s.setRenderTarget(M.mapPass),s.clear(),s.renderBufferDirect(m,null,y,d,v,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,s.setRenderTarget(M.map),s.clear(),s.renderBufferDirect(m,null,y,f,v,null)}function R(M,m,y,I){let C=null,D=y.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(D!==void 0)C=D;else if(C=y.isPointLight===!0?o:l,s.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){let O=C.uuid,N=m.uuid,F=c[O];F===void 0&&(F={},c[O]=F);let H=F[N];H===void 0&&(H=C.clone(),F[N]=H,m.addEventListener("dispose",E)),C=H}if(C.visible=m.visible,C.wireframe=m.wireframe,I===Js?C.side=m.shadowSide!==null?m.shadowSide:m.side:C.side=m.shadowSide!==null?m.shadowSide:h[m.side],C.alphaMap=m.alphaMap,C.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,C.map=m.map,C.clipShadows=m.clipShadows,C.clippingPlanes=m.clippingPlanes,C.clipIntersection=m.clipIntersection,C.displacementMap=m.displacementMap,C.displacementScale=m.displacementScale,C.displacementBias=m.displacementBias,C.wireframeLinewidth=m.wireframeLinewidth,C.linewidth=m.linewidth,y.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let O=s.properties.get(C);O.light=y}return C}function b(M,m,y,I,C,D){if(M.visible===!1)return;if(M.layers.test(C)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&D===Js)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,M.matrixWorld);let F=e.update(M),H=M.material;if(Array.isArray(H)){let W=F.groups;for(let G=0,se=W.length;G<se;G++){let j=W[G],te=H[j.materialIndex];if(te&&te.visible){let ge=R(M,te,I,D);M.onBeforeShadow(s,M,m,y,F,ge,j),s.renderBufferDirect(y,null,F,ge,M,j),M.onAfterShadow(s,M,m,y,F,ge,j)}}}else if(H.visible){let W=R(M,H,I,D);M.onBeforeShadow(s,M,m,y,F,W,null),s.renderBufferDirect(y,null,F,W,M,null),M.onAfterShadow(s,M,m,y,F,W,null)}}let N=M.children;for(let F=0,H=N.length;F<H;F++)b(N[F],m,y,I,C,D)}function E(M){M.target.removeEventListener("dispose",E);for(let y in c){let I=c[y],C=M.target.uuid;C in I&&(I[C].dispose(),delete I[C])}}}function rx(s,e){function t(){let A=!1,L=new nt,z=null,q=new nt(0,0,0,0);return{setMask:function($){z!==$&&!A&&(s.colorMask($,$,$,$),z=$)},setLocked:function($){A=$},setClear:function($,Z,ce,J,Se){Se===!0&&($*=J,Z*=J,ce*=J),L.set($,Z,ce,J),q.equals(L)===!1&&(s.clearColor($,Z,ce,J),q.copy(L))},reset:function(){A=!1,z=null,q.set(-1,0,0,0)}}}function n(){let A=!1,L=!1,z=null,q=null,$=null;return{setReversed:function(Z){if(L!==Z){let ce=e.get("EXT_clip_control");Z?ce.clipControlEXT(ce.LOWER_LEFT_EXT,ce.ZERO_TO_ONE_EXT):ce.clipControlEXT(ce.LOWER_LEFT_EXT,ce.NEGATIVE_ONE_TO_ONE_EXT),L=Z;let J=$;$=null,this.setClear(J)}},getReversed:function(){return L},setTest:function(Z){Z?ve(s.DEPTH_TEST):ke(s.DEPTH_TEST)},setMask:function(Z){z!==Z&&!A&&(s.depthMask(Z),z=Z)},setFunc:function(Z){if(L&&(Z=rd[Z]),q!==Z){switch(Z){case Ya:s.depthFunc(s.NEVER);break;case Ka:s.depthFunc(s.ALWAYS);break;case $a:s.depthFunc(s.LESS);break;case Ls:s.depthFunc(s.LEQUAL);break;case Za:s.depthFunc(s.EQUAL);break;case Ja:s.depthFunc(s.GEQUAL);break;case ja:s.depthFunc(s.GREATER);break;case Qa:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}q=Z}},setLocked:function(Z){A=Z},setClear:function(Z){$!==Z&&($=Z,L&&(Z=1-Z),s.clearDepth(Z))},reset:function(){A=!1,z=null,q=null,$=null,L=!1}}}function i(){let A=!1,L=null,z=null,q=null,$=null,Z=null,ce=null,J=null,Se=null;return{setTest:function(me){A||(me?ve(s.STENCIL_TEST):ke(s.STENCIL_TEST))},setMask:function(me){L!==me&&!A&&(s.stencilMask(me),L=me)},setFunc:function(me,oe,ae){(z!==me||q!==oe||$!==ae)&&(s.stencilFunc(me,oe,ae),z=me,q=oe,$=ae)},setOp:function(me,oe,ae){(Z!==me||ce!==oe||J!==ae)&&(s.stencilOp(me,oe,ae),Z=me,ce=oe,J=ae)},setLocked:function(me){A=me},setClear:function(me){Se!==me&&(s.clearStencil(me),Se=me)},reset:function(){A=!1,L=null,z=null,q=null,$=null,Z=null,ce=null,J=null,Se=null}}}let r=new t,a=new n,l=new i,o={},c=new WeakMap,u={},h={},d={},f=new WeakMap,_=[],v=null,g=!1,p=null,x=null,R=null,b=null,E=null,M=null,m=null,y=new Ce(0,0,0),I=0,C=!1,D=null,O=null,N=null,F=null,H=null,W=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,se=0,j=s.getParameter(s.VERSION);j.indexOf("WebGL")!==-1?(se=parseFloat(/^WebGL (\d)/.exec(j)[1]),G=se>=1):j.indexOf("OpenGL ES")!==-1&&(se=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),G=se>=2);let te=null,ge={},he=s.getParameter(s.SCISSOR_BOX),De=s.getParameter(s.VIEWPORT),Q=new nt().fromArray(he),fe=new nt().fromArray(De);function Me(A,L,z,q){let $=new Uint8Array(4),Z=s.createTexture();s.bindTexture(A,Z),s.texParameteri(A,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(A,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let ce=0;ce<z;ce++)A===s.TEXTURE_3D||A===s.TEXTURE_2D_ARRAY?s.texImage3D(L,0,s.RGBA,1,1,q,0,s.RGBA,s.UNSIGNED_BYTE,$):s.texImage2D(L+ce,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,$);return Z}let Ue={};Ue[s.TEXTURE_2D]=Me(s.TEXTURE_2D,s.TEXTURE_2D,1),Ue[s.TEXTURE_CUBE_MAP]=Me(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ue[s.TEXTURE_2D_ARRAY]=Me(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Ue[s.TEXTURE_3D]=Me(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),l.setClear(0),ve(s.DEPTH_TEST),a.setFunc(Ls),$e(!1),yn(rc),ve(s.CULL_FACE),bt(ls);function ve(A){u[A]!==!0&&(s.enable(A),u[A]=!0)}function ke(A){u[A]!==!1&&(s.disable(A),u[A]=!1)}function It(A,L){return A===s.FRAMEBUFFER?d[s.DRAW_FRAMEBUFFER]===L&&d[s.READ_FRAMEBUFFER]===L?!1:(s.bindFramebuffer(s.FRAMEBUFFER,L),d[s.DRAW_FRAMEBUFFER]=L,d[s.READ_FRAMEBUFFER]=L,!0):d[A]===L?!1:(s.bindFramebuffer(A,L),d[A]=L,!0)}function Be(A){return A===s.FRAMEBUFFER&&(A=s.DRAW_FRAMEBUFFER),d[A]||null}function at(A,L){let z=_,q=!1;if(A){z=f.get(L),z===void 0&&(z=[],f.set(L,z));let $=A.textures;if(z.length!==$.length||z[0]!==s.COLOR_ATTACHMENT0){for(let Z=0,ce=$.length;Z<ce;Z++)z[Z]=s.COLOR_ATTACHMENT0+Z;z.length=$.length,q=!0}}else z[0]!==s.BACK&&(z[0]=s.BACK,q=!0);q&&s.drawBuffers(z)}function gt(A){return v!==A?(s.useProgram(A),v=A,!0):!1}let je={[cs]:s.FUNC_ADD,[Eh]:s.FUNC_SUBTRACT,[Rh]:s.FUNC_REVERSE_SUBTRACT};je[Ch]=s.MIN,je[Ih]=s.MAX;let Gt={[Ph]:s.ZERO,[Lh]:s.ONE,[Nh]:s.SRC_COLOR,[cc]:s.SRC_ALPHA,[zh]:s.SRC_ALPHA_SATURATE,[Oh]:s.DST_COLOR,[Uh]:s.DST_ALPHA,[Dh]:s.ONE_MINUS_SRC_COLOR,[uc]:s.ONE_MINUS_SRC_ALPHA,[Bh]:s.ONE_MINUS_DST_COLOR,[Fh]:s.ONE_MINUS_DST_ALPHA,[kh]:s.CONSTANT_COLOR,[Gh]:s.ONE_MINUS_CONSTANT_COLOR,[Vh]:s.CONSTANT_ALPHA,[Hh]:s.ONE_MINUS_CONSTANT_ALPHA};function bt(A,L,z,q,$,Z,ce,J,Se,me){if(A===ls){g===!0&&(ke(s.BLEND),g=!1);return}if(g===!1&&(ve(s.BLEND),g=!0),A!==Ah){if(A!==p||me!==C){if((x!==cs||E!==cs)&&(s.blendEquation(s.FUNC_ADD),x=cs,E=cs),me)switch(A){case js:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ac:s.blendFunc(s.ONE,s.ONE);break;case oc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case lc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:ze("WebGLState: Invalid blending: ",A);break}else switch(A){case js:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ac:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case oc:ze("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case lc:ze("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ze("WebGLState: Invalid blending: ",A);break}R=null,b=null,M=null,m=null,y.set(0,0,0),I=0,p=A,C=me}return}$=$||L,Z=Z||z,ce=ce||q,(L!==x||$!==E)&&(s.blendEquationSeparate(je[L],je[$]),x=L,E=$),(z!==R||q!==b||Z!==M||ce!==m)&&(s.blendFuncSeparate(Gt[z],Gt[q],Gt[Z],Gt[ce]),R=z,b=q,M=Z,m=ce),(J.equals(y)===!1||Se!==I)&&(s.blendColor(J.r,J.g,J.b,Se),y.copy(J),I=Se),p=A,C=!1}function pn(A,L){A.side===an?ke(s.CULL_FACE):ve(s.CULL_FACE);let z=A.side===Jt;L&&(z=!z),$e(z),A.blending===js&&A.transparent===!1?bt(ls):bt(A.blending,A.blendEquation,A.blendSrc,A.blendDst,A.blendEquationAlpha,A.blendSrcAlpha,A.blendDstAlpha,A.blendColor,A.blendAlpha,A.premultipliedAlpha),a.setFunc(A.depthFunc),a.setTest(A.depthTest),a.setMask(A.depthWrite),r.setMask(A.colorWrite);let q=A.stencilWrite;l.setTest(q),q&&(l.setMask(A.stencilWriteMask),l.setFunc(A.stencilFunc,A.stencilRef,A.stencilFuncMask),l.setOp(A.stencilFail,A.stencilZFail,A.stencilZPass)),it(A.polygonOffset,A.polygonOffsetFactor,A.polygonOffsetUnits),A.alphaToCoverage===!0?ve(s.SAMPLE_ALPHA_TO_COVERAGE):ke(s.SAMPLE_ALPHA_TO_COVERAGE)}function $e(A){D!==A&&(A?s.frontFace(s.CW):s.frontFace(s.CCW),D=A)}function yn(A){A!==bh?(ve(s.CULL_FACE),A!==O&&(A===rc?s.cullFace(s.BACK):A===wh?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):ke(s.CULL_FACE),O=A}function Ot(A){A!==N&&(G&&s.lineWidth(A),N=A)}function it(A,L,z){A?(ve(s.POLYGON_OFFSET_FILL),(F!==L||H!==z)&&(F=L,H=z,a.getReversed()&&(L=-L,z=-z),s.polygonOffset(L,z))):ke(s.POLYGON_OFFSET_FILL)}function ln(A){A?ve(s.SCISSOR_TEST):ke(s.SCISSOR_TEST)}function cn(A){A===void 0&&(A=s.TEXTURE0+W-1),te!==A&&(s.activeTexture(A),te=A)}function V(A,L,z){z===void 0&&(te===null?z=s.TEXTURE0+W-1:z=te);let q=ge[z];q===void 0&&(q={type:void 0,texture:void 0},ge[z]=q),(q.type!==A||q.texture!==L)&&(te!==z&&(s.activeTexture(z),te=z),s.bindTexture(A,L||Ue[A]),q.type=A,q.texture=L)}function Kt(){let A=ge[te];A!==void 0&&A.type!==void 0&&(s.bindTexture(A.type,null),A.type=void 0,A.texture=void 0)}function dt(){try{s.compressedTexImage2D(...arguments)}catch(A){ze("WebGLState:",A)}}function pt(){try{s.compressedTexImage3D(...arguments)}catch(A){ze("WebGLState:",A)}}function ue(){try{s.texSubImage2D(...arguments)}catch(A){ze("WebGLState:",A)}}function Et(){try{s.texSubImage3D(...arguments)}catch(A){ze("WebGLState:",A)}}function Fe(){try{s.compressedTexSubImage2D(...arguments)}catch(A){ze("WebGLState:",A)}}function Ve(){try{s.compressedTexSubImage3D(...arguments)}catch(A){ze("WebGLState:",A)}}function P(){try{s.texStorage2D(...arguments)}catch(A){ze("WebGLState:",A)}}function w(){try{s.texStorage3D(...arguments)}catch(A){ze("WebGLState:",A)}}function X(){try{s.texImage2D(...arguments)}catch(A){ze("WebGLState:",A)}}function le(){try{s.texImage3D(...arguments)}catch(A){ze("WebGLState:",A)}}function re(A){return h[A]!==void 0?h[A]:s.getParameter(A)}function de(A,L){h[A]!==L&&(s.pixelStorei(A,L),h[A]=L)}function pe(A){Q.equals(A)===!1&&(s.scissor(A.x,A.y,A.z,A.w),Q.copy(A))}function ie(A){fe.equals(A)===!1&&(s.viewport(A.x,A.y,A.z,A.w),fe.copy(A))}function ne(A,L){let z=c.get(L);z===void 0&&(z=new WeakMap,c.set(L,z));let q=z.get(A);q===void 0&&(q=s.getUniformBlockIndex(L,A.name),s.uniformBlockBinding(L,q,q),z.set(A,q))}function S(A,L,z){let $=c.get(L).get(A);o[$]!==z&&(s.bindBufferBase(s.UNIFORM_BUFFER,$,z),o[$]=z)}function U(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),u={},h={},te=null,ge={},d={},o={},f=new WeakMap,_=[],v=null,g=!1,p=null,x=null,R=null,b=null,E=null,M=null,m=null,y=new Ce(0,0,0),I=0,C=!1,D=null,O=null,N=null,F=null,H=null,Q.set(0,0,s.canvas.width,s.canvas.height),fe.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),l.reset()}return{buffers:{color:r,depth:a,stencil:l},enable:ve,disable:ke,bindFramebuffer:It,getBoundFramebuffer:Be,drawBuffers:at,useProgram:gt,setBlending:bt,setMaterial:pn,setFlipSided:$e,setCullFace:yn,setLineWidth:Ot,setPolygonOffset:it,setScissorTest:ln,activeTexture:cn,bindTexture:V,unbindTexture:Kt,compressedTexImage2D:dt,compressedTexImage3D:pt,texImage2D:X,texImage3D:le,pixelStorei:de,getParameter:re,updateUBOMapping:ne,uniformBlockBinding:S,texStorage2D:P,texStorage3D:w,texSubImage2D:ue,texSubImage3D:Et,compressedTexSubImage2D:Fe,compressedTexSubImage3D:Ve,scissor:pe,viewport:ie,reset:U}}function ax(s,e,t,n,i,r,a){let l=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,o=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Oe,u=new WeakMap,h=new Set,d,f=new WeakMap,_=new Set,v=new FinalizationRegistry(P=>_.delete(P)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(P,w){return g?new OffscreenCanvas(P,w):Us("canvas")}function x(P,w,X){let le=1,re=Ve(P);if((re.width>X||re.height>X)&&(le=X/Math.max(re.width,re.height)),le<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let de=Math.floor(le*re.width),pe=Math.floor(le*re.height);d===void 0&&(d=p(de,pe));let ie=w?p(de,pe):d;return ie.width=de,ie.height=pe,ie.getContext("2d").drawImage(P,0,0,de,pe),Pe("WebGLRenderer: Texture has been resized from ("+re.width+"x"+re.height+") to ("+de+"x"+pe+")."),ie}else return"data"in P&&Pe("WebGLRenderer: Image in DataTexture is too big ("+re.width+"x"+re.height+")."),P;return P}function R(P){return P.type===kt&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:P.generateMipmaps}function b(P){s.generateMipmap(P)}function E(P){return P.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?s.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function M(P,w,X,le,re,de=!1){if(P!==null){if(s[P]!==void 0)return s[P];Pe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let pe;le&&(pe=e.get("EXT_texture_norm16"),pe||Pe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ie=w;if(w===s.RED&&(X===s.FLOAT&&(ie=s.R32F),X===s.HALF_FLOAT&&(ie=s.R16F),X===s.UNSIGNED_BYTE&&(ie=s.R8),X===s.UNSIGNED_SHORT&&pe&&(ie=pe.R16_EXT),X===s.SHORT&&pe&&(ie=pe.R16_SNORM_EXT)),w===s.RED_INTEGER&&(X===s.UNSIGNED_BYTE&&(ie=s.R8UI),X===s.UNSIGNED_SHORT&&(ie=s.R16UI),X===s.UNSIGNED_INT&&(ie=s.R32UI),X===s.BYTE&&(ie=s.R8I),X===s.SHORT&&(ie=s.R16I),X===s.INT&&(ie=s.R32I)),w===s.RG&&(X===s.FLOAT&&(ie=s.RG32F),X===s.HALF_FLOAT&&(ie=s.RG16F),X===s.UNSIGNED_BYTE&&(ie=s.RG8),X===s.UNSIGNED_SHORT&&pe&&(ie=pe.RG16_EXT),X===s.SHORT&&pe&&(ie=pe.RG16_SNORM_EXT)),w===s.RG_INTEGER&&(X===s.UNSIGNED_BYTE&&(ie=s.RG8UI),X===s.UNSIGNED_SHORT&&(ie=s.RG16UI),X===s.UNSIGNED_INT&&(ie=s.RG32UI),X===s.BYTE&&(ie=s.RG8I),X===s.SHORT&&(ie=s.RG16I),X===s.INT&&(ie=s.RG32I)),w===s.RGB_INTEGER&&(X===s.UNSIGNED_BYTE&&(ie=s.RGB8UI),X===s.UNSIGNED_SHORT&&(ie=s.RGB16UI),X===s.UNSIGNED_INT&&(ie=s.RGB32UI),X===s.BYTE&&(ie=s.RGB8I),X===s.SHORT&&(ie=s.RGB16I),X===s.INT&&(ie=s.RGB32I)),w===s.RGBA_INTEGER&&(X===s.UNSIGNED_BYTE&&(ie=s.RGBA8UI),X===s.UNSIGNED_SHORT&&(ie=s.RGBA16UI),X===s.UNSIGNED_INT&&(ie=s.RGBA32UI),X===s.BYTE&&(ie=s.RGBA8I),X===s.SHORT&&(ie=s.RGBA16I),X===s.INT&&(ie=s.RGBA32I)),w===s.RGB&&(X===s.UNSIGNED_SHORT&&pe&&(ie=pe.RGB16_EXT),X===s.SHORT&&pe&&(ie=pe.RGB16_SNORM_EXT),X===s.UNSIGNED_INT_5_9_9_9_REV&&(ie=s.RGB9_E5),X===s.UNSIGNED_INT_10F_11F_11F_REV&&(ie=s.R11F_G11F_B10F)),w===s.RGBA){let ne=de?Mr:Ze.getTransfer(re);X===s.FLOAT&&(ie=s.RGBA32F),X===s.HALF_FLOAT&&(ie=s.RGBA16F),X===s.UNSIGNED_BYTE&&(ie=ne===ut?s.SRGB8_ALPHA8:s.RGBA8),X===s.UNSIGNED_SHORT&&pe&&(ie=pe.RGBA16_EXT),X===s.SHORT&&pe&&(ie=pe.RGBA16_SNORM_EXT),X===s.UNSIGNED_SHORT_4_4_4_4&&(ie=s.RGBA4),X===s.UNSIGNED_SHORT_5_5_5_1&&(ie=s.RGB5_A1)}return(ie===s.R16F||ie===s.R32F||ie===s.RG16F||ie===s.RG32F||ie===s.RGBA16F||ie===s.RGBA32F)&&e.get("EXT_color_buffer_float"),ie}function m(P,w){let X;return P?w===null||w===Xn||w===us?X=s.DEPTH24_STENCIL8:w===kt?X=s.DEPTH32F_STENCIL8:w===er&&(X=s.DEPTH24_STENCIL8,Pe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Xn||w===us?X=s.DEPTH_COMPONENT24:w===kt?X=s.DEPTH_COMPONENT32F:w===er&&(X=s.DEPTH_COMPONENT16),X}function y(P,w){return R(P)===!0||P.isFramebufferTexture&&P.minFilter!==ft&&P.minFilter!==At?Math.log2(Math.max(w.width,w.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?w.mipmaps.length:1}function I(P){let w=new WeakRef(P);n.get(P).__ref=w,_.add(w),v.register(P,w,w)}function C(P){let w=n.get(P).__ref;w!==void 0&&(_.delete(w),v.unregister(w))}function D(P){N(P.target)}function O(P){F(P.target)}function N(P){P.removeEventListener("dispose",D),C(P),W(P),P.isVideoTexture&&u.delete(P),P.isHTMLTexture&&h.delete(P)}function F(P){P.removeEventListener("dispose",O),C(P),se(P)}function H(){for(let P of _){let w=P.deref();w!==void 0&&(w.isRenderTarget===!0?F(w):N(w))}_.clear(),h.clear()}function W(P){let w=n.get(P);if(w.__webglInit===void 0)return;let X=P.source,le=f.get(X);if(le){let re=le[w.__cacheKey];re.usedTimes--,re.usedTimes===0&&G(P),Object.keys(le).length===0&&f.delete(X)}n.remove(P)}function G(P){let w=n.get(P);s.deleteTexture(w.__webglTexture);let X=P.source,le=f.get(X);delete le[w.__cacheKey],a.memory.textures--}function se(P){let w=n.get(P);w.__depthDisposeCallback&&w.__depthDisposeCallback();let X=P.depthTexture;if(X&&X.renderTarget===P&&N(X),P.isWebGLCubeRenderTarget)for(let re=0;re<6;re++){if(Array.isArray(w.__webglFramebuffer[re]))for(let de=0;de<w.__webglFramebuffer[re].length;de++)s.deleteFramebuffer(w.__webglFramebuffer[re][de]);else s.deleteFramebuffer(w.__webglFramebuffer[re]);w.__webglDepthbuffer&&s.deleteRenderbuffer(w.__webglDepthbuffer[re])}else{if(Array.isArray(w.__webglFramebuffer))for(let re=0;re<w.__webglFramebuffer.length;re++)s.deleteFramebuffer(w.__webglFramebuffer[re]);else s.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&s.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&s.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let re=0;re<w.__webglColorRenderbuffer.length;re++)w.__webglColorRenderbuffer[re]&&s.deleteRenderbuffer(w.__webglColorRenderbuffer[re]);w.__webglDepthRenderbuffer&&s.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let le=P.textures;for(let re=0,de=le.length;re<de;re++){let pe=n.get(le[re]);pe.__webglTexture&&(s.deleteTexture(pe.__webglTexture),a.memory.textures--),n.remove(le[re])}n.remove(P)}let j=0;function te(){j=0}function ge(){return j}function he(P){j=P}function De(){let P=j;return P>=i.maxTextures&&Pe("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+i.maxTextures),j+=1,P}function Q(P){let w=[];return w.push(P.wrapS),w.push(P.wrapT),w.push(P.wrapR||0),w.push(P.magFilter),w.push(P.minFilter),w.push(P.anisotropy),w.push(P.internalFormat),w.push(P.format),w.push(P.type),w.push(P.generateMipmaps),w.push(P.mipmapsAutoUpdate),w.push(P.premultiplyAlpha),w.push(P.flipY),w.push(P.unpackAlignment),w.push(P.colorSpace),w.join()}function fe(P,w){let X=n.get(P);if(P.isVideoTexture&&Et(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&X.__version!==P.version){let le=P.image;if(le===null)Pe("WebGLRenderer: Texture marked for update but no image data found.");else if(le.complete===!1)Pe("WebGLRenderer: Texture marked for update but image is incomplete");else{bt(X,P,w);return}}else P.isExternalTexture&&(X.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,X.__webglTexture,s.TEXTURE0+w)}function Me(P,w){let X=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&X.__version!==P.version){bt(X,P,w);return}else P.isExternalTexture&&(X.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(s.TEXTURE_2D_ARRAY,X.__webglTexture,s.TEXTURE0+w)}function Ue(P,w){let X=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&X.__version!==P.version){bt(X,P,w);return}t.bindTexture(s.TEXTURE_3D,X.__webglTexture,s.TEXTURE0+w)}function ve(P,w){let X=n.get(P);if(P.version>0&&X.__version!==P.version){pn(X,P,w);return}t.bindTexture(s.TEXTURE_CUBE_MAP,X.__webglTexture,s.TEXTURE0+w)}let ke={[zn]:s.REPEAT,[mn]:s.CLAMP_TO_EDGE,[Ns]:s.MIRRORED_REPEAT},It={[ft]:s.NEAREST,[Qs]:s.NEAREST_MIPMAP_NEAREST,[Kr]:s.NEAREST_MIPMAP_LINEAR,[At]:s.LINEAR,[xo]:s.LINEAR_MIPMAP_NEAREST,[Wn]:s.LINEAR_MIPMAP_LINEAR},Be={[Jh]:s.NEVER,[Rc]:s.ALWAYS,[jh]:s.LESS,[Ac]:s.LEQUAL,[Qh]:s.EQUAL,[Ec]:s.GEQUAL,[ed]:s.GREATER,[td]:s.NOTEQUAL};function at(P,w){let X=w.magFilter,le=w.minFilter;if(w.type===kt&&w.format!==Jn&&w.format!==ri&&e.has("OES_texture_float_linear")===!1&&((X!==ft||le!==ft&&le!==Qs)&&Rn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),X=ft,le=le!==ft&&le!==At&&w.mipmaps.length>0?Qs:ft),s.texParameteri(P,s.TEXTURE_WRAP_S,ke[w.wrapS]),s.texParameteri(P,s.TEXTURE_WRAP_T,ke[w.wrapT]),(P===s.TEXTURE_3D||P===s.TEXTURE_2D_ARRAY)&&s.texParameteri(P,s.TEXTURE_WRAP_R,ke[w.wrapR]),s.texParameteri(P,s.TEXTURE_MAG_FILTER,It[X]),s.texParameteri(P,s.TEXTURE_MIN_FILTER,It[le]),w.compareFunction&&(s.texParameteri(P,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(P,s.TEXTURE_COMPARE_FUNC,Be[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===ft||w.minFilter!==Kr&&w.minFilter!==Wn||w.type===kt&&e.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let re=e.get("EXT_texture_filter_anisotropic");s.texParameterf(P,re.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,i.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function gt(P,w){let X=!1;P.__webglInit===void 0&&(P.__webglInit=!0,w.addEventListener("dispose",D),I(w));let le=w.source,re=f.get(le);re===void 0&&(re={},f.set(le,re));let de=Q(w);if(de!==P.__cacheKey){re[de]===void 0&&(re[de]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,X=!0),re[de].usedTimes++;let pe=re[P.__cacheKey];pe!==void 0&&(re[P.__cacheKey].usedTimes--,pe.usedTimes===0&&G(w)),P.__cacheKey=de,P.__webglTexture=re[de].texture}return X}function je(P,w,X){return Math.floor(Math.floor(P/X)/w)}function Gt(P,w,X,le){let de=P.updateRanges;if(de.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,w.width,w.height,X,le,w.data);else{de.sort((U,A)=>U.start-A.start);let pe=0;for(let U=1;U<de.length;U++){let A=de[pe],L=de[U],z=A.start+A.count,q=je(L.start,w.width,4),$=je(A.start,w.width,4);L.start<=z+1&&q===$&&je(L.start+L.count-1,w.width,4)===q?A.count=Math.max(A.count,L.start+L.count-A.start):(++pe,de[pe]=L)}de.length=pe+1;let ie=t.getParameter(s.UNPACK_ROW_LENGTH),ne=t.getParameter(s.UNPACK_SKIP_PIXELS),S=t.getParameter(s.UNPACK_SKIP_ROWS);t.pixelStorei(s.UNPACK_ROW_LENGTH,w.width);for(let U=0,A=de.length;U<A;U++){let L=de[U],z=Math.floor(L.start/4),q=Math.ceil(L.count/4),$=z%w.width,Z=Math.floor(z/w.width),ce=q,J=1;t.pixelStorei(s.UNPACK_SKIP_PIXELS,$),t.pixelStorei(s.UNPACK_SKIP_ROWS,Z),t.texSubImage2D(s.TEXTURE_2D,0,$,Z,ce,J,X,le,w.data)}P.clearUpdateRanges(),t.pixelStorei(s.UNPACK_ROW_LENGTH,ie),t.pixelStorei(s.UNPACK_SKIP_PIXELS,ne),t.pixelStorei(s.UNPACK_SKIP_ROWS,S)}}function bt(P,w,X){let le=s.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(le=s.TEXTURE_2D_ARRAY),w.isData3DTexture&&(le=s.TEXTURE_3D);let re=gt(P,w),de=w.source;t.bindTexture(le,P.__webglTexture,s.TEXTURE0+X);let pe=n.get(de);if(de.version!==pe.__version||re===!0){if(t.activeTexture(s.TEXTURE0+X),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){let J=Ze.getPrimaries(Ze.workingColorSpace),Se=w.colorSpace===Ci?null:Ze.getPrimaries(w.colorSpace),me=w.colorSpace===Ci||J===Se?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,w.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,me)}t.pixelStorei(s.UNPACK_ALIGNMENT,w.unpackAlignment);let ne=x(w.image,!1,i.maxTextureSize);ne=Fe(w,ne);let S=r.convert(w.format,w.colorSpace),U=r.convert(w.type),A=M(w.internalFormat,S,U,w.normalized,w.colorSpace,w.isVideoTexture);at(le,w);let L,z=w.mipmaps,q=w.isVideoTexture!==!0,$=pe.__version===void 0||re===!0,Z=de.dataReady,ce=y(w,ne);if(w.isDepthTexture)A=m(w.format===ri,w.type),$&&(q?t.texStorage2D(s.TEXTURE_2D,1,A,ne.width,ne.height):t.texImage2D(s.TEXTURE_2D,0,A,ne.width,ne.height,0,S,U,null));else if(w.isDataTexture)if(z.length>0){q&&$&&t.texStorage2D(s.TEXTURE_2D,ce,A,z[0].width,z[0].height);for(let J=0,Se=z.length;J<Se;J++)L=z[J],q?Z&&t.texSubImage2D(s.TEXTURE_2D,J,0,0,L.width,L.height,S,U,L.data):t.texImage2D(s.TEXTURE_2D,J,A,L.width,L.height,0,S,U,L.data);w.generateMipmaps=!1}else q?($&&t.texStorage2D(s.TEXTURE_2D,ce,A,ne.width,ne.height),Z&&Gt(w,ne,S,U)):t.texImage2D(s.TEXTURE_2D,0,A,ne.width,ne.height,0,S,U,ne.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){q&&$&&t.texStorage3D(s.TEXTURE_2D_ARRAY,ce,A,z[0].width,z[0].height,ne.depth);for(let J=0,Se=z.length;J<Se;J++)if(L=z[J],w.format!==Cn)if(S!==null)if(q){if(Z)if(w.layerUpdates.size>0){let me=Oc(L.width,L.height,w.format,w.type);for(let oe of w.layerUpdates){let ae=L.data.subarray(oe*me/L.data.BYTES_PER_ELEMENT,(oe+1)*me/L.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,J,0,0,oe,L.width,L.height,1,S,ae)}}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,J,0,0,0,L.width,L.height,ne.depth,S,L.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,J,A,L.width,L.height,ne.depth,0,L.data,0,0);else Pe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else q?Z&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,J,0,0,0,L.width,L.height,ne.depth,S,U,L.data):t.texImage3D(s.TEXTURE_2D_ARRAY,J,A,L.width,L.height,ne.depth,0,S,U,L.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{q&&$&&t.texStorage2D(s.TEXTURE_2D,ce,A,z[0].width,z[0].height);for(let J=0,Se=z.length;J<Se;J++)L=z[J],w.format!==Cn?S!==null?q?Z&&t.compressedTexSubImage2D(s.TEXTURE_2D,J,0,0,L.width,L.height,S,L.data):t.compressedTexImage2D(s.TEXTURE_2D,J,A,L.width,L.height,0,L.data):Pe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):q?Z&&t.texSubImage2D(s.TEXTURE_2D,J,0,0,L.width,L.height,S,U,L.data):t.texImage2D(s.TEXTURE_2D,J,A,L.width,L.height,0,S,U,L.data)}else if(w.isDataArrayTexture)if(q){if($&&t.texStorage3D(s.TEXTURE_2D_ARRAY,ce,A,ne.width,ne.height,ne.depth),Z)if(w.layerUpdates.size>0){let J=Oc(ne.width,ne.height,w.format,w.type);for(let Se of w.layerUpdates){let me=ne.data.subarray(Se*J/ne.data.BYTES_PER_ELEMENT,(Se+1)*J/ne.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Se,ne.width,ne.height,1,S,U,me)}w.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,ne.width,ne.height,ne.depth,S,U,ne.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,A,ne.width,ne.height,ne.depth,0,S,U,ne.data);else if(w.isData3DTexture)q?($&&t.texStorage3D(s.TEXTURE_3D,ce,A,ne.width,ne.height,ne.depth),Z&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,ne.width,ne.height,ne.depth,S,U,ne.data)):t.texImage3D(s.TEXTURE_3D,0,A,ne.width,ne.height,ne.depth,0,S,U,ne.data);else if(w.isFramebufferTexture){if($)if(q)t.texStorage2D(s.TEXTURE_2D,ce,A,ne.width,ne.height);else{let J=ne.width,Se=ne.height;for(let me=0;me<ce;me++)t.texImage2D(s.TEXTURE_2D,me,A,J,Se,0,S,U,null),J>>=1,Se>>=1}}else if(w.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){let J=s.canvas;if(J.getAttribute("content")!=="drawable"&&J.setAttribute("content","drawable"),ne.hasAttribute("drawable")||ne.setAttribute("drawable",""),ne.parentNode!==J){J.appendChild(ne),h.add(w),J.onpaint=ae=>{let we=ae.changedElements;for(let Le of h)we.includes(Le.image)&&(Le.needsUpdate=!0)},J.requestPaint();return}let Se;try{Se=J.getElementImageDefaultSize(ne)}catch(ae){if(ae.name!=="InvalidStateError")throw ae;J.requestPaint();return}let me=Math.ceil(Se.width),oe=Math.ceil(Se.height);if(me===0||oe===0)return;($||P.__width!==me||P.__height!==oe)&&(t.texImage2D(s.TEXTURE_2D,0,s.RGBA8,me,oe,0,s.RGBA,s.UNSIGNED_BYTE,null),P.__width=me,P.__height=oe),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,ne,{width:me,height:oe}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(z.length>0){if(q&&$){let J=Ve(z[0]);t.texStorage2D(s.TEXTURE_2D,ce,A,J.width,J.height)}for(let J=0,Se=z.length;J<Se;J++)L=z[J],q?Z&&t.texSubImage2D(s.TEXTURE_2D,J,0,0,S,U,L):t.texImage2D(s.TEXTURE_2D,J,A,S,U,L);w.generateMipmaps=!1}else if(q){if($){let J=Ve(ne);t.texStorage2D(s.TEXTURE_2D,ce,A,J.width,J.height)}Z&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,S,U,ne)}else t.texImage2D(s.TEXTURE_2D,0,A,S,U,ne);R(w)&&w.mipmapsAutoUpdate===!0&&b(le),pe.__version=de.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function pn(P,w,X){if(w.image.length!==6)return;let le=gt(P,w),re=w.source;t.bindTexture(s.TEXTURE_CUBE_MAP,P.__webglTexture,s.TEXTURE0+X);let de=n.get(re);if(re.version!==de.__version||le===!0){t.activeTexture(s.TEXTURE0+X);let pe=Ze.getPrimaries(Ze.workingColorSpace),ie=w.colorSpace===Ci?null:Ze.getPrimaries(w.colorSpace),ne=w.colorSpace===Ci||pe===ie?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,w.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),t.pixelStorei(s.UNPACK_ALIGNMENT,w.unpackAlignment),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ne);let S=w.isCompressedTexture||w.image[0].isCompressedTexture,U=w.image[0]&&w.image[0].isDataTexture,A=[];for(let oe=0;oe<6;oe++)!S&&!U?A[oe]=x(w.image[oe],!0,i.maxCubemapSize):A[oe]=U?w.image[oe].image:w.image[oe],A[oe]=Fe(w,A[oe]);let L=A[0],z=r.convert(w.format,w.colorSpace),q=r.convert(w.type),$=M(w.internalFormat,z,q,w.normalized,w.colorSpace),Z=w.isVideoTexture!==!0,ce=de.__version===void 0||le===!0,J=re.dataReady,Se=y(w,L);at(s.TEXTURE_CUBE_MAP,w);let me;if(w.isDepthTexture){if($=m(w.format===ri,w.type),ce)if(Z)t.texStorage2D(s.TEXTURE_CUBE_MAP,1,$,L.width,L.height);else for(let oe=0;oe<6;oe++)t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0,$,L.width,L.height,0,z,q,null)}else if(S){Z&&ce&&t.texStorage2D(s.TEXTURE_CUBE_MAP,Se,$,L.width,L.height);for(let oe=0;oe<6;oe++){me=A[oe].mipmaps;for(let ae=0;ae<me.length;ae++){let we=me[ae];w.format!==Cn?z!==null?Z?J&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,ae,0,0,we.width,we.height,z,we.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,ae,$,we.width,we.height,0,we.data):Pe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Z?J&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,ae,0,0,we.width,we.height,z,q,we.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,ae,$,we.width,we.height,0,z,q,we.data)}}}else{if(me=w.mipmaps,Z&&ce){me.length>0&&Se++;let oe=Ve(A[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,Se,$,oe.width,oe.height)}for(let oe=0;oe<6;oe++)if(U){Z?J&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0,0,0,A[oe].width,A[oe].height,z,q,A[oe].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0,$,A[oe].width,A[oe].height,0,z,q,A[oe].data);for(let ae=0;ae<me.length;ae++){let Le=me[ae].image[oe].image;Z?J&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,ae+1,0,0,Le.width,Le.height,z,q,Le.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,ae+1,$,Le.width,Le.height,0,z,q,Le.data)}}else{Z?J&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0,0,0,z,q,A[oe]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0,$,z,q,A[oe]);for(let ae=0;ae<me.length;ae++){let we=me[ae];Z?J&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,ae+1,0,0,z,q,we.image[oe]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,ae+1,$,z,q,we.image[oe])}}}R(w)&&w.mipmapsAutoUpdate===!0&&b(s.TEXTURE_CUBE_MAP),de.__version=re.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function $e(P,w,X,le,re,de){let pe=r.convert(X.format,X.colorSpace),ie=r.convert(X.type),ne=M(X.internalFormat,pe,ie,X.normalized,X.colorSpace),S=n.get(w),U=n.get(X);if(U.__renderTarget=w,!S.__hasExternalTextures){let A=Math.max(1,w.width>>de),L=Math.max(1,w.height>>de);re===s.TEXTURE_3D||re===s.TEXTURE_2D_ARRAY?t.texImage3D(re,de,ne,A,L,w.depth,0,pe,ie,null):t.texImage2D(re,de,ne,A,L,0,pe,ie,null)}t.bindFramebuffer(s.FRAMEBUFFER,P),ue(w)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,le,re,U.__webglTexture,0,pt(w)):(re===s.TEXTURE_2D||re>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&re<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,le,re,U.__webglTexture,de),t.bindFramebuffer(s.FRAMEBUFFER,null)}function yn(P,w,X){if(s.bindRenderbuffer(s.RENDERBUFFER,P),w.depthBuffer){let le=w.depthTexture,re=le&&le.isDepthTexture?le.type:null,de=m(w.stencilBuffer,re),pe=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ue(w)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,pt(w),de,w.width,w.height):X?s.renderbufferStorageMultisample(s.RENDERBUFFER,pt(w),de,w.width,w.height):s.renderbufferStorage(s.RENDERBUFFER,de,w.width,w.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,pe,s.RENDERBUFFER,P)}else{let le=w.textures;for(let re=0;re<le.length;re++){let de=le[re],pe=r.convert(de.format,de.colorSpace),ie=r.convert(de.type),ne=M(de.internalFormat,pe,ie,de.normalized,de.colorSpace);ue(w)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,pt(w),ne,w.width,w.height):X?s.renderbufferStorageMultisample(s.RENDERBUFFER,pt(w),ne,w.width,w.height):s.renderbufferStorage(s.RENDERBUFFER,ne,w.width,w.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Ot(P,w,X){let le=w.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(s.FRAMEBUFFER,P),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let re=n.get(w.depthTexture);re.__renderTarget=w;let de=le?w.depthTexture.image[0]:w.depthTexture.image;(!re.__webglTexture||de.width!==w.width||de.height!==w.height)&&(de.width=w.width,de.height=w.height,w.depthTexture.needsUpdate=!0),le?ve(w.depthTexture,0):fe(w.depthTexture,0);let pe=re.__webglTexture,ie=pt(w),ne=le?s.TEXTURE_CUBE_MAP_POSITIVE_X+X:s.TEXTURE_2D,S=w.depthTexture.format===ri?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(w.depthTexture.format===Jn)ue(w)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,S,ne,pe,0,ie):s.framebufferTexture2D(s.FRAMEBUFFER,S,ne,pe,0);else if(w.depthTexture.format===ri)ue(w)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,S,ne,pe,0,ie):s.framebufferTexture2D(s.FRAMEBUFFER,S,ne,pe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function it(P){let w=n.get(P),X=P.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==P.depthTexture){let le=P.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),le){let re=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,le.removeEventListener("dispose",re)};le.addEventListener("dispose",re),w.__depthDisposeCallback=re}w.__boundDepthTexture=le}if(P.depthTexture&&!w.__autoAllocateDepthBuffer)if(X)for(let le=0;le<6;le++)Ot(w.__webglFramebuffer[le],P,le);else P.texture.mipmaps.length>0?Ot(w.__webglFramebuffer[0],P,0):Ot(w.__webglFramebuffer,P,0);else if(X){w.__webglDepthbuffer=[];for(let le=0;le<6;le++)if(t.bindFramebuffer(s.FRAMEBUFFER,w.__webglFramebuffer[le]),w.__webglDepthbuffer[le]===void 0)w.__webglDepthbuffer[le]=s.createRenderbuffer(),yn(w.__webglDepthbuffer[le],P,!1);else{let re=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,de=w.__webglDepthbuffer[le];s.bindRenderbuffer(s.RENDERBUFFER,de),s.framebufferRenderbuffer(s.FRAMEBUFFER,re,s.RENDERBUFFER,de)}}else if(P.texture.mipmaps.length>0?t.bindFramebuffer(s.FRAMEBUFFER,w.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=s.createRenderbuffer(),yn(w.__webglDepthbuffer,P,!1);else{let re=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,de=w.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,de),s.framebufferRenderbuffer(s.FRAMEBUFFER,re,s.RENDERBUFFER,de)}t.bindFramebuffer(s.FRAMEBUFFER,null)}function ln(P,w,X){let le=n.get(P);w!==void 0&&$e(le.__webglFramebuffer,P,P.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),X!==void 0&&it(P)}function cn(P){let w=P.texture,X=n.get(P),le=n.get(w);P.addEventListener("dispose",O),I(P);let re=P.textures,de=P.isWebGLCubeRenderTarget===!0,pe=re.length>1;if(pe||(le.__webglTexture===void 0&&(le.__webglTexture=s.createTexture()),le.__version=w.version,a.memory.textures++),de){X.__webglFramebuffer=[];for(let ie=0;ie<6;ie++)if(w.mipmaps.length>0){X.__webglFramebuffer[ie]=[];for(let ne=0;ne<w.mipmaps.length;ne++)X.__webglFramebuffer[ie][ne]=s.createFramebuffer()}else X.__webglFramebuffer[ie]=s.createFramebuffer()}else{if(w.mipmaps.length>0){X.__webglFramebuffer=[];for(let ie=0;ie<w.mipmaps.length;ie++)X.__webglFramebuffer[ie]=s.createFramebuffer()}else X.__webglFramebuffer=s.createFramebuffer();if(pe)for(let ie=0,ne=re.length;ie<ne;ie++){let S=n.get(re[ie]);S.__webglTexture===void 0&&(S.__webglTexture=s.createTexture(),a.memory.textures++)}if(P.samples>0&&ue(P)===!1){X.__webglMultisampledFramebuffer=s.createFramebuffer(),X.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let ie=0;ie<re.length;ie++){let ne=re[ie];X.__webglColorRenderbuffer[ie]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,X.__webglColorRenderbuffer[ie]);let S=r.convert(ne.format,ne.colorSpace),U=r.convert(ne.type),A=M(ne.internalFormat,S,U,ne.normalized,ne.colorSpace,P.isXRRenderTarget===!0),L=pt(P);s.renderbufferStorageMultisample(s.RENDERBUFFER,L,A,P.width,P.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ie,s.RENDERBUFFER,X.__webglColorRenderbuffer[ie])}s.bindRenderbuffer(s.RENDERBUFFER,null),P.depthBuffer&&(X.__webglDepthRenderbuffer=s.createRenderbuffer(),yn(X.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(de){t.bindTexture(s.TEXTURE_CUBE_MAP,le.__webglTexture),at(s.TEXTURE_CUBE_MAP,w);for(let ie=0;ie<6;ie++)if(w.mipmaps.length>0)for(let ne=0;ne<w.mipmaps.length;ne++)$e(X.__webglFramebuffer[ie][ne],P,w,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ne);else $e(X.__webglFramebuffer[ie],P,w,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0);R(w)?b(s.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),t.unbindTexture()}else if(pe){for(let ie=0,ne=re.length;ie<ne;ie++){let S=re[ie],U=n.get(S),A=s.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(A=P.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(A,U.__webglTexture),at(A,S),$e(X.__webglFramebuffer,P,S,s.COLOR_ATTACHMENT0+ie,A,0),R(S)&&b(A)}t.unbindTexture()}else{let ie=s.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(ie=P.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(ie,le.__webglTexture),at(ie,w),w.mipmaps.length>0)for(let ne=0;ne<w.mipmaps.length;ne++)$e(X.__webglFramebuffer[ne],P,w,s.COLOR_ATTACHMENT0,ie,ne);else $e(X.__webglFramebuffer,P,w,s.COLOR_ATTACHMENT0,ie,0);R(w)?b(ie):w.mipmaps.length>0&&s.texParameteri(ie,s.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),t.unbindTexture()}P.depthBuffer&&it(P)}function V(P){let w=P.textures;for(let X=0,le=w.length;X<le;X++){let re=w[X];if(R(re)&&re.mipmapsAutoUpdate===!0){let de=E(P),pe=n.get(re).__webglTexture;t.bindTexture(de,pe),b(de),t.unbindTexture()}}}let Kt=[];function dt(P){if(P.samples>0){if(ue(P)===!1){let w=P.textures,X=P.width,le=P.height,re=s.COLOR_BUFFER_BIT,de=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,pe=n.get(P),ie=w.length>1;if(ie)for(let S=0;S<w.length;S++)t.bindFramebuffer(s.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+S,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,pe.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+S,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,pe.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,pe.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,pe.__webglFramebuffer);for(let S=0;S<w.length;S++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(re|=s.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(re|=s.STENCIL_BUFFER_BIT)),ie){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,pe.__webglColorRenderbuffer[S]);let U=n.get(w[S]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,U,0)}s.blitFramebuffer(0,0,X,le,0,0,X,le,re,s.NEAREST),o===!0&&(Kt.length=0,Kt.push(s.COLOR_ATTACHMENT0+S),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&Kt.push(de),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Kt))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ie)for(let S=0;S<w.length;S++){t.bindFramebuffer(s.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+S,s.RENDERBUFFER,pe.__webglColorRenderbuffer[S]);let U=n.get(w[S]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,pe.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+S,s.TEXTURE_2D,U,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,pe.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&o){let w=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[w])}}}function pt(P){return Math.min(i.maxSamples,P.samples)}function ue(P){let w=n.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Et(P){let w=a.render.frame;u.get(P)!==w&&(u.set(P,w),P.update())}function Fe(P,w){let X=P.colorSpace,le=P.format,re=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||X!==Zt&&X!==Ci&&(Ze.getTransfer(X)===ut?(le!==Cn||re!==vn)&&Pe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ze("WebGLTextures: Unsupported texture color space:",X)),w}function Ve(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=De,this.resetTextureUnits=te,this.getTextureUnits=ge,this.setTextureUnits=he,this.setTexture2D=fe,this.setTexture2DArray=Me,this.setTexture3D=Ue,this.setTextureCube=ve,this.rebindTextures=ln,this.setupRenderTarget=cn,this.updateRenderTargetMipmap=V,this.updateMultisampleRenderTarget=dt,this.setupDepthRenderbuffer=it,this.setupFrameBufferTexture=$e,this.useMultisampledRTT=ue,this.dispose=H}function ox(s,e){function t(n,i=Ci){let r,a=Ze.getTransfer(i);if(n===vn)return s.UNSIGNED_BYTE;if(n===yo)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Mo)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Mc)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Sc)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===vc)return s.BYTE;if(n===yc)return s.SHORT;if(n===er)return s.UNSIGNED_SHORT;if(n===vo)return s.INT;if(n===Xn)return s.UNSIGNED_INT;if(n===kt)return s.FLOAT;if(n===dn)return s.HALF_FLOAT;if(n===bc)return s.ALPHA;if(n===wc)return s.RGB;if(n===Cn)return s.RGBA;if(n===Jn)return s.DEPTH_COMPONENT;if(n===ri)return s.DEPTH_STENCIL;if(n===So)return s.RED;if(n===bo)return s.RED_INTEGER;if(n===Xi)return s.RG;if(n===wo)return s.RG_INTEGER;if(n===To)return s.RGBA_INTEGER;if(n===$r||n===Zr||n===Jr||n===jr)if(a===ut)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===$r)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Zr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Jr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===jr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===$r)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Zr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Jr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===jr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ao||n===Eo||n===Ro||n===Co)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ao)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Eo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ro)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Co)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Io||n===Po||n===Lo||n===No||n===Do||n===Qr||n===Uo)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Io||n===Po)return a===ut?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Lo)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===No)return r.COMPRESSED_R11_EAC;if(n===Do)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Qr)return r.COMPRESSED_RG11_EAC;if(n===Uo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Fo||n===Oo||n===Bo||n===zo||n===ko||n===Go||n===Vo||n===Ho||n===Wo||n===Xo||n===qo||n===Yo||n===Ko||n===$o)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Fo)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Oo)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Bo)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===zo)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ko)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Go)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Vo)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ho)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Wo)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Xo)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===qo)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Yo)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ko)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===$o)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Zo||n===Jo||n===jo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Zo)return a===ut?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Jo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===jo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Qo||n===el||n===ea||n===tl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Qo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===el)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ea)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===tl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===us?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:t}}var lx=`
void main() {
gl_Position = vec4(position, 1.0);
}`,cx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;
void main() {
vec2 coord = vec2(gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight);
if (coord.x >= 1.0) {
gl_FragDepth = texture(depthColor, vec3(coord.x - 1.0, coord.y, 1)).r;
} else {
gl_FragDepth = texture(depthColor, vec3(coord.x, coord.y, 0)).r;
}
}`,Yc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Nr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ei({vertexShader:lx,fragmentShader:cx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Dt(new rs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Kc=class extends jn{constructor(e,t){super();let n=this,i=null,r=1,a=null,l="local-floor",o=1,c=null,u=null,h=null,d=null,f=null,_=null,v=typeof XRWebGLBinding<"u",g=new Yc,p={},x=t.getContextAttributes(),R=null,b=null,E=[],M=[],m=new Oe,y=null,I=null,C=new Ht;C.viewport=new nt;let D=new Ht;D.viewport=new nt;let O=[C,D],N=new _o,F=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let fe=E[Q];return fe===void 0&&(fe=new zs,E[Q]=fe),fe.getTargetRaySpace()},this.getControllerGrip=function(Q){let fe=E[Q];return fe===void 0&&(fe=new zs,E[Q]=fe),fe.getGripSpace()},this.getHand=function(Q){let fe=E[Q];return fe===void 0&&(fe=new zs,E[Q]=fe),fe.getHandSpace()};function W(Q){let fe=M.indexOf(Q.inputSource);if(fe===-1)return;let Me=E[fe];Me!==void 0&&(Me.update(Q.inputSource,Q.frame,c||a),Me.dispatchEvent({type:Q.type,data:Q.inputSource}))}function G(){i.removeEventListener("select",W),i.removeEventListener("selectstart",W),i.removeEventListener("selectend",W),i.removeEventListener("squeeze",W),i.removeEventListener("squeezestart",W),i.removeEventListener("squeezeend",W),i.removeEventListener("end",G),i.removeEventListener("inputsourceschange",se);for(let Q=0;Q<E.length;Q++){let fe=M[Q];fe!==null&&(M[Q]=null,E[Q].disconnect(fe))}F=null,H=null,g.reset();for(let Q in p)delete p[Q];if(e.setRenderTarget(R),f=null,d=null,h=null,i=null,b=null,De.stop(),n.isPresenting=!1,e.setPixelRatio(y),e.setSize(m.width,m.height,!1),I!==null){let Q=I.camera;Q.fov=I.fov,Q.zoom=I.zoom,Q.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){r=Q,n.isPresenting===!0&&Pe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){l=Q,n.isPresenting===!0&&Pe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&v&&(h=new XRWebGLBinding(i,t)),h},this.getFrame=function(){return _},this.getSession=function(){return i},this.setSession=async function(Q){if(i=Q,i!==null){if(R=e.getRenderTarget(),i.addEventListener("select",W),i.addEventListener("selectstart",W),i.addEventListener("selectend",W),i.addEventListener("squeeze",W),i.addEventListener("squeezestart",W),i.addEventListener("squeezeend",W),i.addEventListener("end",G),i.addEventListener("inputsourceschange",se),x.xrCompatible!==!0&&await t.makeXRCompatible(),y=e.getPixelRatio(),e.getSize(m),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Me=null,Ue=null,ve=null;x.depth&&(ve=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Me=x.stencil?ri:Jn,Ue=x.stencil?us:Xn);let ke={colorFormat:t.RGBA8,depthFormat:ve,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(ke),i.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),b=new bn(d.textureWidth,d.textureHeight,{format:Cn,type:vn,depthTexture:new Si(d.textureWidth,d.textureHeight,Ue,void 0,void 0,void 0,void 0,void 0,void 0,Me),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Me={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,t,Me),i.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new bn(f.framebufferWidth,f.framebufferHeight,{format:Cn,type:vn,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(o),c=null,a=await i.requestReferenceSpace(l),De.setContext(i),De.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function se(Q){for(let fe=0;fe<Q.removed.length;fe++){let Me=Q.removed[fe],Ue=M.indexOf(Me);Ue>=0&&(M[Ue]=null,E[Ue].disconnect(Me))}for(let fe=0;fe<Q.added.length;fe++){let Me=Q.added[fe],Ue=M.indexOf(Me);if(Ue===-1){for(let ke=0;ke<E.length;ke++)if(ke>=M.length){M.push(Me),Ue=ke;break}else if(M[ke]===null){M[ke]=Me,Ue=ke;break}if(Ue===-1)break}let ve=E[Ue];ve&&ve.connect(Me)}}function j(Q,fe){fe===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(fe.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(i===null)return;let fe=Q.near,Me=Q.far;g.texture!==null&&(g.depthNear>0&&(fe=g.depthNear),g.depthFar>0&&(Me=g.depthFar)),N.near=D.near=C.near=fe,N.far=D.far=C.far=Me,(F!==N.near||H!==N.far)&&(i.updateRenderState({depthNear:N.near,depthFar:N.far}),F=N.near,H=N.far),N.layers.mask=Q.layers.mask|6,C.layers.mask=N.layers.mask&-5,D.layers.mask=N.layers.mask&-3;let Ue=Q.parent,ve=N.cameras;j(N,Ue);for(let ke=0;ke<ve.length;ke++)j(ve[ke],Ue);N.projectionMatrix.copy(C.projectionMatrix),N.projectionMatrixInverse.copy(C.projectionMatrixInverse),I===null&&Q.isPerspectiveCamera&&(I={camera:Q,fov:Q.fov,zoom:Q.zoom}),te(Q,N,Ue)};function te(Q,fe,Me){Me===null?Q.matrix.copy(fe.matrixWorld):(Q.matrix.copy(Me.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(fe.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(fe.projectionMatrix),Q.projectionMatrixInverse.copy(fe.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=ns*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&f===null))return o},this.setFoveation=function(Q){o=Q,d!==null&&(d.fixedFoveation=Q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Q)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(N)},this.getCameraTexture=function(Q){return p[Q]};let ge=null;function he(Q,fe){if(u=fe.getViewerPose(c||a),_=fe,u!==null){let Me=u.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let Ue=!1;Me.length!==N.cameras.length&&(N.cameras.length=0,Ue=!0);for(let Be=0;Be<Me.length;Be++){let at=Me[Be],gt=null;if(f!==null)gt=f.getViewport(at);else{let Gt=h.getViewSubImage(d,at);gt=Gt.viewport,Be===0&&(e.setRenderTargetTextures(b,Gt.colorTexture,Gt.depthStencilTexture),e.setRenderTarget(b))}let je=O[Be];je===void 0&&(je=new Ht,je.layers.enable(Be),je.viewport=new nt,O[Be]=je),je.matrix.fromArray(at.transform.matrix),je.matrix.decompose(je.position,je.quaternion,je.scale),je.projectionMatrix.fromArray(at.projectionMatrix),je.projectionMatrixInverse.copy(je.projectionMatrix).invert(),je.viewport.set(gt.x,gt.y,gt.width,gt.height),Be===0&&(N.matrix.copy(je.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Ue===!0&&N.cameras.push(je)}let ve=i.enabledFeatures;if(ve&&ve.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&v){h=n.getBinding();let Be=h.getDepthInformation(Me[0]);Be&&Be.isValid&&Be.texture&&g.init(Be,i.renderState)}if(ve&&ve.includes("camera-access")&&v){e.state.unbindTexture(),h=n.getBinding();for(let Be=0;Be<Me.length;Be++){let at=Me[Be].camera;if(at){let gt=p[at];gt||(gt=new Nr,p[at]=gt);let je=h.getCameraImage(at);gt.sourceTexture=je}}}}for(let Me=0;Me<E.length;Me++){let Ue=M[Me],ve=E[Me];Ue!==null&&ve!==void 0&&ve.update(Ue,fe,c||a)}ge&&ge(Q,fe),fe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:fe}),_=null}let De=new Pd;De.setAnimationLoop(he),this.setAnimationLoop=function(Q){ge=Q},this.dispose=function(){}}},ux=new We,Gd=new He;Gd.set(-1,0,0,0,1,0,0,0,1);function hx(s,e){function t(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,Dc(s)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function i(g,p,x,R,b){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(g,p):p.isMeshLambertMaterial?(r(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(g,p),h(g,p)):p.isMeshPhongMaterial?(r(g,p),u(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(g,p),d(g,p),p.isMeshPhysicalMaterial&&f(g,p,b)):p.isMeshMatcapMaterial?(r(g,p),_(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),v(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&l(g,p)):p.isPointsMaterial?o(g,p,x,R):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,t(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Jt&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,t(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Jt&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,t(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,t(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let x=e.get(p),R=x.envMap,b=x.envMapRotation;R&&(g.envMap.value=R,g.envMapRotation.value.setFromMatrix4(ux.makeRotationFromEuler(b)).transpose(),R.isCubeTexture&&R.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Gd),g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform))}function l(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function o(g,p,x,R){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*x,g.scale.value=R*.5,p.map&&(g.map.value=p.map,t(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function u(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function h(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function d(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,x){g.ior.value=p.ior,p.diffuseRoughness>0&&(g.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=p.diffuseRoughnessMap,t(p.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Jt&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.retroreflectivity>0&&(g.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=x.texture,g.transmissionSamplerSize.value.set(x.width,x.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,g.specularIntensityMapTransform))}function _(g,p){p.matcap&&(g.matcap.value=p.matcap)}function v(g,p){let x=e.get(p).light;g.referencePosition.value.setFromMatrixPosition(x.matrixWorld),g.nearDistance.value=x.shadow.camera.near,g.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function dx(s,e,t,n){let i={},r={};function a(x,R){let b=R.program;n.uniformBlockBinding(x,b,i[x.id])}function l(x,R){let b=i[x.id];b===void 0&&(_(x),b=o(x),i[x.id]=b,x.addEventListener("dispose",g));let E=R.program;n.updateUBOMapping(x,E);let M=e.render.frame;r[x.id]!==M&&(c(x),r[x.id]=M)}function o(x){let R=s.createBuffer(),b=x.__size,E=x.usage;return s.bindBuffer(s.UNIFORM_BUFFER,R),s.bufferData(s.UNIFORM_BUFFER,b,E),s.bindBuffer(s.UNIFORM_BUFFER,null),R}function c(x){let R=i[x.id],b=x.uniforms,E=x.__cache;s.bindBuffer(s.UNIFORM_BUFFER,R);for(let M=0,m=b.length;M<m;M++){let y=b[M];if(Array.isArray(y))for(let I=0,C=y.length;I<C;I++)u(y[I],M,I,E);else u(y,M,0,E)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function u(x,R,b,E){if(d(x,R,b,E)===!0){let M=x.__offset,m=x.value;if(Array.isArray(m)){let y=0;for(let I=0;I<m.length;I++){let C=m[I],D=v(C,!0);h(C,x.__data,y),y+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else h(m,x.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,M,x.__data)}}function h(x,R,b){typeof x=="number"||typeof x=="boolean"?R[b]=x:x.isMatrix3?(R[b]=x.elements[0],R[b+1]=x.elements[1],R[b+2]=x.elements[2],R[b+3]=0,R[b+4]=x.elements[3],R[b+5]=x.elements[4],R[b+6]=x.elements[5],R[b+7]=0,R[b+8]=x.elements[6],R[b+9]=x.elements[7],R[b+10]=x.elements[8],R[b+11]=0):ArrayBuffer.isView(x)?R.set(x.subarray(0,R.length-b),b):x.toArray(R,b)}function d(x,R,b,E){let M=x.value,m=R+"_"+b;if(Array.isArray(M)){E[m]===void 0&&(E[m]=[]);let y=E[m],I=!1;for(let C=0;C<M.length;C++)f(M[C],y,C)===!0&&(I=!0);return I}return f(M,E,m)}function f(x,R,b){if(R[b]===void 0)return typeof x=="number"||typeof x=="boolean"?R[b]=x:ArrayBuffer.isView(x)?R[b]=x.slice():R[b]=x.clone(),!0;{let E=R[b];if(typeof x=="number"||typeof x=="boolean"){if(E!==x)return R[b]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(E.equals(x)===!1)return E.copy(x),!0}}return!1}function _(x){let R=x.uniforms,b=0,E=16;for(let m=0,y=R.length;m<y;m++){let I=Array.isArray(R[m])?R[m]:[R[m]];for(let C=0,D=I.length;C<D;C++){let O=I[C],N=Array.isArray(O.value)?O.value:[O.value],F=Array.isArray(R[m])||Array.isArray(O.value),H=b;for(let G=0,se=N.length;G<se;G++){let j=N[G],te=v(j,F),ge=b%E,he=ge%te.boundary,De=ge+he;b+=he,De!==0&&E-De<te.storage&&(b+=E-De),G===0&&(H=b),b+=te.storage}let W=O.type==="int"?Int32Array:O.type==="uint"?Uint32Array:Float32Array;O.__data=new W((b-H)/Float32Array.BYTES_PER_ELEMENT),O.__offset=H}}let M=b%E;return M>0&&(b+=E-M),x.__size=b,x.__cache={},this}function v(x,R){let b={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(b.boundary=4,b.storage=4):x.isVector2?(b.boundary=8,b.storage=8):x.isVector3||x.isColor?(b.boundary=16,b.storage=12):x.isVector4?(b.boundary=16,b.storage=16):x.isMatrix3?(b.boundary=16,b.storage=48):x.isMatrix4?(b.boundary=16,b.storage=64):x.isTexture?Pe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(b.boundary=16,b.storage=x.byteLength):Pe("WebGLRenderer: Unsupported uniform value type.",x),R===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function g(x){let R=x.target;R.removeEventListener("dispose",g),s.deleteBuffer(i[R.id]),delete i[R.id],delete r[R.id]}function p(){for(let x in i)s.deleteBuffer(i[x]);i={},r={}}return{bind:a,update:l,dispose:p}}var fx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),oi=null;function px(){return oi===null&&(oi=new Qn(fx,16,16,Xi,dn),oi.name="DFG_LUT",oi.minFilter=At,oi.magFilter=At,oi.wrapS=mn,oi.wrapT=mn,oi.generateMipmaps=!1,oi.needsUpdate=!0),oi}var cl=class{constructor(e={}){let{canvas:t=nd(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:l=!1,premultipliedAlpha:o=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:f=vn}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=a;let v=f,g=new Set([To,wo,bo]),p=new Set([vn,Xn,er,us,yo,Mo]),x=new Uint32Array(4),R=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]},E=null,M=null,m=[],y=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=si,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,D=!1,O=null,N=null,F=null,H=null;this._outputColorSpace=vt;let W=0,G=0,se=null,j=-1,te=null,ge=new nt,he=new nt,De=null,Q=new Ce(0),fe=0,Me=t.width,Ue=t.height,ve=1,ke=null,It=null,Be=new nt(0,0,Me,Ue),at=new nt(0,0,Me,Ue),gt=!1,je=new zi,Gt=new io,bt=!1,pn=!1,$e=new We,yn=new k,Ot=new nt,it={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ln=!1;function cn(){return se===null?ve:1}let V=n;function Kt(T,B){return t.getContext(T,B)}let dt,pt,ue,Et,Fe,Ve,P,w,X,le,re,de,pe,ie,ne,S,U,A,L,z,q,$,Z;try{let T={alpha:!0,depth:i,stencil:r,antialias:l,premultipliedAlpha:o,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",Se,!1),t.addEventListener("webglcontextrestored",me,!1),t.addEventListener("webglcontextcreationerror",oe,!1),V===null){let B="webgl2";if(V=Kt(B,T),V===null)throw Kt(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ce()}catch(T){throw t.removeEventListener("webglcontextlost",Se,!1),t.removeEventListener("webglcontextrestored",me,!1),t.removeEventListener("webglcontextcreationerror",oe,!1),ze("WebGLRenderer: "+T.message),T}function ce(){dt=new T0(V),dt.init(),q=new ox(V,dt),pt=new p0(V,dt,e,q),ue=new rx(V,dt),pt.reversedDepthBuffer&&d&&ue.buffers.depth.setReversed(!0),N=V.createFramebuffer(),F=V.createFramebuffer(),H=V.createFramebuffer(),Et=new R0(V),Fe=new X_,Ve=new ax(V,dt,ue,Fe,pt,q,Et),P=new w0(C),w=new Ep(V),$=new d0(V,w),X=new A0(V,w,Et,$),le=new I0(V,X,w,$,Et),A=new C0(V,pt,Ve),ne=new m0(Fe),re=new W_(C,P,dt,pt,$,ne),de=new hx(C,Fe),pe=new Y_,ie=new Q_(dt),U=new h0(C,P,ue,le,_,o),S=new sx(C,le,pt),Z=new dx(V,Et,pt,ue),L=new f0(V,dt,Et),z=new E0(V,dt,Et),Et.programs=re.programs,C.capabilities=pt,C.extensions=dt,C.properties=Fe,C.renderLists=pe,C.shadowMap=S,C.state=ue,C.info=Et}v!==vn&&(I=new L0(v,t.width,t.height,l,i,r));let J=new Kc(C,V);this.xr=J,this.getContext=function(){return V},this.getContextAttributes=function(){return V.getContextAttributes()},this.forceContextLoss=function(){let T=dt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=dt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return ve},this.setPixelRatio=function(T){T===void 0||T===ve||(ve=T,this.setSize(Me,Ue,!1))},this.getSize=function(T){return T.set(Me,Ue)},this.setSize=function(T,B,ee=!0){if(J.isPresenting){Pe("WebGLRenderer: Can't change size while VR device is presenting.");return}Me=T,Ue=B,t.width=Math.floor(T*ve),t.height=Math.floor(B*ve),ee===!0&&(t.style.width=T+"px",t.style.height=B+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,T,B)},this.getDrawingBufferSize=function(T){return T.set(Me*ve,Ue*ve).floor()},this.setDrawingBufferSize=function(T,B,ee){Me=T,Ue=B,ve=ee,t.width=Math.floor(T*ee),t.height=Math.floor(B*ee),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,T,B)},this.setEffects=function(T){if(v===vn){ze("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let B=0;B<T.length;B++)if(T[B].isOutputPass===!0){Pe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(ge)},this.getViewport=function(T){return T.copy(Be)},this.setViewport=function(T,B,ee,Y){T.isVector4?Be.set(T.x,T.y,T.z,T.w):Be.set(T,B,ee,Y),ue.viewport(ge.copy(Be).multiplyScalar(cn()).round())},this.getScissor=function(T){return T.copy(at)},this.setScissor=function(T,B,ee,Y){T.isVector4?at.set(T.x,T.y,T.z,T.w):at.set(T,B,ee,Y),ue.scissor(he.copy(at).multiplyScalar(cn()).round())},this.getScissorTest=function(){return gt},this.setScissorTest=function(T){ue.setScissorTest(gt=T)},this.setOpaqueSort=function(T){ke=T},this.setTransparentSort=function(T){It=T},this.getClearColor=function(T){return T.copy(U.getClearColor())},this.setClearColor=function(){U.setClearColor(...arguments)},this.getClearAlpha=function(){return U.getClearAlpha()},this.setClearAlpha=function(){U.setClearAlpha(...arguments)},this.clear=function(T=!0,B=!0,ee=!0){let Y=0;if(T){let K=!1;if(se!==null){let _e=se.texture.format;K=g.has(_e)}if(K){let _e=se.texture.type,Ae=p.has(_e),xe=U.getClearColor(),be=U.getClearAlpha(),Ne=xe.r,Ge=xe.g,et=xe.b;Ae?(x[0]=Ne,x[1]=Ge,x[2]=et,x[3]=be,V.clearBufferuiv(V.COLOR,0,x)):(R[0]=Ne,R[1]=Ge,R[2]=et,R[3]=be,V.clearBufferiv(V.COLOR,0,R))}else Y|=V.COLOR_BUFFER_BIT}B&&(Y|=V.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ee&&(Y|=V.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Y!==0&&V.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),O=T},this.dispose=function(){t.removeEventListener("webglcontextlost",Se,!1),t.removeEventListener("webglcontextrestored",me,!1),t.removeEventListener("webglcontextcreationerror",oe,!1),I!==null&&I.dispose(),U.dispose(),pe.dispose(),ie.dispose(),Ve.dispose(),Fe.dispose(),P.dispose(),le.dispose(),X.dispose(),$.dispose(),Z.dispose(),re.dispose(),J.dispose(),J.removeEventListener("sessionstart",Ye),J.removeEventListener("sessionend",tt),mt.stop()};function Se(T){T.preventDefault(),Sr("WebGLRenderer: Context Lost."),D=!0}function me(){Sr("WebGLRenderer: Context Restored."),D=!1;let T=Et.autoReset,B=S.enabled,ee=S.autoUpdate,Y=S.needsUpdate,K=S.type;ce(),Et.autoReset=T,S.enabled=B,S.autoUpdate=ee,S.needsUpdate=Y,S.type=K}function oe(T){ze("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function ae(T){let B=T.target;B.removeEventListener("dispose",ae),we(B)}function we(T){Le(T),Fe.remove(T)}function Le(T){let B=Fe.get(T).programs;B!==void 0&&(B.forEach(function(ee){re.releaseProgram(ee)}),(T.isShaderMaterial||T.isNodeMaterial)&&re.releaseShaderCache(T))}this.renderBufferDirect=function(T,B,ee,Y,K,_e){B===null&&(B=it);let Ae=K.isMesh&&K.matrixWorld.determinantAffine()<0,xe=_l(T,B,ee,Y,K);ue.setMaterial(Y,Ae);let be=ee.index,Ne=1;if(Y.wireframe===!0){if(be=X.getWireframeAttribute(ee),be===void 0)return;Ne=2}let Ge=ee.drawRange,et=ee.attributes.position,Re=Ge.start*Ne,Qe=(Ge.start+Ge.count)*Ne;_e!==null&&(Re=Math.max(Re,_e.start*Ne),Qe=Math.min(Qe,(_e.start+_e.count)*Ne)),be!==null?(Re=Math.max(Re,0),Qe=Math.min(Qe,be.count)):et!=null&&(Re=Math.max(Re,0),Qe=Math.min(Qe,et.count));let Nt=Qe-Re;if(Nt<0||Nt===1/0)return;$.setup(K,Y,xe,ee,be);let St,_t=L;if(be!==null&&(St=w.get(be),_t=z,_t.setIndex(St)),K.isMesh)Y.wireframe===!0?(ue.setLineWidth(Y.wireframeLinewidth*cn()),_t.setMode(V.LINES)):_t.setMode(V.TRIANGLES);else if(K.isLine){let Qt=Y.linewidth;Qt===void 0&&(Qt=1),ue.setLineWidth(Qt*cn()),K.isLineSegments?_t.setMode(V.LINES):K.isLineLoop?_t.setMode(V.LINE_LOOP):_t.setMode(V.LINE_STRIP)}else K.isPoints?_t.setMode(V.POINTS):K.isSprite&&_t.setMode(V.TRIANGLES);if(K.isBatchedMesh)if(dt.get("WEBGL_multi_draw"))_t.renderMultiDraw(K._multiDrawStarts,K._multiDrawCounts,K._multiDrawCount);else{let Qt=K._multiDrawStarts,Ee=K._multiDrawCounts,un=K._multiDrawCount,lt=be?w.get(be).bytesPerElement:1,Yi=Fe.get(Y).currentProgram.getUniforms();for(let en=0;en<un;en++)Yi.setValue(V,"_gl_DrawID",en),_t.render(Qt[en]/lt,Ee[en])}else if(K.isInstancedMesh)_t.renderInstances(Re,Nt,K.count);else if(ee.isInstancedBufferGeometry){let Qt=ee._maxInstanceCount!==void 0?ee._maxInstanceCount:1/0,Ee=Math.min(ee.instanceCount,Qt);_t.renderInstances(Re,Nt,Ee)}else _t.render(Re,Nt)};function qe(T,B,ee,Y){O!==null&&T.isNodeMaterial&&O.setObject(Y,T),bt===!0&&ne.setState(T,ee,!1),T.transparent===!0&&T.side===an&&T.forceSinglePass===!1?(T.side=Jt,T.needsUpdate=!0,jt(T,B,Y),T.side=ii,T.needsUpdate=!0,jt(T,B,Y),T.side=an):jt(T,B,Y)}this.compile=function(T,B,ee=null){ee===null&&(ee=T),O!==null&&O.renderStart(T,B,ee),M=ie.get(ee),M.init(B),y.push(M),ee.traverseVisible(function(K){K.isLight&&K.layers.test(B.layers)&&(M.pushLight(K),K.castShadow&&M.pushShadow(K))}),T!==ee&&T.traverseVisible(function(K){K.isLight&&K.layers.test(B.layers)&&(M.pushLight(K),K.castShadow&&M.pushShadow(K))}),M.setupLights(),O!==null&&O.updateLights(M.state.lightsArray),pn=this.localClippingEnabled,bt=ne.init(this.clippingPlanes,pn),bt===!0&&ne.setGlobalState(this.clippingPlanes,B),O!==null&&S.render(M.state.shadowsArray,ee,B);let Y=new Set;return T.traverse(function(K){if(!(K.isMesh||K.isPoints||K.isLine||K.isSprite))return;let _e=K.material;if(_e)if(Array.isArray(_e))for(let Ae=0;Ae<_e.length;Ae++){let xe=_e[Ae];qe(xe,ee,B,K),Y.add(xe)}else qe(_e,ee,B,K),Y.add(_e)}),M=y.pop(),O!==null&&O.renderEnd(),Y},this.compileAsync=function(T,B,ee=null){let Y=this.compile(T,B,ee);return new Promise(K=>{function _e(){if(Y.forEach(function(Ae){let be=Fe.get(Ae).currentProgram;(be===void 0||be.isReady())&&Y.delete(Ae)}),Y.size===0){K(T);return}setTimeout(_e,10)}dt.get("KHR_parallel_shader_compile")!==null?_e():setTimeout(_e,10)})};let Ie=null;function Te(T){Ie&&Ie(T)}function Ye(){mt.stop()}function tt(){mt.start()}let mt=new Pd;mt.setAnimationLoop(Te),typeof self<"u"&&mt.setContext(self),this.setAnimationLoop=function(T){Ie=T,J.setAnimationLoop(T),T===null?mt.stop():mt.start()},J.addEventListener("sessionstart",Ye),J.addEventListener("sessionend",tt),this.render=function(T,B){if(B!==void 0&&B.isCamera!==!0){ze("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;O!==null&&O.renderStart(T,B);let ee=J.enabled===!0&&J.isPresenting===!0,Y=I!==null&&(se===null||ee)&&I.begin(C,se);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),J.enabled===!0&&J.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(J.cameraAutoUpdate===!0&&J.updateCamera(B),B=J.getCamera()),T.isScene===!0&&T.onBeforeRender(C,T,B,se),M=ie.get(T,y.length),M.init(B),M.state.textureUnits=Ve.getTextureUnits(),y.push(M),$e.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),B.isArrayCamera?Gt.setFromArrayCamera(B):je.setFromProjectionMatrix($e,En,B.reversedDepth),pn=this.localClippingEnabled,bt=ne.init(this.clippingPlanes,pn),E=pe.get(T,m.length),E.init(),m.push(E),this.info.render.frame++,J.enabled===!0&&J.isPresenting===!0){let Ae=C.xr.getDepthSensingMesh();Ae!==null&&Bt(Ae,B,-1/0,C.sortObjects)}Bt(T,B,0,C.sortObjects),E.finish(),O!==null&&O.updateLights(M.state.lightsArray),C.sortObjects===!0&&E.sort(ke,It),ln=J.enabled===!1||J.isPresenting===!1||J.hasDepthSensing()===!1,ln&&U.addToRenderList(E,T),this.info.autoReset===!0&&this.info.reset(),bt===!0&&ne.beginShadows();let K=M.state.shadowsArray;if(S.render(K,T,B),bt===!0&&ne.endShadows(),(Y&&I.hasRenderPass())===!1){let Ae=E.opaque,xe=E.transmissive;if(M.setupLights(),B.isArrayCamera){let be=B.cameras;if(xe.length>0)for(let Ne=0,Ge=be.length;Ne<Ge;Ne++){let et=be[Ne];ot(Ae,xe,T,et)}ln&&U.render(T);for(let Ne=0,Ge=be.length;Ne<Ge;Ne++){let et=be[Ne];Rt(E,T,et,et.viewport)}}else xe.length>0&&ot(Ae,xe,T,B),ln&&U.render(T),Rt(E,T,B)}se!==null&&G===0&&(Ve.updateMultisampleRenderTarget(se),Ve.updateRenderTargetMipmap(se)),Y&&I.end(C),T.isScene===!0&&T.onAfterRender(C,T,B),$.resetDefaultState(),j=-1,te=null,y.pop(),y.length>0?(M=y[y.length-1],Ve.setTextureUnits(M.state.textureUnits),bt===!0&&ne.setGlobalState(C.clippingPlanes,M.state.camera)):M=null,m.pop(),m.length>0?E=m[m.length-1]:E=null,O!==null&&O.renderEnd()};function Bt(T,B,ee,Y){if(T.visible===!1)return;if(T.layers.test(B.layers)){if(T.isGroup)ee=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(B);else if(T.isLight)M.pushLight(T),T.castShadow&&M.pushShadow(T);else if(T.isSprite){let Ae=B.isArrayCamera?Gt:je;if(!T.frustumCulled||T.intersectsFrustum(Ae)){Y&&Ot.setFromMatrixPosition(T.matrixWorld).applyMatrix4($e);let xe=le.update(T),be=T.material;be.visible&&E.push(T,xe,be,ee,Ot.z,null,B)}}else if(T.isMesh||T.isLine||T.isPoints){let Ae=B.isArrayCamera?Gt:je;if(!T.frustumCulled||T.intersectsFrustum(Ae)){let xe=le.update(T),be=T.material;if(Y&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Ot.copy(T.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),Ot.copy(xe.boundingSphere.center)),Ot.applyMatrix4(T.matrixWorld).applyMatrix4($e)),Array.isArray(be)){let Ne=xe.groups;for(let Ge=0,et=Ne.length;Ge<et;Ge++){let Re=Ne[Ge],Qe=be[Re.materialIndex];Qe&&Qe.visible&&E.push(T,xe,Qe,ee,Ot.z,Re,B)}}else be.visible&&E.push(T,xe,be,ee,Ot.z,null,B)}}}let _e=T.children;for(let Ae=0,xe=_e.length;Ae<xe;Ae++)Bt(_e[Ae],B,ee,Y)}function Rt(T,B,ee,Y){let{opaque:K,transmissive:_e,transparent:Ae}=T;M.setupLightsView(ee),bt===!0&&ne.setGlobalState(C.clippingPlanes,ee),Y&&ue.viewport(ge.copy(Y)),K.length>0&&ui(K,B,ee),_e.length>0&&ui(_e,B,ee),Ae.length>0&&ui(Ae,B,ee),ue.buffers.depth.setTest(!0),ue.buffers.depth.setMask(!0),ue.buffers.color.setMask(!0),ue.setPolygonOffset(!1)}function ot(T,B,ee,Y){if((ee.isScene===!0?ee.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[Y.id]===void 0){let Re=dt.has("EXT_color_buffer_half_float")||dt.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[Y.id]=new bn(1,1,{generateMipmaps:!0,type:Re?dn:vn,minFilter:Wn,samples:Math.max(4,pt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ze.workingColorSpace})}let _e=M.state.transmissionRenderTarget[Y.id],Ae=Y.viewport||ge;_e.setSize(Ae.z*C.transmissionResolutionScale,Ae.w*C.transmissionResolutionScale);let xe=C.getRenderTarget(),be=C.getActiveCubeFace(),Ne=C.getActiveMipmapLevel();C.setRenderTarget(_e),C.getClearColor(Q),fe=C.getClearAlpha(),fe<1&&C.setClearColor(16777215,.5),C.clear(),ln&&U.render(ee);let Ge=C.toneMapping;C.toneMapping=si;let et=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),M.setupLightsView(Y),bt===!0&&ne.setGlobalState(C.clippingPlanes,Y),ui(T,ee,Y),Ve.updateMultisampleRenderTarget(_e),Ve.updateRenderTargetMipmap(_e),dt.has("WEBGL_multisampled_render_to_texture")===!1){let Re=!1;for(let Qe=0,Nt=B.length;Qe<Nt;Qe++){let St=B[Qe],{object:_t,geometry:Qt,material:Ee,group:un}=St;if(Ee.side===an&&_t.layers.test(Y.layers)){let lt=Ee.side;Ee.side=Jt,Ee.needsUpdate=!0,rt(_t,ee,Y,Qt,Ee,un),Ee.side=lt,Ee.needsUpdate=!0,Re=!0}}Re===!0&&(Ve.updateMultisampleRenderTarget(_e),Ve.updateRenderTargetMipmap(_e))}C.setRenderTarget(xe,be,Ne),C.setClearColor(Q,fe),et!==void 0&&(Y.viewport=et),C.toneMapping=Ge}function ui(T,B,ee){let Y=B.isScene===!0?B.overrideMaterial:null;for(let K=0,_e=T.length;K<_e;K++){let Ae=T[K],{object:xe,geometry:be,group:Ne}=Ae,Ge=Ae.material;Ge.allowOverride===!0&&Y!==null&&(Ge=Y),xe.layers.test(ee.layers)&&rt(xe,B,ee,be,Ge,Ne)}}function rt(T,B,ee,Y,K,_e){O!==null&&K.isNodeMaterial&&O.setObject(T,K),T.onBeforeRender(C,B,ee,Y,K,_e),T.modelViewMatrix.multiplyMatrices(ee.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),K.onBeforeRender(C,B,ee,Y,T,_e),K.transparent===!0&&K.side===an&&K.forceSinglePass===!1?(K.side=Jt,K.needsUpdate=!0,C.renderBufferDirect(ee,B,Y,K,T,_e),K.side=ii,K.needsUpdate=!0,C.renderBufferDirect(ee,B,Y,K,T,_e),K.side=an):C.renderBufferDirect(ee,B,Y,K,T,_e),T.onAfterRender(C,B,ee,Y,K,_e)}function wt(T){let B=0;for(let ee of T)ee.texture!==null&&B++;return B}function jt(T,B,ee){B.isScene!==!0&&(B=it);let Y=Fe.get(T),K=M.state.lights,_e=M.state.shadowsArray,Ae=K.state.version,xe=re.getParameters(T,K.state,_e,B,ee,M.state.lightProbeGridArray),be=re.getProgramCacheKey(xe),Ne=Y.programs;Y.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?B.environment:null,Y.fog=B.fog;let Ge=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;Y.envMap=P.get(T.envMap||Y.environment,Ge),Y.envMapRotation=Y.environment!==null&&T.envMap===null?B.environmentRotation:T.envMapRotation,Ne===void 0&&(T.addEventListener("dispose",ae),Ne=new Map,Y.programs=Ne,Y.programVariants=new Map);let et=Ne.get(be);if(et!==void 0){if(Y.currentProgram===et&&Y.lightsStateVersion===Ae)return fa(T,xe),et}else xe.uniforms=re.getUniforms(T),O!==null&&T.isNodeMaterial&&O.build(T,ee,xe),T.onBeforeCompile(xe,C),et=re.acquireProgram(xe,be),Ne.set(be,et),Y.uniforms=xe.uniforms;let Re=Y.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Re.clippingPlanes=ne.uniform),fa(T,xe),Y.needsLights=vl(T),Y.lightsStateVersion=Ae,Y.needsLights&&(Re.ambientLightColor.value=K.state.ambient,Re.sunLights.value=K.state.sun,Re.sunLightShadows.value=K.state.sunShadow,Re.directionalLights.value=K.state.directional,Re.directionalLightShadows.value=K.state.directionalShadow,Re.spotLights.value=K.state.spot,Re.spotLightShadows.value=K.state.spotShadow,Re.rectAreaLights.value=K.state.rectArea,Re.ltc_1.value=K.state.rectAreaLTC1,Re.ltc_2.value=K.state.rectAreaLTC2,Re.pointLights.value=K.state.point,Re.pointLightShadows.value=K.state.pointShadow,Re.hemisphereLights.value=K.state.hemi,Re.sunShadowMatrix.value=K.state.sunShadowMatrix,Re.sunShadowCascade.value=K.state.sunShadowCascade,Re.directionalShadowMatrix.value=K.state.directionalShadowMatrix,Re.spotLightMatrix.value=K.state.spotLightMatrix,Re.spotLightMap.value=K.state.spotLightMap,Re.pointShadowMatrix.value=K.state.pointShadowMatrix),Y.numLightProbeGrids=wt(M.state.lightProbeGridArray),Y.currentProgram=et,Y.uniformsList=null,et}function gs(T,B,ee,Y,K){let _e=Fe.get(T),Ae=_e.currentProgram.id+","+Y+","+K,xe=_e.programVariants.get(Ae);return xe===void 0?(xe=jt(T,B,ee),_e.programVariants.set(Ae,xe)):(_e.currentProgram=xe,_e.uniformsList=null,_e.outputColorSpace=Y,_e.toneMapping=K),xe}function da(T){if(T.uniformsList===null){let B=T.currentProgram.getUniforms();T.uniformsList=nr.seqWithValue(B.seq,T.uniforms)}return T.uniformsList}function fa(T,B){let ee=Fe.get(T);ee.outputColorSpace=B.outputColorSpace,ee.batching=B.batching,ee.batchingColor=B.batchingColor,ee.instancing=B.instancing,ee.instancingColor=B.instancingColor,ee.instancingMorph=B.instancingMorph,ee.skinning=B.skinning,ee.morphTargets=B.morphTargets,ee.morphNormals=B.morphNormals,ee.morphColors=B.morphColors,ee.morphTargetsCount=B.morphTargetsCount,ee.numClippingPlanes=B.numClippingPlanes,ee.numIntersection=B.numClipIntersection,ee.vertexAlphas=B.vertexAlphas,ee.vertexTangents=B.vertexTangents,ee.toneMapping=B.toneMapping}function _l(T,B,ee,Y,K){B.isScene!==!0&&(B=it),Ve.resetTextureUnits();let _e=B.fog,Ae=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial?B.environment:null,xe=se===null?C.outputColorSpace:se.isXRRenderTarget===!0?se.texture.colorSpace:Ze.workingColorSpace,be=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial&&!Y.envMap||Y.isMeshPhongMaterial&&!Y.envMap,Ne=P.get(Y.envMap||Ae,be),Ge=Y.vertexColors===!0&&!!ee.attributes.color&&ee.attributes.color.itemSize===4,et=!!ee.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Re=!!ee.morphAttributes.position,Qe=!!ee.morphAttributes.normal,Nt=!!ee.morphAttributes.color,St=si;Y.toneMapped&&(se===null||se.isXRRenderTarget===!0)&&(St=C.toneMapping);let _t=ee.morphAttributes.position||ee.morphAttributes.normal||ee.morphAttributes.color,Qt=_t!==void 0?_t.length:0,Ee=Fe.get(Y),un=M.state.lights;if(bt===!0&&(pn===!0||T!==te)){let Tt=T===te&&Y.id===j;ne.setState(Y,T,Tt)}let lt=!1,Yi=!1;Y.version===Ee.__version?Ee.needsLights&&Ee.lightsStateVersion!==un.state.version||K.isBatchedMesh&&Ee.batching===!1||!K.isBatchedMesh&&Ee.batching===!0||K.isBatchedMesh&&Ee.batchingColor===!0&&K._colorsTexture===null||K.isBatchedMesh&&Ee.batchingColor===!1&&K._colorsTexture!==null||K.isInstancedMesh&&Ee.instancing===!1||!K.isInstancedMesh&&Ee.instancing===!0||K.isSkinnedMesh&&Ee.skinning===!1||!K.isSkinnedMesh&&Ee.skinning===!0||K.isInstancedMesh&&Ee.instancingColor===!0&&K.instanceColor===null||K.isInstancedMesh&&Ee.instancingColor===!1&&K.instanceColor!==null||K.isInstancedMesh&&Ee.instancingMorph===!0&&K.morphTexture===null||K.isInstancedMesh&&Ee.instancingMorph===!1&&K.morphTexture!==null||Ee.envMap!==Ne||Y.fog===!0&&Ee.fog!==_e||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==ne.numPlanes||Ee.numIntersection!==ne.numIntersection)||Ee.vertexAlphas!==Ge||Ee.vertexTangents!==et||Ee.morphTargets!==Re||Ee.morphNormals!==Qe||Ee.morphColors!==Nt||Ee.morphTargetsCount!==Qt||Ee.numLightProbeGrids!==wt(M.state.lightProbeGridArray)?lt=!0:(Ee.outputColorSpace!==xe||Ee.toneMapping!==St)&&(Yi=!0):(lt=!0,Ee.__version=Y.version);let en=Ee.currentProgram;(lt===!0||Yi===!0)&&(en=Yi===!0?gs(Y,B,K,xe,St):jt(Y,B,K),O&&Y.isNodeMaterial&&O.onUpdateProgram(Y,en,Ee));let pa=!1,Li=!1,Ki=!1,st=en.getUniforms(),$t=Ee.uniforms;if(ue.useProgram(en.program)&&(pa=!0,Li=!0,Ki=!0),Y.id!==j&&(j=Y.id,Li=!0),pa||te!==T){ue.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),st.setValue(V,"projectionMatrix",T.projectionMatrix),st.setValue(V,"viewMatrix",T.matrixWorldInverse);let Vt=st.map.cameraPosition;Vt!==void 0&&Vt.setValue(V,yn.setFromMatrixPosition(T.matrixWorld)),pt.logarithmicDepthBuffer&&st.setValue(V,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&st.setValue(V,"isOrthographic",T.isOrthographicCamera===!0),te!==T&&(te=T,Li=!0,Ki=!0)}if(Ee.needsLights&&(un.state.sunShadowMap.length>0&&st.setValue(V,"sunShadowMap",un.state.sunShadowMap,Ve),un.state.directionalShadowMap.length>0&&st.setValue(V,"directionalShadowMap",un.state.directionalShadowMap,Ve),un.state.spotShadowMap.length>0&&st.setValue(V,"spotShadowMap",un.state.spotShadowMap,Ve),un.state.pointShadowMap.length>0&&st.setValue(V,"pointShadowMap",un.state.pointShadowMap,Ve)),K.isSkinnedMesh){st.setOptional(V,K,"bindMatrix"),st.setOptional(V,K,"bindMatrixInverse");let Tt=K.skeleton;Tt&&(Tt.boneTexture===null&&Tt.computeBoneTexture(),st.setValue(V,"boneTexture",Tt.boneTexture,Ve))}K.isBatchedMesh&&(st.setOptional(V,K,"batchingTexture"),st.setValue(V,"batchingTexture",K._matricesTexture,Ve),st.setOptional(V,K,"batchingIdTexture"),st.setValue(V,"batchingIdTexture",K._indirectTexture,Ve),st.setOptional(V,K,"batchingColorTexture"),K._colorsTexture!==null&&st.setValue(V,"batchingColorTexture",K._colorsTexture,Ve));let Nn=ee.morphAttributes;if((Nn.position!==void 0||Nn.normal!==void 0||Nn.color!==void 0)&&A.update(K,ee,en),(Li||Ee.receiveShadow!==K.receiveShadow)&&(Ee.receiveShadow=K.receiveShadow,st.setValue(V,"receiveShadow",K.receiveShadow)),(Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial)&&Y.envMap===null&&B.environment!==null&&($t.envMapIntensity.value=B.environmentIntensity),$t.dfgLUT!==void 0&&($t.dfgLUT.value=px()),Li){if(st.setValue(V,"toneMappingExposure",C.toneMappingExposure),Ee.needsLights&&xl($t,Ki),_e&&Y.fog===!0&&de.refreshFogUniforms($t,_e),de.refreshMaterialUniforms($t,Y,ve,Ue,M.state.transmissionRenderTarget[T.id]),Ee.needsLights&&Ee.numLightProbeGrids>0){let Tt=b,Vt=0;for(let Yn of M.state.lightProbeGridArray)Yn.texture!==null&&(Tt.textures[Vt]=Yn.texture,Tt.min[Vt]=Yn.boundingBox.min,Tt.max[Vt]=Yn.boundingBox.max,Tt.resolution[Vt]=Yn.resolution,Tt.intensity[Vt]=Yn.intensity,Vt++);for(let Yn in Tt)Tt[Yn].length=Vt;$t.probesSH.value=Tt.textures,$t.probesMin.value=Tt.min,$t.probesMax.value=Tt.max,$t.probesResolution.value=Tt.resolution,$t.probesIntensity.value=Tt.intensity}nr.upload(V,da(Ee),$t,Ve)}if(Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(nr.upload(V,da(Ee),$t,Ve),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&st.setValue(V,"center",K.center),st.setValue(V,"modelViewMatrix",K.modelViewMatrix),st.setValue(V,"normalMatrix",K.normalMatrix),st.setValue(V,"modelMatrix",K.matrixWorld),Y.uniformsGroups!==void 0){let Tt=Y.uniformsGroups;for(let Vt=0,Yn=Tt.length;Vt<Yn;Vt++){let Pu=Tt[Vt];Z.update(Pu,en),Z.bind(Pu,en)}}return en}function xl(T,B){T.ambientLightColor.needsUpdate=B,T.sunLights.needsUpdate=B,T.sunLightShadows.needsUpdate=B,T.directionalLights.needsUpdate=B,T.directionalLightShadows.needsUpdate=B,T.pointLights.needsUpdate=B,T.pointLightShadows.needsUpdate=B,T.spotLights.needsUpdate=B,T.spotLightShadows.needsUpdate=B,T.rectAreaLights.needsUpdate=B,T.hemisphereLights.needsUpdate=B}function vl(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return se},this.setRenderTargetTextures=function(T,B,ee){let Y=Fe.get(T);Y.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,Y.__autoAllocateDepthBuffer===!1&&(Y.__useRenderToTexture=!1),Fe.get(T.texture).__webglTexture=B,Fe.get(T.depthTexture).__webglTexture=Y.__autoAllocateDepthBuffer?void 0:ee,Y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,B){let ee=Fe.get(T);ee.__webglFramebuffer=B,ee.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(T,B=0,ee=0){se=T,W=B,G=ee;let Y=null,K=!1,_e=!1;if(T){let xe=Fe.get(T);if(xe.__useDefaultFramebuffer!==void 0){ue.bindFramebuffer(V.FRAMEBUFFER,xe.__webglFramebuffer),ge.copy(T.viewport),he.copy(T.scissor),De=T.scissorTest,ue.viewport(ge),ue.scissor(he),ue.setScissorTest(De),j=-1;return}else if(xe.__webglFramebuffer===void 0)Ve.setupRenderTarget(T);else if(xe.__hasExternalTextures)Ve.rebindTextures(T,Fe.get(T.texture).__webglTexture,Fe.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let Ge=T.depthTexture;if(xe.__boundDepthTexture!==Ge){if(Ge!==null&&Fe.has(Ge)&&(T.width!==Ge.image.width||T.height!==Ge.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ve.setupDepthRenderbuffer(T)}}let be=T.texture;(be.isData3DTexture||be.isDataArrayTexture||be.isCompressedArrayTexture)&&(_e=!0);let Ne=Fe.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Ne[B])?Y=Ne[B][ee]:Y=Ne[B],K=!0):T.samples>0&&Ve.useMultisampledRTT(T)===!1?Y=Fe.get(T).__webglMultisampledFramebuffer:Array.isArray(Ne)?Y=Ne[ee]:Y=Ne,ge.copy(T.viewport),he.copy(T.scissor),De=T.scissorTest}else ge.copy(Be).multiplyScalar(ve).round(),he.copy(at).multiplyScalar(ve).round(),De=gt;if(ee!==0&&(Y=N),ue.bindFramebuffer(V.FRAMEBUFFER,Y)&&ue.drawBuffers(T,Y),ue.viewport(ge),ue.scissor(he),ue.setScissorTest(De),K){let xe=Fe.get(T.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_CUBE_MAP_POSITIVE_X+B,xe.__webglTexture,ee)}else if(_e){let xe=B;for(let be=0;be<T.textures.length;be++){let Ne=Fe.get(T.textures[be]);V.framebufferTextureLayer(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0+be,Ne.__webglTexture,ee,xe)}}else if(T!==null&&ee!==0){let xe=Fe.get(T.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,xe.__webglTexture,ee)}j=-1};function hi(T){let B=Fe.get(T);return(B.__readFormat!==T.format||B.__readType!==T.type)&&(B.__readFormat=T.format,B.__readType=T.type,B.__formatReadable=pt.textureFormatReadable(T.format),B.__typeReadable=pt.textureTypeReadable(T.type)),B}this.readRenderTargetPixels=function(T,B,ee,Y,K,_e,Ae,xe=0){if(!(T&&T.isWebGLRenderTarget)){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let be=Fe.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Ae!==void 0&&(be=be[Ae]),Array.isArray(be)&&(be=be[0]),be){let Ne=ue.getBoundFramebuffer(V.READ_FRAMEBUFFER);ue.bindFramebuffer(V.READ_FRAMEBUFFER,be);try{let Ge=T.textures[xe],et=Ge.format,Re=Ge.type;T.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+xe);let Qe=hi(Ge);if(Qe.__formatReadable===!1){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Qe.__typeReadable===!1){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=T.width-Y&&ee>=0&&ee<=T.height-K&&V.readPixels(B,ee,Y,K,q.convert(et),q.convert(Re),_e)}finally{ue.bindFramebuffer(V.READ_FRAMEBUFFER,Ne)}}},this.readRenderTargetPixelsAsync=async function(T,B,ee,Y,K,_e,Ae,xe=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let be=Fe.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Ae!==void 0&&(be=be[Ae]),Array.isArray(be)&&(be=be[0]),be)if(B>=0&&B<=T.width-Y&&ee>=0&&ee<=T.height-K){let Ne=ue.getBoundFramebuffer(V.READ_FRAMEBUFFER);ue.bindFramebuffer(V.READ_FRAMEBUFFER,be);let Ge=T.textures[xe],et=Ge.format,Re=Ge.type;T.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+xe);let Qe=hi(Ge);if(Qe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Qe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Nt=V.createBuffer();V.bindBuffer(V.PIXEL_PACK_BUFFER,Nt),V.bufferData(V.PIXEL_PACK_BUFFER,_e.byteLength,V.STREAM_READ),V.readPixels(B,ee,Y,K,q.convert(et),q.convert(Re),0),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),ue.bindFramebuffer(V.READ_FRAMEBUFFER,Ne);let St=V.fenceSync(V.SYNC_GPU_COMMANDS_COMPLETE,0);return V.flush(),await sd(V,St,4),V.bindBuffer(V.PIXEL_PACK_BUFFER,Nt),V.getBufferSubData(V.PIXEL_PACK_BUFFER,0,_e),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),V.deleteBuffer(Nt),V.deleteSync(St),_e}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,B=null,ee=0){let Y=Math.pow(2,-ee),K=Math.floor(T.image.width*Y),_e=Math.floor(T.image.height*Y),Ae=B!==null?B.x:0,xe=B!==null?B.y:0;Ve.setTexture2D(T,0),ue.activeTexture(V.TEXTURE0),V.copyTexSubImage2D(V.TEXTURE_2D,ee,0,0,Ae,xe,K,_e),ue.unbindTexture()},this.copyTextureToTexture=function(T,B,ee=null,Y=null,K=0,_e=0){let Ae,xe,be,Ne,Ge,et,Re,Qe,Nt,St=T.isCompressedTexture?T.mipmaps[_e]:T.image;if(ee!==null)Ae=ee.max.x-ee.min.x,xe=ee.max.y-ee.min.y,be=ee.isBox3?ee.max.z-ee.min.z:1,Ne=ee.min.x,Ge=ee.min.y,et=ee.isBox3?ee.min.z:0;else{let st=Math.pow(2,-K);Ae=Math.floor(T.width*st),xe=Math.floor(T.height*st),T.isDataArrayTexture?be=St.depth:T.isData3DTexture?be=Math.floor(St.depth*st):be=1,Ne=0,Ge=0,et=0}Y!==null?(Re=Y.x,Qe=Y.y,Nt=Y.z):(Re=0,Qe=0,Nt=0);let _t=q.convert(B.format),Qt=q.convert(B.type),Ee;B.isData3DTexture?(Ve.setTexture3D(B,0),Ee=V.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(Ve.setTexture2DArray(B,0),Ee=V.TEXTURE_2D_ARRAY):(Ve.setTexture2D(B,0),Ee=V.TEXTURE_2D),ue.activeTexture(V.TEXTURE0),ue.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,B.flipY),ue.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),ue.pixelStorei(V.UNPACK_ALIGNMENT,B.unpackAlignment);let un=ue.getParameter(V.UNPACK_ROW_LENGTH),lt=ue.getParameter(V.UNPACK_IMAGE_HEIGHT),Yi=ue.getParameter(V.UNPACK_SKIP_PIXELS),en=ue.getParameter(V.UNPACK_SKIP_ROWS),pa=ue.getParameter(V.UNPACK_SKIP_IMAGES);ue.pixelStorei(V.UNPACK_ROW_LENGTH,St.width),ue.pixelStorei(V.UNPACK_IMAGE_HEIGHT,St.height),ue.pixelStorei(V.UNPACK_SKIP_PIXELS,Ne),ue.pixelStorei(V.UNPACK_SKIP_ROWS,Ge),ue.pixelStorei(V.UNPACK_SKIP_IMAGES,et);let Li=T.isDataArrayTexture||T.isData3DTexture,Ki=B.isDataArrayTexture||B.isData3DTexture;if(T.isDepthTexture){let st=Fe.get(T),$t=Fe.get(B),Nn=Fe.get(st.__renderTarget),Tt=Fe.get($t.__renderTarget);ue.bindFramebuffer(V.READ_FRAMEBUFFER,Nn.__webglFramebuffer),ue.bindFramebuffer(V.DRAW_FRAMEBUFFER,Tt.__webglFramebuffer);for(let Vt=0;Vt<be;Vt++)Li&&(V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Fe.get(T).__webglTexture,K,et+Vt),V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Fe.get(B).__webglTexture,_e,Nt+Vt)),V.blitFramebuffer(Ne,Ge,Ne+Ae,Ge+xe,Re,Qe,Re+Ae,Qe+xe,V.DEPTH_BUFFER_BIT,V.NEAREST);ue.bindFramebuffer(V.READ_FRAMEBUFFER,null),ue.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else if(K!==0||T.isRenderTargetTexture||Fe.has(T)){let st=Fe.get(T),$t=Fe.get(B);ue.bindFramebuffer(V.READ_FRAMEBUFFER,F),ue.bindFramebuffer(V.DRAW_FRAMEBUFFER,H);for(let Nn=0;Nn<be;Nn++)Li?V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,st.__webglTexture,K,et+Nn):V.framebufferTexture2D(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,st.__webglTexture,K),Ki?V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,$t.__webglTexture,_e,Nt+Nn):V.framebufferTexture2D(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,$t.__webglTexture,_e),K!==0?V.blitFramebuffer(Ne,Ge,Ne+Ae,Ge+xe,Re,Qe,Re+Ae,Qe+xe,V.COLOR_BUFFER_BIT,V.NEAREST):Ki?V.copyTexSubImage3D(Ee,_e,Re,Qe,Nt+Nn,Ne,Ge,Ae,xe):V.copyTexSubImage2D(Ee,_e,Re,Qe,Ne,Ge,Ae,xe);ue.bindFramebuffer(V.READ_FRAMEBUFFER,null),ue.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else Ki?T.isDataTexture||T.isData3DTexture?V.texSubImage3D(Ee,_e,Re,Qe,Nt,Ae,xe,be,_t,Qt,St.data):B.isCompressedArrayTexture?V.compressedTexSubImage3D(Ee,_e,Re,Qe,Nt,St.width,St.height,be,_t,St.data):V.texSubImage3D(Ee,_e,Re,Qe,Nt,Ae,xe,be,_t,Qt,St):T.isDataTexture?V.texSubImage2D(V.TEXTURE_2D,_e,Re,Qe,Ae,xe,_t,Qt,St.data):T.isCompressedTexture?V.compressedTexSubImage2D(V.TEXTURE_2D,_e,Re,Qe,St.width,St.height,_t,St.data):V.texSubImage2D(V.TEXTURE_2D,_e,Re,Qe,Ae,xe,_t,Qt,St);ue.pixelStorei(V.UNPACK_ROW_LENGTH,un),ue.pixelStorei(V.UNPACK_IMAGE_HEIGHT,lt),ue.pixelStorei(V.UNPACK_SKIP_PIXELS,Yi),ue.pixelStorei(V.UNPACK_SKIP_ROWS,en),ue.pixelStorei(V.UNPACK_SKIP_IMAGES,pa),_e===0&&B.generateMipmaps===!0&&B.mipmapsAutoUpdate===!0&&V.generateMipmap(Ee),ue.unbindTexture()},this.initRenderTarget=function(T){Fe.get(T).__webglFramebuffer===void 0&&Ve.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Ve.setTextureCube(T,0):T.isData3DTexture?Ve.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Ve.setTexture2DArray(T,0):Ve.setTexture2D(T,0),ue.unbindTexture()},this.resetState=function(){W=0,G=0,se=null,ue.reset(),$.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return En}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ze._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ze._getUnpackColorSpace()}};function $c(s,e=.62){let t=s.attributes,n=s.index.array,i=t.position.count,r=new Map,a=[],l=[],o=(b,E)=>{let M=b<E?b*i+E:E*i+b,m=r.get(M);return m===void 0&&(m=i+a.length,r.set(M,m),a.push([b,E])),m};for(let b=0;b<n.length;b+=3){let[E,M,m]=[n[b],n[b+1],n[b+2]],y=o(E,M),I=o(M,m),C=o(m,E);l.push(E,y,C,y,M,I,C,I,m,y,I,C)}let c=i+a.length,u=(b,E,M)=>b.getComponent(E,M),h=t.normal,d=t.position,f=(b,E)=>{let M=b.itemSize,m=new Float32Array(c*M);for(let y=0;y<i;y++)for(let I=0;I<M;I++)m[y*M+I]=u(b,y,I);return a.forEach(([y,I],C)=>E(m,(i+C)*M,y,I)),new ct(m,M)},_=b=>f(b,(E,M,m,y)=>{for(let I=0;I<b.itemSize;I++)E[M+I]=(u(b,m,I)+u(b,y,I))/2}),v=new Pt;v.setAttribute("position",f(d,(b,E,M,m)=>{let y=[0,1,2].map(G=>u(d,M,G)),I=[0,1,2].map(G=>u(d,m,G)),C=[0,1,2].map(G=>u(h,M,G)),D=[0,1,2].map(G=>u(h,m,G)),O=y.map((G,se)=>(G+I[se])/2),N=G=>O.reduce((se,j,te)=>se+(j-G[0][te])*G[1][te],0),F=N([y,C]),H=N([I,D]),W=C[0]*D[0]+C[1]*D[1]+C[2]*D[2]>.2;for(let G=0;G<3;G++)b[E+G]=O[G]-(W?e*(F*C[G]+H*D[G])/2:0)})),v.setAttribute("normal",f(h,(b,E,M,m)=>{let y=[0,1,2].map(C=>u(h,M,C)+u(h,m,C)),I=Math.hypot(...y)||1;y.forEach((C,D)=>{b[E+D]=C/I})})),v.setAttribute("uv",_(t.uv));let g=t.skinIndex,p=t.skinWeight,x=new Uint16Array(c*4),R=new Float32Array(c*4);for(let b=0;b<i;b++)for(let E=0;E<4;E++)x[b*4+E]=g.getComponent(b,E),R[b*4+E]=p.getComponent(b,E);a.forEach(([b,E],M)=>{let m=new Map;for(let C of[b,E])for(let D=0;D<4;D++){let O=p.getComponent(C,D);O&&m.set(g.getComponent(C,D),(m.get(g.getComponent(C,D))||0)+O)}let y=[...m].sort((C,D)=>D[1]-C[1]).slice(0,4),I=y.reduce((C,D)=>C+D[1],0)||1;y.forEach(([C,D],O)=>{x[(i+M)*4+O]=C,R[(i+M)*4+O]=D/I})}),v.setAttribute("skinIndex",new ct(x,4)),v.setAttribute("skinWeight",new ct(R,4)),v.setIndex(new ct(c>65535?new Uint32Array(l):new Uint16Array(l),1));for(let b of Object.keys(s.morphAttributes))v.morphAttributes[b]=s.morphAttributes[b].map(_);return v.morphTargetsRelative=s.morphTargetsRelative,v}var In=(s,e,t)=>{let n=(Math.abs(s[0])-e[0])/t[0],i=(s[1]-e[1])/t[1],r=(s[2]-e[2])/t[2];return Math.exp(-(n*n+i*i+r*r))},rr={w:{eye:[.0308,1.6113,.045],tip:[0,1.58,.076],mouth:[0,1.5475,.062],chin:[0,1.504,.05]},m:{eye:[.033,1.6845,.112],tip:[0,1.651,.149],mouth:[0,1.608,.132],chin:[0,1.562,.124]}},Zc={w4:{nose:1.1,tip:[.4,.6],bridge:.8,arch:.5,lips:1.26,wide:1.03,cheek:1.2,full:1,jaw:.95,chin:[-1,.6],brow:0},w7:{nose:1.05,tip:[1.4,1.6],bridge:2,arch:1.3,lips:1.18,wide:1.05,cheek:1.8,full:-.4,jaw:.93,chin:[1,1],brow:.3},w8:{nose:1.14,tip:[-.4,.2],bridge:-.4,arch:0,lips:1.3,wide:1,cheek:.6,full:2.2,jaw:1.02,chin:[-1.6,0],brow:0},w1:{nose:1.02,tip:[.8,.4],bridge:1.2,arch:.3,lips:1,wide:1,cheek:.8,full:.8,jaw:.98,chin:[0,.6],brow:0},m6:{nose:1.1,tip:[.8,1.4],bridge:1.2,arch:1.4,lips:1.12,wide:1.02,cheek:.8,full:1.6,jaw:1.03,chin:[.6,.6],brow:.8},m10:{nose:1.16,tip:[-.2,.4],bridge:.2,arch:.2,lips:1.24,wide:1.05,cheek:1.2,full:.6,jaw:1,chin:[0,.4],brow:1.2},m1:{nose:1.07,tip:[1.8,2],bridge:2.2,arch:2,lips:1.1,wide:1.02,cheek:1.6,full:-.6,jaw:.96,chin:[1.4,1.2],brow:1},m2:{nose:1.08,tip:[1.8,1.4],bridge:3.4,arch:1.4,lips:1.12,wide:1.02,cheek:.4,full:1,jaw:.99,chin:[.6,.8],brow:.8}},Jc={w4:{brow:1,kohl:.8,bindi:1},w7:{brow:.9,kohl:.7},w8:{brow:1,kohl:1},w1:{brow:.5,kohl:.6},m6:{brow:.5,tache:1,stubble:.35},m10:{brow:.9,stubble:.55,tache:.45},m1:{brow:.9,beard:1,tache:.95,stubble:.4},m2:{brow:1,stubble:.5,tache:.8}};function Vd(s,e){let t=rr[s],n=c=>c.toFixed(4),[i,r]=t.eye,a=t.tip[1],l=t.mouth[1],o=t.mouth[2];return e={brow:0,kohl:0,bindi:0,beard:0,tache:0,stubble:0,...e},`{ vec3 at = vPore; float ax = abs(at.x), here = dot(diffuseColor.rgb, vec3(.333)), round_ = dot(texture2D(map, vMapUv, 3.5).rgb, vec3(.333)), dark_ = clamp((round_ - dot(texture2D(map, vMapUv).rgb, vec3(.333))) / max(.02, round_) * 2.6, 0., 1.);
float browAt = exp(-pow((ax - ${n(i)}) / .021, 4.) - pow((at.y - ${n(r+.0175)}) / .0095, 4.)), lidAt = exp(-pow((ax - ${n(i)}) / .019, 4.) - pow((at.y - ${n(r)}) / .0085, 4.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .009, .008), flesh * clamp(dark_ * (browAt * ${n(e.brow)} + lidAt * ${n(e.kohl)}), 0., .92));
float lip = exp(-pow(ax / .023, 4.) - pow((at.y - ${n(l)}) / .0088, 4.)) * step(${n(o-.022)}, at.z); diffuseColor.rgb *= mix(vec3(1.), vec3(.86, .74, .72), lip * flesh);
${e.beard||e.tache||e.stubble?`float line_ = ${n(l+.0135)} - 9. * ax * ax, tache = smoothstep(.0075, .0035, abs(at.y - line_)) * smoothstep(.031, .022, ax) * mix(.45, 1., smoothstep(.0, .0035, ax)) * step(${n(o-.022)}, at.z), chin = smoothstep(${n(l-.0085)}, ${n(l-.0135)}, at.y), rim = ${n(l+.001)} + max(0., ax - .030) * 1.15 + smoothstep(.034, .024, ax) * .010, edge_ = (grain(at * 900.) - .5) * .011 + (grain(at * 260.) - .5) * .008, cheek = smoothstep(rim + .008, rim - .013, at.y + edge_) * smoothstep(.021, .031, ax + edge_ * .4) * smoothstep(.080, .066, ax), under = smoothstep(${n(l-.054)}, ${n(l-.036)}, at.y + min(0., at.z - ${n(o-.02)}) * .45), jaw = max(chin, cheek) * under * (1. - lip) * step(.055, at.z);
float fine = grain(vec3(at.x * 1500., at.y * 420., at.z * 900.)) * .5 + grain(vec3(at.x * 3100. + at.y * 500., at.y * 700., at.z * 1700.)) * .5, grown = clamp(tache * ${n(e.tache)} + jaw * ${n(e.beard)}, 0., 1.), short_ = clamp(max(jaw, tache * 1.2) * ${n(e.stubble)}, 0., 1.);
float hairs = flesh * clamp(grown * (.74 + .5 * smoothstep(.72, .30, fine)) * smoothstep(.02, .45, grown), 0., .96); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.46, .42, .43), flesh * short_ * (.40 + .60 * smoothstep(.56, .40, fine))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.011, .009, .008) * (.6 + fine), hairs); keptHair = max(hairs, short_ * .35);`:""}
${e.bindi?`float dot_ = flesh * smoothstep(.0034, .0030, length(vec2(at.x, at.y - ${n(r+.0215)}))) * step(${n(t.eye[2])}, at.z); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24, .004, .012), dot_);`:""} }`}function Hd(s,e){let t=rr[s],[,n,i]=t.tip,r=t.mouth[1],a=t.mouth[2],l=t.eye[1],o=t.eye[2],c=.001;return u=>{let h=[u[0],u[1],u[2]],d=Math.sign(u[0]),f=In(u,[.01,n-.004,i-.018],[.014,.011,.018]),_=In(u,[0,n,i],[.012,.011,.014]),v=In(u,[0,l-.004,o+.018],[.0075,.013,.016]),g=In(u,[0,(l+n)/2,i-.012],[.008,.01,.014]);h[0]+=u[0]*(e.nose-1)*f*1.35,h[2]+=(e.tip[0]*_+e.bridge*v+e.arch*g)*c,h[1]-=e.tip[1]*c*_;let p=In(u,[0,r,a],[.024,.012,.016]),x=In(u,[.024,r,a-.01],[.016,.014,.018]);h[1]+=(u[1]-r)*(e.lips-1)*p*1.5,h[2]+=(e.lips-1)*6*c*In(u,[0,r,a+.002],[.02,.009,.01]),h[0]+=u[0]*(e.wide-1)*x*1.6,h[0]+=d*e.cheek*c*In(u,[.056,l-.03,o-.022],[.02,.016,.028]);let R=In(u,[.042,r+.008,a-.034],[.02,.022,.026]);h[0]+=d*e.full*.8*c*R,h[2]+=e.full*.6*c*R,h[0]+=u[0]*(e.jaw-1)*In(u,[.05,r-.022,a-.05],[.032,.026,.04]);let b=In(u,t.chin,[.022,.018,.022]);return h[1]-=e.chin[0]*c*b,h[2]+=e.chin[1]*c*b,h[2]+=e.brow*c*In(u,[.02,l+.016,o+.01],[.024,.009,.016]),h}}function Wd(s,e,t){let n=s.attributes.position,i=s.attributes.normal,r=2e-4,a=(u,h)=>u.map((d,f)=>d-h[f]),l=(u,h)=>[u[1]*h[2]-u[2]*h[1],u[2]*h[0]-u[0]*h[2],u[0]*h[1]-u[1]*h[0]],o=u=>{let h=Math.hypot(...u)||1;return u.map(d=>d/h)},c=0;for(let u=0;u<n.count;u++){if(t&&t(u))continue;let h=[n.getX(u),n.getY(u),n.getZ(u)],d=e(h),f=Math.hypot(...a(d,h));if(f<1e-6)continue;c=Math.max(c,f);let _=o([i.getX(u),i.getY(u),i.getZ(u)]),v=o(l(_,Math.abs(_[1])<.9?[0,1,0]:[1,0,0])),g=l(_,v),p=o(l(a(e(h.map((x,R)=>x+v[R]*r)),d),a(e(h.map((x,R)=>x+g[R]*r)),d)));n.setXYZ(u,...d),i.setXYZ(u,...p)}return n.needsUpdate=i.needsUpdate=!0,c}function Xd(s,e){let t=0,n=s.at.length/3,i=f=>s.mark[f*4+2];for(;t<n&&i(t)!==1;)t++;let r=t;for(;r<n&&i(r)===1;)r++;let a=1;for(;s.uv[(t+a)*2+1]!==0;)a++;let l=(r-t)/a,o=(f,_)=>{let v=f,g=-1e9;for(let p=f;p<_;p++){let x=0;for(let R=0;R<l;R++)x+=s.at[(t+R*a+p)*3+1];x>g&&(g=x,v=p)}return v},c=e?[o(0,a>>1),o(a>>1,a)]:[0,o(0,a)],u=f=>(s.uv[(t+f)*2+1]&65535)/2e4,h=[],d=[];for(let f=0;f<7;f++)for(let _=0;_<26;_++){let v=Math.round(_*(a-1)/25),g=Math.round(f*(l-1)/6);h.push(t+g*a+v),d.push(c.some(p=>Math.round(p*25/(a-1))===_)?0:Math.min(...c.map(p=>Math.abs(u(p)-u(v)))))}return{from:t,ns:l,nu:a,pins:c,at:h,hang:d}}function qd(s,e=1){let t=s.length,n=new Float32Array(t*3),i=new Float32Array(t*3),r=new Float32Array(t*3),a=new Float32Array(t*3),l=!1;return{off:a,step(o,c,u,h=[]){if(!l||Math.hypot(o[0]-r[0],o[1]-r[1],o[2]-r[2])>.3){l=!0,n.set(o),i.fill(0),r.set(o),a.fill(0);return}let d=Math.max(1,Math.ceil(c*90)),f=c/d;for(let _=1;_<=d;_++){let v=_/d;for(let g=0;g<t;g++){let p=s[g],x=g%26,R=p>0?e*9.81/Math.max(p,.05):0,b=1.6+14.6*Math.hypot(i[g*3],i[g*3+1],i[g*3+2]);for(let E=0;E<3;E++){let M=g*3+E,m=r[M]+(o[M]-r[M])*v;if(!p){n[M]=m,i[M]=0,a[M]=0;continue}let y=a[M],I=x?a[M-3]:y,C=x<25?a[M+3]:y,D=g>=26?a[M-78]:y,O=g<t-26?a[M+78]:y,N=0;for(let F of h){let H=(n[g*3]-F[0])**2+(n[g*3+1]-F[1])**2+(n[g*3+2]-F[2])**2;H<.09&&(N+=F[3+E]*4*Math.exp(-H/.012))}i[M]+=f*(R*(m-n[M])-b*i[M]+90*(I+C+D+O-4*y)+N)}}for(let g=0;g<t;g++){if(!s[g])continue;let p=g*3,x=I=>r[p+I]+(o[p+I]-r[p+I])*v;for(let I=0;I<3;I++)n[p+I]+=i[p+I]*f,a[p+I]=n[p+I]-x(I);let R=x(0)-u[0],b=x(2)-u[2],E=Math.hypot(R,b)||1;R/=E,b/=E;let M=a[p]*R+a[p+2]*b;if(M<-.003){let I=M+.003;a[p]-=I*R,a[p+2]-=I*b;let C=i[p]*R+i[p+2]*b;C<0&&(i[p]-=C*R,i[p+2]-=C*b)}let m=Math.hypot(a[p],a[p+1],a[p+2]),y=Math.min(.09,s[g]*.45);if(m>y)for(let I=0;I<3;I++)a[p+I]*=y/m;for(let I=0;I<3;I++)n[p+I]=x(I)+a[p+I]}}r.set(o)}}}var dl={w4:["saree",["#4a0e1a","#b98a3c",.022,0,.08,.95],["#7d1023","#c9973f",.05,1,.8,.45]],w1:["saree",["#14304a","#c4a468",.012,0,.2,.8],["#c9b48a","#9a3a1e",.042,2,.25,.8]],w7:["suit",["#0d4a4c","#c79a4e",.02,1,.3,.7],["#d9a441","#8c3b1c",.03,0,.5,.6]],w8:["suit",["#d8cfc0","#9a7b45",.018,3,.2,.8],["#a8324a","#d0a050",.028,1,.5,.6]],m6:["kurta",["#e6dcc6","#b79a62",.007,0,.1,.9]],m10:["jacket",["#dfe3e2","#b8bcb8",0,0,.1,.85],["#2d3a2c","#1f281f",0,3,.15,.9]],m1:["kurta",["#1f3a5a","#a98f58",.012,3,.35,.7]],m2:["jacket",["#efe9dc","#cdbf9f",0,0,.1,.85],["#5a1a22","#3f1016",0,0,.3,.75]]},mx=[[0,1],[2,3],[0,2],[1,3],[0,3],[1,2]],Kd=(s=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5))=>["w","m"].flatMap((e,t)=>{let n=Object.keys(dl).filter(i=>i[0]===e);return mx[(s+2*t*Math.floor(s/6))%6].map(i=>n[i])});function gx(s){let e=new DataView(s).getUint32(0,!0),t=JSON.parse(new TextDecoder().decode(new Uint8Array(s,4,e))),n=4+e,i=(r,a)=>{let l=new r(s,n,a);return n+=l.byteLength,n+=-n&3,l};return{bones:t.bones,at:i(Int16Array,t.n*3),turn:i(Int8Array,t.n*4),bone:i(Uint8Array,t.n*4),weight:i(Uint8Array,t.n*4),uv:i(Int16Array,t.n*2),mark:i(Uint8Array,t.n*4),tri:i(Uint16Array,t.t)}}function $d(s,e,t){let n=s.attributes.uv,i=u=>{if(!n)return!0;let h=n.getX(u),d=n.getY(u);return Math.min(h,1-h)<.25&&(t==="w"?d<.26:d>.855)},r=s.attributes.skinIndex,a=s.attributes.skinWeight,l=u=>{let h=0;for(let f=1;f<4;f++)a.getComponent(u,f)>a.getComponent(u,h)&&(h=f);let d=e[r.getComponent(u,h)].name;return/_Hand|Finger/.test(d)&&!i(u)||/Spine|Neck|Head|Clavicle|UpperArm|Forearm|Pelvis/.test(d)},o=s.index.array,c=[];for(let u=0;u<o.length;u+=3)l(o[u])||l(o[u+1])||l(o[u+2])||c.push(o[u],o[u+1],o[u+2]);s.setIndex(c)}var Yd=(s,...e)=>e.reduce((t,[n,i])=>{if(!t.includes(n))throw new Error("the cloth has no such line: "+n);return t.replace(n,()=>i)},s);function Zd(s,e,t,n){let i=gx(s),r=e.skeleton,a=i.bones.map(x=>r.bones.findIndex(R=>R.name===x));if(a.includes(-1))throw new Error("a garment for another skeleton");let l=new Pt,o=i.at.length/3,c=new Float32Array(o*3);for(let x=0;x<c.length;x++)c[x]=i.at[x]/2e4;let u=(x,R)=>{let b=new x.constructor(o*R);for(let E=0;E<o;E++)for(let M=0;M<R;M++)b[E*R+M]=x[E*4+M];return b};l.setAttribute("position",new ct(c,3)),l.setAttribute("normal",new ct(u(i.turn,3),3,!0)),l.setAttribute("skinIndex",new ct(i.bone.map(x=>a[x]),4)),l.setAttribute("skinWeight",new ct(i.weight,4,!0)),l.setAttribute("aCloth",new ct(Float32Array.from(i.uv,x=>x/2e4),2)),l.setAttribute("aMark",new ct(i.mark,4)),l.setIndex(new ct(i.tri,1));let h=t[0]==="suit"||t[0]==="saree"?Xd(i,t[0]==="suit"):null,d=new Float32Array(o*2).fill(-1),f=h&&n(new Qn(new Float32Array(1456),26,14,void 0,kt));if(h)for(let x=0;x<h.ns*h.nu;x++)d[(h.from+x)*2]=x%h.nu/(h.nu-1)*25,d[(h.from+x)*2+1]=Math.floor(x/h.nu)/(h.ns-1)*6;l.setAttribute("aGrid",new ct(d,2));let _=t.slice(1);for(;_.length<3;)_.push(_[_.length-1]);let v={uDye:{value:_.map(x=>new Ce(x[0]))},uZari:{value:_.map(x=>new Ce(x[1]))},uCut:{value:_.map(x=>new Ce().setRGB(x[2],x[3],x[4]))},uRough:{value:_.map(x=>x[5])},uKind:{value:t[0]==="jacket"?2:t[0]==="kurta"?1:0}};f&&(v.uSway={value:f});let g=n(new Ct({color:16777215,roughness:.8,sheen:1,sheenRoughness:.45,sheenColor:new Ce(3815994),side:an}));g.onBeforeCompile=x=>{Object.assign(x.uniforms,v),x.vertexShader=Yd(x.vertexShader,["#include <common>",`#include <common>
attribute vec2 aCloth; attribute vec4 aMark; ${f?`attribute vec2 aGrid; uniform sampler2D uSway; vec3 net_(vec2 q, int row) { ivec2 i = ivec2(min(q, vec2(${24}, ${5}))); vec2 f = q - vec2(i); i.y += row; return mix(mix(texelFetch(uSway, i, 0).xyz, texelFetch(uSway, i + ivec2(1, 0), 0).xyz, f.x), mix(texelFetch(uSway, i + ivec2(0, 1), 0).xyz, texelFetch(uSway, i + ivec2(1, 1), 0).xyz, f.x), f.y); }`:""} varying vec2 vC; varying vec3 vM;`],...f?[["#include <skinnormal_vertex>",`#include <skinnormal_vertex>
vec3 sway = vec3(0.); if (aGrid.x >= 0.) { sway = net_(aGrid, 0); vec2 e = vec2(.5, 0.); vec3 du = net_(min(aGrid + e, vec2(${25}.)), 0) - net_(max(aGrid - e, 0.), 0); objectNormal -= net_(aGrid, ${7}) * dot(du, objectNormal); }`],["#include <skinning_vertex>",`#include <skinning_vertex>
transformed += sway;`]]:[],["#include <begin_vertex>",`#include <begin_vertex>
vC = aCloth; vM = vec3(aMark.x / 2550., aMark.y / 255., aMark.z);`]),x.fragmentShader=Yd(x.fragmentShader,["#include <common>",`#include <common>
uniform vec3 uDye[3], uZari[3], uCut[3]; uniform float uRough[3]; uniform int uKind; varying vec2 vC; varying vec3 vM; float gold_; vec3 dent_;
float line_(float x, float w) { float f = fwidth(x) + 1e-6; return smoothstep(w + f, w, abs(x)); }`],["#include <color_fragment>",`
int k = int(vM.z + .5); vec3 dye = uDye[k], zari = uZari[k]; vec2 c = vC; float e = vM.x, wide = uCut[k].x, far = smoothstep(.0011, .0004, fwidth(c.x) + fwidth(c.y)); gold_ = 0.; dent_ = vec3(0.);
vec2 th = c * 1500.; float weave = sin(th.x) * sin(th.y); dye *= 1. + .16 * weave * far; dye *= 1. + .018 * sin(c.x * 211. + sin(c.y * 37.)) * sin(c.y * 173.);
if (uCut[k].y > 2.5) dye *= 1. - .22 * line_(fract(c.x / .012) - .5, .10); else if (uCut[k].y > 1.5) { vec2 q = abs(fract(c / .034) - .5); dye = mix(dye, zari, .24 * max(line_(q.x, .035), line_(q.y, .035))); }
else if (uCut[k].y > .5) { vec2 cell = c / vec2(.034, .040); cell.x += .5 * mod(floor(cell.y), 2.); vec2 q = fract(cell) - .5; q.y *= 1.15; float r = length(q), a = atan(q.x, q.y); gold_ = smoothstep(.02, .0, r - .10 - .05 * cos(a * 6.)) * step(wide + .012, e) * .85; }
if (wide > 0. && e < wide) { float t = e / wide, w2 = fwidth(t); float band = smoothstep(.0, w2 + .01, t) * smoothstep(1., 1. - w2 - .01, t), row = smoothstep(.10, .06, abs(t - .12)) + smoothstep(.07, .03, abs(t - .9)); vec2 q = vec2(fract((c.x + c.y) / (wide * .62)) - .5, (t - .5) * 1.5); float leaf = smoothstep(.05, .0, abs(q.x) + abs(q.y) * .8 - .36) * (1. - smoothstep(.05, .0, abs(q.x) + abs(q.y) * .8 - .17)); gold_ = max(gold_, clamp(max(row, leaf) + .42, 0., 1.) * max(band, .5)); }
dye = mix(dye, zari * (.8 + .35 * weave * far), gold_);
if (uKind > 0 && vM.y > .5) { bool coat = uKind == 2 && k == 1; float low = coat ? .9 : 1.24; if (c.y > low) { float x = c.x; dye *= 1. - .62 * line_(x - (coat ? .011 : .014), .0007) - (coat ? 0. : .5 * line_(x + .014, .0007)); float yb = coat ? .072 : .058, b = (fract((c.y - low) / yb) - .5) * yb; vec2 q = vec2(x, b); float r = length(q), R = coat ? .0068 : .0048; if (r < R && c.y < 1.487) { float in_ = smoothstep(R, R * .8, r); dye = mix(dye * .45, coat ? zari * 2.2 + .02 : vec3(.62, .55, .42), in_); dent_ = vec3(q / R * 1.1, 0.) * in_; gold_ = max(gold_, coat ? .55 * in_ : .15); } } }
if (!gl_FrontFacing) dye *= .85; diffuseColor.rgb *= dye;`],["#include <roughnessmap_fragment>","float roughnessFactor = mix(uRough[k], .36, gold_) + .06 * weave * far;"],["#include <metalnessmap_fragment>","float metalnessFactor = gold_ * .55;"],["#include <normal_fragment_maps>",`#include <normal_fragment_maps>
normal = normalize(normal + dent_ + vec3(cos(th.x) * sin(th.y), sin(th.x) * cos(th.y), 0.) * .10 * far);`],["#include <lights_physical_fragment>",`#include <lights_physical_fragment>
material.sheenColor = mix(vec3(.05), diffuseColor.rgb * 1.1 + .02, uCut[k].z); material.specularColor *= mix(.25, 1., max(gold_, smoothstep(.1, .5, uCut[k].z)));`])},g.customProgramCacheKey=()=>"wardrobe"+!!f;let p=new yi(n(l),g);if(p.bind(r,e.bindMatrix),p.frustumCulled=!1,p.name="clothes",f){let x=qd(h.hang,t[0]==="suit"?1:3),R=new Float32Array(h.at.length*3),b=new k,E={},M=f.image.data,m=N=>r.bones.find(F=>F.name==="Bip01_"+N),y=[m("L_Hand"),m("R_Hand"),m("L_Forearm"),m("R_Forearm")],I=m("Spine2"),C=new We,D=new Float32Array(R.length),O=new k;p.sway=N=>{h.at.forEach((W,G)=>{b.fromBufferAttribute(l.attributes.position,W),p.applyBoneTransform(W,b),b.toArray(D,G*3),p.localToWorld(b).toArray(R,G*3)});let F=W=>W.getWorldPosition(b).toArray(),H=y.map((W,G)=>{let se=F(W),j=E[G]||se,te=[...se,...se.map((ge,he)=>N>.001?Math.max(-2,Math.min(2,(ge-j[he])/N)):0)];return E[G]=se,te});x.step(R,N,F(I),H),C.copy(p.matrixWorld).invert(),O.set(0,0,0).applyMatrix4(C);for(let W=0;W<h.at.length;W++){let G=W%26,se=(W-(G>0))*3,j=(W+(G<25))*3,te=[0,1,2].map(he=>D[j+he]-D[se+he]),ge=(te[0]*te[0]+te[1]*te[1]+te[2]*te[2])/(G>0&&G<25?2:1)||1;b.fromArray(x.off,W*3).applyMatrix4(C).sub(O).toArray(M,W*4);for(let he=0;he<3;he++)M[(W+182)*4+he]=te[he]/ge}return f.needsUpdate=!0,x.off}}return p}var _x=new Float64Array(1),XM=new Int32Array(_x.buffer);function jc(s,e){if(e===Tc)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(e===tr||e===ta){let t=s.getIndex();if(t===null){let r=[],a=s.getAttribute("position");if(a!==void 0){for(let l=0;l<a.count;l++)r.push(l);s.setIndex(r),t=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let n=t.count-2,i=[];if(e===tr)for(let r=1;r<=n;r++)i.push(t.getX(0)),i.push(t.getX(r)),i.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(i.push(t.getX(r)),i.push(t.getX(r+1)),i.push(t.getX(r+2))):(i.push(t.getX(r+2)),i.push(t.getX(r+1)),i.push(t.getX(r)));return i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),s}function Jd(s){let e=new Map,t=new Map,n=s.clone();return jd(s,n,function(i,r){e.set(r,i),t.set(i,r)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let r=i,a=e.get(i),l=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=l.map(function(o){return t.get(o)}),r.bind(r.skeleton,r.bindMatrix)}),n}function jd(s,e,t){t(s,e);for(let n=0;n<s.children.length;n++)jd(s.children[n],e.children[n],t)}var fl=class extends Vn{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new ru(t)}),this.register(function(t){return new au(t)}),this.register(function(t){return new ou(t)}),this.register(function(t){return new gu(t)}),this.register(function(t){return new _u(t)}),this.register(function(t){return new xu(t)}),this.register(function(t){return new cu(t)}),this.register(function(t){return new uu(t)}),this.register(function(t){return new hu(t)}),this.register(function(t){return new du(t)}),this.register(function(t){return new su(t)}),this.register(function(t){return new fu(t)}),this.register(function(t){return new lu(t)}),this.register(function(t){return new mu(t)}),this.register(function(t){return new pu(t)}),this.register(function(t){return new nu(t)}),this.register(function(t){return new pl(t,Je.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new pl(t,Je.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new vu(t)})}load(e,t,n,i){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=Ei.extractUrlBase(e);a=Ei.resolveURL(c,this.path)}else a=Ei.extractUrlBase(e);this.manager.itemStart(e);let l=function(c){i?i(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},o=new as(this.manager);o.setPriority(this.priority),o.setCache(this.cache),o.setPath(this.path),o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setWithCredentials(this.withCredentials),o.load(e,function(c){try{r.parse(c,a,function(u){t(u),r.manager.itemEnd(e)},l)}catch(u){l(u)}},n,l)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let r,a={},l={},o=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(o.decode(new Uint8Array(e,0,4))===sf){try{a[Je.KHR_BINARY_GLTF]=new yu(e)}catch(h){i&&i(h);return}r=JSON.parse(a[Je.KHR_BINARY_GLTF].content)}else r=JSON.parse(o.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Eu(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){let h=this.pluginCallbacks[u](c);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),l[h.name]=h,a[h.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){let h=r.extensionsUsed[u],d=r.extensionsRequired||[];switch(h){case Je.KHR_MATERIALS_UNLIT:a[h]=new iu;break;case Je.KHR_DRACO_MESH_COMPRESSION:a[h]=new Mu(r,this.dracoLoader);break;case Je.KHR_TEXTURE_TRANSFORM:a[h]=new Su;break;case Je.KHR_MESH_QUANTIZATION:a[h]=new bu;break;default:d.indexOf(h)>=0&&l[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}c.setExtensions(a),c.setPlugins(l),c.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,r){n.parse(e,t,i,r)})}};function xx(){let s={};return{get:function(e){return s[e]},add:function(e,t){s[e]=t},remove:function(e){delete s[e]},removeAll:function(){s={}}}}function Lt(s,e,t){let n=s.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var Je={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},nu=class{constructor(e){this.parser=e,this.name=Je.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let r=t.json,o=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,u=new Ce(16777215);o.color!==void 0&&u.setRGB(o.color[0],o.color[1],o.color[2],Zt);let h=o.range!==void 0?o.range:0;switch(o.type){case"directional":c=new Hn(u),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Vr(u),c.distance=h;break;case"spot":c=new Gr(u),c.distance=h,o.spot=o.spot||{},o.spot.innerConeAngle=o.spot.innerConeAngle!==void 0?o.spot.innerConeAngle:0,o.spot.outerConeAngle=o.spot.outerConeAngle!==void 0?o.spot.outerConeAngle:Math.PI/4,c.angle=o.spot.outerConeAngle,c.penumbra=1-o.spot.innerConeAngle/o.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+o.type)}return c.position.set(0,0,0),ci(c,o),o.intensity!==void 0&&(c.intensity=o.intensity),c.name=t.createUniqueName(o.name||"light_"+e),i=Promise.resolve(c),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],l=(r.extensions&&r.extensions[this.name]||{}).light;return l===void 0?null:this._loadLight(l).then(function(o){return n._getNodeRef(t.cache,l,o)})}},iu=class{constructor(){this.name=Je.KHR_MATERIALS_UNLIT}getMaterialType(){return Tn}extendParams(e,t,n){let i=[];e.color=new Ce(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Zt),e.opacity=a[3]}r.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",r.baseColorTexture,vt))}return Promise.all(i)}},su=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=Lt(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},ru=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Lt(this.parser,e,this.name)!==null?Ct:null}extendMaterialParams(e,t){let n=Lt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&i.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(i.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Oe(r,r)}return Promise.all(i)}},au=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Lt(this.parser,e,this.name)!==null?Ct:null}extendMaterialParams(e,t){let n=Lt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(i)}},ou=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Lt(this.parser,e,this.name)!==null?Ct:null}extendMaterialParams(e,t){let n=Lt(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},lu=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Lt(this.parser,e,this.name)!==null?Ct:null}extendMaterialParams(e,t){let n=Lt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&i.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&i.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(i)}},cu=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_SHEEN}getMaterialType(e){return Lt(this.parser,e,this.name)!==null?Ct:null}extendMaterialParams(e,t){let n=Lt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.sheenColor=new Ce(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],Zt)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&i.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,vt)),n.sheenRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(i)}},uu=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Lt(this.parser,e,this.name)!==null?Ct:null}extendMaterialParams(e,t){let n=Lt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&i.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(i)}},hu=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_VOLUME}getMaterialType(e){return Lt(this.parser,e,this.name)!==null?Ct:null}extendMaterialParams(e,t){let n=Lt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&i.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new Ce().setRGB(r[0],r[1],r[2],Zt),Promise.all(i)}},du=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_IOR}getMaterialType(e){return Lt(this.parser,e,this.name)!==null?Ct:null}extendMaterialParams(e,t){let n=Lt(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},fu=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Lt(this.parser,e,this.name)!==null?Ct:null}extendMaterialParams(e,t){let n=Lt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&i.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new Ce().setRGB(r[0],r[1],r[2],Zt),n.specularColorTexture!==void 0&&i.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,vt)),Promise.all(i)}},pu=class{constructor(e){this.parser=e,this.name=Je.EXT_MATERIALS_BUMP}getMaterialType(e){return Lt(this.parser,e,this.name)!==null?Ct:null}extendMaterialParams(e,t){let n=Lt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&i.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(i)}},mu=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Lt(this.parser,e,this.name)!==null?Ct:null}extendMaterialParams(e,t){let n=Lt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&i.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(i)}},gu=class{constructor(e){this.parser=e,this.name=Je.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let r=i.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},_u=class{constructor(e){this.parser=e,this.name=Je.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],l=i.images[a.source],o=n.textureLoader;if(l.uri){let c=n.options.manager.getHandler(l.uri);c!==null&&(o=c)}return n.loadTextureImage(e,a.source,o)}},xu=class{constructor(e){this.parser=e,this.name=Je.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],l=i.images[a.source],o=n.textureLoader;if(l.uri){let c=n.options.manager.getHandler(l.uri);c!==null&&(o=c)}return n.loadTextureImage(e,a.source,o)}},pl=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],r=this.parser.getDependency("buffer",i.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(l){let o=i.byteOffset||0,c=i.byteLength||0,u=i.count,h=i.byteStride,d=new Uint8Array(l,o,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(u,h,d,i.mode,i.filter).then(function(f){return f.buffer}):a.ready.then(function(){let f=new ArrayBuffer(u*h);return a.decodeGltfBuffer(new Uint8Array(f),u,h,d,i.mode,i.filter),f})})}else return null}},vu=class{constructor(e){this.name=Je.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let c of i.primitives)if(c.mode!==Pn.TRIANGLES&&c.mode!==Pn.TRIANGLE_STRIP&&c.mode!==Pn.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=n.extensions[this.name].attributes,l=[],o={};for(let c in a)l.push(this.parser.getDependency("accessor",a[c]).then(u=>(o[c]=u,o[c])));return l.length<1?null:(l.push(this.parser.createNodeMesh(e)),Promise.all(l).then(c=>{let u=c.pop(),h=u.isGroup?u.children:[u],d=c[0].count,f=[];for(let _ of h){let v=new We,g=new k,p=new Wt,x=new k(1,1,1),R=new Er(_.geometry,_.material,d);for(let E=0;E<d;E++)o.TRANSLATION&&g.fromBufferAttribute(o.TRANSLATION,E),o.ROTATION&&p.fromBufferAttribute(o.ROTATION,E),o.SCALE&&x.fromBufferAttribute(o.SCALE,E),R.setMatrixAt(E,v.compose(g,p,x));let b=null;for(let E in o)if(E==="_COLOR_0"){let M=o[E];R.instanceColor=new Mi(M.array,M.itemSize,M.normalized)}else if(E!=="TRANSLATION"&&E!=="ROTATION"&&E!=="SCALE"){if(b===null){let m=R.geometry;b=new Pt,b.name=m.name;for(let y in m.attributes)b.setAttribute(y,m.attributes[y]);for(let y in m.morphAttributes)b.morphAttributes[y]=m.morphAttributes[y];m.index!==null&&b.setIndex(m.index),b.morphTargetsRelative=m.morphTargetsRelative;for(let y of m.groups)b.addGroup(y.start,y.count,y.materialIndex);m.boundingBox!==null&&(b.boundingBox=m.boundingBox.clone()),m.boundingSphere!==null&&(b.boundingSphere=m.boundingSphere.clone()),b.drawRange.start=m.drawRange.start,b.drawRange.count=m.drawRange.count,b.userData=Object.assign({},m.userData),R.geometry=b}let M=o[E];b.setAttribute(E,new Mi(M.array,M.itemSize,M.normalized))}Ft.prototype.copy.call(R,_),this.parser.assignFinalMaterial(R),f.push(R)}return u.isGroup?(u.clear(),u.add(...f),u):f[0]}))}},sf="glTF",aa=12,Qd={JSON:1313821514,BIN:5130562},yu=class{constructor(e){this.name=Je.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,aa),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==sf)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-aa,r=new DataView(e,aa),a=0;for(;a<i;){let l=r.getUint32(a,!0);a+=4;let o=r.getUint32(a,!0);if(a+=4,o===Qd.JSON){let c=new Uint8Array(e,aa+a,l);this.content=n.decode(c)}else if(o===Qd.BIN){let c=aa+a;this.body=e.slice(c,c+l)}a+=l}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Mu=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Je.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,l={},o={},c={};for(let u in a){let h=Tu[u]||u.toLowerCase();l[h]=a[u]}for(let u in e.attributes){let h=Tu[u]||u.toLowerCase();if(a[u]!==void 0){let d=n.accessors[e.attributes[u]],f=or[d.componentType];c[h]=f.name,o[h]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(u){return new Promise(function(h,d){i.decodeDracoFile(u,function(f){for(let _ in f.attributes){let v=f.attributes[_],g=o[_];g!==void 0&&(v.normalized=g)}h(f)},l,c,Zt,d)})})}},Su=class{constructor(){this.name=Je.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),i=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*i,e.offset.x,-e.repeat.x*i,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},bu=class{constructor(){this.name=Je.KHR_MESH_QUANTIZATION}},ml=class extends ti{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i*3+i;for(let a=0;a!==i;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=l*2,c=l*3,u=i-t,h=(n-t)/u,d=h*h,f=d*h,_=e*c,v=_-c,g=-2*f+3*d,p=f-d,x=1-g,R=p-d+h;for(let b=0;b!==l;b++){let E=a[v+b+l],M=a[v+b+o]*u,m=a[_+b+l],y=a[_+b]*u;r[b]=x*E+R*M+g*m+p*y}return r}},vx=new Wt,wu=class extends ml{interpolate_(e,t,n,i){let r=super.interpolate_(e,t,n,i);return vx.fromArray(r).normalize().toArray(r),r}},Pn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},or={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},ef={9728:ft,9729:At,9984:Qs,9985:xo,9986:Kr,9987:Wn},tf={33071:mn,33648:Ns,10497:zn},Qc={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Tu={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},qi={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},yx={CUBICSPLINE:void 0,LINEAR:ts,STEP:es},eu={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Mx(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new rn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:ii})),s.DefaultMaterial}function fs(s,e,t){for(let n in t.extensions)s[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function ci(s,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(s.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Sx(s,e,t){let n=!1,i=!1,r=!1;for(let c=0,u=e.length;c<u;c++){let h=e[c];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(i=!0),h.COLOR_0!==void 0&&(r=!0),n&&i&&r)break}if(!n&&!i&&!r)return Promise.resolve(s);let a=[],l=[],o=[];for(let c=0,u=e.length;c<u;c++){let h=e[c];if(n){let d=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):s.attributes.position;a.push(d)}if(i){let d=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):s.attributes.normal;l.push(d)}if(r){let d=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):s.attributes.color;o.push(d)}}return Promise.all([Promise.all(a),Promise.all(l),Promise.all(o)]).then(function(c){let u=c[0],h=c[1],d=c[2];return n&&(s.morphAttributes.position=u),i&&(s.morphAttributes.normal=h),r&&(s.morphAttributes.color=d),s.morphTargetsRelative=!0,s})}function bx(s,e){if(s.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)s.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(s.morphTargetInfluences.length===t.length){s.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)s.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function wx(s){let e,t=s.extensions&&s.extensions[Je.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+tu(t.attributes):e=s.indices+":"+tu(s.attributes)+":"+s.mode,s.targets!==void 0)for(let n=0,i=s.targets.length;n<i;n++)e+=":"+tu(s.targets[n]);return e}function tu(s){let e="",t=Object.keys(s).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+s[t[n]]+";";return e}function Au(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Tx(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Ax=new We,Eu=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new xx,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,i=-1,r=!1,a=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let l=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(l)===!0;let o=l.match(/Version\/(\d+)/);i=n&&o?parseInt(o[1],10):-1,r=l.indexOf("Firefox")>-1,a=r?l.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||r&&a<98?(this.textureLoader=new ni(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new Hr(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new as(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let l={scene:a[0][i.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:i.asset,parser:n,userData:{}};return fs(r,l,i),ci(l,i),Promise.all(n._invokeAll(function(o){return o.afterRoot&&o.afterRoot(l)})).then(function(){for(let o of l.scenes)o.updateMatrixWorld();e(l)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,r=t.length;i<r;i++){let a=t[i].joints;for(let l=0,o=a.length;l<o;l++)e[a[l]].isBone=!0}for(let i=0,r=e.length;i<r;i++){let a=e[i];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),r=(a,l)=>{let o=this.associations.get(a);o!=null&&this.associations.set(l,o);for(let[c,u]of a.children.entries())r(u,l.children[c])};return r(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let r=e(t[i]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":i=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Je.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(r,a){n.load(Ei.resolveURL(t.uri,i.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let a=Qc[i.type],l=or[i.componentType],o=i.normalized===!0,c=new l(i.count*a);return Promise.resolve(new ct(c,a,o))}let r=[];return i.bufferView!==void 0?r.push(this.getDependency("bufferView",i.bufferView)):r.push(null),i.sparse!==void 0&&(r.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(r).then(function(a){let l=a[0],o=Qc[i.type],c=or[i.componentType],u=c.BYTES_PER_ELEMENT,h=u*o,d=i.byteOffset||0,f=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,_=i.normalized===!0,v,g;if(f&&f!==h){let p=Math.floor(d/f),x="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+p+":"+i.count,R=t.cache.get(x);R||(v=new c(l,p*f,i.count*f/u),R=new Vs(v,f/u),t.cache.add(x,R)),g=new Hs(R,o,d%f/u,_)}else l===null?v=new c(i.count*o):v=new c(l,d,i.count*o),g=new ct(v,o,_);if(i.sparse!==void 0){let p=Qc.SCALAR,x=or[i.sparse.indices.componentType],R=i.sparse.indices.byteOffset||0,b=i.sparse.values.byteOffset||0,E=new x(a[1],R,i.sparse.count*p),M=new c(a[2],b,i.sparse.count*o);l!==null&&(g=new ct(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let m=0,y=E.length;m<y;m++){let I=E[m];if(g.setX(I,M[m*o]),o>=2&&g.setY(I,M[m*o+1]),o>=3&&g.setZ(I,M[m*o+2]),o>=4&&g.setW(I,M[m*o+3]),o>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=_}return g})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],l=this.textureLoader;if(a.uri){let o=n.manager.getHandler(a.uri);o!==null&&(l=o)}return this.loadTextureImage(e,r,l)}loadTextureImage(e,t,n){let i=this,r=this.json,a=r.textures[e],l=r.images[t],o=(l.uri||l.bufferView)+":"+a.sampler;if(this.textureCache[o])return this.textureCache[o];let c=this.loadImageSource(t,n).then(function(u){u.flipY=!1,u.name=a.name||l.name||"",u.name===""&&typeof l.uri=="string"&&l.uri.startsWith("data:image/")===!1&&(u.name=l.uri);let d=(r.samplers||{})[a.sampler]||{};return u.magFilter=ef[d.magFilter]||At,u.minFilter=ef[d.minFilter]||Wn,u.wrapS=tf[d.wrapS]||zn,u.wrapT=tf[d.wrapT]||zn,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==ft&&u.minFilter!==At,i.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[o]=c,c}loadImageSource(e,t){let n=this,i=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let a=i.images[e],l=self.URL||self.webkitURL,o=a.uri||"",c=!1,u;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)u=n.getDependency("bufferView",a.bufferView).then(function(d){return new Promise(function(f,_){t.parse(d,f,_)})});else{if(a.bufferView!==void 0)o=n.getDependency("bufferView",a.bufferView).then(function(d){c=!0;let f=new Blob([d],{type:a.mimeType});return o=l.createObjectURL(f),o});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");u=Promise.resolve(o).then(function(d){return new Promise(function(f,_){let v=f;t.isImageBitmapLoader===!0&&(v=function(g){let p=new Xt(g);p.needsUpdate=!0,f(p)}),t.load(Ei.resolveURL(d,r.path),v,void 0,_)})})}let h=u.then(function(d){return c===!0&&l.revokeObjectURL(o),ci(d,a),d.userData.mimeType=a.mimeType||Tx(a.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",o),d});return this.sourceCache[e]=h,h}assignTexture(e,t,n,i){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[Je.KHR_TEXTURE_TRANSFORM]){let l=n.extensions!==void 0?n.extensions[Je.KHR_TEXTURE_TRANSFORM]:void 0;if(l){let o=r.associations.get(a);a=r.extensions[Je.KHR_TEXTURE_TRANSFORM].extendTexture(a,l),r.associations.set(a,o)}}return i!==void 0&&(a.colorSpace=i),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let l="PointsMaterial:"+n.uuid,o=this.cache.get(l);o||(o=new qs,_n.prototype.copy.call(o,n),o.color.copy(n.color),o.map=n.map,o.sizeAttenuation=!1,this.cache.add(l,o)),n=o}else if(e.isLine){let l="LineBasicMaterial:"+n.uuid,o=this.cache.get(l);o||(o=new Xs,_n.prototype.copy.call(o,n),o.color.copy(n.color),o.map=n.map,this.cache.add(l,o)),n=o}if(i||r||a){let l="ClonedMaterial:"+n.uuid+":";i&&(l+="derivative-tangents:"),r&&(l+="vertex-colors:"),a&&(l+="flat-shading:");let o=this.cache.get(l);o||(o=n.clone(),r&&(o.vertexColors=!0),a&&(o.flatShading=!0),i&&(o.normalScale&&(o.normalScale.y*=-1),o.clearcoatNormalScale&&(o.clearcoatNormalScale.y*=-1)),this.cache.add(l,o),this.associations.set(o,this.associations.get(n))),n=o}e.material=n}getMaterialType(){return rn}loadMaterial(e){let t=this,n=this.json,i=this.extensions,r=n.materials[e],a,l={},o=r.extensions||{},c=[];if(o[Je.KHR_MATERIALS_UNLIT]){let h=i[Je.KHR_MATERIALS_UNLIT];a=h.getMaterialType(),c.push(h.extendParams(l,r,t))}else{let h=r.pbrMetallicRoughness||{};if(l.color=new Ce(1,1,1),l.opacity=1,Array.isArray(h.baseColorFactor)){let d=h.baseColorFactor;l.color.setRGB(d[0],d[1],d[2],Zt),l.opacity=d[3]}h.baseColorTexture!==void 0&&c.push(t.assignTexture(l,"map",h.baseColorTexture,vt)),l.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,l.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(l,"metalnessMap",h.metallicRoughnessTexture)),c.push(t.assignTexture(l,"roughnessMap",h.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,l)})))}r.doubleSided===!0&&(l.side=an);let u=r.alphaMode||eu.OPAQUE;if(u===eu.BLEND?(l.transparent=!0,l.depthWrite=!1):(l.transparent=!1,u===eu.MASK&&(l.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==Tn&&(c.push(t.assignTexture(l,"normalMap",r.normalTexture)),l.normalScale=new Oe(1,1),r.normalTexture.scale!==void 0)){let h=r.normalTexture.scale;l.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&a!==Tn&&(c.push(t.assignTexture(l,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(l.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==Tn){let h=r.emissiveFactor;l.emissive=new Ce().setRGB(h[0],h[1],h[2],Zt)}return r.emissiveTexture!==void 0&&a!==Tn&&c.push(t.assignTexture(l,"emissiveMap",r.emissiveTexture,vt)),Promise.all(c).then(function(){let h=new a(l);return r.name&&(h.name=r.name),ci(h,r),t.associations.set(h,{materials:e}),r.extensions&&fs(i,h,r),h})}createUniqueName(e){let t=xt.sanitizeNodeName(e||"");if(this.nodeNamesUsed.has(t)){let n=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,n),t+"_"+n}else return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function r(l){return n[Je.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(l,t).then(function(o){return nf(o,l,t)})}let a=[];for(let l=0,o=e.length;l<o;l++){let c=e[l],u=wx(c),h=i[u];if(h)a.push(h.promise);else{let d;c.extensions&&c.extensions[Je.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=nf(new Pt,c,t),c.mode===Pn.TRIANGLE_STRIP?d=d.then(f=>jc(f,ta)):c.mode===Pn.TRIANGLE_FAN&&(d=d.then(f=>jc(f,tr))),i[u]={primitive:c,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,i=this.extensions,r=n.meshes[e],a=r.primitives,l=[];for(let o=0,c=a.length;o<c;o++){let u=a[o].material===void 0?Mx(this.cache):this.getDependency("material",a[o].material);l.push(u)}return l.push(t.loadGeometries(a)),Promise.all(l).then(async function(o){let c=o.slice(0,o.length-1),u=o[o.length-1],h=[];for(let f=0,_=u.length;f<_;f++){let v=u[f],g=a[f],p,x=c[f];if(g.mode===Pn.TRIANGLES||g.mode===Pn.TRIANGLE_STRIP||g.mode===Pn.TRIANGLE_FAN||g.mode===void 0){let R=r.isSkinnedMesh===!0,b=v.hasAttribute("skinIndex")&&v.hasAttribute("skinWeight");R&&b===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),p=R&&b?new yi(v,x):new Dt(v,x),p.isSkinnedMesh===!0&&p.normalizeSkinWeights()}else if(g.mode===Pn.LINES)p=new Rr(v,x);else if(g.mode===Pn.LINE_STRIP)p=new is(v,x);else if(g.mode===Pn.LINE_LOOP)p=new Cr(v,x);else if(g.mode===Pn.POINTS)p=new Ir(v,x);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(p.geometry.morphAttributes).length>0&&bx(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),ci(p,r),g.extensions&&fs(i,p,g),t.assignFinalMaterial(p),h.push(p)}for(let f=0,_=h.length;f<_;f++)t.associations.set(h[f],{meshes:e,primitives:f});if(h.length===1)return r.extensions&&fs(i,h[0],r),h[0];let d=new sn;r.extensions&&fs(i,d,r),t.associations.set(d,{meshes:e});for(let f=0,_=h.length;f<_;f++)d.add(h[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Ht(sl.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new os(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),ci(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,r=t.joints.length;i<r;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let r=i.pop(),a=i,l=[],o=[];for(let c=0,u=a.length;c<u;c++){let h=a[c];if(h){l.push(h);let d=new We;r!==null&&d.fromArray(r.array,c*16),o.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Ar(l,o)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],r=i.name?i.name:"animation_"+e,a=[],l=[],o=[],c=[],u=[];for(let h=0,d=i.channels.length;h<d;h++){let f=i.channels[h],_=i.samplers[f.sampler],v=f.target,g=v.node,p=i.parameters!==void 0?i.parameters[_.input]:_.input,x=i.parameters!==void 0?i.parameters[_.output]:_.output;v.node!==void 0&&(a.push(this.getDependency("node",g)),l.push(this.getDependency("accessor",p)),o.push(this.getDependency("accessor",x)),c.push(_),u.push(v))}return Promise.all([Promise.all(a),Promise.all(l),Promise.all(o),Promise.all(c),Promise.all(u)]).then(function(h){let d=h[0],f=h[1],_=h[2],v=h[3],g=h[4],p=[];for(let R=0,b=d.length;R<b;R++){let E=d[R],M=f[R],m=_[R],y=v[R],I=g[R];if(E===void 0)continue;E.updateMatrix&&E.updateMatrix();let C=n._createAnimationTracks(E,M,m,y,I);if(C)for(let D=0;D<C.length;D++)p.push(C[D])}let x=new Br(r,void 0,p);return ci(x,i),x})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,i.mesh,r);return i.weights!==void 0&&a.traverse(function(l){if(l.isMesh)for(let o=0,c=i.weights.length;o<c;o++)l.morphTargetInfluences[o]=i.weights[o]}),a})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],r=n._loadNodeShallow(e),a=[],l=i.children||[];for(let c=0,u=l.length;c<u;c++)a.push(n.getDependency("node",l[c]));let o=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([r,Promise.all(a),o]).then(function(c){let u=c[0],h=c[1],d=c[2];d!==null&&u.traverse(function(f){f.isSkinnedMesh&&f.bind(d,Ax)});for(let f=0,_=h.length;f<_;f++)u.add(h[f]);if(u.userData.pivot!==void 0&&h.length>0){let f=u.userData.pivot,_=h[0];u.pivot=new k().fromArray(f),u.position.x-=f[0],u.position.y-=f[1],u.position.z-=f[2],_.position.set(0,0,0),delete u.userData.pivot}return u})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?i.createUniqueName(r.name):"",l=[],o=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return o&&l.push(o),r.camera!==void 0&&l.push(i.getDependency("camera",r.camera).then(function(c){return i._getNodeRef(i.cameraCache,r.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){l.push(c)}),this.nodeCache[e]=Promise.all(l).then(function(c){let u;if(r.isBone===!0?u=new Ws:c.length>1?u=new sn:c.length===1?u=c[0]:u=new Ft,u!==c[0])for(let h=0,d=c.length;h<d;h++)u.add(c[h]);if(r.name&&(u.userData.name=r.name,u.name=a),ci(u,r),r.extensions&&fs(n,u,r),r.matrix!==void 0){let h=new We;h.fromArray(r.matrix),u.applyMatrix4(h)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);if(!i.associations.has(u))i.associations.set(u,{});else if(r.mesh!==void 0&&i.meshCache.refs[r.mesh]>1){let h=i.associations.get(u);i.associations.set(u,{...h})}return i.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,r=new sn;n.name&&(r.name=i.createUniqueName(n.name)),ci(r,n),n.extensions&&fs(t,r,n);let a=n.nodes||[],l=[];for(let o=0,c=a.length;o<c;o++)l.push(i.getDependency("node",a[o]));return Promise.all(l).then(function(o){for(let u=0,h=o.length;u<h;u++){let d=o[u];d.parent!==null?r.add(Jd(d)):r.add(d)}let c=u=>{let h=new Map;for(let[d,f]of i.associations)(d instanceof _n||d instanceof Xt)&&h.set(d,f);return u.traverse(d=>{let f=i.associations.get(d);f!=null&&h.set(d,f)}),h};return i.associations=c(r),r})}_createAnimationTracks(e,t,n,i,r){let a=[],l=e.name?e.name:e.uuid,o=[];function c(f){f.morphTargetInfluences&&o.push(f.name?f.name:f.uuid)}qi[r.path]===qi.weights?(c(e),e.isGroup&&e.children.forEach(c)):o.push(l);let u;switch(qi[r.path]){case qi.weights:u=wi;break;case qi.rotation:u=Ti;break;case qi.translation:case qi.scale:u=Gi;break;default:n.itemSize===1?u=wi:u=Gi;break}let h=i.interpolation!==void 0?yx[i.interpolation]:ts,d=this._getArrayFromAccessor(n);for(let f=0,_=o.length;f<_;f++){let v=new u(o[f]+"."+qi[r.path],t.array,d,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(v),a.push(v)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Au(t.constructor),i=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)i[r]=t[r]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof Ti?wu:ml;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Ex(s,e,t){let n=e.attributes,i=new wn;if(n.POSITION!==void 0){let l=t.json.accessors[n.POSITION],o=l.min,c=l.max;if(o!==void 0&&c!==void 0){if(i.set(new k(o[0],o[1],o[2]),new k(c[0],c[1],c[2])),l.normalized){let u=Au(or[l.componentType]);i.min.multiplyScalar(u),i.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let l=new k,o=new k;for(let c=0,u=r.length;c<u;c++){let h=r[c];if(h.POSITION!==void 0){let d=t.json.accessors[h.POSITION],f=d.min,_=d.max;if(f!==void 0&&_!==void 0){if(o.setX(Math.max(Math.abs(f[0]),Math.abs(_[0]))),o.setY(Math.max(Math.abs(f[1]),Math.abs(_[1]))),o.setZ(Math.max(Math.abs(f[2]),Math.abs(_[2]))),d.normalized){let v=Au(or[d.componentType]);o.multiplyScalar(v)}l.max(o)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(l)}s.boundingBox=i;let a=new gn;i.getCenter(a.center),a.radius=i.min.distanceTo(i.max)/2,s.boundingSphere=a}function nf(s,e,t){let n=e.attributes,i=[];function r(a,l){return t.getDependency("accessor",a).then(function(o){s.setAttribute(l,o)})}for(let a in n){let l=Tu[a]||a.toLowerCase();l in s.attributes||i.push(r(n[a],l))}if(e.indices!==void 0&&!s.index){let a=t.getDependency("accessor",e.indices).then(function(l){s.setIndex(l)});i.push(a)}return Ze.workingColorSpace!==Zt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ze.workingColorSpace}" not supported.`),ci(s,e),Ex(s,e,t),Promise.all(i).then(function(){return e.targets!==void 0?Sx(s,e.targets,t):s})}var oa=class extends zr{constructor(e){super(e),this.type=dn}parse(e){let a=function(y,I){switch(y){case 1:throw new Error("THREE.HDRLoader: Read Error: "+(I||""));case 2:throw new Error("THREE.HDRLoader: Write Error: "+(I||""));case 3:throw new Error("THREE.HDRLoader: Bad File Format: "+(I||""));default:case 4:throw new Error("THREE.HDRLoader: Memory Error: "+(I||""))}},h=function(y,I,C){I=I||1024;let O=y.pos,N=-1,F=0,H="",W=String.fromCharCode.apply(null,new Uint16Array(y.subarray(O,O+128)));for(;0>(N=W.indexOf(`
`))&&F<I&&O<y.byteLength;)H+=W,F+=W.length,O+=128,W=String.fromCharCode.apply(null,new Uint16Array(y.subarray(O,O+128)));return-1<N?(C!==!1&&(y.pos+=F+N+1),H+W.slice(0,N)):!1},d=function(y){let I=/^#\?(\S+)/,C=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,D=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,O=/^\s*FORMAT=(\S+)\s*$/,N=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,F={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},H,W;for((y.pos>=y.byteLength||!(H=h(y)))&&a(1,"no header found"),(W=H.match(I))||a(3,"bad initial token"),F.valid|=1,F.programtype=W[1],F.string+=H+`
`;H=h(y),H!==!1;){if(F.string+=H+`
`,H.charAt(0)==="#"){F.comments+=H+`
`;continue}if((W=H.match(C))&&(F.gamma=parseFloat(W[1])),(W=H.match(D))&&(F.exposure=parseFloat(W[1])),(W=H.match(O))&&(F.valid|=2,F.format=W[1]),(W=H.match(N))&&(F.valid|=4,F.height=parseInt(W[1],10),F.width=parseInt(W[2],10)),F.valid&2&&F.valid&4)break}return F.valid&2||a(3,"missing format specifier"),F.valid&4||a(3,"missing image size specifier"),F},f=function(y,I,C){let D=I;if(D<8||D>32767||y[0]!==2||y[1]!==2||y[2]&128)return new Uint8Array(y);D!==(y[2]<<8|y[3])&&a(3,"wrong scanline width");let O=new Uint8Array(4*I*C);O.length||a(4,"unable to allocate buffer space");let N=0,F=0,H=4*D,W=new Uint8Array(4),G=new Uint8Array(H),se=C;for(;se>0&&F<y.byteLength;){F+4>y.byteLength&&a(1),W[0]=y[F++],W[1]=y[F++],W[2]=y[F++],W[3]=y[F++],(W[0]!=2||W[1]!=2||(W[2]<<8|W[3])!=D)&&a(3,"bad rgbe scanline format");let j=0,te;for(;j<H&&F<y.byteLength;){te=y[F++];let he=te>128;if(he&&(te-=128),(te===0||j+te>H)&&a(3,"bad scanline data"),he){let De=y[F++];for(let Q=0;Q<te;Q++)G[j++]=De}else G.set(y.subarray(F,F+te),j),j+=te,F+=te}let ge=D;for(let he=0;he<ge;he++){let De=0;O[N]=G[he+De],De+=D,O[N+1]=G[he+De],De+=D,O[N+2]=G[he+De],De+=D,O[N+3]=G[he+De],N+=4}se--}return O},_=function(y,I,C,D){let O=y[I+3],N=Math.pow(2,O-128)/255;C[D+0]=y[I+0]*N,C[D+1]=y[I+1]*N,C[D+2]=y[I+2]*N,C[D+3]=1},v=function(y,I,C,D){let O=y[I+3],N=Math.pow(2,O-128)/255;C[D+0]=Vi.toHalfFloat(Math.min(y[I+0]*N,65504)),C[D+1]=Vi.toHalfFloat(Math.min(y[I+1]*N,65504)),C[D+2]=Vi.toHalfFloat(Math.min(y[I+2]*N,65504)),C[D+3]=Vi.toHalfFloat(1)},g=new Uint8Array(e);g.pos=0;let p=d(g),x=p.width,R=p.height,b=f(g.subarray(g.pos),x,R),E,M,m;switch(this.type){case kt:m=b.length/4;let y=new Float32Array(m*4);for(let C=0;C<m;C++)_(b,C*4,y,C*4);E=y,M=kt;break;case dn:m=b.length/4;let I=new Uint16Array(m*4);for(let C=0;C<m;C++)v(b,C*4,I,C*4);E=I,M=dn;break;default:throw new Error("THREE.HDRLoader: Unsupported type: "+this.type)}return{width:x,height:R,data:E,header:p.string,gamma:p.gamma,exposure:p.exposure,type:M,colorSpace:Zt,minFilter:At,magFilter:At,generateMipmaps:!1,flipY:!0}}setDataType(e){return this.type=e,this}};var Pi={at:[.2626,.932],iris:.0165,pupil:.36},Rx=(s,e="grain")=>`float r = length(to), a = atan(to.y, to.x), px = fwidth(r) + .02;
float veins = smoothstep(.62, .74, ${e}(vec3(to * 1.7 + 9., 1.))) * smoothstep(1.5, 2.6, abs(to.x)); vec3 white = mix(vec3(.66, .60, .56), vec3(.50, .27, .22), smoothstep(1.7, 3.2, r) * .8); white = mix(white, white * vec3(1., .62, .56), veins * .5);
float fibre = ${e}(vec3(cos(a) * 9., sin(a) * 9., r * 1.1)) * .6 + ${e}(vec3(cos(a) * 23., sin(a) * 23., r * 2.)) * .4; ${s}
vec3 iris = own * (.45 + 1.15 * fibre) * mix(1.55, .8, smoothstep(.38, .95, r)) * (1. + .55 * clamp(to.y, -.5, 1.)); iris *= 1. - .78 * smoothstep(.76, 1.02, r); iris = mix(vec3(.004), iris, smoothstep(${Pi.pupil} - px, ${Pi.pupil} + px, r));
vec3 seen_ = mix(iris, white, smoothstep(1. - px, 1.06 + px, r)) * mix(.42, 1., smoothstep(-1.55, -.35, to.y)) * 1.12;`,Cx="vec3 own = vec3(.090, .040, .019);",rf=s=>`if (eye > .5) { vec2 to = (vMapUv - vec2(${Pi.at})) / ${Pi.iris}; ${Rx(s?Cx:`vec3 own = texture2D(map, vec2(${Pi.at[0]}, ${Pi.at[1]+Pi.iris*.66}), 1.5).rgb * 1.25; own = mix(own, vec3(dot(own, vec3(.333))), .22);`)} diffuseColor.rgb = seen_; }`,af=`if (vMapUv.y > .835 && vMapUv.x > .19 && vMapUv.x < .37) { vec2 to = (vMapUv - vec2(${Pi.at})) / ${Pi.iris}, out_ = vec2(dot(to, dFdx(to)), dot(to, dFdy(to))); float r = length(to); normal = normalize(normal + vec3(out_ / max(length(out_), 1e-6), 0.) * min(r, 1.15) * .42 * smoothstep(1.5, 1.05, r)); }`,of=`float mid = abs(vMapUv.x - .5), rosy = exp(-pow((mid - .115) / .060, 2.) - pow((vMapUv.y - .355) / .050, 2.)) + .9 * exp(-pow(mid / .030, 2.) - pow((vMapUv.y - .345) / .030, 2.)) + .8 * smoothstep(.215, .235, mid) * smoothstep(.29, .31, mid + .055) * step(mid, .30) * step(.28, vMapUv.y) * step(vMapUv.y, .42), mottle = grain(vPore * PORE * .9) * .6 + grain(vPore * PORE * 2.3) * .4 - .5, brow_ = exp(-pow(mid / .16, 4.) - pow((vMapUv.y - .17) / .055, 2.));
diffuseColor.rgb *= mix(vec3(1.), vec3(1.05, .86, .84), flesh * clamp(rosy * .75 + mottle * .55, -.4, 1.)) * mix(vec3(1.), vec3(1.01, 1.0, .93), flesh * brow_);`,lf="roughnessFactor -= flesh * .13 * clamp(exp(-pow(mid / .045, 2.)) * smoothstep(.10, .14, vMapUv.y) * smoothstep(.44, .40, vMapUv.y) + brow_ * .5, 0., 1.);",la={w10:[.66,.62,.57],w2:[.8,.76,.7]},Ru=(s,e)=>`vec3 lid_ = vPore - vec3(0., ${s[1]}, ${s[2]}); vec4 thin_ = texture2D(map, vMapUv, .8); if ((dot(thin_.rgb, vec3(.333)) < .012 || abs(lid_.y + .001) < .0075) && abs(abs(lid_.x) - ${s[0]}) < .024 && abs(lid_.y) < .017 && lid_.z > -.012 && lid_.z < .034) { ${e?"diffuseColor.a = clamp(thin_.a * .95, 0., .9); diffuseColor.rgb = vec3(.012, .009, .008); if (diffuseColor.a < .03) discard;":"discard;"} } else {
#include <alphatest_fragment>
}`,lr=[.3,.1,.7,.48],Ix=`vec2 fb = (vMapUv - vec2(${lr[0]}, ${lr[1]})) / vec2(${(lr[2]-lr[0]).toFixed(2)}, ${(lr[3]-lr[1]).toFixed(2)}); vec2 fe = smoothstep(vec2(0.), vec2(.06), fb) * smoothstep(vec2(0.), vec2(.06), 1. - fb); float inFace = fe.x * fe.y;`,cf=`${Ix} diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(uFace, clamp(fb, 0., 1.)).rgb, inFace);`,uf="float ao_ = texture2D(aoMap, vAoMapUv).r; diffuseColor.rgb *= mix(vec3(1.), pow(vec3(clamp(ao_, .02, 1.)), vec3(.38, .62, .72)), flesh);",hf=`{ float ambientOcclusion = mix(texture2D(aoMap, vAoMapUv).r, 1., max(eye, mouth * .4)); reflectedLight.indirectDiffuse *= ambientOcclusion; reflectedLight.indirectSpecular *= ambientOcclusion * ambientOcclusion; reflectedLight.directSpecular *= mix(1., smoothstep(.15, .7, ambientOcclusion), .8);
#if defined(USE_SHEEN)
sheenSpecularIndirect *= ambientOcclusion;
#endif
}`,df={w:[0,0,.2,.26],m:[0,.81,.25,1]},ff=s=>`vec2 hb = vec2(min(vMapUv.x, 1. - vMapUv.x), vMapUv.y); hb = (hb - vec2(${s[0].toFixed(2)}, ${s[1].toFixed(2)})) / vec2(${(s[2]-s[0]).toFixed(2)}, ${(s[3]-s[1]).toFixed(2)}); float inHand = step(0., hb.y) * step(hb.y, 1.) * step(hb.x, 1.); diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(uFace, hb).rgb, inHand); vec3 handN = texture2D(uFaceN, hb).xyz; if (vMapUv.x > .5) handN.x = 1. - handN.x;`;var Cu={rest:17,talk:26,read:4.5},Px=s=>.021+.0022*Math.abs(s),ca=(s,e=0,t=1)=>Math.max(e,Math.min(t,s)),gl=s=>(s=ca(s),s*s*(3-2*s)),Lx=s=>(s=(s%1+1)%1,ca(gl(s/.13)*Math.exp(-Math.max(0,s-.13)*3.6)+.13*Math.exp(-Math.pow((s-.43)/.06,2))));function pf({seed:s=1,rest:e=66}={}){let t=Math.floor(Math.abs(s)*7919)%2147483646+1,n=()=>(t=t*16807%2147483647)/2147483647,i=n(),r=1,a=0,l=.25+n()*.3,o=-1,c=.6+n()*2,u=!1,h=[0,0],d=[0,0],f=9,_=.03,v=.4+n(),g=!1,p=n(),x=0,R={lungs:i,beat:0,bpm:e,lid:0,eye:[0,0],in:!1,stress:0,phase:p};return R.step=(b,{talking:E=!1,sound:M=null,listening:m=!1,reading:y=!1,effort:I=0,breath:C=null}={})=>{if(b=ca(b,0,.1),x=M===null?E?.5:0:x+(M-x)*(1-Math.exp(-b*18)),C!==null)R.in=C>R.lungs,R.lungs=C,i=C;else if(E)a=x<.06?a+b:0,g||(r=1,l=.86),r>0?(i+=b/.55*(1.05-i)*1.6,i>=l&&(r=-1)):(i-=b*(.06+x*.13),(a>.16&&i<.62||i<.12)&&(r=1,l=.74+n()*.18));else{let N=1+I*1.9+R.stress*.5,F=1.45/N,H=2.2/N,W=.42+I*.5;r>0?(i+=b/F*W,i>=l&&(r=-1,v=0)):(i-=b/H*W*(.5+i),i<=.08&&(r=1,l=.08+W*(.85+n()*.3)))}C===null&&(i=ca(i),R.lungs+=(i-R.lungs)*(1-Math.exp(-b*9)),R.in=r>0);let D=e*(1+R.stress*.35+(E?.08:0))+I*(170-e);if(R.bpm+=(D+(R.in?3.5:-2.5)*(1-I)-R.bpm)*(1-Math.exp(-b*.9)),p+=b*R.bpm/60,R.phase=p,R.beat=Lx(p),o>=0)o+=b,R.lid=o<.09?gl(o/.09):1-gl((o-.1)/.2),o>.31&&(o=-1,R.lid=0,u&&(u=!1,c=.12));else if((c-=b)<=0){o=0;let N=60/(y?Cu.read:E?Cu.talk:Cu.rest);c=ca(-Math.log(1-n()*.97)*N*.95+N*.32,.7,N*3.5),u=n()<.12}if(f+=b,(v-=b)<=0||E&&!g){d=[...R.eye];let N=E?!g||n()<.2?11:1.8:m?1.7:5;h=[(n()*2-1)*N,(n()*2-1.15)*N*(N>5?.45:.8)];let F=Math.hypot(h[0]-d[0],h[1]-d[1]);_=Px(F),f=0,v=N>5&&E?.35+n()*.6:.35+n()*(m?1.9:1.4),F>8&&!y&&o<0&&n()<.4&&(o=0)}let O=gl(f/_);return R.eye=[d[0]+(h[0]-d[0])*O,d[1]+(h[1]-d[1])*O],g=E,R},R}var ua=new k;function Ln(s,e,t,n,i,r){let a=2*Math.PI*i/4,l=Math.max(r-2*i,0),o=Math.PI/4;ua.copy(e),ua[n]=0,ua.normalize();let c=.5*a/(a+l),u=1-ua.angleTo(s)/o;return Math.sign(ua[t])===1?u*c:l/(a+l)+c+c*(1-u)}var ha=class s extends Gn{constructor(e=1,t=1,n=1,i=2,r=.1){let a=i*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:i,radius:r},a===1)return;let l=this.toNonIndexed();this.index=null,this.attributes.position=l.attributes.position,this.attributes.normal=l.attributes.normal,this.attributes.uv=l.attributes.uv;let o=new k,c=new k,u=new k(e,t,n).divideScalar(2).subScalar(r),h=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,_=h.length/6,v=new k,g=.5/a;for(let p=0,x=0;p<h.length;p+=3,x+=2)switch(o.fromArray(h,p),c.copy(o),c.x-=Math.sign(c.x)*g,c.y-=Math.sign(c.y)*g,c.z-=Math.sign(c.z)*g,c.normalize(),h[p+0]=u.x*Math.sign(o.x)+c.x*r,h[p+1]=u.y*Math.sign(o.y)+c.y*r,h[p+2]=u.z*Math.sign(o.z)+c.z*r,d[p+0]=c.x,d[p+1]=c.y,d[p+2]=c.z,Math.floor(p/_)){case 0:v.set(1,0,0),f[x+0]=Ln(v,c,"z","y",r,n),f[x+1]=1-Ln(v,c,"y","z",r,t);break;case 1:v.set(-1,0,0),f[x+0]=1-Ln(v,c,"z","y",r,n),f[x+1]=1-Ln(v,c,"y","z",r,t);break;case 2:v.set(0,1,0),f[x+0]=1-Ln(v,c,"x","z",r,e),f[x+1]=Ln(v,c,"z","x",r,n);break;case 3:v.set(0,-1,0),f[x+0]=1-Ln(v,c,"x","z",r,e),f[x+1]=1-Ln(v,c,"z","x",r,n);break;case 4:v.set(0,0,1),f[x+0]=1-Ln(v,c,"x","y",r,e),f[x+1]=1-Ln(v,c,"y","x",r,t);break;case 5:v.set(0,0,-1),f[x+0]=Ln(v,c,"x","y",r,e),f[x+1]=1-Ln(v,c,"y","x",r,t);break}}static fromJSON(e){return new s(e.width,e.height,e.depth,e.segments,e.radius)}};var Nx=[{x:-.76,z:-.64,rest:[[.155,.335],[-.135,.36]]},{x:0,z:-.98,rest:[[.145,.34],[-.145,.35]]},{x:.76,z:-.64,rest:[[.14,.33],[-.09,.36]]}],mf=[[[.082,.345,0,0,3],[-.075,.325,.034,0,9]],[[.2,.3,0,.1,9],[-.07,.385,0,0,1]],[[.075,.375,0,0,2],[-.2,.285,0,-.12,8]]],Dx=["w1","w4","w7","w8","m2","m6","m9","m10"],gf={w1:.34,w2:.22,w3:.3,w4:.26,m1:.24,m2:.18,m3:.3,m4:.14,m5:.26,m6:.22,m7:.16,w5:.26,w6:.36,w7:.32,w8:.28,w9:.4,m8:.3,m9:.22,m10:.18,m11:.34,m12:.32,w10:.5,m13:.42},_f={loft:{turn:1.12,sun:[-2.6,3.1,.4],tint:16768176,power:3.1},lythwood_lounge:{turn:5.7,sun:[-2.2,3,.8],tint:16773344,power:1.9,soft:.42},wooden_lounge:{turn:2.89,sun:[2.4,3,.6],tint:16768954,power:2.3},reading_room:{turn:5.34,sun:[-2.4,2.8,.7],tint:16769728,power:1.5,soft:.48}},xf=.66,ps=new k(0,1.24,1.38),ms=Math.PI/180,qn=.735,vf=.47,yt=(s,e,t,n)=>s+(e-s)*(1-Math.exp(-t*n)),Ut=(s,e=0,t=1)=>Math.max(e,Math.min(t,s)),Mt=(s,e)=>Math.sin(s*.61+e)*.5+Math.sin(s*.37+e*2.3)*.33+Math.sin(s*1.07+e*1.7)*.17,fn=s=>"Bip01_"+s,Iu=["PP","FF","TH","DD","KK","CH","SS","nn","RR","aa","E","I","O","U"];window.SXRoom=function(s,e){let t=e==="lite",n=new cl({canvas:s,alpha:!0,antialias:!0,powerPreference:t?"low-power":"high-performance"}),i=new wr,r=new Ht(34,1,.05,40),a=new sn,l=new sn;a.add(l),i.add(a),n.outputColorSpace=vt,n.toneMapping=qr,n.toneMappingExposure=.92,n.shadowMap.enabled=!t;let o=Nx.map(S=>({...S})),c=[],u=S=>(c.push(S),S),h=[],d=new Wt,f=new Wt,_=new kn,v=new k,g=new k,p=new k,x=0,R=0,b=0,E=!1,M=-1,m=!1,y=0,I=0,C=0,D=0,O=0,N=null,F=!1,H=0,W=!1,G=null,se=0,j=0,te=0,ge=1,he=.98,De=!1,Q=new Hn(16768176,3.1);Q.position.set(-2.6,3.1,.4),Q.target.position.set(0,.9,-.7),l.add(Q,Q.target);let fe=new Hn(16773344,1.15);fe.position.set(.8,2,2.6),fe.target.position.set(0,1.1,-.8),l.add(fe,fe.target),t||(Q.castShadow=!0,Q.shadow.mapSize.set(2048,2048),Object.assign(Q.shadow.camera,{left:-1.7,right:1.7,top:1.5,bottom:-1.5,near:.5,far:6}),Q.shadow.radius=5,Q.shadow.bias=-6e-4,Q.shadow.normalBias=.012);let Me=(S,U,A,L,z,q=!0)=>{let $=new Dt(u(S),U);return $.position.set(A,L,z),$.castShadow=q&&!t,$.receiveShadow=!t,l.add($),$};function Ue(){let S=document.createElement("canvas");S.width=1024,S.height=1024;let U=S.getContext("2d");U.fillStyle="#4a2d1c",U.fillRect(0,0,1024,1024);let A=7,L=()=>(A=A*16807%2147483647)/2147483647;for(let Ie=0;Ie<8;Ie++){let Te=Ie*128,Ye=L();U.fillStyle=`rgba(${Ye>.5?"96,60,36":"38,22,13"},${.1+L()*.2})`,U.fillRect(0,Te,1024,128);for(let tt=0;tt<120;tt++){let mt=Te+L()*128,Bt=1+L()*5;U.strokeStyle=`rgba(${L()>.45?"24,13,7":"128,84,52"},${.05+L()*.16})`,U.lineWidth=.6+L()*1.8,U.beginPath();for(let Rt=0;Rt<=1024;Rt+=32)U.lineTo(Rt,mt+Math.sin(Rt*.006+Ie*3+tt)*Bt);U.stroke()}U.fillStyle="rgba(14,8,4,.5)",U.fillRect(0,Te,1024,1.5)}let z=u(new ss(S));z.colorSpace=vt,z.anisotropy=8,z.wrapS=z.wrapT=zn;let q=u(new Ct({map:z,roughness:.62,clearcoat:.16,clearcoatRoughness:.4,envMapIntensity:.3})),$=u(new rn({color:1840144,roughness:.6})),Z=Me(new ki(.8,.785,.034,128),q,0,qn-.017,.02);Z.rotation.y=.32,Me(new ki(.1,.34,qn-.03,48),$,0,(qn-.03)/2,.02);let ce=u(new Ct({color:2760731,roughness:.62,sheen:.4,sheenRoughness:.5,sheenColor:new Ce(7031350)}));o.filter(Ie=>Ie.f).forEach(Ie=>{let Te=Math.atan2(ps.x-Ie.x,ps.z-Ie.z)*.72,Ye=new sn,tt=new Dt(u(new ha(.5,.62,.075,5,.036)),ce),mt=new Dt(u(new ha(.52,.09,.5,4,.04)),ce);tt.position.set(0,.8,-.255),tt.rotation.x=-.1,mt.position.set(0,vf-.05,0),[tt,mt].forEach(Bt=>{Bt.castShadow=Bt.receiveShadow=!t,Ye.add(Bt)}),Ye.position.set(Ie.x,0,Ie.z),Ye.rotation.y=Te,l.add(Ye)});let J=u(new rn({color:15854560,roughness:.92})),Se=u(new rn({color:1316895,roughness:.4})),me=u(new rn({color:13081173,roughness:.28,metalness:1}));[[-.4,-.27,.62],[.42,-.26,-.5],[.02,.5,.05]].forEach(([Ie,Te,Ye],tt)=>{let mt=Me(new Gn(.15,.007,.21),tt===2?J:Se,Ie,qn+.0036,Te);mt.rotation.y=Ye;let Bt=Me(new Gn(.143,.005,.203),J,Ie,qn+.0078,Te,!1);Bt.rotation.y=Ye+.01,Me(new Dr(.0032,.125,4,10),tt===1?me:Se,Ie+.045,qn+.0135,Te+.01).rotation.set(Math.PI/2,0,Ye+.35)});let oe=u(new Ct({color:16777215,transparent:!0,opacity:.1,roughness:.04,clearcoat:1,side:2,envMapIntensity:1.7,depthWrite:!1})),ae=u(new Ct({color:14675706,transparent:!0,opacity:.12,roughness:.03,envMapIntensity:1.5,depthWrite:!1})),we=[[0,0],[.026,0],[.028,.003],[.0325,.115],[.031,.115],[.0265,.009],[0,.009]].map(Ie=>new Oe(Ie[0],Ie[1]));[[-.22,-.4],[.25,-.42],[-.17,.36]].forEach(([Ie,Te])=>{let Ye=Me(new Fr(we,48),oe,Ie,qn,Te,!1),tt=Me(new ki(.0305,.0268,.07,40),ae,Ie,qn+.045,Te,!1);Ye.renderOrder=3,tt.renderOrder=2});let Le=u(new rn({color:4151864,roughness:.6,side:2})),qe=Me(new ki(.045,.034,.06,40),me,0,qn+.03,.24);qe.name="pot";for(let Ie=0;Ie<15;Ie++){let Te=new Ys(.05,10,6);Te.scale(.26,1,.05),Te.translate(0,.047,0);let Ye=Me(Te,Le,0,qn+.055,.24);Ye.rotation.set(.35+Ie%3*.32,Ie*2.4,0,"YXZ"),Ye.scale.setScalar(.85+Ie*.37%1*.5)}}async function ve(S,U,A){let L=_f[U]||_f.loft;Q.position.set(...L.sun),Q.color.set(L.tint),Q.intensity=L.power;let[z,q]=await Promise.all([A?null:new ni().loadAsync(S+U+".webp"),new oa().loadAsync(S+U+".hdr")]);if(E)return;let $=L.turn;q.mapping=Wi;let Z=new ds(n);if(i.environment=u(Z.fromEquirectangular(q)).texture,q.dispose(),Z.dispose(),i.environmentRotation.set(0,$,0),i.environmentIntensity=L.soft||.62,A){Q.position.set(-1.7,2.3,1.5),Q.color.set(16185087),Q.intensity=2.7,fe.color.set(15856639),fe.intensity=.8,i.environmentIntensity=.42;let oe=new Hn(10274047,2),ae=new Hn(16767412,.7);oe.position.set(1.7,2.3,-2.6),ae.position.set(-1.9,1.9,-2.4),[oe,ae].forEach(we=>{we.target.position.set(0,1.1,-.98),l.add(we,we.target)});return}u(z).colorSpace=vt;let ce=new Ys(9,96,48,0,Math.PI*2,Math.PI*256/1536,Math.PI*1024/1536),J=u(new Tn({map:z,side:Jt,toneMapped:!1,depthWrite:!1,color:14275788})),Se=new Dt(u(ce),J);Se.scale.x=-1,Se.rotation.y=$,Se.position.set(0,1.5,.6),Se.renderOrder=-10,Se.name="place",Se.frustumCulled=!1,l.add(Se);let me=new Dt(u(new Ur(3.4,64).rotateX(-Math.PI/2)),u(new Tn({color:1314057,transparent:!0,opacity:.55,depthWrite:!1})));me.renderOrder=-9,me.name="floor",l.add(me)}let ke=(S,U,A)=>{if(!S.includes(U))throw new Error("the light has no such line: "+U);return S.replace(U,A)},It=Xe.lights_physical_pars_fragment,Be=ke(ke(It,"vec3 irradiance = dotNL * directLight.color;","dotNL *= mix( step( .15, directLight.direction.z ), 1., vSkin.z ); vec3 irradiance = dotNL * directLight.color;"),"reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );",`
float bare = dot( geometryNormal, directLight.direction ); vec3 deep = vec3( .34, .13, .07 ) * vSkin.x, lit = clamp( ( bare + deep ) / ( 1. + deep ), 0., 1. ); lit = mix( vec3( dotNL ), lit * lit * ( 3. - 2. * lit ) * .22 + lit * .78, vSkin.x );
float thin = vSkin.x * pow(clamp(dot(geometryViewDir, - directLight.direction), 0., 1.), 3.) * .5 * pow(1. - abs(dot(geometryNormal, geometryViewDir)), 2.);
reflectedLight.directDiffuse += ( lit * vSkin.y * mix( step( .15, directLight.direction.z ), 1., vSkin.z ) + thin * vec3( .9, .22, .1 ) ) * directLight.color * diffuseBRDF * ( 1.0 - F );`),at=S=>ke(S,"reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;",`
vec3 strandH = normalize(directLight.direction + geometryViewDir); float along = dot(vStrand, strandH), first = pow(sqrt(max(0., 1. - pow(along + .06, 2.))), 90.), second = pow(sqrt(max(0., 1. - pow(along - .12, 2.))), 22.);
vec3 onHair = directLight.color * ( .25 + .75 * dotNL ) * step( 0., dot( geometryNormal, directLight.direction ) + .35 ) * ( vec3( .024 ) * first * vFine + ( material.diffuseColor * .8 + .003 ) * second );
reflectedLight.directSpecular += mix( irradiance * specularBRDF * material.multiScatteringCompensation, onHair, vHair );`),gt=`vec3 brown(vec3 c, float m) { vec3 k = m * vec3(1., 1.58, 2.55); return c * exp(-k) * mix(1., 1.04, m); } vec3 worn_(vec3 c, float m) { return brown(c, m) * exp(m * vec3(0., .22, .75)); }
`,je=async(S,U)=>{let A=await new ni().loadAsync(S+U+"-wear.png").catch(()=>null);return A?(u(A),A.flipY=!1,A.magFilter=A.minFilter=ft,A.generateMipmaps=!1,A):null};function Gt(S,U,A,L,z,q){S.onBeforeCompile=$=>{z&&($.uniforms.uFace={value:z[0]},$.uniforms.uFaceN={value:z[1]},$.fragmentShader=$.fragmentShader.replace("#include <normal_fragment_maps>",ke(Xe.normal_fragment_maps,"texture2D( normalMap, vNormalMapUv ).xyz","mix(texture2D( normalMap, vNormalMapUv ).xyz, handN, inHand)"))),$.uniforms.uWorn={value:A},$.fragmentShader=$.fragmentShader.replace("#include <common>",`#include <common>
uniform sampler2D uWorn, uFace, uFaceN; `+gt).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
${z?ff(q):""}
${U?`float bare = ${A?"1. - step(.08, texture2D(uWorn, vMapUv).r)":"0."}, sum = dot(diffuseColor.rgb, vec3(1.)); ${z?"bare = max(bare, inHand * .82 * step(.35, sum));":""} ${L?"bare = max(bare, smoothstep(.40, .44, diffuseColor.r / sum) * smoothstep(1.2, 1.4, diffuseColor.g / max(diffuseColor.b, .001)) * smoothstep(.35, .55, sum));":""} diffuseColor.rgb = mix(diffuseColor.rgb, worn_(diffuseColor.rgb, ${U.toFixed(2)}), bare); roughnessFactor = mix(roughnessFactor, .55, bare);`:""}`)},S.customProgramCacheKey=()=>"hands"+U+L+!!A+(z?q:"")}function bt(S,U,A=0,L="",z=null){let q=S.transparent;S.onBeforeCompile=$=>{if(z&&($.uniforms.uFace={value:z[0]},$.uniforms.uFaceN={value:z[1]}),$.vertexShader=$.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vPore;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vPore = position;`+(U?" transformed += normal * .0025;":"")),U){let Z=rr[L[0]].eye;$.vertexShader=$.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
objectNormal = mix(objectNormal, normalize(position - vec3(0., ${Z[1]+.02}, ${Z[2]-.09})), .75 * smoothstep(-.02, .05, position.y - ${Z[1]}));`)}$.fragmentShader=$.fragmentShader.replace("#include <common>",`#include <common>
${z?"uniform sampler2D uFace, uFaceN;":""} ${gt} varying vec3 vPore; vec3 vSkin = vec3(0., 1., 1.);
float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float grain(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`).replace("#include <lights_physical_pars_fragment>",`vec3 vStrand = vec3(0., 1., 0.); float vFine = 1., vHair = 0.;
`+at(U?It:Be)).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
${z?cf:""} float jag = grain(vec3(vMapUv * vec2(420., 90.), 1.)), strand = ${U?"1.":"max(step(vMapUv.y, .57) * (1. - smoothstep(.03, .12, dot(diffuseColor.rgb, vec3(.333)))), step(vMapUv.y, .4) * (step(vMapUv.x, .2) + step(.8, vMapUv.x)))"+(A?" + step(.15, abs(vMapUv.x - .5)) * step(vMapUv.y, .46) * (1. - smoothstep(.09, .15, dot(texture2D(map, vMapUv, 4.5).rgb, vec3(.333)))) + smoothstep(.012, -.012, vMapUv.y - .235 - .03 * smoothstep(.14, .18, abs(vMapUv.x - .5)) + .02 * (jag - .5)) * (1. - smoothstep(.10, .27, dot(texture2D(map, vMapUv, 3.).rgb, vec3(.333)))) + step(.80, vMapUv.y) * step(.55, vMapUv.x) + step(vMapUv.y, .09) + smoothstep(-.008, .008, abs(vMapUv.x - .5) - .2 - .076 * smoothstep(.245, .295, vMapUv.y + .03 * (jag - .5))) * step(vMapUv.y, .40) + step(.62 + (.25 - abs(vMapUv.x - .5)) * .85, vMapUv.y)":"")}, eye = ${U?"0.":"step(.857, vMapUv.y) * step(.19, vMapUv.x) * step(vMapUv.x, .326)"}, mouth = ${U?"0.":"step(.59, vMapUv.y) * step(vMapUv.x, .19)"}, flesh; ${A?"strand = clamp(strand, 0., 1.) * (1. - eye) * (1. - mouth);":""} flesh = (1. - strand) * (1. - eye) * (1. - mouth);
float grey = dot(diffuseColor.rgb, vec3(.333)); float tooth = mouth * smoothstep(.16, .34, grey); diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * vec3(.62, .38, .38), vec3(1.12, .97, .8) * grey, tooth), mouth); vSkin = vec3(flesh, 1. - .3 * mouth, 1. - mouth);
${A?`diffuseColor.rgb = mix(diffuseColor.rgb, worn_(diffuseColor.rgb, ${A.toFixed(2)}), (1. - eye) * (1. - mouth)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.0105, .0088, .0080) * (.35 + 9. * min(grey, .13)), strand);`:""} float keptHair = 0.; ${S.aoMap?uf:""} ${U?la[L]?`if (diffuseColor.r > .04) diffuseColor.rgb *= vec3(${la[L]});`:"":rf(!!A)+of} ${A&&!U&&Jc[L]?Vd(L[0],Jc[L]):""} vec3 cm = vPore * PORE; float pore = grain(cm * 11.) * .6 + grain(cm * 23.) * .4, near = clamp(1.6 - length(fwidth(cm)) * 14., 0., 1.); diffuseColor.rgb *= 1. + flesh * near * (pore - .5) * .10;
roughnessFactor = mix(mix(mix(roughnessFactor, .50 + .16 * pore, flesh), .78, strand), .11, eye); roughnessFactor = mix(roughnessFactor, .34, mouth); roughnessFactor = mix(roughnessFactor, .82, keptHair); ${U?"":lf} diffuseColor.rgb *= 1. - .34 * eye;
{ vHair = strand; vFine = (.45 + 1.1 * grain(vec3(vMapUv.x * 420., vMapUv.y * 9., 3.))) * .28; }`).replace("#include <alphatest_fragment>",U&&L[0]==="w"&&!la[L]?q?Ru(rr.w.eye,1):Ru(rr.w.eye):"#include <alphatest_fragment>").replace("#include <aomap_fragment>",S.aoMap?hf:"").replace("#include <normal_fragment_maps>",`${z?ke(Xe.normal_fragment_maps,"texture2D( normalMap, vNormalMapUv ).xyz","mix( texture2D( normalMap, vNormalMapUv ).xyz, texture2D( uFaceN, clamp( fb, 0., 1. ) ).xyz, inFace )"):"#include <normal_fragment_maps>"}
${U?"normal *= faceDirection;":""}${U?"":af}
{ vec3 bx = dFdx(vViewPosition), by = dFdy(vViewPosition); float bump = grain(vPore * PORE * 12.) * flesh * clamp(1.4 - length(fwidth(vPore * PORE)) * 14., 0., 1.) * .0008; vec3 r1 = cross(by, normal), r2 = cross(normal, bx); float dt_ = dot(bx, r1); vec3 g_ = sign(dt_) * (dFdx(bump) * r1 + dFdy(bump) * r2); normal = normalize(abs(dt_) * normal + g_ * .55); normal = normalize(mix(normal, normalize(vViewPosition), mouth * .75)); }
{ vec3 hang = (viewMatrix * vec4(0., 1., .4, 0.)).xyz; vStrand = normalize(hang - normal * dot(hang, normal) + vec3(1e-5)); }   // hair hangs: the strand lies along the head, down from the crown`).replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
material.specularColor *= (1. - .55 * strand) * (1. - .85 * (mouth - tooth)) * (1. - .4 * tooth) * (1. - .45 * eye);
#ifdef USE_SHEEN
material.sheenColor *= flesh;
#endif`),$.fragmentShader="#define PORE "+pn.toFixed(1)+`
`+$.fragmentShader},S.customProgramCacheKey=()=>(z?"sharp":"")+(S.aoMap?"deep":"")+(q?"soft":"")+(U?"hair"+(la[L]?L:L[0]):"head")+A+(A&&!U?L:"")}let pn=100,$e={uOn:{value:[0,0,0,0,0,0]},uLum:{value:[1,1,1,1,1,1]},uCol:{value:Array.from({length:6},()=>new Ce(1,1,1))},uTwo:{value:Array.from({length:6},()=>new Ce(1,1,1))},uMat:{value:Array.from({length:6},()=>new nt(.86,0,0,0))},uPat:{value:Array.from({length:6},()=>new Oe(0,1))},uWear:{value:null},uCloth:{value:null},uGlow:{value:-1},uBeat:{value:0}};function yn(S){S.onBeforeCompile=U=>{Object.assign(U.uniforms,$e),U.vertexShader=U.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vRest; varying vec3 vRestN;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vRest = position; vRestN = normal;`),U.fragmentShader=U.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vRest; varying vec3 vRestN; uniform float uOn[6]; uniform float uLum[6]; uniform vec3 uCol[6]; uniform vec3 uTwo[6]; uniform vec4 uMat[6]; uniform vec2 uPat[6]; uniform sampler2D uWear; uniform sampler2D uCloth; uniform float uGlow, uBeat; vec4 gMat;
float edge(float d, float w) { float f = max(fwidth(d), 1e-5); return 1. - smoothstep(w - f, w + f, abs(d)); }
float saw(float x) { return abs(fract(x) - .5); }
float pattern(float k, vec2 p) {
if (k < .5) return 0.; vec2 c = p;
if (k < 1.5) return edge(saw(c.x / 2.2) * 2.2, .055);
if (k < 2.5) return edge(saw(c.x / 6.) * 6., 1.5);
if (k < 3.5) return max(edge(saw(c.x / 7.) * 7., .13), edge(saw(c.y / 7.) * 7., .13));
if (k < 4.5) { float a = edge(saw(c.x / 3.) * 3., .75), b = edge(saw(c.y / 3.) * 3., .75); return (a + b) * .5; }
if (k < 5.5) { vec2 g = c / 3.2; g.x += step(1., mod(g.y, 2.)) * .5; vec2 f = fract(g) - .5; float d = length(f), w = fwidth(c.x) / 3.2; return 1. - smoothstep(.2 - w, .2 + w, d); }
if (k < 6.5) { float col = floor(c.x / 1.7), y = c.y + (mod(col, 2.) < .5 ? 1. : -1.) * (fract(c.x / 1.7) * 1.7); return edge(saw(y / 1.1) * 1.1, .27); }
if (k < 7.5) { float z = c.y + abs(fract(c.x / 5.) - .5) * 5.; return edge(saw(z / 4.4) * 4.4, .75); }
vec2 g = fract(c / 4.) ; float t = step(.5, g.x), u = step(.5, g.y), dg = step(.5, fract((g.x + g.y) * 2.)); return t * u + (t * (1. - u) + u * (1. - t)) * dg; }
vec4 piece(int id, vec3 was, vec2 p) { if (id < 1 || id > 6) return vec4(was, 0.); int i = id - 1; float on = 0., lum = 1.; vec3 a = vec3(1.), b = a; vec4 mt = vec4(.86, 0., 0., 0.); vec2 pt = vec2(0.);
for (int k = 0; k < 6; k++) if (k == i) { on = uOn[k]; lum = uLum[k]; a = uCol[k]; b = uTwo[k]; mt = uMat[k]; pt = uPat[k]; } vec3 lit = was; if (abs(float(i) - uGlow) < .5) lit += vec3(.10, .085, .05) * uBeat;
if (on < .5) return vec4(lit, 0.); float s = clamp(sqrt(dot(was, vec3(.2126, .7152, .0722)) / max(lum, .0015)), .35, 1.7); s = mix(1., s, .62); vec3 c = pt.x > 8.5 ? texture2D(uCloth, p / (38. * pt.y)).rgb : mix(a, b, pattern(pt.x, p / pt.y));
float weave = (sin(p.x * 34.) * sin(p.y * 34.)) * .5 + .5, far = clamp(1.5 - length(fwidth(p)) * 9., 0., 1.); if (mt.w > 1.5) c *= mix(1., .82 + .36 * step(.5, fract((p.x + p.y) * 4.5)), .55 * far); else if (mt.w > .5) c *= mix(1., .9 + .2 * weave, far); gMat = mt; return vec4(c * s + vec3(.10, .085, .05) * (abs(float(i) - uGlow) < .5 ? uBeat : 0.), 1.); }`).replace("#include <map_fragment>",`#include <map_fragment>
gMat = vec4(-1.); { vec3 n = abs(normalize(vRestN)); vec2 p = (n.z > n.x ? vRest.xy : vRest.zy) * 100.; vec2 g = vMapUv * 512. - .5, i = floor(g), f = g - i; vec4 sum = vec4(0.); vec4 keepM = vec4(0.); float wm = 0.; vec3 was = diffuseColor.rgb;
for (int k = 0; k < 4; k++) { vec2 o = vec2(float(k == 1 || k == 3), float(k > 1)); float w = mix(1. - f.x, f.x, o.x) * mix(1. - f.y, f.y, o.y); gMat = vec4(-1.); vec4 c = piece(int(texture2D(uWear, (i + o + .5) / 512.).r * 255. / 40. + .5), was, p); sum += vec4(c.rgb, c.a) * w; if (gMat.x > 0.) { keepM += gMat * w; wm += w; } }
diffuseColor.rgb = sum.rgb; gMat = wm > .01 ? vec4(keepM.xyz / wm, wm) : vec4(-1.); }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
if (gMat.x > 0.) roughnessFactor = mix(roughnessFactor, gMat.x, gMat.w);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
if (gMat.x > 0.) metalnessFactor = mix(metalnessFactor, gMat.z, gMat.w);`).replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
#ifdef USE_SHEEN
material.sheenColor = gMat.x > 0. ? (diffuseColor.rgb * .75 + .12) * gMat.y * gMat.w : vec3(0.); material.sheenRoughness = .38;
#endif`)},S.customProgramCacheKey=()=>"cloth"}async function Ot(S,U){let A=o[S],L=A.f,z=A.tone||0,q=await new fl().loadAsync(U+L+".glb");if(E)return;let $=new sn,Z={i:S,c:A,root:$,b:{},faces:[],m:{},sit:(S+(o[1].seed|0))%4,talk:0,listen:0,lean:0,bored:0,isBored:0,yaw:0,pitch:0,nod:0,brow:0,blink:1+S*.9,shut:0,gaze:[0,0],next:0,hand:[0,0],beat:0,wave:0,rest:{},frame:{},track:null,smile:0,life:pf({seed:A.seed||S+1,rest:60+(S*7+A.f.charCodeAt(1))%14}),say:0};Z.arms=(mf[Z.sit-1]||A.rest).map(ae=>[0,1,2,3,4].map(we=>ae[we]||0)),$.add(q.scene),q.scene.updateMatrixWorld(!0);let ce={},J=ae=>ce[ae]=ce[ae]||new ni().loadAsync(U+ae).then(we=>(u(we).flipY=!1,we.anisotropy=8,we)),Se=(ae,we)=>{let Le=u(new rn({map:we,roughness:.5,transparent:!0,depthWrite:!1,side:2,alphaTest:.03}));bt(Le,!0,z,L);let qe=new yi(ae.geometry,Le);qe.bind(ae.skeleton,ae.bindMatrix),qe.morphTargetInfluences=ae.morphTargetInfluences,qe.morphTargetDictionary=ae.morphTargetDictionary,qe.frustumCulled=!1,qe.renderOrder=2,qe.receiveShadow=!t,ae.parent.add(qe)},me=[];if(q.scene.traverse(ae=>{if((ae.isBone||/^Bip01/.test(ae.name))&&(Z.b[ae.name]=ae,Z.rest[ae.name]=ae.quaternion.clone(),Z.frame[ae.name]=ae.parent.getWorldQuaternion(new Wt)),!ae.isSkinnedMesh)return;let we=ae.material.name,Le=we.startsWith("hair");if(z&&Zc[L]&&we!=="body"){let Ie=ae.geometry.attributes.uv;Wd(ae.geometry,Hd(L[0],Zc[L]),Le?null:Te=>Ie.getY(Te)>.835&&Ie.getX(Te)>.19&&Ie.getX(Te)<.37)}let qe=we==="body"&&z&&!W&&dl[L]&&Kd().includes(L)&&dl[L];qe?me.push(fetch(U+"wear/"+qe[0]+".bin").then(Ie=>Ie.ok?Ie.arrayBuffer():null).catch(()=>null).then(Ie=>{if(!E){if(Ie){let Te=Zd(Ie,ae,qe,u);Te.castShadow=Te.receiveShadow=!t,$d(ae.geometry,ae.skeleton.bones,L[0]),ae.parent.add(Te),Z.sway=Te.sway}ae.geometry=u($c(ae.geometry))}})):ae.geometry=u($c(ae.geometry,Le?.5:.62)),ae.frustumCulled=!1,ae.castShadow=ae.receiveShadow=!t,Z.faces.push(ae),me.push(J(L+"-"+we+".webp").then(async Ie=>{Ie.colorSpace=vt;let Te=u(we==="head"?new Ct({map:Ie,roughness:.56,sheen:.35,sheenRoughness:.55,sheenColor:new Ce(16762792)}):W&&we==="body"?new Ct({map:Ie,roughness:.86,sheen:1,sheenColor:new Ce(1,1,1),sheenRoughness:.4}):new rn({map:Ie,roughness:Le?.5:.86}));Le?(Te.alphaTest=.38,Te.alphaToCoverage=!0,Te.side=2,we==="hair"&&!t&&Se(ae,Ie)):(Te.normalMap=await J(L+"-"+we+"-n.webp"),Te.normalScale.set(.9,.9)),Te.envMapIntensity=we==="body"?.8:1,Le||(Te.aoMap=await J(L+"-"+we+"-ao.webp").catch(()=>null));let Ye=we==="head"&&await Promise.all([J(L+"-face.webp"),J(L+"-face-n.webp")]).catch(()=>null);if(Ye&&(Ye[0].colorSpace=vt),we!=="body")bt(Te,Le,z,L,Ye||null);else if(W)yn(Te),Z.body=ae;else{let tt=z&&A.worn?await je(U,L):null,mt=A.near||t?null:await Promise.all([J(L+"-hand.webp"),J(L+"-hand-n.webp")]).catch(()=>null);mt&&(mt[0].colorSpace=vt),(z||mt)&&Gt(Te,z,tt,!tt||L[0]==="w",mt,df[L[0]])}ae.material=Te}))}),await Promise.all(me),E)return;Z.names=Z.faces[0].morphTargetDictionary,Z.len={},["L","R"].forEach(ae=>{let we=Ye=>Z.b[fn(ae+Ye)].getWorldPosition(new k),Le=we("_UpperArm"),qe=we("_Forearm"),Ie=we("_Hand"),Te=we("_Finger2");Z.len[ae]=[Le.distanceTo(qe),qe.distanceTo(Ie),qe.clone().sub(Le).normalize(),Ie.clone().sub(qe).normalize(),Te.clone().sub(Ie).normalize()]});let oe=Z.b[fn("Pelvis")].getWorldPosition(new k);if(Z.head=Z.b[fn("Head")].getWorldPosition(new k).y,W){Z.hipY=oe.y,Z.sole={},["L","R"].forEach(ae=>{Z.sole[ae]=Z.b[fn(ae+"_Foot")].getWorldPosition(new k).y}),$.position.set(0,0,0),l.add($),h[S]=Z;return}$.position.set(A.x,vf+.085-oe.y,A.z),$.rotation.y=Math.atan2(ps.x-A.x,ps.z-A.z)*.72,l.add($),h[S]=Z}let it=(S,U,A,L,z)=>{let q=S.b[fn(U)];if(!q)return;let $=S.frame[fn(U)];d.setFromEuler(_.set(A*ms,L*ms,z*ms)),q.quaternion.copy($).invert().multiply(d).multiply($).multiply(S.rest[fn(U)])},ln=new Wt,cn=new Wt;function V(S,U,A,L,z){let q=S.b[fn(U)];d.setFromUnitVectors(A,L),z&&d.premultiply(f.setFromAxisAngle(L,z));let $=S.frame[fn(U)];ln.copy(d).multiply($).multiply(S.rest[fn(U)]),q.parent.updateWorldMatrix(!0,!1),S.root.getWorldQuaternion(f).invert(),q.parent.getWorldQuaternion(cn).premultiply(f),q.quaternion.copy(cn.invert()).multiply(ln),q.updateMatrixWorld(!0)}let Kt=new k,dt=new k,pt=new k,ue=new k,Et=new k;function Fe(S,U,A,L,z,q,$,Z=0){let ce=U==="L"?1:-1,[J,Se,me,oe,ae]=S.len[U];S.b[fn(U+"_UpperArm")].parent.updateWorldMatrix(!0,!1),S.root.worldToLocal(S.b[fn(U+"_UpperArm")].getWorldPosition(Kt)),dt.set(A,L,z),ue.copy(dt).sub(Kt);let we=Ut(ue.length(),.12,(J+Se)*.985);ue.normalize();let Le=(J*J+we*we-Se*Se)/(2*J*we),qe=J*Math.sqrt(Math.max(0,1-Le*Le));Et.set(ce*(.75-.5*Z),-1+Z*.8,-.35-Z),Et.addScaledVector(ue,-Et.dot(ue)).normalize(),pt.copy(Kt).addScaledVector(ue,J*Le).addScaledVector(Et,qe),dt.copy(Kt).addScaledVector(ue,we),V(S,U+"_UpperArm",me,v.copy(pt).sub(Kt).normalize(),0),V(S,U+"_Forearm",oe,g.copy(dt).sub(pt).normalize(),ce*q*.5),V(S,U+"_Hand",ae,p.copy(g).lerp(v.set(-ce*.8,-.03,1).normalize(),$).normalize(),ce*q)}function Ve(S,U,A){let L=S.c,z=L.seed,q=M===S.i,$=F?.25:1,Z=m&&!q;S.talk=yt(S.talk,q?1:0,A,4),S.listen=yt(S.listen,Z?1:0,A,2),S.bored=yt(S.bored,S.isBored,A,1.2),S.lean=yt(S.lean,q?1:Z?.45-1.3*S.bored:-.5*S.bored,A,1.6),S.nod=Math.max(0,S.nod-A/1.5);let ce=M>=0&&!q?o[M]:null,J=S.root.rotation.y,Se=ce?ce.x:r.position.x*(N?0:1),me=ce?ce.z:ps.z,oe=(Math.atan2(Se-L.x,me-L.z)-J)/ms,ae=q&&S.track?S.track():null,we=ae?Object.values(ae).reduce((rt,wt)=>rt+wt,0):null,Le=S.life;Le.stress=S.stern?.35:0,Le.step(A,{talking:q,sound:ae?Ut(we):q?.5:null,listening:Z});let qe=S.bored>.5&&!q?2.6:1;S.gaze=[Le.eye[0]*qe,Le.eye[1]*qe-(S.bored>.5?4:0)],S.yaw=yt(S.yaw,Ut(oe,-58,58)+S.gaze[0]*.35,A,3.4);let Ie=Ut((oe+S.gaze[0]*1.2-S.yaw)/26,-1,1),Te=S.nod>0?Math.sin((1-S.nod)*Math.PI*4)*5.5*S.nod*$:0,Ye=(Le.lungs*2-1)*1.25,tt=S.talk*$;S.say=yt(S.say,ae?Ut(we):0,A,2.2);let mt=ae?Ut((Ut(we)-S.say)*1.9):q?Math.pow(Math.max(0,Math.sin(U*2.9+z)*.6+Math.sin(U*1.7+z*2)*.4),2):0;S.beat=yt(S.beat,mt*(.55+.45*Math.sin(U*.9+z)),A,mt>S.beat?7:2.4),S.sway&&(S.wait=(S.wait??2.5)-A)<=0&&(S.wait=5+Math.abs(Mt(U*3.7,z))*7,S.lay=S.lay>0?-.8:1),S.laid=yt(S.laid||0,S.lay||0,A,3.4),it(S,"Pelvis",0,0,0),it(S,"Spine",2+S.lean*4.5+Ye*.35*$,S.yaw*.05+Mt(U*.7,z)*1.6*$+S.laid*3.4*$,Mt(U*.5,z+3)*1.1*$+S.laid*2.2*$),it(S,"Spine1",1+S.lean*2+Ye*.4,S.yaw*.06,0),it(S,"Spine2",1+Ye*1.1,S.yaw*.08,Mt(U*.6,z+1)*.7*$),["L","R"].forEach(rt=>{it(S,rt+"_Clavicle",0,0,(rt==="L"?1:-1)*(Ye*1.3+S.beat*1.5)),it(S,rt+"_Thigh",-86,rt==="L"?6:-6,0),it(S,rt+"_Calf",82,0,0)}),it(S,"Neck",3-S.lean*3+S.bored*-3,S.yaw*.34,Mt(U*.8,z+5)*1.6*$),it(S,"Head",-1+Te+Mt(U*.9,z+2)*1.5*$+S.beat*4.5*tt+S.listen*1.5,S.yaw*.47,S.listen*3.2*(S.i-1||.6)+Mt(U*.75,z+8)*2*$+tt*Mt(U*2.2,z)*2);let Bt=qn+.036-S.root.position.y;if((S.stay=(S.stay??14+Math.abs(Mt(z,1))*20)-A*(q?.3:$))<=0){S.stay=16+Math.abs(Mt(U*2.3,z))*26;do S.sit=(S.sit+1)%4;while(h.some(rt=>rt&&rt!==S&&rt.sit===S.sit))}let Rt=mf[S.sit-1]||L.rest;S.arms.forEach((rt,wt)=>rt.forEach((jt,gs)=>{rt[gs]=yt(jt,Rt[wt][gs]||0,A,2.2)})),["L","R"].forEach((rt,wt)=>{let[jt,gs,da,fa,_l]=S.arms[wt],xl=Math.min(.03,Math.abs(Rt[wt][0]-jt)*.5),vl=wt===S.i%2?1:.35,hi=tt*vl*(.35+.65*S.beat);Fe(S,rt,jt+(wt?-1:1)*hi*.1+Mt(U*.4,z+wt)*.004*$,Bt+da+xl+hi*.17+.012,gs+hi*.03-S.bored*.05,.66+fa+hi*-1.5,.75-hi*.45);for(let T=0;T<5;T++){let B=T?7+T*2.2+_l*(.7+T*.12)-hi*5+Mt(U*.5,z+T)*2:2;["","1","2"].forEach(ee=>pe(S,rt+"_Finger"+T+ee,B*(T?1:.4),T&&!ee?(2.4-T)*7*(wt?1:-1):0))}});let ot={},ui=Le.lid;if(S.brow=yt(S.brow,q?S.beat:Z?.25:0,A,5),S.smile=yt(S.smile,q?L.warm*.55:S.bored>.4?0:L.warm*(Z?.8:1),A,1.4),ot.blink=Math.max(ui,.02+S.smile*.05+S.bored*.12),ot.browUp=.1+S.brow*.5,ot.browIn=S.listen*.14+S.brow*.12,ot.browDown=S.bored*.42+(q&&S.stern?.3:0),ot.smile=S.smile*(1-.45*(S.say>.1?1:0)),ot.squint=S.smile*.35+S.bored*.25,ot.press=S.bored*.45,ot.frown=S.bored*.22,ot.eyesLeft=Math.max(0,Ie)*.9,ot.eyesRight=Math.max(0,-Ie)*.9,ot.eyesDown=Ut(-S.gaze[1]/14),ot.eyesUp=Ut(S.gaze[1]/16),Iu.forEach(rt=>{ot[rt]=0}),q&&Le.in&&(!ae||we<.05)&&(ot.aa=.16),ae)for(let rt in ae)ot[rt]=ae[rt];else if(q){let rt=Ut(Math.sin(U*11+z)*.5+Math.sin(U*7.3)*.5),wt=Iu[7+Math.floor(U*5.5%7)];ot[wt]=rt*.75}S.faces.forEach(rt=>{for(let wt in ot){let jt=S.names[wt];jt!==void 0&&(rt.morphTargetInfluences[jt]=Iu.includes(wt)?yt(rt.morphTargetInfluences[jt],ot[wt],A,26):ot[wt])}})}function P(S,U,A){let L=S.go||(S.go={ph:0,w:0,turn:0,foot:{},side:1,x:0,z:0,head:0,yaw:0}),z=F?.3:1,q=G&&G.length?1:0,$=L.w;L.w=yt(L.w,q&&Math.abs(G[0].turn??0)<.01?1:q?.55:0,A,3.2);let Z=L.w;L.ph+=A*Math.PI*2*1*Math.max(Z,q?.45:0),!q&&Z<.05&&(L.ph=yt(L.ph,Math.round(L.ph/Math.PI)*Math.PI,A,4));let ce=S.c,J=ce.seed,Se=Math.sin(U*1.45+J),me=1-Z,oe=L.side*me,ae=Math.sin(L.ph),we=Math.cos(L.ph);it(S,"Pelvis",0,ae*7*Z+oe*5,we*4.5*Z+oe*5.5),it(S,"Spine",1+Se*.4,ae*1*Z,-we*2.4*Z-oe*3.4),it(S,"Spine1",0,-ae*4*Z,-we*1.2*Z-oe*2.4),it(S,"Spine2",-2+Se*.7,-ae*5*Z-oe*2+Mt(U*.5,J)*1.6*z,-oe*1.4),it(S,"Neck",2,ae*2*Z+oe*3,oe*1.5),S.next-=A,S.next<=0&&(S.next=2.2+Math.abs(Mt(U*3.1,J))*4,L.head=q?0:Mt(U*7.7,J)*22),L.yaw=yt(L.yaw,L.head,A,1.8),it(S,"Head",-1+Mt(U*.6,J+2)*2*z,L.yaw+Mt(U*.5,J)*4*z,Mt(U*.4,J+8)*3*z),["L","R"].forEach((Te,Ye)=>{let tt=Ye?-1:1,mt=L.ph+(Ye?Math.PI:0),Bt=Math.sin(mt),Rt=Math.max(0,Math.cos(mt+.45)),ot=oe*tt<-.01?Math.abs(oe):0;it(S,Te+"_Thigh",-(26*Bt+3)*Z-Rt*Rt*14*Z-ot*9,ot*tt*9,tt*(-1.5*Z)+ot*tt*3),it(S,Te+"_Calf",(6+54*Rt*Rt)*Z+ot*17,0,0),it(S,Te+"_Foot",(Bt>0?-Bt*13:-Bt*9)*Z*(1-Rt)+Rt*10*Z,ot*tt*10,0),it(S,Te+"_Clavicle",0,0,0);let ui=-Bt,rt=S.hipY;Fe(S,Te,tt*(.215+.015*Z)+oe*.012,rt-.19+Math.abs(ui)*.07*Z+ot*.02+Se*.003,.03+ui*.25*Z+ot*.05,2.3-.5*ot,0,1);for(let wt=1;wt<5;wt++)["","1","2"].forEach(jt=>pe(S,Te+"_Finger"+wt+jt,20+wt*3))}),S.root.position.y=0,S.root.updateMatrixWorld(!0);let Le={},qe=null;if(["L","R"].forEach(Te=>{Le[Te]=S.b[fn(Te+"_Foot")].getWorldPosition(new k),Le[Te].h=Le[Te].y-S.sole[Te],(!qe||Le[Te].h<Le[qe].h)&&(qe=Te)}),S.root.position.y=-Le[qe].h,L.low===qe&&L.at&&Z>.04&&(S.root.position.x+=Ut(L.at.x-Le[qe].x,-.1,.1),S.root.position.z+=Ut(L.at.z-Le[qe].z,-.1,.1),Le[qe].x=L.at.x,Le[qe].z=L.at.z),L.low=qe,L.at={x:Le[qe].x,z:Le[qe].z},q){let Te=G[0];if(Te.turn){let Ye=Math.sign(Te.turn)*Math.min(Math.abs(Te.turn),A*2.6);S.root.rotation.y+=Ye,Te.turn-=Ye,L.at=null,Math.abs(Te.turn)<.01&&G.shift()}else{let Ye=Te.x-S.root.position.x,tt=Te.z-S.root.position.z,mt=Math.hypot(Ye,tt),Rt=Math.atan2(Ye,tt)-S.root.rotation.y;Rt=Math.atan2(Math.sin(Rt),Math.cos(Rt)),S.root.rotation.y+=Rt*Math.min(1,A*2.4),(mt<.16||mt<.6&&Math.abs(Rt)>1.5)&&G.shift()}G.length||(G=null,L.side=-L.side,L.rest=Math.round(S.root.rotation.y/(2*Math.PI))*2*Math.PI)}else L.rest!==void 0&&(S.root.rotation.y=yt(S.root.rotation.y,L.rest,A,2),S.root.position.x=yt(S.root.position.x,0,A,.8));S.blink-=A,S.blink<=0&&(S.shut=1,S.blink=1.8+Math.abs(Mt(U*3.3,J))*4.2),S.shut=Math.max(0,S.shut-A/.17);let Ie={blink:Math.max(S.shut>0?Math.sin(Math.PI*S.shut):0,.1),smile:q?.05:ce.warm*.7,squint:.12,eyesLeft:Ut(-L.yaw/60,0,.5),eyesRight:Ut(L.yaw/60,0,.5)};S.faces.forEach(Te=>{for(let Ye in Ie){let tt=S.names[Ye];tt!==void 0&&(Te.morphTargetInfluences[tt]=Ie[Ye])}})}let w={day:{back:14276304,sun:16774374,power:2.5,face:1.5,env:.75},dusk:{back:4866896,sun:16758392,power:3,face:.7,env:.42},show:{back:855570,sun:16643839,power:4.6,face:.35,env:.16}},X=null;function le(S){let U=w[S]||w.day;Q.color.set(U.sun),Q.intensity=U.power,fe.intensity=U.face,i.environmentIntensity=U.env,X&&(X.color.set(U.back),X.emissive.set(U.back),X.emissiveIntensity=S==="show"?.1:.34)}async function re(S){let U=await new oa().loadAsync(S+"loft.hdr");if(E)return;U.mapping=Wi;let A=new ds(n);i.environment=u(A.fromEquirectangular(U)).texture,U.dispose(),A.dispose(),i.environmentRotation.set(0,2.4,0);let L=[[7,0]];for(let ce=0;ce<=14;ce++){let J=ce/14*Math.PI/2;L.push([-3.4-Math.sin(J)*1.6,1.6-Math.cos(J)*1.6])}L.push([-5,9]);let z=new rs(26,1,1,L.length-1),q=z.attributes.position;for(let ce=0;ce<q.count;ce++){let J=L[Math.floor(ce/2)];q.setXYZ(ce,q.getX(ce),J[1],J[0])}z.computeVertexNormals(),X=u(new rn({color:14276304,roughness:.94,side:an}));let $=new Dt(u(z),X);$.receiveShadow=!t,l.add($),Q.position.set(-2.4,3.6,2.6),Q.target.position.set(0,.8,-.4),fe.position.set(1.8,1.9,3.2),fe.target.position.set(0,1.2,0),t||(Object.assign(Q.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.5,far:11}),Q.shadow.camera.updateProjectionMatrix(),Q.shadow.radius=9);let Z=new Hn(12571903,1.5);Z.position.set(1.6,2.8,-3),Z.target.position.set(0,1,0),l.add(Z,Z.target),le("day")}let de=new k;function pe(S,U,A,L){let z=S.b[fn(U)];z&&(z.quaternion.copy(S.rest[fn(U)]).multiply(d.setFromAxisAngle(de.set(0,0,1),-A*ms)),L&&z.quaternion.multiply(d.setFromAxisAngle(de.set(0,1,0),L*ms)))}function ie(S){let U=Ut(S-b,0,.1);return b=S,h.forEach(A=>A&&(W?P:Ve)(A,S,U)),F||h.forEach(A=>{A&&A.sway&&(A.root.updateMatrixWorld(!0),A.sway(U))}),U}let ne={async load(S,U={place:"loft",seats:["m7","w1","m6"]}){let A=!U.open&&s.clientWidth<s.clientHeight*1.35;return o.forEach((L,z)=>{A&&z!==1&&(L.x=Math.sign(L.x)*.56,L.z=-.86),L.f=U.seats[z],L.tone=U.tones&&U.tones[z]||0,L.worn=Dx.includes(L.f),L.f&&(L.near=U.open,L.warm=Math.max(U.open?.9:0,gf[L.f]||.2),L.seed=2.1+z*5.3+L.f.charCodeAt(1)%7)}),De=!!U.open,De?o.forEach(L=>{L.near=U.open,L.warm=Math.max(L.warm||0,.5)}):Ue(),await Promise.all([ve(S,U.place,De),...o.map((L,z)=>L.f&&Ot(z,S))]),!E},async atelier(S,U,A){W=!0,o[1].f=U,o[1].warm=gf[U]||.2,o[1].seed=3.7;let L=new ni().loadAsync(S+U+"-wear.png").then(z=>{u(z).flipY=!1,z.magFilter=z.minFilter=ft,z.generateMipmaps=!1;let q=document.createElement("canvas");q.width=q.height=512;let $=q.getContext("2d",{willReadFrequently:!0});$.drawImage(z.image,0,0),ne.map=$.getImageData(0,0,512,512).data,$e.uWear.value=z});for(let z=0;z<6;z++)$e.uOn.value[z]=0,$e.uLum.value[z]=Math.pow((A[z+1]||{lum:1}).lum,2.2);return $e.uCloth.value=$e.uCloth.value||u(new ss(document.createElement("canvas"))),await Promise.all([L,re(S),Ot(1,S)]),E?!1:(h[1].root.position.z=-2.3,G=F?null:[{x:0,z:0}],F&&(h[1].root.position.z=0),!0)},dress(S,U){$e.uOn.value[S]=U?1:0,U&&($e.uCol.value[S].set(U.colour),$e.uTwo.value[S].set(U.second||U.colour),$e.uMat.value[S].set(...U.cloth),$e.uPat.value[S].set(U.pattern||0,U.size||1))},glow(S){$e.uGlow.value=S,ne.lit=1},light:le,fabric(S){let U=u(new ss(S));U.colorSpace=vt,U.wrapS=U.wrapT=zn,U.anisotropy=8,$e.uCloth.value=U},walk(){G||(G=[{turn:Math.PI},{x:0,z:-2.3},{turn:Math.PI},{x:0,z:0}])},walking:()=>!!G,near(S,U){ge=S,he=U},point(S,U){let A=h[1];if(!A||!A.body)return-1;let L=new Wr;L.setFromCamera(new Oe(S*2-1,1-U*2),r),A.body.computeBoundingSphere(),A.body.computeBoundingBox();let z=L.intersectObject(A.body,!1)[0];if(!z)return-1;let q=Math.floor((z.uv.x%1+1)%1*512),$=Math.floor((z.uv.y%1+1)%1*512);return Math.round(ne.map[($*512+q)*4]/40)-1},picture(S){n.render(i,r),s.toBlob(S,"image/png")},talk(S,U,A){M=S,h[S]&&(h[S].track=U||null,h[S].stern=!!A)},listen(S){m=!!S,S&&(M=-1)},level(S){y=S||0},nod(S){h[S]&&(h[S].nod=1)},bored(S,U){h[S]&&(h[S].isBored=U?1:0)},calm(S){F=!!S},looks:()=>h.map(S=>Math.round(S.yaw)),who:S=>h[S],draw(S){if(N||E)return!1;let U=s.clientWidth,A=s.clientHeight;if(!U||!A)return!1;if((U!==x||A!==R)&&(x=U,R=A,n.setPixelRatio(Math.min(devicePixelRatio||1,t?1.25:2)),n.setSize(x,R,!1),r.aspect=x/R,r.clearViewOffset(),!De&&!W&&x/R<.85&&(r.aspect=x/(R*xf),r.setViewOffset(x,R*xf,0,0,x,R))),W){let ce=Ut(S-b,0,.1),J=r.aspect<.9;ie(S),j=yt(j,se,ce,7),te=yt(te,D,ce,7),H=yt(H,ge,ce,2.6),I=yt(I||1,he,ce,2.6),ne.lit=Math.max(0,(ne.lit||0)-ce*.9),$e.uBeat.value=ne.lit>0?Math.sin(Math.PI*Math.min(1,ne.lit))*1.2:0,r.fov=26,r.updateProjectionMatrix();let Se=h[1],me=(J?6.35:4.7)/H,oe=Se?Se.root.position.z*(.55+.45*Math.abs(Math.sin(j))):0,ae=I-(J?.52:.08)/H;return r.position.set(Math.sin(j)*me*Math.cos(te),Math.max(.25,ae+.12+Math.sin(te)*me),oe+Math.cos(j)*me*Math.cos(te)),r.lookAt(0,ae,oe),n.render(i,r),!0}if(De){let ce=F?0:1;return ie(S),r.fov!==21.5&&(r.fov=21.5,r.updateProjectionMatrix()),r.position.set(.24+Mt(S*.22,4)*.035*ce,1.27+Mt(S*.2,7)*.012*ce,1.36),r.lookAt(0,1.15,-.95),n.render(i,r),!0}if(x/R<.85){let ce=Ut(S-b,0,.1),J=F?0:1,Se=M>=0?o[M]:null,me=o.filter(Ie=>Ie.f).length<2,oe=Se||me?1:0;H===0&&!I&&(H=oe),H=yt(H,oe,ce,1.5),I=yt(I,Se?Se.x:0,ce,2),O=yt(O,D,ce,6);let ae=Math.max(2.05,.74/(Math.tan(17*ms)*r.aspect)),we=ae+(1.62-ae)*H,Le=Se||me?(Se||o[1]).z:-.62;r.fov!==34&&(r.fov=34,r.updateProjectionMatrix());let qe=I*H;return r.position.set(qe*.55+Math.sin(C)*.5+Mt(S*.28,9)*.012*J,1.27+(1-H)*.16+Mt(S*.33,3)*.007*J,Le+we),r.lookAt(qe+Math.sin(C)*.9,1.13-.09*H+O*1.6,Le),ie(S),n.render(i,r),!0}let L=Ut(S-b,0,.1),z=Ut((r.aspect-.7)/.6),q=M>=0?o[M]:null;H=yt(H,q?1:.35,L,.7),I=yt(I,q?Math.atan2(-q.x,ps.z-q.z)*(1-.72*z):0,L,1.7),O=yt(O,D,L,6);let $=31+6*z-H*(1.5+2*z);(Math.abs($-r.fov)>.01||U!==0)&&(r.fov=$,r.updateProjectionMatrix());let Z=F?0:1;return _.set(-.085-.02*(1-z)+O+Mt(S*.35,1)*.0035*Z,I+C+Mt(S*.3,5)*.005*Z,0,"YXZ"),r.quaternion.setFromEuler(_),r.position.copy(ps),r.position.x+=Math.sin(C)*.22+Mt(S*.28,9)*.01*Z,r.position.y+=Mt(S*.33,3)*.006*Z,r.position.z+=.42*(1-z)-H*.1,ie(S),n.render(i,r),!0},turn(S,U){if(W){se-=S*.009,D=Ut(D+U*.003,-.05,.5);return}if(N){a.rotation.y+=S*.009;return}C=Ut(C+S*.004,-.7,.7),D=Ut(D+U*.003,-.22,.2)},async room(S,U){let A=N={put:!1,hit:null},L=l.children.filter(q=>q.name==="place"||q.name==="floor");L.forEach(q=>{q.visible=!1}),a.visible=!1,S.addEventListener("end",()=>setTimeout(()=>{N===A&&(N=null,n.setAnimationLoop(null),n.xr.enabled=!1,L.forEach(q=>{q.visible=!0}),a.visible=!0,a.position.set(0,0,0),a.rotation.set(0,0,0),x=0,U.end())},0)),n.xr.enabled=!0,n.xr.setReferenceSpaceType("local"),await n.xr.setSession(S);let z=await S.requestHitTestSource({space:await S.requestReferenceSpace("viewer")});S.addEventListener("select",()=>{A.put||!A.hit||(A.put=!0,a.visible=!0,n.xr.getCamera().getWorldPosition(v),a.position.copy(A.hit),a.rotation.y=Math.atan2(v.x-A.hit.x,v.z-A.hit.z),U.placed())}),n.setAnimationLoop((q,$)=>{if(N===A){if(!A.put&&$){let Z=$.getHitTestResults(z)[0],ce=Z&&Z.getPose(n.xr.getReferenceSpace()),J=ce&&ce.transform.matrix;J&&J[5]>.9&&(A.hit||(A.hit=new k,U.found()),A.hit.set(J[12],J[13],J[14]))}ie(q/1e3-(A.t0=A.t0||q/1e3-b)),n.render(i,r)}})},end(){E=!0,n.setAnimationLoop(null),c.forEach(S=>S.dispose&&S.dispose()),h.forEach(S=>S&&S.faces.forEach(U=>{U.skeleton.dispose()})),n.dispose(),n.forceContextLoss()}};return ne};})();
/*! @license People: Microsoft Rocketbox Avatar Library, Copyright (c) 2020 Microsoft, MIT License. https://github.com/microsoft/Microsoft-Rocketbox */
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
