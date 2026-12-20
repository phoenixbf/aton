/*!
    @preserve

 	ATON

 	@author Bruno Fanini
	VHLab, CNR ISPC

==================================================================================*/

//'use strict';

/**
Built-in events you can listen via ATON.on(event, (data) => { ... }):

- "Tap": fired when tap or click event happened
- "DoubleTap": fired when dobule-tap or double-click happened
- "MouseMidButton": fired when using mouse middle button (data is boolean)
- "MouseRightButton": fired when using mouse right button (data is boolean)
- "MouseWheel": fired on mouse wheel (data is delta)
- "KeyPress": fired on keypress event (data is key)
- "KeyUp": fired on key up event (data is key)

- "MobileLandscapeMode": fired on mobile devices when switching to landscape mode
- "MobilePortraitMode": fired on mobile devices when switching to portrait mode

- "AllNodeRequestsCompleted": fired when all requested nodes resources are ready (loaded) - like glTF files, etc.
- "MainPano": fired when static main panorama is loaded
- "MainPanoHDR": fired when an HDR main panorama is loaded
- "MainPanoVideo": fired when a dynamic (video-stream) main panorama is loaded

- "SemanticNodeHover": fired when a semantic node is hovered (data is node ID)
- "SemanticNodeLeave": fired when leaving a semantic node (data is node ID)

- "UINodeHover": fired when a UI node is hovered (data is node ID)
- "UINodeLeave": fired when leaving a UI node (data is node ID)

- "RequestLowerRender": fired when dynamic profiler detects device is struggling to render content
- "RequestHigherRender": fired when dynamic profiler detects device can switch to higher render capabilities 

- "AllFlaresReady": fired when all requested flares are ready (loaded)

- "Fullscreen": fired when entering or leaving fullscreen (data is boolean)

@namespace ATON
*/
let ATON = {};
window.ATON = ATON;

// Import
import Node from "./ATON.node.js";
import POV from "./ATON.pov.js";
//import Period from "./ATON.period.js";
import LightProbe from "./ATON.lightprobe.js";
import XPF from "./ATON.xpf.js";
import Flare from "./ATON.flare.js";

import EventHub from "./ATON.eventhub.js";
import MatHub from "./ATON.mathub.js";
import Utils from "./ATON.utils.js";
import SceneHub from "./ATON.scenehub.js";
import AudioHub from "./ATON.audiohub.js";
import Nav from "./ATON.nav.js";
import XR from "./ATON.xr.js";
import SUI from "./ATON.sui.js";
import UI from "./ATON.ui.js";
import Photon from "./ATON.photon.js";
import SemFactory from "./ATON.semfactory.js";
import FE from "./ATON.fe.js";
import MediaFlow from "./ATON.mediaflow.js";
import Phygital from "./ATON.phygital.js";
import App from "./ATON.app.js";
import FX from "./ATON.fx.js";
import XPFNetwork from "./ATON.xpfnetwork.js";
import CC from "./ATON.cc.js";
import MRes from "./ATON.mres.js";
import ASCII from "./ATON.ascii.js";
import REQ from "./ATON.req.js";
import GS from "./ATON.gs.js";
import Anuket from "./ATON.anuket.js";

// Classes
ATON.Node       = Node;
ATON.POV        = POV;
ATON.LightProbe = LightProbe;
ATON.XPF        = XPF;
ATON.Flare      = Flare;
//ATON.Period = Period;

// NS
ATON.EventHub   = EventHub;
ATON.Utils      = Utils;
ATON.CC         = CC;
ATON.SceneHub   = SceneHub;
ATON.MatHub     = MatHub;
ATON.Nav        = Nav;
ATON.AudioHub   = AudioHub;
ATON.XR         = XR;
ATON.SUI        = SUI;
ATON.UI         = UI;
ATON.Photon     = Photon;
ATON.SemFactory = SemFactory;
ATON.FE         = FE;
ATON.MediaFlow  = MediaFlow;
ATON.Phygital   = Phygital;
ATON.App        = App;
ATON.FX         = FX;
ATON.XPFNetwork = XPFNetwork;
ATON.MRes       = MRes;
ATON.ASCII      = ASCII;
ATON.REQ        = REQ;
ATON.GS         = GS;
ATON.Anuket     = Anuket;

//==============================================================
// Consts
//==============================================================
ATON.STD_UPVECTOR = new THREE.Vector3(0,1,0);
ATON.ROOT_NID = "."; // reserved node ID for graph-roots

ATON.RAD2DEG = (180.0 / Math.PI);
ATON.DEG2RAD = (Math.PI / 180.0);

ATON.PATCH_ADD = 0;
ATON.PATCH_DEL = 1;

// Node types
ATON.NTYPES = {};
// 1 and 2 are reserved
ATON.NTYPES.SCENE  = 3;
ATON.NTYPES.SEM    = 4;
ATON.NTYPES.UI     = 5;


ATON.SHADOWS_NEAR = 0.1;
ATON.SHADOWS_FAR  = 100.0; //50.0;
ATON.SHADOWS_SIZE = 50.0;
ATON.SHADOWS_RES  = 1024; // 512

ATON.AMB_L = 0.2; // 0.1 - Ambient for shadowed areas (without LPs)

// Scale levels
ATON.SCALE_DEFAULT   = 0;
ATON.SCALE_BIG       = 5;
ATON.SCALE_VERYBIG   = 10;
ATON.SCALE_SMALL     = -5;
ATON.SCALE_VERYSMALL = -10;

// Render orders
ATON.RO_SEM = 10;
ATON.RO_SUI = ATON.RO_SEM+1;

// Flares (plugins)
ATON.Flares = {};
ATON._fReqList = [];

ATON._bInitialized = false;
ATON._b2D = false;

// Resource mappers
ATON._resMappers = [];

// Clip-planes
ATON._clipPlanes = [];

// AF manager
ATON._afPending = new Map();

// Suspend
ATON._bSuspend = false;

/**
Set ATON base url (root)
@param {string} baseurl - baseurl
*/
ATON.setBaseURL = (baseurl)=>{
    ATON.BASE_URL           = baseurl;
    ATON.PATH_RESTAPI       = `${ATON.BASE_URL}/api/`;
    ATON.PATH_RESTAPI_SCENE = `${ATON.PATH_RESTAPI}scene/`;
    ATON.PATH_RESTAPI2      = `${ATON.BASE_URL}/api/v2/`;
    ATON.PATH_WAPPS         = `${ATON.BASE_URL}/a/`;
    ATON.PATH_FLARES        = `${ATON.BASE_URL}/flares/`;
    ATON.PATH_DRACO_LIB     = `${ATON.BASE_URL}/dist/draco/`; //ATON.PATH_THREE+"examples/js/libs/draco/";
    ATON.PATH_BASIS_LIB     = `${ATON.BASE_URL}/dist/basis/`; //ATON.PATH_THREE+"examples/js/libs/basis/";
    
    ATON.PATH_COLLECTION = `${ATON.BASE_URL}/collections/`;
    ATON.PATH_SCENES     = `${ATON.BASE_URL}/scenes/`;
    ATON.PATH_RES        = `${ATON.BASE_URL}/res/`;
    ATON.PATH_FE         = `${ATON.BASE_URL}/s/`;
    ATON.PATH_PREVIEW    = `${ATON.BASE_URL}/preview/`;
};

// Defaults to current origin
ATON.setBaseURL( window.location.origin );

/**
Set path collection (3D models, audio, panoramas, ...)
@param {string} path - path
*/
ATON.setPathCollection = (path)=>{
    ATON.PATH_COLLECTION = /*window.location.origin + */path;
    //ATON.PATH_MODELS     = ATON.PATH_COLLECTION+"models/";
};

/**
Set path scenes
@param {string} path - path
*/
ATON.setPathScenes = (path)=>{
    ATON.PATH_SCENES = /*window.location.origin +*/ path;
};

/**
Configure ATON paths and resources to run as standalone (no NodeJS).
See public/standalone/
@param {string} rootpath - (optional) root path
*/
ATON.setAsStandalone = (rootpath)=>{

    if (!rootpath) rootpath = "../";

    // Configure local paths
    ATON.PATH_DRACO_LIB = rootpath + "dist/draco/";
    ATON.PATH_BASIS_LIB = rootpath + "dist/basis/";
    ATON.PATH_RES       = rootpath + "res/";
};

/**
Add custom resource mapper
@param {function} sh - routine mapping/translating a resource url, returning undefined if not handled
@example
ATON.addResourceMapper((url)=>{
    if (url.startsWith("http://myservice/")){
        return "http://.../asset.gltf";
    }

    return undefined;
})
*/
ATON.addResourceMapper = ( sh )=>{
    ATON._resMappers.push(sh);
};


// For resuming suspended audio/video streams
ATON._onUserInteraction = ()=>{
    if (ATON._elPanoVideo && !ATON._vpanoPlaying) ATON._elPanoVideo.play();
    if (ATON.XPFNetwork._elVid && !ATON.XPFNetwork._vidPlaying) ATON.XPFNetwork._elVid.play();

    if (ATON.AudioHub._listener && ATON.AudioHub._listener.context){
        if (ATON.AudioHub._listener.context.state === 'suspended') ATON.AudioHub._listener.context.resume();
    }

    for (let v in ATON.MediaFlow._vStreams){
        let vs = ATON.MediaFlow._vStreams[v].el;
        if (!vs.playing && !vs.uid) vs.play();
    }
};

// FIXME:
ATON.rewindAllPlayingMedia = ()=>{
    if (ATON._elPanoVideo) ATON._elPanoVideo.currentTime = 0;
    if (ATON.XPFNetwork._elVid) ATON.XPFNetwork.currentTime = 0;

    if (ATON._auMain){
        ATON._auMain.stop();
        ATON._auMain.play();
    }

    for (let v in ATON.MediaFlow._vStreams){
        let vs = ATON.MediaFlow._vStreams[v].el;
        if (vs.playing && !vs.uid){
            vs.stop();
            vs.play();
        }
    }
};

// Auth
ATON.checkAuth = (onLogged, onNotLogged)=>{
    ATON.REQ.get("user",
        (data)=>{
            if (data && onLogged) onLogged(data);
            else if (onNotLogged) onNotLogged();
        },
        (err)=>{
            if (onNotLogged) onNotLogged(); 
        }
    );
/*
    $.ajax({
        type: 'GET',
        url: ATON.PATH_RESTAPI+"user",
        xhrFields: { withCredentials: true },            
        dataType: 'json',

        success: (data)=>{
            if (data !== undefined && data.username) onLogged(data);
            else if (onNotLogged) onNotLogged();
        },

        error: ()=>{
            if (onNotLogged) onNotLogged();
        }
    });
*/
};


ATON._setupBaseListeners = ()=>{
    let el = ATON._renderer.domElement;

    window.addEventListener( 'resize', ATON._onResize, false );
    window.onorientationchange = ATON._readDeviceOrientationMode;

    /*
    if (screenfull.isEnabled){
	    screenfull.on('change', ()=>{
            ATON._bFS = screenfull.isFullscreen;
            ATON.fire("Fullscreen", ATON._bFS);

		    if (ATON._bFS) console.log("Now fullscreen");
            else console.log("Exit fullscreen");
	    });
    }
*/
    document.addEventListener('fullscreenchange',(e)=>{
        ATON._bFS = document.fullscreenElement? true : false;

        ATON.fire("Fullscreen", ATON._bFS);

        if (ATON._bFS) console.log("Now fullscreen");
        else console.log("Exit fullscreen");
    });

    // Suspend/Resume
    let hidden = undefined;
    let visibilityChange = undefined;
    if (typeof document.hidden !== "undefined") {
        hidden = "hidden";
        visibilityChange = "visibilitychange";
      } else if (typeof document.mozHidden !== "undefined") {
        hidden = "mozHidden";
        visibilityChange = "mozvisibilitychange";
      } else if (typeof document.msHidden !== "undefined") {
        hidden = "msHidden";
        visibilityChange = "msvisibilitychange";
      } else if (typeof document.webkitHidden !== "undefined") {
        hidden = "webkitHidden";
        visibilityChange = "webkitvisibilitychange";
      }

    if (hidden !== undefined) document.addEventListener(visibilityChange, ()=>{
        if (document[hidden]){
            if (ATON.XR._bPresenting) return;

            console.log("Suspend");
            ATON.renderPause();
            ATON._bSuspend = true;
        }
        else {
            if (ATON.XR._bPresenting) return;
            
            console.log("Resume");
            ATON.renderResume();
            ATON._bSuspend = false;
        }
    }, false);


    el.addEventListener( 'mousemove', ATON._updateScreenMove, false );
    ///el.addEventListener('dblclick', ATON._doubleTap, false);

    el.addEventListener('mousedown', (e)=>{
        if (e.button === 1) ATON.fire("MouseMidButton", true);      // middle-click
        if (e.button === 2) ATON.fire("MouseRightButton", true);    // right-click
    });
    el.addEventListener('mouseup', (e)=>{
        if (e.button === 1) ATON.fire("MouseMidButton", false);      // middle-click
        if (e.button === 2) ATON.fire("MouseRightButton", false);    // right-click
    });

    el.addEventListener( 'wheel', ATON._onMouseWheel, false );

    // Generic pointer
    // UNUSED - issues with aside-panel elements
    ATON._bPointerDown = false;
/*
    window.addEventListener('pointerdown', (e)=>{
        ATON._bPointerDown = true;
        ATON._onUserInteraction();
    });
    window.addEventListener('pointerup', (e)=>{
        ATON._bPointerDown = false;
    });
    window.addEventListener('pointermove', (e)=>{
        if (!ATON._bPointerDown) return;

        ATON._updateScreenMove(e);
        ATON._handleQueries();
    });

    window.addEventListener('touchstart', (e)=>{
        ATON._bPointerDown = true;
        ATON._onUserInteraction();
    });
    window.addEventListener('touchend', (e)=>{
        ATON._bPointerDown = false;
    });
    window.addEventListener('touchmove', (e)=>{
        if (!ATON._bPointerDown) return;

        ATON._updateScreenMove(e.touches[0]);
        ATON._handleQueries();
    });
*/

/*
    Hammer(el).on("press pressup", (ev)=>{

        // Hold gesture start (press)
        if (ev.type == "press") {
            console.log("Hold active");
        }

        // Hold gesture stop (pressup)
        if (ev.type == "pressup") {
            console.log("Hold inactive");
        }
    });
*/
    // Touch events
    Hammer(el).on("doubletap", (e)=>{
        ATON._bPointerDown = false;
        ATON._onUserInteraction();

        ATON.fire("DoubleTap", e.srcEvent);
        //console.log(e.srcEvent);
    });

    Hammer(el).on("tap", (e)=>{
        //ATON._evPointer = e.srcEvent;
        ATON._bPointerDown = false;

        ATON._onUserInteraction();

        ATON._updateScreenMove(e.srcEvent);
        ATON._handleQueries();

        ATON.fire("Tap", e.srcEvent);
        //console.log(e.srcEvent);

        // UI selection
        if (ATON._hoveredUI === undefined) return;
        let H = ATON.getUINode(ATON._hoveredUI);
        if (H && H.onSelect) H.onSelect();
    });

    ATON.on("DoubleTap", (e)=>{
        //console.log(e);
        ATON.defaultDoubleTapFromScreenCoords(e);
    });


    // Keyboard
    ATON._kModShift = false;
    ATON._kModCtrl  = false;

    ATON._bListenKeyboardEvents = true; // FIXME: check if there's a better way

    window.addEventListener("keydown", (e)=>{
        //e.preventDefault();
        ATON._onUserInteraction();

        if (e.key === "Shift")   ATON._kModShift = true;
        if (e.key === "Control") ATON._kModCtrl  = true;
        
        if (!ATON._bListenKeyboardEvents) return;

        //console.log(e.target.nodeName)
        if (e.target.nodeName==="INPUT" || e.target.nodeName==="TEXTAREA" || e.target.contenteditable) return;

        ATON.fire("KeyPress", e.key);
        //ATON.fire("KeyPress/"+e.key);
    }, false);

    window.addEventListener("keyup", (e)=>{
        //e.preventDefault();

        if (e.key === "Shift")   ATON._kModShift = false;
        if (e.key === "Control") ATON._kModCtrl  = false;

        if (!ATON._bListenKeyboardEvents) return;

        ATON.fire("KeyUp", e.key);
        //ATON.fire("KeyUp/"+e.key);
    }, false);        
};

ATON._onResize = ()=>{
    //if (ATON.XR._bPresenting) return;

    ATON.Nav._camera.aspect = window.innerWidth / window.innerHeight;
    ATON.Nav._camera.updateProjectionMatrix();

    ATON._renderer.setSize( window.innerWidth, window.innerHeight );

    if (ATON.FX.composer){
        ATON.FX.composer.setSize( window.innerWidth, window.innerHeight );
        
        if (ATON.FX.passes[ATON.FX.PASS_AA]){
            let UU = ATON.FX.passes[ATON.FX.PASS_AA].material.uniforms;
            if (UU) UU.resolution.value.set( (1/window.innerWidth), (1/window.innerHeight) );
        }
    }
    
    if (ATON._anaR) ATON._anaR.setSize( window.innerWidth, window.innerHeight );
    //if (ATON.SUI._rCSS3D) ATON.SUI._rCSS3D.setSize( window.innerWidth, window.innerHeight );
    //console.log("onResize");
};

ATON._onMouseWheel = (e)=>{
    e.preventDefault();

    ATON.fire("MouseWheel", e.deltaY);
};

ATON.focusOn3DView = ()=>{
    ATON._renderer.domElement.focus();
};

// Base/default routine on generic user activation
// E.g. double-tap, VR controller trigger, etc.
ATON._SUIactivation = ()=>{
    const U = ATON.getUINode(ATON._hoveredUI);
    
    if (U === undefined) return false;
    if (U.onSelect === undefined) return false;

    U.onSelect();
    return true;
};

// Common routine for std activation/trigger
ATON._stdActivation = ()=>{
    //if (!ATON.Nav._bControl) return;

    // Handle SUI nodes
    if (ATON._SUIactivation()) return;

    if (!ATON.Nav._bControl) return;

    if (ATON.XPFNetwork._semCurr !== undefined){
        ATON.fire("SemanticMaskSelect", ATON.XPFNetwork._semCurr);
    }

    // Handle active immersive AR/VR session
    if (ATON.XR._bPresenting){
        if (Nav.requestTransitionToLocomotionNodeInSightIfAny(ATON.XR.STD_TELEP_DURATION)) return;

        if (ATON.XR._sessionType === "immersive-vr") ATON.XR.teleportOnQueriedPoint();
        ATON.FE.playAudioFromSemanticNode(ATON._hoveredSemNode);
        return;
    }

    // Non-immersive sessions
    let bFPtrans = ATON.Nav.isFirstPerson() || ATON.Nav.isDevOri();

    // When first-person mode, teleport (non immersive)
    if (bFPtrans){
        if (Nav.requestTransitionToLocomotionNodeInSightIfAny(0.5)) return;

        if (ATON.Nav.currentQueryValidForLocomotion()){
            let P = ATON._queryDataScene.p;
            //let N = ATON._queryDataScene.n;

            let currDir = ATON.Nav._vDir;
            let feye = new THREE.Vector3(P.x, P.y+ATON.userHeight, P.z);
            let ftgt = new THREE.Vector3(
                feye.x + currDir.x,
                feye.y + currDir.y,
                feye.z + currDir.z,
            );

            let POV = new ATON.POV().setPosition(feye).setTarget(ftgt).setFOV(ATON.Nav._currPOV.fov);
            ATON.Nav.requestPOV(POV, 0.5);
        }
        return;
    }

    // TODO: leave this and disable requestPOVbyNode
    //if (ATON._hoveredSemNode) ATON.fire("SemanticNodeSelect", ATON._hoveredSemNode);

    // In orbit mode, focus on selected SemNode...
    let hsn = ATON.getSemanticNode(ATON._hoveredSemNode);
    if (ATON._queryDataSem && hsn){
        ATON.Nav.requestPOVbyNode( hsn, 0.5);
        return;
    }

    // ...or perform standard retarget on picked surface point
    if (ATON._queryDataScene){
        ATON.Nav.requestRetarget(ATON._queryDataScene.p, /*ATON._queryDataScene.n*/undefined, 0.5);
    }
};

// Default retarget from screen coordinates (eg.: on double tap)
ATON.defaultDoubleTapFromScreenCoords = (e)=>{
    ATON._updateScreenMove(e);
    ATON._handleQueryScene();

    ATON._stdActivation();
}

// Fullscreen
ATON.isFullscreen = ()=>{
    return ATON._bFS;
/*
    if (document.webkitIsFullScreen || document.mozFullScreen || document.msFullscreenElement !== undefined){
        return true;
    }

    return false;
*/
};

ATON.toggleFullScreen = ()=>{
    //screenfull.toggle();
    if (!document.fullscreenElement)  document.documentElement.requestFullscreen();
    else if (document.exitFullscreen) document.exitFullscreen();
};


//============================================================================
// ATON init routines
//============================================================================
/**
Main ATON initialization, it will take care of all sub-components initialization, device profiling and much more
@example
ATON.realize()
*/
ATON.realize = ( bNoRender )=>{
    if (ATON._bInitialized) return; // Already realized

    console.log("Initialize ATON...");

    ATON.Utils.init();
    ATON.Utils.profileDevice();
    
    //THREE.Object3D.DefaultUp = new THREE.Vector3(0,0,1); // mismatches WebXR y-up

    // Global time
    ATON._clock = new THREE.Timer();
    ATON._clock.connect( document ); // use Page Visibility API
    
    // uses performance.now() if it is available, otherwise the less accurate Date.now().
    //ATON._clock = new THREE.Clock(true);

    // Bounds
    ATON.bounds = new THREE.Sphere();

    ATON._bFirstAllReqCompleted = true;
    
    ATON._worldScale = 1.0;
    ATON._ws = 0;

    ATON._bFS = false; // fullscreen

    const wglopts = {
        //canvas: document.getElementById("View3D"),
        
        //antialias: (ATON.device.lowGPU)? false : true,
        antialias: false,
        alpha: true,     // required for AR

        //logarithmicDepthBuffer: true, // issues with postfx (SSAO)

        //powerPreference: "high-performance",

        ///pecision: "lowp", //"mediump"
        //preserveDrawingBuffer: true // CHECK!
    };

    ATON._renderer = new THREE.WebGLRenderer(wglopts);
    ATON._renderer.setSize( window.innerWidth, window.innerHeight );

    //console.log(ATON._renderer);

    //ATON._renderer.domElement.style.filter = "blur(10px)";

    // Capabilities from initialized renderer
    ATON.Utils.profileRenderingCapabilities();

    ATON._stdpxd = 1.0;
    ///ATON._stdpxd = window.devicePixelRatio? (window.devicePixelRatio) : 1.0;
    //ATON._renderer.setPixelRatio( ATON._stdpxd );
    //console.log(ATON._stdpxd);

    // Framerate management
    ATON._tLastFPS = 0.0;

    ATON._fps       = 60;
    ATON._numFrames = 0;
    ATON._dt        = 0.01;

    //ATON._dtAccum = 0.0;
    //ATON._dtCount = 0.0;
    //ATON._avgFPSaccum = 0.0;
    //ATON._avgFPS = 60.0;

    //ATON._dFPS = window.setInterval(ATON._monitorFPS, 1000);

    ATON._dRenderBudgetMinFPS = 30.0; //20.0;
    ATON._dRenderBudgetMaxFPS = 55.0;
    ATON._perfRank = 0; // [-100,100]

    // Adaptive Density
    ATON._bAdaptiveDensity = true;
    ATON._adMin = 0.4;
    ATON._adMax = 1.5;
    if (ATON.device.lowGPU) ATON._adMax = 1.0;
/*
    ATON._ddEST = 0.0;
    ATON._ddC   = 0;
*/
    ATON._aniMixers = [];
    
    //ATON._stdEncoding = THREE.LinearSRGBColorSpace;
    ATON._stdEncoding = THREE.SRGBColorSpace;

    ATON._renderer.outputColorSpace = ATON._stdEncoding;
    
    //ATON._renderer.toneMapping = THREE.NoToneMapping;
    ATON._renderer.toneMapping = THREE.LinearToneMapping;
    
    ///ATON._renderer.toneMapping = THREE.CineonToneMapping;
    ///ATON._renderer.toneMapping = THREE.ACESFilmicToneMapping;
    
    ATON._renderer.toneMappingExposure = 1.0;
    //ATON._renderer.gammaOutput = true;
    //ATON._renderer.gammaFactor = 2.2;
    //ATON._renderer.useLegacyLights = true;

    //console.log(ATON._renderer.getPixelRatio());

    if (!bNoRender) ATON._renderer.setAnimationLoop( ATON._onFrame );
    //ATON._bDirtyLP = false;

    ATON._maxAnisotropy = ATON._renderer.capabilities.getMaxAnisotropy();
    //console.log(ATON._renderer.capabilities);

    // NOTE: issues (can grow out of mem)
    //THREE.Cache.enabled = true;

    ATON.userHeight = 1.7;
 
    if (!bNoRender) document.body.appendChild( ATON._renderer.domElement );
    //console.log(ATON._renderer);
    
    let canvas = ATON._renderer.domElement;
    canvas.id = "idView3D";
    canvas.style.outline = "none";
    canvas.style.border  = "none";
    //canvas.style.padding = "0px";
    //canvas.style.margin  = "0px";
    //canvas.style.width   = "100%";
    //canvas.style.height  = "100%";

    ATON.UI.init();
    ATON.REQ.init();

    // Multimedia
    ATON._vpanoPlaying = false;
    ATON._bUserInts = 0;

    ATON.EventHub.init();
    ATON.MatHub.init();
    ATON.ASCII.init();

    //ATON._setupLoadManager();
    ATON._assetsManager = {};
    ATON._aLoader = new THREE.GLTFLoader(/*ATON._loadManager*/);
    ATON._numReqLoad = 0;

    ATON._collMod = undefined; // collection url modifier

    // IFC
/*
    ATON._ifcLoader = new IFCLoader();
    ATON._ifcLoader.ifcManager.setWasmPath( ATON.PATH_IFC_LIB );
*/

    // Basis
/*
    ATON._basisLoader = new THREE.BasisTextureLoader();
    ATON._basisLoader.setTranscoderPath( ATON.PATH_BASIS_LIB );
    ATON._basisLoader.detectSupport( ATON._renderer );
*/
    ATON._ktx2Loader = new THREE.KTX2Loader();
    ATON._ktx2Loader.setTranscoderPath( ATON.PATH_BASIS_LIB );
	ATON._ktx2Loader.detectSupport( ATON._renderer );
    
    // Config DRACO
    ATON._dracoLoader = new THREE.DRACOLoader();
    //ATON._dracoLoader.setDecoderConfig({type: "wasm"}); // Force
    ATON._dracoLoader.setDecoderPath( ATON.PATH_DRACO_LIB );
    ATON._dracoLoader.setWorkerLimit(2);
    ATON._dracoLoader.preload();

    // glTF
    ATON._aLoader.setDRACOLoader( ATON._dracoLoader );
    ATON._aLoader.setKTX2Loader( ATON._ktx2Loader );

    // Register BasisTextureLoader for .basis extension.
    //THREE.DefaultLoadingManager.addHandler( /\.basis$/, ATON._ktx2Loader ); // deprecated
    THREE.DefaultLoadingManager.addHandler( /\.ktx2$/, ATON._ktx2Loader );

    // Update routines
    ATON._updRoutines = [];

    // Before render routines
    ATON._beforeRenderRoutines = [];

    // Periods (TODO:)
    //ATON.periods = [];


    // Light Probing
    ATON._pmremGenerator = undefined;
    ATON._lps = []; // list of lightprobes
    ATON._bAutoLP = false;
    ATON._envMapInt = 1.0;
    ATON._numLPbounces = 1; //2;
    ATON._lpbCount = 0;
    
    // Shadows
    ATON._bShadowsFixedBound = false;
    ATON._shadowsFixedBoundCenter = undefined;

    ATON._shadowsNear = ATON.SHADOWS_NEAR;
    ATON._shadowsFar  = ATON.SHADOWS_FAR;
    ATON._shadowsSize = ATON.SHADOWS_SIZE;
    ATON._shadowsRes  = ATON.SHADOWS_RES;

    ATON.initGraphs();
    ATON.SceneHub.init();

    // Multi-res component
    ATON.MRes.init();

    // Copyright manager
    ATON.CC.init();

    // Init audio hub
    ATON.AudioHub.init();

    // Init nav system
    ATON.Nav.init();

    // XR
    ATON.XR.init();

    // Spatial UI
    ATON.SUI.init();

    // Photon
    ATON.Photon.init();
    ATON.VRoadcast = ATON.Photon; // compatibility with old apps (SOON TO BE REMOVED)

    // Anuket
    ATON.Anuket.init();

    // Media Flow
    ATON.MediaFlow.init();

    // Semantic Factory
    ATON.SemFactory.init();

    // App
    //ATON.App.init();

    // Phygital
    ATON.Phygital.init();

    // XPF-Network
    ATON.XPFNetwork.init();

    // FX Composer setup
    if (!ATON.device.lowGPU && !ATON.device.isMobile) ATON.FX.init();
    
    if (!ATON.FX.composer){
        ATON._render = ()=>{
            ATON._renderer.render( ATON._mainRoot, ATON.Nav._camera );
        }
    }

    // Initial density
    ATON.setDefaultPixelDensity(1.0);

    // Query / picked data
    ATON._queryDataScene = undefined;
    ATON._queryDataSem   = undefined;
    ATON._queryDataUI    = undefined;

    ATON._hoveredSemNode = undefined;
    ATON._hoveredUI      = undefined;

    ATON._bq = true;
    ATON._bQuerySemOcclusion = true;
    ATON._bQueryNormals  = true;
    ATON._bPauseQuery    = false;
    ATON._bCenteredQuery = false;
    
    ATON._bqScene     = false;
    ATON._bqSem       = false;
    ATON._bqSceneCont = true;

    ATON._qSync    = 0;
    ATON._qSyncInt = 1;

    // Timed Gaze Input
    ATON._tgiDur = undefined; // set to seconds (e.g. 2.0 to enable)
    ATON._tgiPer = undefined; // tgi percentage
    ATON._tHover  = undefined;

    // Main Panorama
    ATON._bMainPanoInfinite = true;
    ATON._matMainPano = undefined;
    ATON._mMainPano   = undefined;
/*
    window.setInterval(()=>{
        if (!ATON._bPauseQuery) ATON._handleQueries();
    }, 100 );
*/

    // Mouse/Touch screen coords
    ATON._screenPointerCoords = new THREE.Vector2(0.0,0.0);

    // Ray casters
    ATON._rcScene = new THREE.Raycaster();
    ATON._rcScene.layers.set(ATON.NTYPES.SCENE);
    ATON._rcScene.firstHitOnly = true;

    ATON._rcSemantics = new THREE.Raycaster();
    ATON._rcSemantics.layers.set(ATON.NTYPES.SEM);
    ATON._rcSemantics.firstHitOnly = true;
    
    ATON._rcUI = new THREE.Raycaster();
    ATON._rcUI.layers.set(ATON.NTYPES.UI);
    ATON._rcUI.firstHitOnly = true;

    //ATON._registerRCS(); // not used for now

    ATON._setupBaseListeners();

    if (ATON.device.isMobile) ATON._readDeviceOrientationMode();

    // Start loading required flares (if any)
    ATON._fLoading  = 0;
    ATON._fRequired = ATON._fReqList.length;

    ATON._loadFlares();

    // Gizmo transforms
    ATON._gizmo  = undefined;
    ATON._bGizmo = false;

    ATON.focusOn3DView();

    ATON._bInitialized = true;
};

ATON.setColorSpace = (cs)=>{
	ATON._stdEncoding = cs;
	ATON._renderer.outputColorSpace = cs;
};

// TODO
ATON.realize2D = ()=>{
    if (ATON._bInitialized) return; // Already realized
    
    ATON._b2D = true;

    ATON.UI.init();
    ATON.REQ.init();

    document.body.classList.add("aton-body2D");
    document.body.oncontextmenu = null;

    ATON.EventHub.init();
    //ATON.Photon.init();
    ATON.Anuket.init();

    //ATON.MediaFlow.init();

    ATON._bInitialized = true;
};

/**
Add (register) globally a flare (ATON plugin)
@param {Flare} P - The flare object
*/
ATON.addFlare = (P)=>{
    if (P === undefined) return;

    let numFlares = Object.keys(ATON.Flares).length;

    let fid = P.getID();

    if (fid) ATON.Flares[fid] = P;
    else ATON.Flares[ "F"+numFlares ] = P;
};

ATON.registerFlare = ATON.addFlare;

/*
ATON._setupFlares = ()=>{
    for (let p in ATON.Flares){
        let P = ATON.Flares[p];

        // Experimental (TODO: move in _setupFlareScripts)
        if (P._deps.length > 0){
            let cc = P._deps.length;

            for (let s in P._deps){
                let jss = document.createElement("script");
                jss.src = P._deps[s];
                jss.async = false;
                //document.documentElement.firstChild.appendChild(jss);
                document.head.appendChild(jss);

                jss.onload = ()=>{
                    cc--;
                    if (cc <= 0){
                        console.log("All deps loaded for plugin!");
                        
                        if (P.setup !== undefined)  P.setup();
                        if (P.update !== undefined) ATON.addUpdateRoutine( P.update );
                    }
                }
            }

            return;
        }

        if (P.setup !== undefined)  P.setup();
        if (P.update !== undefined) ATON.addUpdateRoutine( P.update );
    }
};
*/

/**
Get ATON flare via id
@param {string} id - The local flare ID
@returns {Flare}
*/
ATON.getFlare = (id)=>{
    return ATON.Flares[id];
}

ATON.loadScript = (src, onLoad, onError)=>{
    let jss = document.createElement("script");
    
    jss.src   = src;
    jss.async = false;
    document.head.appendChild(jss);

    if (onLoad)  jss.onload  = onLoad;
    if (onError) jss.onerror = onError;
};

ATON._loadFlare = (fid)=>{
    ATON._fLoading++;

    $.get(ATON.PATH_RESTAPI2+"flares/"+fid, (f)=>{
        let files = f.files;
        if (files){
            let numscripts = files.length;

            for (let s in files){

                ATON.loadScript(ATON.PATH_FLARES + fid+"/"+files[s],
                    ()=>{
                        numscripts--;
                        if (numscripts <= 0) ATON._onFlareLoaded(fid);
                    },
                    ()=>{
                        console.log("Missing flare '"+fid+"' dependency: " + files[s]);
                        numscripts--;
                        if (numscripts <= 0) ATON._onFlareLoaded(fid);
                    }
                );
/*
                let jss = document.createElement("script");
                jss.src = "/flares/"+fid+"/"+files[s];
                jss.async = false;
                document.head.appendChild(jss);

                jss.onload = ()=>{
                    numscripts--;
                    if (numscripts <= 0) ATON._onFlareLoaded(fid);
                };

                jss.onerror = ()=>{
                    console.log("Missing flare '"+fid+"' dependency: " + files[s]);
                    numscripts--;
                    if (numscripts <= 0) ATON._onFlareLoaded(fid);
                };
*/
            }
        }
    }).fail(()=>{
        console.log("Flare "+fid+" not found.");

        ATON._onFlareError(fid);
    });
};

ATON._loadFlares = ()=>{
    if (ATON._fRequired <= 0){
        ATON.fire("AllFlaresReady");
        return;
    }

    for (let f in ATON._fReqList) ATON._loadFlare( ATON._fReqList[f] );
};

ATON._onFlareLoaded = (fid)=>{
    console.log("All deps loaded for flare '"+fid+"'");
    ATON._deployNewFlares();
    
    ATON._fLoading--;
    if (ATON._fLoading <= 0) ATON._onAllFlaresLoaded();
};

ATON._onFlareError = (fid)=>{
    ATON._fLoading--;
    if (ATON._fLoading <= 0) ATON._onAllFlaresLoaded();  
};

ATON._onAllFlaresLoaded = ()=>{
    console.log("All Flares ready!");
    ATON.fire("AllFlaresReady");
};

ATON._deployFlare = (F)=>{
    if (F._bDeployed) return;

    if (F.setup !== undefined)  F.setup();
    if (F.update !== undefined) ATON.addUpdateRoutine( F.update );

    F._bDeployed = true;
};

ATON._deployNewFlares = ()=>{
    for (let f in ATON.Flares) ATON._deployFlare( ATON.Flares[f] );
};


/**
Set ATON collection path modifier
@param {function} f - ...
*/
ATON.setCollectionPathModifier = (f)=>{
    ATON._collMod = f;
};

/**
Set timed-gaze duration
@param {number} dt - time to trigger activation
*/
ATON.setTimedGazeDuration = (dt)=>{
    ATON._tgiDur = dt;
};

/**
Get timed-gaze current progress (percentage)
@returns {number}
*/
ATON.getTimedGazeProgress = ()=>{
    if (ATON._tgiDur === undefined) return undefined;
    return ATON._tgiPer;
};

/**
Get current elapsed time (global clock) in seconds since ATON initialization
@returns {number}
*/
ATON.getElapsedTime = ()=>{
    //return ATON._clock.elapsedTime;
    return ATON._clock.getElapsed();
};

/**
Pause rendering
*/
ATON.renderPause = ()=>{
    ATON._renderer.setAnimationLoop( undefined );
};

/**
Resume rendering (if paused)
*/
ATON.renderResume = ()=>{
    ATON._renderer.setAnimationLoop( ATON._onFrame );
};

ATON._setupLoadManager = ()=>{
    ATON._loadManager = new THREE.LoadingManager();
    ATON._loadManager.onStart = ( url, itemsLoaded, itemsTotal )=>{
	    console.log( 'Started loading file: ' + url + '.\nLoaded ' + itemsLoaded + ' of ' + itemsTotal + ' files.' );
        ATON.fire("NodeRequestFired", url);
    };

    ATON._loadManager.onLoad = ()=>{
	    console.log( 'Loading complete!');
        ATON.fire("AllNodeRequestsCompleted");
    };

    ATON._loadManager.onProgress = ( url, itemsLoaded, itemsTotal )=>{
	    //console.log( 'Loading file: ' + url + '.\nLoaded ' + itemsLoaded + ' of ' + itemsTotal + ' files.' );
    };

    ATON._loadManager.onError = ( url )=>{
	    console.log( 'There was an error loading ' + url );
    };
};

/**
Set the default pixel density (standard is 1.0)
@example
ATON.setDefaultPixelDensity(0.5)
*/
ATON.setDefaultPixelDensity = (d)=>{
    ATON._stdpxd = d;

    ATON._renderer.setPixelRatio( d );

    if (ATON.FX.composer) ATON.FX.composer.setPixelRatio(d);

    // WebXR density
    ATON.XR.setDensity(d);
};

/**
Reset pixel density to default
*/
ATON.resetPixelDensity = ()=>{
    ATON._renderer.setPixelRatio( ATON._stdpxd );
};

ATON._readDeviceOrientationMode = ()=>{
    if (Math.abs(window.orientation) === 90){
        console.log("Landscape Mode");
        ATON.fire("MobileLandscapeMode");
    }
    else {
        console.log("Portrait Mode");
        ATON.fire("MobilePortraitMode");
    }

    setTimeout( ATON._onResize, 500);
};


//============================================================================
// Scene-graphs
//============================================================================
ATON.snodes   = {}; // Visible scene-graph
ATON.semnodes = {}; // Semantics graph
ATON.uinodes  = {}; // UI graph

ATON.getRootNode = (type)=>{
    if (type === ATON.NTYPES.SCENE || !type) return ATON._rootVisible;

    if (type === ATON.NTYPES.SEM)   return ATON._rootSem;
    if (type === ATON.NTYPES.UI)    return ATON._rootUI;
};

// Standard scene-graph
//=============================================
/**
Create a scene node (visible scene-graph)
@param {string} id - a string representing unique ID of the node (optional)
@returns {Node}
*/
ATON.createSceneNode = (id)=>{
    return new ATON.Node(id, ATON.NTYPES.SCENE);
};

/**
Get a previously created scene node (visible scene-graph)
@param {string} id - the node ID
@returns {Node}
*/
ATON.getSceneNode = (id)=>{ 
    if (id === undefined) return undefined;    
    return ATON.snodes[id];
};

/**
Get or create a scene node (visible scene-graph)
@param {string} id - the node ID
@returns {Node}
*/
ATON.getOrCreateSceneNode = (id)=>{
    let N = ATON.getSceneNode(id);
    if (N !== undefined) return N;
    return ATON.createSceneNode(id);
};

/**
Get root (visible scene-graph)
@returns {Node}
*/
ATON.getRootScene = ()=>{
    return ATON._rootVisible;
};

/**
Delete a scene node
@param {string} id - the node ID to remove
*/
ATON.deleteSceneNode = (id)=>{
    let N = ATON.getSceneNode(id);
    if (!N) return;

    N.parent.removeChild( N );

    delete ATON.snodes[id];
};

// Semantics, shape descriptors
//=============================================

/**
Create a semantic node
@param {string} id - a string representing unique ID of the node (optional)
@returns {Node}
*/
ATON.createSemanticNode = (id)=>{
    return new ATON.Node(id, ATON.NTYPES.SEM);
};

/**
Get a previously created semantic node
@param {string} id - the node ID
@returns {Node}
*/
ATON.getSemanticNode = (id)=>{
    if (id === undefined) return undefined; 
    return ATON.semnodes[id];
};

/**
Get or create a semantic node
@param {string} id - the node ID
@returns {Node}
*/
ATON.getOrCreateSemanticNode = (id)=>{
    let S = ATON.getSemanticNode(id);
    if (S !== undefined) return S;
    return ATON.createSemanticNode(id);
};

/**
Get root of semantic graph
@returns {Node}
*/
ATON.getRootSemantics = ()=>{
    return ATON._rootSem;
};

/**
Delete a semantic node
@param {string} id - the node ID to remove
*/
ATON.deleteSemanticNode = (id)=>{
    let N = ATON.getSemanticNode(id);
    if (!N) return;

    N.parent.removeChild( N );

    delete ATON.semnodes[id];
};

// SUI graph
//=============================================

/**
Create a SUI node
@param {string} id - a string representing unique ID of the node (optional)
@returns {Node}
*/
ATON.createUINode = (id)=>{
    return new ATON.Node(id, ATON.NTYPES.UI);
};

/**
Get a previously created SUI node
@param {string} id - the node ID
@returns {Node}
*/
ATON.getUINode = (id)=>{
    if (id === undefined) return undefined; 
    return ATON.uinodes[id];
};

/**
Get root of SUI graph
@returns {Node}
*/
ATON.getRootUI = ()=>{
    return ATON._rootUI;
};

/**
Delete a SUI node
@param {string} id - the node ID to remove
*/
ATON.deleteUINode = (id)=>{
    let N = ATON.getUINode(id);
    if (!N) return;

    N.parent.removeChild( N );

    delete ATON.uinodes[id];
};


// World/User scale
ATON._unpackScale = (s)=>{
    if (s == 0) return 1.0;

    if (s >= 0) return (1.1*s);
    return (1.0 / (-1.1*s));
};

/**
Set user scale by level.
Level is an integer ranging from -127 to 127, with 0 representing the default scale (or ATON.SCALE_DEFAULT)
@param {number} ws - the new user scale level (if undefined, reset scale)
@example
ATON.setUserScaleLevel(ATON.SCALE_SMALL);
ATON.setUserScaleLevel(ATON.SCALE_VERYBIG);
ATON.setUserScaleLevel(8);
*/
ATON.setUserScaleLevel = (us)=>{
    ATON.setWorldScaleLevel(-us);
};

ATON.getUserScale = ()=>{
    return (1.0/ATON._worldScale);
};

/**
Set world scale by level.
Level is an integer ranging from -127 to 127, with 0 representing the default scale (or ATON.SCALE_DEFAULT)
@param {number} ws - the new world scale level (if undefined, reset scale)
@example
ATON.setWorldScaleLevel(ATON.SCALE_SMALL);
ATON.setWorldScaleLevel(ATON.SCALE_VERYBIG);
ATON.setWorldScaleLevel(24);
*/
ATON.setWorldScaleLevel = (ws)=>{
    if (ws === undefined) ws = 0;

    if (ws < -127) ws = 127;
    if (ws > 127)  ws = 127;

    ATON._ws = ws;

    let s = ATON._unpackScale(ws);

    ATON._rootVisible.scale.set(s,s,s);
    ATON._rootSem.scale.set(s,s,s);
    ///ATON._rootUI.scale.set(s,s,s);
    SUI.gLocNodes.scale.set(s,s,s);
    SUI.gMeasures.scale.set(s,s,s);

    if (ATON.Photon.avaGroup) ATON.Photon.avaGroup.scale.set(s,s,s);
    //if (ATON.Photon.focGroup) ATON.Photon.focGroup.scale.set(s,s,s);
    //ATON.SUI.gPoints.scale.set(s,s,s);

    ATON.recomputeSceneBounds();

    // Relocate current POV accordingly
    let ds = (s / ATON._worldScale);

    ATON.Nav._currPOV.pos.x *= ds;
    ATON.Nav._currPOV.pos.y *= ds;
    ATON.Nav._currPOV.pos.z *= ds;
    ATON.Nav._currPOV.target.x *= ds;
    ATON.Nav._currPOV.target.y *= ds;
    ATON.Nav._currPOV.target.z *= ds;
    ATON.Nav.syncCurrCamera();

    if (ATON.XR._bPresenting) ATON.XR.setRefSpaceLocation(ATON.Nav._currPOV.pos);

    ATON._worldScale = s;
    console.log("World scale: "+s);
};

ATON.getWorldScaleLevel = ()=>{
    return ATON._ws;
};

ATON.getWorldScale = ()=>{
    return ATON._worldScale;
};

// Asset loading routines
ATON._assetReqNew = (url)=>{
    ATON._numReqLoad++;
    ATON.fire("NodeRequestFired", url);
};

ATON._assetReqComplete = (url)=>{
    ATON.fire("NodeRequestCompleted", url);
    ATON._numReqLoad--;

    if (ATON._numReqLoad <= 0) ATON._onAllReqsCompleted();
};

ATON._onAllReqsCompleted = ()=>{

    ATON.recomputeSceneBounds();

    //console.log(Utils.stats.numTris);

    ATON.getRootScene().assignLightProbesByProximity();
    //ATON.updateLightProbes();

    //ATON._bDirtyLP = true;

    ATON.fire("AllNodeRequestsCompleted", ATON._bFirstAllReqCompleted);
    ATON._bFirstAllReqCompleted = false;

    ATON._postAllReqsCompleted();
    //ThreeMeshUI.update();

    // FIXME: dirty
//    setTimeout( ()=>{
        //if (c && ATON._mMainPano) ATON._mMainPano.position.copy(c);
        ATON.updateLightProbes();

        // Lazy shadows updates (performances)
        if (ATON.areShadowsEnabled() && ATON._bShadowsFixedBound && ATON._aniMixers.length === 0){
            ATON._dMainL.shadow.autoUpdate = false;
            console.log("Lazy shadows");
        }
//    }, 1000);
};

// DEPRECATED
ATON._postAllReqsCompleted = (R)=>{
    if (R === undefined) R = ATON._rootVisible;

    for (let n in R.children){
        let N = R.children[n];

        if (N && N.toggle){
            //ATON._postAllReqsCompleted(N);
            N.toggle(N.visible);

            //if (N.bPickable !== undefined) N.setPickable(N.bPickable);
        }
    }

    ThreeMeshUI.update();
};

ATON.recomputeSceneBounds = ( ubs )=>{
    //let BS = undefined;

    if (ubs){
        ATON.bounds.union( ubs );
        //console.log("custom BS")
    }
    else {
        ATON.bounds.center.copy( ATON._rootVisible.getBound().center );
        ATON.bounds.radius = ATON._rootVisible.getBound().radius;
        //console.log("BS")
    }
/*
    if (plist){
        BS = new THREE.Sphere();
        for (let p in plist) BS.expandByPoint( plist[p] );
        console.log(BS)
    }
*/
/*
    if (forcebs) BS = forcebs;
    else BS = ATON._rootVisible.getBound();

    ATON.bounds.center = BS.center;
    ATON.bounds.radius = BS.radius;
*/
    //console.log(ATON.bounds);

    if (ATON.bounds.radius <= 0.0) return;

    ATON.SUI._selRange[0] = ATON.bounds.radius * 0.001;
    ATON.SUI._selRange[1] = ATON.bounds.radius * 0.5;

    // Shadows
    if (ATON.areShadowsEnabled()){
        ATON._rootVisible.traverse((o) => {
            if (o.isMesh){
                o.castShadow = true;
                o.receiveShadow = true;
            }
        });

        ATON.adjustShadowsParamsFromSceneBounds();

        if (ATON._bShadowsFixedBound){
            ATON.updateDirShadows(/*c*/);
        }
    }

    // Auto-LP
    if (ATON._bAutoLP){
        if (ATON._lps[0] === undefined) ATON.addLightProbe( new ATON.LightProbe().setPosition(ATON.bounds.center).setNear(ATON.bounds.radius) );
        else {
            ATON._lps[0].setPosition(ATON.bounds.center).setNear(ATON.bounds.radius);
        }
        console.log("Auto LP");

        ATON.getRootScene().assignLightProbesByProximity();
        ATON.updateLightProbes();
    }

    if (ATON.FX.composer){
        // Estimate DOF aperture from bound radius
        ATON.FX.setDOFaperture( 1.0 / (ATON.bounds.radius * 30.0));
    }

    // re-center main pano
    if (ATON._mMainPano) ATON._mMainPano.position.copy(ATON.bounds.center);
};

/**
Register a node resource handler
@param {string} id - the handler ID (e.g. "ifc")
@param {function} handler - handler consuming the resource url and ATON Node hosting the final resource. Must return true if handled, false otherwise
@example
ATON.registerNodeResourceHandler("ifc", ( resurl, N )=>{
    if (!resurl.endsWith(".ifc")) return false;

    // do stuff to load and convert "resurl" into a THREE resource object
    N.add( resource );
    
    return true;
});
*/
ATON.registerNodeResourceHandler = (id, handler)=>{
    if (!ATON._resHandler) ATON._resHandler = {};

    ATON._resHandler[id] = handler;
    console.log("Registered resource handler '"+id+"'");
};

/**
Remove a node resource handler
@param {string} id - the handler ID to remove (e.g. "ifc")
*/
ATON.removeNodeResourceHanlder = (id)=>{
    if (!ATON._resHandler) return;
    if (ATON._resHandler[id]) ATON._resHandler[id] = undefined;
};

ATON.initGraphs = ()=>{
    // Global root
    ATON._mainRoot = new THREE.Scene();
    ATON._mainRoot.background = new THREE.Color( 0.7,0.7,0.7 );

    // Before render routines
    ATON._mainRoot.onBeforeRender = ()=>{
        const numbrr = ATON._beforeRenderRoutines.length;
        for (let u=0; u<numbrr; u++) ATON._beforeRenderRoutines[u]();
    };

    // Main scene-graph
    ATON._rootVisibleGlobal = new THREE.Scene(); // new THREE.Group();
    ATON._mainRoot.add(ATON._rootVisibleGlobal);

    ATON._rootVisible = ATON.createSceneNode().setAsRoot();
    ATON._rootVisibleGlobal.add(ATON._rootVisible);


    // semantics graph
    ATON._rootSem = ATON.createSemanticNode().setAsRoot();
    ATON._mainRoot.add(ATON._rootSem);

    // UI graph
    ATON._rootUI = ATON.createUINode().setAsRoot();
    //ATON._rootUI.renderOrder = 10;
    ATON._mainRoot.add(ATON._rootUI);

    // Uniform lighting
    ATON.ambLight = new THREE.AmbientLight( ATON.MatHub.colors.white /*ATON._mainRoot.background*/ );
    ATON.ambLight.intensity = 3.0;
    ATON._rootVisibleGlobal.add(ATON.ambLight);

    // Point light
    ATON.plight = new THREE.PointLight();
    ATON.plight.intensity = 0.0;
    ATON.plight.decay     = 0.2;
    ATON._rootVisibleGlobal.add(ATON.plight);

};

ATON.enablePointLight = ()=>{
    ATON.plight.intensity = 3.0; //0.2;
    //console.log(ATON.plight)

    //if (pos) ATON.plight.position.copy(pos);
    //if (rad) ATON.plight.distance = rad;
};

ATON.disablePointLight = ()=>{
    ATON.plight.intensity = 0.0;
};

ATON.setBackgroundColor = (bg)=>{
    ATON._mainRoot.background = bg;
    //ATON.ambLight = new THREE.AmbientLight( bg );
};

// TODO:
ATON.setFog = (color, distance)=>{
    if (color === undefined) return;
    if (distance === undefined) distance = 200.0;

    ATON._rootVisibleGlobal.fog = new THREE.Fog( color, 1.0, distance );
    ATON.setBackgroundColor(color);
};

ATON.disableFog = ()=>{
    ATON._rootVisibleGlobal.fog = null;
};

/*
ATON.setOverrideMaterial = (mat)=>{
    if (mat === undefined) return;
    ATON._rootVisibleGlobal.overrideMaterial = mat;
}

ATON.removeOverrideMaterial = ()=>{
    ATON._rootVisibleGlobal.overrideMaterial = null;
};
*/

//==============================================================
// LightProbes (LPs)
//==============================================================
ATON.setAutoLP = (b)=>{
    ATON._bAutoLP = b;
};

ATON.setNeutralAmbientLight = (a)=>{
    ATON.ambLight.color = new THREE.Color( a,a,a );
};

/**
Add a LightProbe to the scene
@param {LightProbe} LP - the light probe being added 
*/
ATON.addLightProbe = (LP)=>{
    if (LP === undefined) return;

    ATON._lps.push(LP);

    ATON.setNeutralAmbientLight(0.0);

    // SUI
    if (ATON.SUI.gLPIcons === undefined) return;
    SUI.addLPIcon(LP);
};

ATON.getNumLightProbes = ()=>{
    return ATON._lps.length;
};

ATON.clearLightProbes = ()=>{
    for (let i in ATON._lps){
        if (ATON._lps[i]){
            ATON._lps[i].clear();
            delete ATON._lps[i];
        }
    }
    ATON._lps = [];

    if (ATON.isMainLightEnabled()) ATON.setNeutralAmbientLight(ATON.AMB_L);
    else ATON.setNeutralAmbientLight(1);

    ATON._rootVisible.traverse((o) => {
        let LP = o.userData.LP;
        if (LP && (LP instanceof ATON.LightProbe)){
            o.material.envMap  = null;
            o.material.envMapIntensity = 1;
            o.material.needsUpdate     = true;

            delete o.userData.LP;
        }
    });
};

// Internal routine to update LPs
ATON._updLP = ()=>{
    for (let i in ATON._lps) ATON._lps[i].update();

    ATON._rootVisible.traverse((o) => {
        if (o.noLP) return;

        let LP = o.userData.LP;
        if (LP !== undefined && LP instanceof ATON.LightProbe){
            o.material.envMap  = LP.getEnvTex();
            //o.material.combine = THREE.AddOperation;
            o.material.envMapIntensity = ATON._envMapInt;
            o.material.needsUpdate     = true;
            //console.log(LP)
        }
    });
}

/**
Set the number of LightProbes bounces
@param {number} n - num bounces (default 2)
*/
ATON.setLightProbesNumBounces = (n)=>{
    if (n < 1) return;
    ATON._numLPbounces = n;
};

ATON.dirtyLightProbes = (n)=>{
    if (n === undefined) n = ATON._numLPbounces;
    ATON._lpbCount = n;
};

/**
Update all LightProbes in the scene
*/
ATON.updateLightProbes = ()=>{
    //if (ATON.XR._bPresenting) return; // CHECK
    if (ATON._lps.length === 0) return;

    for (let p=0; p<ATON._numLPbounces; p++) ATON._updLP(); // multi-bounce LP captures
    //ATON._updLP();

    console.log("LPs updated.");
};

//==============================================================
// Environment
//==============================================================

/**
Set the main panorama (360)
@param {string} path - url to equirectangular image
@example
ATON.setMainPanorama("my/pano.jpg");
*/
ATON.setMainPanorama = (path)=>{
    let tpano = undefined;

    path = ATON.Utils.resolveCollectionURL(path);
/*
    ATON.Utils.textureLoader.load(path, (tex)=>{
        tex.colorSpace = ATON._stdEncoding;
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.generateMipmaps = true;

        ATON._mainRoot.background  = tex;
        ATON._mainRoot.environment = tex;

        ATON.updateLightProbes();
    });

    return;
*/

    // Geometry
    if (!ATON._mMainPano){
        ATON._gMainPano = new THREE.SphereGeometry( /*ATON.Nav.STD_FAR * 0.8*/1.0, 60,60 );
        //ATON._gMainPano = new THREE.SphereGeometry( ATON.Nav.STD_FAR * 0.8, 60,60 );
        
        ATON._gMainPano.castShadow    = false;
        ATON._gMainPano.receiveShadow = false;

        ATON._mMainPano = new THREE.Mesh(ATON._gMainPano, ATON._matMainPano);
        ATON._mMainPano.frustumCulled = false;
        ATON._mMainPano.renderOrder = -100;

        ATON._mMainPano.layers.disable(ATON.NTYPES.SCENE);
        ATON._mMainPano.layers.disable(ATON.NTYPES.SEM);
        ATON._mMainPano.layers.disable(ATON.NTYPES.UI);

        ATON._mMainPano.raycast = ATON.Utils.VOID_CAST;
        
        ATON.setMainPanoramaRadius(ATON.Nav.STD_FAR * 0.8);
        ///ATON.setMainPanoramaRadius(100.0);
    }

    ATON._mMainPano.visible = true;

    // Panoramic Video
    if (ATON.Utils.isVideo(path)){
        // First time
        if (ATON._elPanoVideo === undefined){
  
            let htvid = "<video id='idPanoVideo' loop crossOrigin='anonymous' playsinline style='display:none'>";          
            if (path.endsWith("mp4"))  htvid += "<source src='"+path+"' type='video/mp4'>";   // ; codecs='avc1.42E01E, mp4a.40.2'
            if (path.endsWith("webm")) htvid += "<source src='"+path+"' type='video/webm'>";
            htvid += "</video>";

            $(htvid).appendTo('body');

            ATON._elPanoVideo = document.getElementById("idPanoVideo");
/*
            ATON._elPanoVideo = document.createElement('video');

            ATON._elPanoVideo.id = "idPanoVideo";
            ATON._elPanoVideo.innerHTML = "<source src='"+path+"'>";
            ATON._elPanoVideo.crossOrigin = "anonymous";
            ATON._elPanoVideo.loop = true;
            ATON._elPanoVideo.playsinline = true;
            ATON._elPanoVideo.style.cssText = "display:none;";
            ATON._elPanoVideo.style = "display:none;";
            //ATON._elPanoVideo.src = path;

            //ATON._elPanoVideo.autoplay = "autoplay";
            //ATON._elPanoVideo.muted = true;

            //ATON._elPanoVideo.play();
*/
            ATON._elPanoVideo.onplaying = ()=>{
                console.log("VideoPano playing");
                ATON._vpanoPlaying = true;
            };

            ATON._elPanoVideo.onpause = ()=>{
                console.log("VideoPano paused");
                ATON._vpanoPlaying = false;
            };

            ATON._elPanoVideo.addEventListener('touchstart', function () {
                ATON._elPanoVideo.play();
            });

            // CHECK: tweak required for Apple
            //enableInlineVideo(ATON._elPanoVideo);
        }

        tpano = new THREE.VideoTexture( ATON._elPanoVideo );
        tpano.colorSpace = ATON._stdEncoding;
        
        //tpano.minFilter = THREE.NearestFilter;
		//tpano.generateMipmaps = false;
        //console.log(ATON._elPanoVideo);

        ATON._realizeOrUpdateMainPano(tpano);
        ATON.fire("MainPanoVideo");
    }
    // Static Panorama
    else {
        if (path.endsWith(".hdr")){
            new THREE.HDRLoader().load(path, (hdr)=>{ //setDataType( THREE.UnsignedByteType )
                //hdr.generateMipmaps = true;
                hdr.minFilter = THREE.LinearMipmapLinearFilter;
                hdr.magFilter = THREE.LinearFilter;
                hdr.colorSpace  = ATON._stdEncoding;

                ATON._realizeOrUpdateMainPano(hdr);
                ATON.fire("MainPanoHDR");
            });

            return;
        }

        if (path.endsWith(".exr")){
            new THREE.EXRLoader().load(path, (exr)=>{ // .setDataType( THREE.UnsignedByteType )
                //exr.generateMipmaps = true;
                exr.minFilter = THREE.LinearMipmapLinearFilter;
                exr.magFilter = THREE.LinearFilter;
                exr.colorSpace  = ATON._stdEncoding;

                ATON._realizeOrUpdateMainPano(exr);
                ATON.fire("MainPanoHDR");
            });

            return;
        }

        ATON.Utils.textureLoader.load(path, (tex)=>{
            tex.colorSpace = ATON._stdEncoding;
/*
            tex.mapping = THREE.EquirectangularReflectionMapping;
            ATON._mainRoot.background  = tex;
            ATON._mainRoot.environment = tex;
*/

            //tex.minFilter = THREE.NearestFilter;
		    tex.generateMipmaps = true;

            ATON._realizeOrUpdateMainPano(tex);
            ATON.fire("MainPano");
        });

    }
};

ATON.removeMainPanorama = ()=>{
    if (!ATON._mMainPano) return;

    ATON._mMainPano.visible = false;
};

/**
Play main videopanorama (if any loaded)
@example
ATON.playMainPanorama();
*/
ATON.playMainPanorama = ()=>{
    if (!ATON._elPanoVideo) return;
    if (ATON._vpanoPlaying) return;

    ATON._elPanoVideo.play();
}

/**
Pause main videopanorama (if any loaded)
@example
ATON.pauseMainPanorama();
*/
ATON.pauseMainPanorama = ()=>{
    if (!ATON._elPanoVideo) return;
    if (!ATON._vpanoPlaying) return;
    
    ATON._elPanoVideo.pause();
}

/**
Play or pause main videopanorama (if any loaded)
@example
ATON.playOrPauseMainPanorama();
*/
ATON.playOrPauseMainPanorama = ()=>{
    if (!ATON._elPanoVideo) return;

    if (ATON._vpanoPlaying) ATON._elPanoVideo.pause();
    else ATON._elPanoVideo.play();
}

/**
Stop and remove main videopanorama (if any)
@example
ATON.stopAndRemoveMainPanorama();
*/
ATON.stopAndRemoveMainPanorama = ()=>{
    if (!ATON._elPanoVideo) return;
    if (ATON._vpanoPlaying) ATON._elPanoVideo.pause();

    ATON._elPanoVideo.remove();
    ATON._elPanoVideo  = undefined;
    
    ATON._vpanoPlaying = false;
}

ATON._realizeOrUpdateMainPano = (tpano)=>{
    // We already created a main pano
    if (ATON._matMainPano){
        ATON._matMainPano.map = tpano;
        //ATON._matMainPano.emissive = tpano;

        ATON.updateLightProbes();
        return;
    }

    ATON._matMainPano = new THREE.MeshBasicMaterial({ 
        map: tpano,
        ///emissive: tpano,
        //fog: false,
        
        depthTest: false,
        depthWrite: false,
        
        ///depthFunc: THREE.AlwaysDepth,
        //side: THREE.BackSide, // THREE.DoubleSide
        //side: THREE.DoubleSide
    });

    ATON._mMainPano.material = ATON._matMainPano;

/*
    ATON._mMainPano = new THREE.Mesh(ATON._gMainPano, ATON._matMainPano);
    ATON._mMainPano.frustumCulled = false;
    ATON._mMainPano.renderOrder = -100;
    
    ATON.setMainPanoramaRadius(ATON.Nav.STD_FAR * 0.8);
    ///ATON.setMainPanoramaRadius(100.0);
*/
    // FIXME: dirty, find another way
    if (ATON._bMainPanoInfinite){
        ATON._mMainPano.onAfterRender = ()=>{
            if (ATON.XR._sessionType === "immersive-ar") return;
            //if (ATON._numReqLoad > 0) return;
            if (ATON.Nav._currPOV) ATON._mMainPano.position.copy(ATON.Nav._currPOV.pos);
        };
    }

    ATON._rootVisibleGlobal.add(ATON._mMainPano);
    
    ATON.updateLightProbes();
};


ATON.setMainPanoramaRadius = (r)=>{
    if (ATON._gMainPano === undefined) return;
    ATON._gMainPano.scale( -r,r,r );
};

/**
Set main panorama rotation (radians) around up vector
@param {number} r - rotation
@example
ATON.setMainPanoramaRotation(1.5);
*/
ATON.setMainPanoramaRotation = (r)=>{
    if (ATON._mMainPano === undefined) return;
    ATON._mMainPano.rotation.set( 0,r,0 );
};

/**
Enable or disable main panorama infinite distance
@param {boolean} b
@example
ATON.setMainPanoramaInfinite(false);
*/
ATON.setMainPanoramaInfinite = (b)=>{
    ATON._bMainPanoInfinite = b;

    if (ATON._mMainPano === undefined) return;

    if (b){
        ATON._mMainPano.onAfterRender = ()=>{
            //if (ATON._numReqLoad > 0) return;
            if (ATON.Nav._currPOV) ATON._mMainPano.position.copy(ATON.Nav._currPOV.pos);
        };
    }
    else {
        ATON._mMainPano.onAfterRender = undefined;
    }
};

ATON.setMainPanoramaLocation = (c)=>{
    if (ATON._bMainPanoInfinite) return;
    if (ATON._mMainPano === undefined) return;

    ATON._mMainPano.position.copy(c);    
};

/**
Set and activate main directional light
@param {THREE.Vector3} v - light direction
@example
ATON.setMainLightDirection( new THREE.Vector3(0.1,-1.0,0.0) );
*/
ATON.setMainLightDirection = (v)=>{

    let d = v.clone();
    d.normalize();

    d.x *= ATON.SHADOWS_FAR * 0.5;
    d.y *= ATON.SHADOWS_FAR * 0.5;
    d.z *= ATON.SHADOWS_FAR * 0.5;

    if (ATON._dMainL === undefined){
        ATON._dMainL = new THREE.DirectionalLight( new THREE.Color(1,1,1), 1.0 );
        ATON._dMainL.castShadow = false;

        ATON._dMainL.intensity = 2.0; //0.8;

        ATON._dMainLtgt = new THREE.Object3D();
        ATON._rootVisibleGlobal.add(ATON._dMainLtgt);
        ATON._dMainL.target = ATON._dMainLtgt;

        ATON._rootVisibleGlobal.add(ATON._dMainL);
        ATON._dMainLpos = new THREE.Vector3();
    }

    ATON._dMainLdir = d;

    ATON._dMainL.position.set(-d.x,-d.y,-d.z);

    if (ATON.areShadowsEnabled()) ATON._dMainL.shadow.needsUpdate = true;

    ATON.toggleMainLight(true);
};

ATON.getMainLightDirection = ()=>{
    if (ATON._dMainLdir === undefined) return undefined;

    let ld = ATON._dMainLdir.clone();
    ld.normalize();
    return ld;
};

ATON.toggleMainLight = (b)=>{
    if (ATON._dMainL === undefined) return;
    ATON._dMainL.visible = b;

    let numLPs = ATON._lps.length;
    
    if (b){
        if (numLPs > 0) ATON.setNeutralAmbientLight(0.0);
        else ATON.setNeutralAmbientLight(ATON.AMB_L);
        
        ATON.updateDirShadows();
    }
    else {
        if (numLPs > 0) ATON.setNeutralAmbientLight(0.0);
        else ATON.setNeutralAmbientLight(1); //ATON.setNeutralAmbientLight(ATON.AMB_L);
    }
};

ATON.isMainLightEnabled = ()=>{
    if (ATON._dMainL === undefined) return false;
    if (!ATON._dMainL.visible) return false;

    return true;
};

ATON.setExposure = (d)=>{
    ATON._renderer.toneMappingExposure = d;
    //ATON.updateLightProbes();
};
ATON.getExposure = ()=>{
    return ATON._renderer.toneMappingExposure;
};

// Shadows
// Smart adjustment of shadows params
ATON.adjustShadowsParamsFromSceneBounds = ()=>{
    if (ATON._dMainL === undefined) return;

    let r = ATON._rootVisible.getBound().radius;
    let c = ATON._rootVisible.getBound().center;
    
    if (r <= 0.0 || r >= ATON.SHADOWS_SIZE){
        ATON._bShadowsFixedBound = false;
        ATON._shadowsSize = ATON.SHADOWS_SIZE;
        //ATON._shadowsNear = ATON.SHADOWS_NEAR;
        //ATON._shadowsFar  = ATON.SHADOWS_FAR;
    }
    else {
        ATON._bShadowsFixedBound = true;
        ATON._shadowsFixedBoundCenter = c;
        ATON._shadowsSize = r * 1.5;

        //ATON._shadowsNear = ATON.SHADOWS_NEAR;
        //ATON._shadowsFar  = r * 20.0;

        //console.log(ATON._shadowsNear,ATON._shadowsFar);
    }

    // must dispose when changing shadow params
    if (ATON._dMainL.shadow.map){
        ATON._dMainL.shadow.map.dispose();
        ATON._dMainL.shadow.map = null;
    }

    //console.log(ATON._dMainL.shadow.camera);

    ATON._dMainL.shadow.camera.left   = -ATON._shadowsSize;
    ATON._dMainL.shadow.camera.right  = ATON._shadowsSize;
    ATON._dMainL.shadow.camera.bottom = -ATON._shadowsSize;
    ATON._dMainL.shadow.camera.top    = ATON._shadowsSize;

    ATON._dMainL.shadow.mapSize.width  = ATON._shadowsRes;
    ATON._dMainL.shadow.mapSize.height = ATON._shadowsRes;
    ATON._dMainL.shadow.camera.near    = ATON._shadowsNear;
    ATON._dMainL.shadow.camera.far     = ATON._shadowsFar;

    //ATON._dMainL.shadow.camera.updateProjectionMatrix();

    let shb = -(r * 0.0002);
    if (shb < -0.001) shb = -0.001; // -0.0005
    ATON._dMainL.shadow.bias = shb;

    //ATON._dMainL.shadow.normalBias = 0.05;
    //ATON._dMainL.shadow.radius = 8;
};


ATON.toggleShadows = (b)=>{
    if (ATON._dMainL === undefined) return;

    if (b){
        if (ATON.XR.isPresenting()) return; // do not enable for XR
        if (ATON.device.lowGPU) return; // do not enable on low-profile devices

        ATON._dMainL.castShadow = true;
        ATON._renderer.shadowMap.enabled = true;

        //if (ATON.device.isMobile) ATON._renderer.shadowMap.type = THREE.PCFShadowMap;
        //else ATON._renderer.shadowMap.type = THREE.BasicShadowMap; 

        //ATON._renderer.shadowMap.type    = THREE.BasicShadowMap;
        //ATON._renderer.shadowMap.type    = THREE.PCFShadowMap;
        //ATON._renderer.shadowMap.type    = THREE.PCFSoftShadowMap; //
        //ATON._renderer.shadowMap.type    = THREE.VSMShadowMap;

        ATON._rootVisible.traverse((o) => {
            if (o.isMesh){
                o.castShadow = true;
                o.receiveShadow = true;
            }
        });

        ATON.adjustShadowsParamsFromSceneBounds();

        ATON.updateDirShadows();

        ATON._dMainL.shadow.needsUpdate = true;

        console.log("Shadows ON");
    }
    else {
        ATON._dMainL.castShadow = false;
        ATON._renderer.shadowMap.enabled = false;
        console.log("Shadows OFF");
    }
};

ATON.areShadowsEnabled = ()=>{
    return ATON._renderer.shadowMap.enabled;
};

ATON.updateDirShadows = (/*p*/)=>{
    if (ATON._dMainLdir === undefined) return;
    if (ATON._dMainLpos === undefined) return;

    let p = ATON._shadowsFixedBoundCenter;

    if (p === undefined){
        p = ATON.Nav.getCurrentEyeLocation();

        ATON._dMainLpos.x = p.x + (ATON.Nav._vDir.x * ATON._shadowsSize);
        ATON._dMainLpos.y = p.y + (ATON.Nav._vDir.y * ATON._shadowsSize);
        ATON._dMainLpos.z = p.z + (ATON.Nav._vDir.z * ATON._shadowsSize);
    }
    else {
        ATON._dMainLpos.x = p.x;
        ATON._dMainLpos.y = p.y;
        ATON._dMainLpos.z = p.z;
    }

    ATON._dMainL.position.set(
        ATON._dMainLpos.x - ATON._dMainLdir.x, 
        ATON._dMainLpos.y - ATON._dMainLdir.y, 
        ATON._dMainLpos.z - ATON._dMainLdir.z
    );

    ATON._dMainLtgt.position.copy(ATON._dMainLpos);
};

ATON._updateEnvironment = ()=>{
    if (!ATON.areShadowsEnabled()) return;
    if (ATON._bShadowsFixedBound) return;

    ATON.updateDirShadows();
};

// main audio
ATON.setGlobalAudio = (audioURL, bLoop)=>{
    if (audioURL === undefined) return;
    if (bLoop === undefined) bLoop = true;

    audioURL = ATON.Utils.resolveCollectionURL(audioURL);

    if (ATON._auMain === undefined || ATON._auMain === null) ATON._auMain = new THREE.Audio( ATON.AudioHub._listener );
    else if (ATON._auMain.isPlaying) ATON._auMain.stop();

    ATON.AudioHub._loader.load( audioURL, (buffer)=>{
        ATON._auMain.setBuffer( buffer );
        ATON._auMain.setLoop( bLoop );
        //ATON._auMain.setVolume( 2.0 );
        //A._auTalk.setPlaybackRate(0.9);
        ATON._auMain.play();
    });
};

// FPS monitoring
/*
ATON._markFPS = ()=>{
    if (ATON._numReqLoad > 0) return;
    if (ATON._dt < 0.0) return;

    ATON._dtCount += 1.0;
    ATON._dtAccum += ATON._dt;

    if (ATON._dtAccum < 1.0) return; // 1s mark

    ATON._fps = 1.0 / (ATON._dtAccum / ATON._dtCount);

    ATON._dtCount = 0.0;
    ATON._dtAccum = 0.0;

    // Handle dynamic render profiles
    ATON._handleDynamicRenderProfiles();
};
*/

ATON._markFrame = ()=>{
    let ct = ATON._clock.getElapsed();

    ATON._numFrames++;

    if ((ct - ATON._tLastFPS) >= 1.0){
        ATON._fps = ATON._numFrames;

        ATON._tLastFPS  = ct;
        ATON._numFrames = 0;

        if (ATON._fps < 2) return;

        // Handle dynamic render profiles
        ATON._handleDynamicRenderProfiles();
    }
}

/*
ATON._markFrame = ()=>{
    if (ATON._dt < 0.0) return;

    ATON._numFrames++;
};

ATON._monitorFPS = ()=>{
    if (ATON._bSuspend) return;
     
    ATON._fps = ATON._numFrames;
    //console.log(ATON._fps);

    ATON._handleDynamicRenderProfiles();

    // Reset
    ATON._numFrames = 0;
};
*/


/**
Enable or disable dynamic density for renderer
@param {function} b - bool
*/
ATON.toggleAdaptiveDensity = (b)=>{
    ATON._bAdaptiveDensity = b;
};

/**
Set dynamic density range
@param {number} min - minimum density (default 0.2)
@param {number} max - maximum density (default 1.5)
*/
ATON.setAdaptiveDensityRange = (min, max)=>{
    if (min >= max) return;

    ATON._adMin = min;
    ATON._adMax = max;
};

/**
Set dynamic rendering FPS budgets. Default values are 30 and 55
@param {number} minBudget - the lower bound to trigger a lower rendering profile
@param {number} maxBudget - the upper bound to trigger a higher rendering profile
*/
ATON.setDynamicRenderingFPS = (minBudget, maxBudget)=>{
    if (minBudget >= maxBudget) return;

    if (minBudget) ATON._dRenderBudgetMinFPS = minBudget;
    if (maxBudget) ATON._dRenderBudgetMaxFPS = maxBudget;
};

ATON.getPerformanceRank = ()=>{
    return ATON._perfRank;
};

// Dynamic Render Profiles
ATON._handleDynamicRenderProfiles = ()=>{
    if (ATON._numReqLoad > 0) return;
    if (ATON._dt < 0.0) return;

    let d = ATON._renderer.getPixelRatio();

    // We need lower RP
    if (ATON._fps < ATON._dRenderBudgetMinFPS){

        if (ATON._bAdaptiveDensity && !ATON.XR._bPresenting && ATON._perfRank <= -3){ // Dynamic density
            d -= 0.1;
            if (d >= ATON._adMin){
                ATON._renderer.setPixelRatio( d );

                // change res to each pass
                //ATON.updateFXPassesResolution(d);
                if (ATON.FX.composer) ATON.FX.composer.setPixelRatio(d);

                console.log("Density: "+d.toPrecision(2));
            }
        }
/*
        if (ATON.XR._bPresenting){
            let et = ATON.MRes.getTSetsErrorTarget();
            et += 1.0;
            ATON.MRes.setTSetsErrorTarget(et);
        }
*/
        //ATON.toggleShadows(false);

        if (ATON._perfRank > -100) ATON._perfRank--;

        ATON.fire("RequestLowerRender");
        //console.log("Need lower render profile");
    }

    // Can go higher RP
    if (ATON._fps > ATON._dRenderBudgetMaxFPS){

        if (ATON._bAdaptiveDensity && !ATON.XR._bPresenting && ATON._perfRank >= 3){ // Dynamic density
            d += 0.1;
            if (d <= ATON._adMax){
                ATON._renderer.setPixelRatio( d );

                // change res to each pass
                //ATON.updateFXPassesResolution(d);
                if (ATON.FX.composer) ATON.FX.composer.setPixelRatio(d);

                console.log("Density: "+d.toPrecision(2));
            }
        }
/*
        if (ATON.XR._bPresenting){
            let et = ATON.MRes.getTSetsErrorTarget();
            et -= 1.0;
            if (et > 1.0) ATON.MRes.setTSetsErrorTarget(et);
        }
*/
        if (ATON._perfRank < 100) ATON._perfRank++;
        
        ATON.fire("RequestHigherRender");
        //console.log("Can request higher render profile");
    }
/*
    ATON._ddC++;
    ATON._ddEST += d;
    console.log(ATON._ddEST / ATON._ddC);
*/
};

//==============================================================
// Update routines
//==============================================================
ATON._onFrame = ()=>{
    //if (ATON.XR._bReqPresenting) return;

    ATON._clock.update();
    ATON._dt = ATON._clock.getDelta();

    //ATON._dt = ATON._clock.getDelta();
    ///ATON._fps = (1.0 / ATON._dt);
    
    //ATON._markFPS();

    //ATON.fire("preframe");

    if (ATON.XR._bPresenting) ATON.XR.update();
    else ATON.Nav._controls.update(ATON._dt);

    // Spatial queries
    /*if (!ATON.device.isMobile || ATON._bCenteredQuery || ATON.XR._bPresenting)*/ ATON._handleQueries();

    // Navigation system
    ATON.Nav.update();

    // Photon
    ATON.Photon.update();

    // SUI
    ATON.SUI.update();

    // Mat
    ATON.MatHub.update();

    // Environment/lighting
    ATON._updateEnvironment();

    // 3D models animations
    ATON._updateAniMixers();

    ATON._updateRoutines();

    // Multi-res
    ATON.MRes.update();

    // XPF
    ATON.XPFNetwork.update();

    ATON._markFrame();

    // Render frame
    ATON._render();
    //ATON.fire("frame");
};

// Render frame
ATON._render = ()=>{
    if ( !ATON.FX.composer || ATON.XR._bPresenting)
        ATON._renderer.render( ATON._mainRoot, ATON.Nav._camera );
    else {
        //if (ATON.Nav._bInteracting) ATON.FX.togglePass(ATON.FX.PASS_AA, false);
        //else ATON.FX.togglePass(ATON.FX.PASS_AA, true);

        ATON.FX.composer.render();
    }
};

/**
Add an update routine (continuosly executed)
@param {function} U - function
*/
ATON.addUpdateRoutine = (U)=>{
    if (U === undefined) return;

    ATON._updRoutines.push(U);
};

/**
Removes all update routines
*/
ATON.deleteAllUpdateRoutines = ()=>{
    ATON._updRoutines = [];
};

ATON._updateRoutines = ()=>{
    let n = ATON._updRoutines.length;
    if (n <= 0) return;

    for (let u=0; u<n; u++) ATON._updRoutines[u]();
};

/**
Add a routine executed before any render
@param {function} U - function
*/
ATON.addBeforeRenderRoutine = (U)=>{
    if (U === undefined) return;

    ATON._beforeRenderRoutines.push(U);
};

/**
Removes all before render routines
*/
ATON.deleteAllUpdateRoutines = ()=>{
    ATON._beforeRenderRoutines = [];
};


// Animations
ATON._updateAniMixers = ()=>{
    let num = ATON._aniMixers.length;
    if (num < 1) return;

    for (let m=0; m<num; m++){
        let M = ATON._aniMixers[m];
        M.update( ATON._dt );
        //console.log(M);
    }
};

ATON._updateScreenMove = (e)=>{
    if (e.preventDefault) e.preventDefault();

    if (ATON._bCenteredQuery) return;

/*
    if (ATON.Nav._mode === ATON.Nav.MODE_DEVORI){
        ATON._screenPointerCoords.x = 0.0;
        ATON._screenPointerCoords.y = 0.0;
        return;
    }
*/
	ATON._screenPointerCoords.x = ( e.clientX / window.innerWidth ) * 2 - 1;
	ATON._screenPointerCoords.y = -( e.clientY / window.innerHeight ) * 2 + 1;

    //console.log(ATON._screenPointerCoords);
};

ATON.toggleCenteredQuery = (b)=>{
    ATON._bCenteredQuery = b;
    
    if (b){
        ATON._screenPointerCoords.x = 0.0;
        ATON._screenPointerCoords.y = 0.0;
    }
};

//==============================================================
// Query rountines
//==============================================================

/**
Enable or disable queries
@param {boolean} b
*/
ATON.toggleQueries = (b)=>{
    ATON._bq = b;
};

ATON._registerRCS = ()=>{
    ATON._rcRR = 0;
    ATON._rcHandlers = [];

    ATON._rcHandlers.push( ATON._handleQueryScene );
    ATON._rcHandlers.push( ATON._handleQuerySemantics );
    ATON._rcHandlers.push( ATON._handleQueryUI );
};

ATON._handleQueries = ()=>{
    // NOT USED
    //ATON._qSync = (ATON._qSync + 1) % ATON._qSyncInt;
    //if (ATON._qSync !== 0) return;

    if (!ATON._bq) return;
    if (ATON._bPauseQuery) return;
    if (ATON.Nav._bInteracting) return;
    if (ATON._numReqLoad > 0) return;

    if (ATON.Nav.isTransitioning()) return; // do not query during POV transitions
    //if (ATON.device.isMobile || !ATON.XR.isPresenting()) return; 

    // interleaving mode
    //ATON._rcHandlers[ATON._rcRR]();
    //ATON._rcRR = (ATON._rcRR+1) % 3;

    ATON._handleQueryUI();
    //if (ATON._hoveredUI) return;

    if (ATON._bqScene && ATON._bqSceneCont){
        ATON._handleQueryScene();
    }
    
    if (ATON._bqSem) ATON._handleQuerySemantics();

    if (ATON.Nav._bLocValidator) ATON.Nav.locomotionValidator();

    // Timed gaze input
    if (ATON._tgiDur === undefined) return;
    if (ATON._tHover === undefined) return;
    //console.log(ATON._tHover);

    const d = ATON._clock.getElapsed() - ATON._tHover;
    if (d >= ATON._tgiDur){
        ATON._stdActivation();

        ATON._tHover = undefined;
        ATON._tgiPer = undefined;
    }
    else ATON._tgiPer = (d/ATON._tgiDur);

};

// Ray casting visible scenegraph
ATON._handleQueryScene = ()=>{
    if (ATON.XR.isPresenting()){
        ATON.XR.setupQueryRay(ATON._rcScene);
    }
    else 
        ATON._rcScene.setFromCamera( ATON._screenPointerCoords, ATON.Nav._camera );

    ATON._hitsScene = [];
    //ATON._rcScene.intersectObjects( ATON._rootVisible.children, true, ATON._hitsScene );
    ATON._rcScene.intersectObjects( ATON._mainRoot.children, true, ATON._hitsScene );

    //ATON._hitsOperator(ATON._hits);

    // Process hits
    const hitsnum = ATON._hitsScene.length;
    if (hitsnum <= 0){
        ATON._queryDataScene = undefined;
        return;
    }

    const h = ATON._hitsScene[0];

    ATON._queryDataScene = {};
    ATON._queryDataScene.p  = h.point;
    ATON._queryDataScene.d  = h.distance;
    ATON._queryDataScene.o  = h.object;
    ATON._queryDataScene.uv = h.uv;
    
    //console.log(ATON._queryDataScene.uv);

    // Normals
    if (!ATON._bQueryNormals) return;
    if (!h.face) return;
    if (!h.face.normal) return;

    ATON._queryDataScene.matrixWorld = new THREE.Matrix3().getNormalMatrix( h.object.matrixWorld );
    ATON._queryDataScene.n = h.face.normal.clone().applyMatrix3( ATON._queryDataScene.matrixWorld ).normalize();
};

/**
Get location of current focal point, taking into account a small surface offset
If no surface is actually queried, return undefined
@returns {THREE.Vector3}
@example
let fp = ATON.getSceneFocalPoint()
*/
ATON.getSceneFocalPoint = ()=>{
    if (ATON._queryDataScene === undefined) return undefined;

    let p = ATON._queryDataScene.p;
    //let d = ATON._queryDataScene.d;

    let FP = new THREE.Vector3();
    FP.lerpVectors(p, ATON.Nav._currPOV.pos, 0.02); // Apply small offset wrt current eye location

    return FP;
};

/**
Get location of current queried point (if any) on visible scene.
If no point is queried, return undefined
@returns {THREE.Vector3}
@example
let p = ATON.getSceneQueriedPoint()
*/
ATON.getSceneQueriedPoint = ()=>{
    if (ATON._queryDataScene === undefined) return undefined;
    return ATON._queryDataScene.p;
};

/**
Get distance to queried location (if any) on visible scene.
If no point is queried, return undefined
@returns {number}
@example
let d = ATON.getSceneQueriedDistance()
*/
ATON.getSceneQueriedDistance = ()=>{
    if (ATON._queryDataScene === undefined) return undefined;
    return ATON._queryDataScene.d;
};

/**
Get queried location normal (if any) on visible scene.
If no point is queried, return undefined
@returns {THREE.Vector3}
@example
let n = ATON.getSceneQueriedNormal()
*/
ATON.getSceneQueriedNormal = ()=>{
    if (ATON._queryDataScene === undefined) return undefined;
    return ATON._queryDataScene.n;
};

/**
Get queried object name (if any) on visible scene.
If nothing is queried or object has no name, return undefined
@returns {String}
@example
let ob = ATON.getSceneQueriedObjectName()
*/
ATON.getSceneQueriedObjectName = ()=>{
    if (ATON._queryDataScene === undefined) return undefined;
    if (ATON._queryDataScene.o === undefined) return undefined;
    
    return ATON._queryDataScene.o.name;
};

/**
Get queried uv on currently picked surface if any.
If no surface is currently queried, return undefined
@returns {THREE.Vector2}
@example
let uv = ATON.getSceneQueriedUV()
*/
ATON.getSceneQueriedUV = ()=>{
    if (ATON._queryDataScene === undefined) return undefined;
    return ATON._queryDataScene.uv;
};

/**
Set query range
@param {number} near - near distance (default: 0.0)
@param {number} far - far distance (default: Infinity) 
@param {number} type - type of query (ATON.NTYPES.SCENE, ATON.NTYPES.SEM). If undefined, all ray casters are set
@example
ATON.setQueryRange(0.0,3.0, ATON.NTYPES.SCENE);
*/
ATON.setQueryRange = (near, far, type)=>{
    if (type === undefined || type === ATON.NTYPES.SCENE){
        ATON._rcScene.near = near;
        ATON._rcScene.far  = far;
    }
    if (type === undefined || type === ATON.NTYPES.SEM){
        ATON._rcSemantics.near = near;
        ATON._rcSemantics.far  = far;
    }
};

// Ray casting semantic-graph
ATON._handleQuerySemantics = ()=>{
    if (ATON.XR.isPresenting()){
        ATON.XR.setupQueryRay(ATON._rcSemantics);
    }
    else 
        ATON._rcSemantics.setFromCamera( ATON._screenPointerCoords, ATON.Nav._camera );

    ATON._hitsSem = [];
    ATON._rcSemantics.intersectObjects( ATON._mainRoot.children, true, ATON._hitsSem );

    //console.log(ATON._hitsSem);

    // Process hits
    const hitsnum = ATON._hitsSem.length;
    if (hitsnum <= 0){
        ATON._queryDataSem = undefined;

        if (ATON._hoveredSemNode){
            ATON.fire("SemanticNodeLeave", ATON._hoveredSemNode);
            let S = ATON.getSemanticNode(ATON._hoveredSemNode);
            if (S && S.onLeave) S.onLeave();
        }
        
        ATON._hoveredSemNode = undefined;
        ATON._tHover = undefined;
        return;
    }

    const h = ATON._hitsSem[0];

    // Occlusion
    if (ATON._bQuerySemOcclusion && ATON._queryDataScene){
        if (ATON._queryDataScene.d < h.distance){

            ATON._queryDataSem = undefined;

            if (ATON._hoveredSemNode){
                ATON.fire("SemanticNodeLeave", ATON._hoveredSemNode);
                let S = ATON.getSemanticNode(ATON._hoveredSemNode);
                if (S && S.onLeave) S.onLeave();
            }

            ATON._hoveredSemNode = undefined;
            ATON._tHover = undefined;
            return;
        }
    }

    ATON._queryDataSem = {};
    ATON._queryDataSem.p = h.point;
    ATON._queryDataSem.d = h.distance;
    ATON._queryDataSem.o = h.object;
    ATON._queryDataSem.list = []; // holds sem-nodes parental list

    // traverse parents
    const L = ATON._queryDataSem.list;
    let sp = h.object.parent;
    while (sp){
        if (sp.nid && sp.nid !== ATON.ROOT_NID) L.push(sp.nid);
        sp = sp.parent;
    }

    const hsn = L[0];
    if (hsn){
        if (ATON._hoveredSemNode !== hsn){
            if (ATON._hoveredSemNode){
                ATON.fire("SemanticNodeLeave", ATON._hoveredSemNode);
                let S = ATON.getSemanticNode(ATON._hoveredSemNode);
                if (S && S.onLeave) S.onLeave();
                
                ATON._tHover = undefined;
            }

            ATON._hoveredSemNode = hsn;
            ATON.fire("SemanticNodeHover", hsn);
            let S = ATON.getSemanticNode(hsn);
            if (S && S.onHover) S.onHover();

            ATON._tHover = ATON._clock.getElapsed();
        }
    }

    //console.log(L);
};

ATON._handleQueryUI = ()=>{
    if (ATON.XR.isPresenting()){
        ATON.XR.setupQueryRay(ATON._rcUI);
    }
    else 
        ATON._rcUI.setFromCamera( ATON._screenPointerCoords, ATON.Nav._camera );

    ATON._hitsUI = [];
    ATON._rcUI.intersectObjects( ATON._mainRoot.children, true, ATON._hitsUI );

    // Process hits
    const hitsnum = ATON._hitsUI.length;
    if (hitsnum <= 0){
        ATON._queryDataUI = undefined;

        if (ATON._hoveredUI){
            ATON.fire("UINodeLeave", ATON._hoveredUI);
            const S = ATON.getUINode(ATON._hoveredUI);
            if (S && S.onLeave) S.onLeave();
        }
        
        ATON._hoveredUI = undefined;
        ATON._tHover = undefined;
        return;
    }

    const h = ATON._hitsUI[0];

    // Occlusion
    if (ATON._queryDataScene){
        if (ATON._queryDataScene.d < h.distance){

            ATON._queryDataUI = undefined;

            if (ATON._hoveredUI){
                ATON.fire("UINodeLeave", ATON._hoveredUI);
                const S = ATON.getUINode(ATON._hoveredUI);
                if (S && S.onLeave) S.onLeave();
            }

            ATON._hoveredUI = undefined;
            ATON._tHover = undefined;
            return;
        }
    }

    ATON._queryDataUI = {};
    ATON._queryDataUI.p = h.point;
    ATON._queryDataUI.d = h.distance;
    ATON._queryDataUI.o = h.object;
    ATON._queryDataUI.list = []; // holds ui-nodes parental list

    // traverse parents
    const L = ATON._queryDataUI.list;
    let sp = h.object.parent;
    while (sp){
        if (sp.nid && sp.nid !== ATON.ROOT_NID) L.push(sp.nid);
        sp = sp.parent;
    }

    const hui = L[0];
    if (hui){
        if (ATON._hoveredUI !== hui){
            if (ATON._hoveredUI){
                ATON.fire("UINodeLeave", ATON._hoveredUI);
                const S = ATON.getUINode(ATON._hoveredUI);
                if (S && S.onLeave) S.onLeave();
                
                ATON._tHover = undefined;
            }

            ATON._hoveredUI = hui;
            ATON.fire("UINodeHover", hui);
            const S = ATON.getUINode(hui);
            if (S && S.onHover) S.onHover();

            ATON._tHover = ATON._clock.getElapsed();
        }
    }
};

/**
Get currently hovered semantic node (if any)
@returns {Node}
*/
ATON.getHoveredSemanticNode = ()=>{
    if (ATON._hoveredSemNode === undefined) return undefined;

    let S = ATON.getSemanticNode(ATON._hoveredSemNode);
    return S;
};

// Tokens for external API/services
//=============================================
ATON.setAPIToken = (servicename, tok)=>{
    //ATON._extAPItokens[servicename] = tok;
    window.sessionStorage.setItem("ATON.tokens."+servicename, tok);
};

ATON.getAPIToken = (servicename)=>{
    let tok = window.sessionStorage.getItem("ATON.tokens."+servicename);
    return tok;
};

ATON.clearToken = (servicename)=>{
    window.sessionStorage.removeItem("ATON.tokens."+servicename);
};

/*
    Sections
================================================*/
ATON.enableClipPlanes = ()=>{
    if (!ATON._renderer) return;
    ATON._renderer.localClippingEnabled = true;
};

ATON.disableClipPlanes = ()=>{
    if (!ATON._renderer) return;
    ATON._renderer.localClippingEnabled = false;
    ATON._clipPlanes = [];
};

ATON.addClipPlane = (dir, loc)=>{
    ATON.enableClipPlanes();

    let P = new THREE.Plane();
    P.setFromNormalAndCoplanarPoint(dir, loc); 
    ATON._clipPlanes.push( P );

    ATON.Utils._visitorCP();
    
    return P;
};

/*
    Misc
=================================================*/
ATON.enableAnaglyphRendering = ()=>{
    ATON._anaR = new THREE.AnaglyphEffect( ATON._renderer );
    ATON._anaR.setSize( window.innerWidth, window.innerHeight );

    ATON._render = ()=>{
        ATON._anaR.render( ATON._mainRoot, ATON.Nav._camera );
    }
};

// Request/Cancel Animation Frame
ATON.requestAnimationFrame = (cb)=>{
    let handle;

    if (!ATON.XR._bPresenting){
        handle = window.requestAnimationFrame(()=>{
            ATON._afPending.delete(handle);
            cb();
        });

        ATON._afPending.set(handle, cb);
        return handle;
    }
    else {
        handle = ATON.XR.currSession.requestAnimationFrame(()=>{
            ATON._afPending.delete(handle);
            cb();
        });

        ATON._afPending.set(handle, cb);
        return handle;
    }
};

ATON.cancelAnimationFrame = (handle)=>{
    ATON._afPending.delete(handle);

    if (!ATON.XR._bPresenting){
        window.cancelAnimationFrame(handle);
    }
    
    else {
        ATON.XR.currSession.cancelAnimationFrame(handle);
    }
};

ATON.cancelPendingAF = ()=>{
    ATON._afPending.forEach((cb,handle)=>{
        ATON.cancelAnimationFrame(handle);
    });
};

ATON.flushPendingAF = ()=>{
    ATON._afPending.forEach((cb,handle)=>{
        if (ATON.XR.currSession){
            ATON.XR.currSession.cancelAnimationFrame(handle);
            cb();
        }
        else {
            window.cancelAnimationFrame(handle);
            cb();
        }
    });  
};

export default ATON;


