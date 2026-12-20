/*
    ATON Gaussian Splatting

    author: bruno.fanini_AT_gmail.com

===========================================================*/

/**
ATON Gaussian Splat component
@namespace GS
*/
let GS = {};

GS._3DGSR = undefined;

GS.MAX_PD    = 1.0;
GS.MIN_PD    = 0.8;
GS.MAX_PD_XR = 0.6; //0.6;

GS.MAX_PXRAD = 400; //512;
GS.MIN_PXRAD = 1;

GS.MIN_ALPHA    = 0.001;
GS.MIN_ALPHA_XR = 0.01;

GS.MAX_STDDEV = 2.8;

/*
GS.LOD_SPLATSCALE = 0.8; //0.5;

GS.LOD_MAX_COUNT = 5000000;

GS.LOD_MAX_COUNT_MOB = 300000;
GS.LOD_MAX_COUNT_XR  = 200000;
*/
GS.MIN_SORT_INT = 0; //10;

GS.MAX_SH = 3;

GS.CLIP     = 1.1;
GS.CLIP_XR  = 0.75; //0.8;

GS.FOV_ANG   = 110;  // 120
GS.FOV_SCALE = 0.3; // 0.4

GS.AUTOLOD_ABOVE = GS.LOD_MAX_COUNT;

GS.SS_MAX_SPLATS     = 1500000;
GS.SS_MAX_SPLATS_MOB = 800000; //600000;
GS.SS_MAX_SPLATS_XR  = 600000; //200000;
GS.SS_MIN_SPLATS     = 1000;

GS.SS_AB_LOW  = 0.7;
GS.SS_AB_HIGH = 1.1;

GS.TSET_AD_LOW  = 2.0;
GS.TSET_AD_HIGH = 0.9;

GS.XR = true;

GS.configure = ()=>{
    if (GS._bConfHW) return;

    // Use direct raycast on gs
    GS._bRaycast = false;

    GS._bAB = true;
    //GS._bAB = false;

    GS.XR = false;

    ATON.setDynamicRenderingFPS(35.0, 50.0);

    if (ATON.device.lowGPU || ATON.device.isMobile){
        //GS.LOD_MAX_COUNT = GS.LOD_MAX_COUNT_MOB;
        //GS.AUTOLOD_ABOVE = 1500000;

        GS.MIN_PXRAD  = 1; //2;
        GS.MAX_STDDEV = 2.0;

        GS.MIN_SORT_INT = 100; //200;
        GS.CLIP = 1.0;

        GS.MAX_PD = 0.75; //0.8;
        GS.MIN_PD = 0.6;

        GS.MIN_ALPHA = 0.005;

        // Foveation
        GS.FOV_ANG   *= 0.7;
        GS.FOV_SCALE *= 0.7;

        GS.MAX_SH = 1;

        GS.SS_MAX_SPLATS = GS.SS_MAX_SPLATS_MOB;
    }

    GS._bConfHW = true;
};

//Initializes the component
GS.realize = ()=>{
    if (GS._3DGSR) return; // Already realized

    GS.configure();

    GS._3DGSR = new GaussianSplatRenderer({
        renderer: ATON._renderer,

        focalAdjustment: 2,
        //blurAmount: 0.15,

        clipXY: ATON.GS.CLIP,
        //accumExtSplats: true,

        minPixelRadius: ATON.GS.MIN_PXRAD,
        maxPixelRadius: ATON.GS.MAX_PXRAD,
        
        maxStdDev: ATON.GS.MAX_STDDEV,
        minAlpha: ATON.GS.MIN_ALPHA,

        maxSh: ATON.GS.MAX_SH,

        //encodeLinear: false,

        minSortIntervalMs: GS.MIN_SORT_INT,
        //synchronousSort: true,
        //stochastic: true
    });

    GS._streamschedulers = [];
    GS._ssTotBudget = 0;

    if (!GS._bRaycast){
        //GS._3DGSR.raycast = ATON.Utils.VOID_CAST;
    }
    else {
        //ATON._bqSceneCont        = false;
        ATON._bQuerySemOcclusion = false;
    }

    ATON.setAdaptiveDensityRange( GS.MIN_PD, GS.MAX_PD );
    //ATON.toggleAdaptiveDensity(false);

    ATON.setDefaultPixelDensity( GS.MAX_PD );
    ATON.XR.setDensity(GS.MAX_PD_XR);

    GS.setupProfiler();

    GS._3DGSR.autoUpdate = true;

    ATON._rootVisible.add( GS._3DGSR );

    GS._bData = false;

    // Events
    ATON.on("XRmode",(b)=>{
        if (b) GS.onEnterXR();
        else GS.onLeaveXR();
    });

    ATON.addUpdateRoutine( GS.update );
    //ATON.addBeforeRenderRoutine( GS.update );
/*
    ATON._mainRoot.onBeforeRender = ()=>{
        if (ATON._bPresenting){

        }

        GS.updateStreamSchedulers();
        //console.log("x")
    };
*/
    // Debug
    //GS._AA = new ATON.SUI.Label(undefined,0.5).setText("..").setScale(0.9).attachToRoot();
};

// Enter XR session
GS.onEnterXR = ()=>{
    GS._3DGSR.maxStdDev = 2.0;
    GS._3DGSR.clipXY    = ATON.device.isMobile? 1.0 : GS.CLIP_XR;
    
    GS._3DGSR.minAlpha = GS.MIN_ALPHA_XR;
    GS._3DGSR.maxSh    = 1;

    //GS._3DGSR.numLodFetchers = 1;
    //GS._3DGSR.coneFov     *= 0.8;  //GS.FOV_ANG * 0.8;
    //GS._3DGSR.coneFov0    *= 0.8; //GS._3DGSR.coneFov * 0.7;
    //GS._3DGSR.coneFoveate *= 0.8; //GS.FOV_SCALE * 0.8;

    //GS._3DGSR.lodSplatScale = GS.LOD_SPLATSCALE*0.5;
    //GS._3DGSR.lodSplatCount = GS.LOD_MAX_COUNT_XR;

    //GS._3DGSR.autoUpdate = false;
    GS._3DGSR.autoUpdate = true;

    GS._3DGSR.minSortIntervalMs = GS.MIN_SORT_INT * 10.0;

    GS.updateStreamSchedulersBudgets(GS.SS_MAX_SPLATS_XR * 0.5);
};

// Leave XR session
GS.onLeaveXR = ()=>{
    GS._3DGSR.maxStdDev = GS.MAX_STDDEV;
    GS._3DGSR.clipXY    = GS.CLIP;

    GS._3DGSR.minAlpha = GS.MIN_ALPHA;
    GS._3DGSR.maxSh    = ATON.GS.MAX_SH;

    //GS._3DGSR.coneFov     *= 1.25;
    //GS._3DGSR.coneFov0    *= 1.25;
    //GS._3DGSR.coneFoveate *= 1.25;

    //GS._3DGSR.lodSplatScale = GS.LOD_SPLATSCALE;
    //GS._3DGSR.lodSplatCount = GS.LOD_MAX_COUNT;

    GS._3DGSR.autoUpdate = true;

    GS._3DGSR.minSortIntervalMs = GS.MIN_SORT_INT;

    GS.updateStreamSchedulersBudgets(GS.SS_MAX_SPLATS * 0.5);
};

GS.getNumActiveSplats = ()=>{
    return GS._3DGSR.activeSplats;
};

/*
GS.realize_SPARK = ()=>{
    if (GS._3DGSR) return; // Already realized

    GS.configure();

    // Auto-generate LODs above certain threshold
    GS._bAutoLOD = true;

    // Use direct raycast on gs
    GS._bRaycast = false;

    GS._3DGSR = new SPARK.SparkRenderer({
        renderer: ATON._renderer,

        //pagedExtSplats: true, // poor perf.
        //accumExtSplats: true, // poor perf.
        pagedExtSplats: false,
        accumExtSplats: false,

        //enable2DGS: true,
        
        //target: { width, height, doubleBuffer: true },
        //originDistance: 1.0
        //premultipliedAlpha: false
    });

    //if (ATON.FX.composer) GS._3DGSR.encodeLinear = true; // Color mgmt

    if (!GS._bRaycast) GS._3DGSR.raycast = ATON.Utils.VOID_CAST;
    else {
        ATON._bqSceneCont        = false;
        ATON._bQuerySemOcclusion = false;
    }

    GS._3DGSR.coneFov       = GS.FOV_ANG;
    GS._3DGSR.coneFov0      = GS._3DGSR.coneFov * 0.8;
    GS._3DGSR.coneFoveate   = GS.FOV_SCALE;
    //GS._3DGSR.behindFoveate = 0.1;

    //GS._3DGSR.sortRadial = false;
    //GS._3DGSR.depthTest = false;
    //GS._3DGSR.transparent = false;

    GS._3DGSR.lodSplatCount = GS.LOD_MAX_COUNT;
    //GS._3DGSR.lodSplatScale = GS.LOD_SPLATSCALE;
    
    GS._3DGSR.numLodFetchers = 3;

    GS._3DGSR.enableLod = true;

    GS._bMotion = false;

    GS._3DGSR.minSortIntervalMs = GS.MIN_SORT_INT;
 
    ATON._rootVisible.add( GS._3DGSR );
    //ATON.Nav._camera.add( GS._3DGSR );

    GS._3DGSR.clipXY = GS.CLIP;
    GS._3DGSR.focalAdjustment = 2.0;
    //GS._3DGSR.preBlurAmount = 0.3;
    
    GS._3DGSR.minAlpha = GS.MIN_ALPHA;
    //GS._3DGSR.blurAmount = 0.3;

    GS._3DGSR.maxStdDev = GS.MAX_STDDEV;
    
    GS._3DGSR.maxPixelRadius = GS.MAX_PXRAD;
    GS._3DGSR.minPixelRadius = GS.MIN_PXRAD;

    //GS._3DGSR.focalAdjustment = 2.0;
    //GS._3DGSR.enable2DGS = true;
    //GS._3DGSR.falloff = 0.0;
    
    //GS._3DGSR.defaultView.stochastic = true;

    GS.updInt = GS.MIN_SORT_INT;

    ATON.setAdaptiveDensityRange( 0.5, GS.MAX_PD );
    ATON.setDefaultPixelDensity( GS.MAX_PD );

    GS.setupProfiler();

    ATON.XR.setDensity(GS.MAX_PD_XR);

    GS._3DGSR.autoUpdate = true;

    // Events
    ATON.on("XRmode",(b)=>{
        if (b){
            GS._3DGSR.maxStdDev = 2.0;
            GS._3DGSR.numLodFetchers = 1;
            GS._3DGSR.clipXY    = GS.CLIP_XR;

            GS._3DGSR.coneFov     *= 0.8;  //GS.FOV_ANG * 0.8;
            GS._3DGSR.coneFov0    *= 0.8; //GS._3DGSR.coneFov * 0.7;
            GS._3DGSR.coneFoveate *= 0.8; //GS.FOV_SCALE * 0.8;

            //GS._3DGSR.lodSplatScale = GS.LOD_SPLATSCALE*0.5;
            GS._3DGSR.lodSplatCount = GS.LOD_MAX_COUNT_XR;

            GS._3DGSR.autoUpdate = false;
        }
        else {
            GS._3DGSR.maxStdDev = GS.MAX_STDDEV;
            GS._3DGSR.clipXY    = GS.CLIP;

            GS._3DGSR.coneFov     *= 1.25;
            GS._3DGSR.coneFov0    *= 1.25;
            GS._3DGSR.coneFoveate *= 1.25;

            //GS._3DGSR.lodSplatScale = GS.LOD_SPLATSCALE;
            GS._3DGSR.lodSplatCount = GS.LOD_MAX_COUNT;

            GS._3DGSR.autoUpdate = true;
        }
    });

    ATON.addUpdateRoutine( GS.update );
};
*/

GS.isRealized = ()=>{
    if (GS._3DGSR) return true;
    else return false;
}

GS.createStreamScheduler = (url)=>{

    let startingSB = GS.SS_MAX_SPLATS * 0.5;

    // Radiance
    if (url.endsWith(".rad")){
        let streamSched =  new RadStreamScheduler({
            splatBudget: startingSB,
            maxConcurrentLoads: 2, //4,
            fadeDurationMs: 300, // Smooth LOD transitions (default).
            lodBehindPenalty: 1, // 5
        });

        streamSched.group.quaternion.set(1, 0, 0, 0);

        streamSched.setCamera(ATON.Nav._camera);
        streamSched.setResolutionFromRenderer(ATON.Nav._camera, ATON._renderer); // CSS pixels; again after resizing.

        return streamSched;
    }

    // Streaming SOG
    if (url.endsWith("lod-meta.json")){
        let streamSched =  new SogStreamScheduler({
            splatBudget: startingSB,
            maxSh: GS.MAX_SH,
            maxConcurrentLoads: 2, //4,
            fadeDurationMs: 300, // Smooth LOD transitions (default).
            lodBehindPenalty: 1, //1,
            lodMultiplier: 3,
            lodBaseDistance: 5,
            //lodDistanceShrink: 0,
        });

        streamSched.group.quaternion.set(1, 0, 0, 0);

        streamSched.setCamera(ATON.Nav._camera);

        return streamSched;
    }

    // LCC2 (Lixel CyberColor 2.0) by XGRIDS
    if (url.endsWith(".lcc2")){
        let streamSched =  new Lcc2StreamScheduler({
            splatBudget: startingSB,
            fadeDurationMs: 300, // Smooth LOD transitions (default).
            lodBehindPenalty: 1,
            //lodMultiplier: 2,
        });

        streamSched.group.quaternion.set(1, 0, 0, 0);

        streamSched.setCamera(ATON.Nav._camera);

        return streamSched;
    }

    return undefined;
};

GS.load = (url, N, onComplete)=>{
    // If not there, realize dedicated 3DGS renderer
    ATON.GS.realize();

    ATON._assetReqNew(url);
    N.noLP = true;

    let streamSched = GS.createStreamScheduler(url);

    if (streamSched){
        N.add( streamSched.group );

        streamSched.addSource({ url: url });
        //streamSched.addSource({ url: url }).then(()=>{
            GS._bData = true;

            streamSched.firstRenderable.then(()=>{
                ATON._assetReqComplete(url);
                ATON.GS.visitor(N);

                //GS.updateCamera(ATON.Nav._camera);
            })
        //});

        GS._streamschedulers.push(streamSched);

        GS.updateStreamSchedulersBudgets(GS.SS_MAX_SPLATS * 0.5);

        return;
    }

    new SplatMesh({
        url: url,
        raycastable: GS._bRaycast,

        onLoad: (data)=>{
            data.quaternion.set(1, 0, 0, 0);
            //data.rotation.set(Math.PI,0,0);

            N.add( data );

            //if (!GS._bRaycast) data.traverse(o => { o.raycast = ATON.Utils.VOID_CAST; });

            //data.opacity = 0.1;          

            ATON._assetReqComplete(url);
            ATON.GS.visitor(N);

            GS._bData = true;

            if (onComplete) onComplete();
        }
    });
};

GS.visitor = (N)=>{
    if (!N) return;

    N.traverse((o)=>{
        if (o.material){
            o.material.clippingPlanes   = ATON._clipPlanes;
            o.material.clipIntersection = false;
        }
    });

    // Picking
    if (!GS._bRaycast){
        N.disablePicking();
        N.traverse(o => { o.raycast = ATON.Utils.VOID_CAST; });
    }
    else {
        if (N.bPickable) N.enablePicking();
        ATON._bqScene = true;
    }
};


// Profiler
GS.setupProfiler = ()=>{
    //return;

    ATON.on("RequestLowerRender", ()=>{
        if (!GS._bData) return;
        if (!GS._bAB) return;

        GS.applyStreamSchedulersBudgetMultiplier(GS.SS_AB_LOW); // 0.5
        
        if (ATON.XR._bPresenting) return;

        //if (GS._3DGSR.minPixelRadius < 3) GS._3DGSR.minPixelRadius++;
        //if (GS._3DGSR.minAlpha < 0.1) GS._3DGSR.minAlpha += 0.01;

        ///if (GS.updInt < 1000) GS.updInt += 200;
        //if (GS._3DGSR.minSortIntervalMs < 1000) GS._3DGSR.minSortIntervalMs += 200;
        //console.log(GS._3DGSR.minSortIntervalMs)

        //console.log("GS lower perf");
    });

    ATON.on("RequestHigherRender", ()=>{
        if (!GS._bData) return;
        if (!GS._bAB) return;

        GS.applyStreamSchedulersBudgetMultiplier(GS.SS_AB_HIGH); // 1.2
        
        if (ATON.XR._bPresenting) return;

        //if (GS._3DGSR.minPixelRadius > GS.MIN_PXRAD) GS._3DGSR.minPixelRadius--;
        //if (GS._3DGSR.minAlpha > GS.MIN_ALPHA) GS._3DGSR.minAlpha -= 0.01;

        //GS.updInt -= 200;
        //GS.updInt = Math.max(GS.updInt, GS.MIN_SORT_INT);

        //if (GS._3DGSR.minSortIntervalMs > GS.MIN_SORT_INT) GS._3DGSR.minSortIntervalMs -= 200;
        //console.log(GS._3DGSR.minSortIntervalMs)

        //console.log("GS higher perf");
    });
};

GS.detectTilesetExtension = (data)=>{
    if (!data.extensions) return false;
    if (!data.extensions["3DTILES_content_gltf"]) return false;

    if (!data.extensions["3DTILES_content_gltf"].extensionsRequired) return false; 
    if (!data.extensions["3DTILES_content_gltf"].extensionsRequired.includes("KHR_gaussian_splatting")) return false;

    return true;
};

// Stream Schedulers
// RAD, SSOG
GS.updateStreamSchedulers = ()=>{
    for (let i in GS._streamschedulers){
        GS._streamschedulers[i].update();
    }
};

GS.toggleSchedulersRefinement = (b)=>{
    for (let i in GS._streamschedulers){
        GS._streamschedulers[i].refinementStopped = !b;
    }
}

GS.updateStreamSchedulersBudgets = (nsplats)=>{
    let num = GS._streamschedulers.length;
    if (num < 1) return;

    for (let i=0; i<num; i++){
        GS._streamschedulers[i].splatBudget = parseInt( nsplats / num );
    }
};

GS.applyStreamSchedulersBudgetMultiplier = (mul)=>{
    //const minBudget = GS.SS_MIN_SPLATS;
    //const maxBudget = GS.SS_MAX_SPLATS; //3000000; // 4000000

    let numSS = GS._streamschedulers.length;
    if (numSS < 1) return;

    GS._ssTotBudget = 0;

    let minBudget = GS.SS_MIN_SPLATS / numSS;
    let maxBudget = GS.SS_MAX_SPLATS / numSS;

    //maxBudget *= 1.5;

    for (let i=0; i<numSS; i++){
        let spb = GS._streamschedulers[i].splatBudget;

        GS._streamschedulers[i].splatBudget = parseInt(spb * mul);

        if (GS._streamschedulers[i].splatBudget < minBudget) GS._streamschedulers[i].splatBudget = minBudget;
        if (GS._streamschedulers[i].splatBudget > maxBudget) GS._streamschedulers[i].splatBudget = maxBudget;

        GS._ssTotBudget += GS._streamschedulers[i].splatBudget;
    }

    //console.log(GS._ssTotBudget)
}


GS.updateCamera = (cam)=>{
    if (!cam) return;

    for (let i in GS._streamschedulers){
        let ssc = GS._streamschedulers[i];

        // remove previous cameras
        for (let c=0; c < ssc.cameras.length; c++) ssc.deleteCamera( ssc.cameras[c] );

        ssc.setCamera(cam);

        if (ssc.setResolution) ssc.setResolution(cam, 1024,1024);

        //if (!ATON.XR._bPresenting && ssc.setResolutionFromRenderer) ssc.setResolutionFromRenderer(cam, ATON._renderer);
        //if (!ATON.XR._bPresenting && ssc.setResolution) ssc.setResolution(cam, 600,600);
    }
};


GS.update = ()=>{
    if (!GS._bData) return;

    let bMotion = ATON.Nav.motionDetected();

/*
    let dPos = ATON.Nav._dPos;
    let dOri = ATON.Nav._dOri;

    if (dOri > ATON.Nav.MOTION_THRES_ORI || dPos > 0.1){
        GS._3DGSR.minSortIntervalMs = GS.MIN_SORT_INT * 100;
        console.log("m")
    }
    else {
        GS._3DGSR.minSortIntervalMs = GS.MIN_SORT_INT;
    }
*/

    if (GS._AA){
        GS._AA.setPosition(ATON.Nav.getCurrentEyeLocation());
        GS._AA.position.x += ATON.Nav._vDir.x;
        GS._AA.position.y += ATON.Nav._vDir.y;
        GS._AA.position.z += ATON.Nav._vDir.z;
        
        let str = "";
        if (GS._ssTotBudget>0) str += "TOT: " + String( parseInt(GS._ssTotBudget * 0.001)) + "K - ";
        str += String(parseInt(GS._3DGSR.activeSplats * 0.001))+"K";
        str += " - fps: " + ATON._fps;
        GS._AA.setText(str);

        GS._AA.orientToCamera();
    }
    
    // XR session
    if (ATON.XR._bPresenting){
        if (bMotion){
            //GS._3DGSR.autoUpdate = false;
            //GS._3DGSR.enableLod = false;

            //GS._3DGSR.stochastic = true;
            GS._3DGSR.minPixelRadius = ATON.GS.MIN_PXRAD * 2;
            //GS._3DGSR.maxPixelRadius = ATON.GS.MAX_PXRAD * 0.5;
            //GS._3DGSR.minAlpha = GS.MIN_ALPHA_XR * 2;

            //GS._3DGSR.minSortIntervalMs = GS.MIN_SORT_INT;
            //GS._3DGSR.maxStdDev = 1.0;
            ///GS._3DGSR.clipXY = GS.CLIP * 0.5;
        }
        else {
            //GS._3DGSR.autoUpdate = true;
            //if (GS._bMotion) GS._3DGSR.autoUpdate = true;
            //else GS._3DGSR.autoUpdate = false;
            
            //GS._3DGSR.enableLod = true;

            //GS._3DGSR.stochastic = false;
            GS._3DGSR.minPixelRadius = ATON.GS.MIN_PXRAD;
            //GS._3DGSR.maxPixelRadius = ATON.GS.MAX_PXRAD;
            //GS._3DGSR.minAlpha = GS.MIN_ALPHA_XR;

            //GS._3DGSR.minSortIntervalMs = GS.MIN_SORT_INT * 5;
            //GS._3DGSR.maxStdDev = GS.MAX_STDDEV;
            ///GS._3DGSR.clipXY = GS.CLIP;
        }

        GS.updateStreamSchedulers();

        GS._bMotion = ATON.Nav.motionDetected();
        return;
    }


    // Mobile / low-prof
    if (ATON.device.isMobile || ATON.device.lowGPU){
        //if (ATON.Nav.motionDetected()) GS._3DGSR.lodSplatScale = GS.LOD_SPLATSCALE * 0.5;
        //else GS._3DGSR.lodSplatScale = GS.LOD_SPLATSCALE;

        if (bMotion /*|| ATON.Nav._bInteracting*/){
            //GS._3DGSR.autoUpdate = false;

            //GS._3DGSR.enableDriveLod = false;
            //GS._3DGSR.lodSplatScale = GS.LOD_SPLATSCALE * 0.5;
            
            //GS._3DGSR.minPixelRadius = ATON.GS.MIN_PXRAD * 2;
            GS._3DGSR.minAlpha = GS.MIN_ALPHA * 2;
            //GS._3DGSR.stochastic = true;

            //GS.toggleSchedulersRefinement(false);
            //if (GS._3DGSR.maxStdDev>1.0) GS._3DGSR.maxStdDev *= 0.99;
        }
        else {
            //if (GS._bMotion) GS._3DGSR.autoUpdate = true;
            //else GS._3DGSR.autoUpdate = false;

            //GS._3DGSR.enableDriveLod = true;
            //GS._3DGSR.lodSplatScale = GS.LOD_SPLATSCALE;
    
            //GS._3DGSR.minPixelRadius = ATON.GS.MIN_PXRAD;
            GS._3DGSR.minAlpha = GS.MIN_ALPHA;
            //GS._3DGSR.stochastic = false;
            //GS.updateStreamSchedulers();

            //GS.toggleSchedulersRefinement(true);
            //if (GS._3DGSR.maxStdDev<GS.MAX_STDDEV) GS._3DGSR.maxStdDev *= 1.05;
        }

        GS.updateStreamSchedulers();

        GS._bMotion = ATON.Nav.motionDetected();
        return;
    }

    // Desktop
    //GS._3DGSR.autoUpdate = true;
    GS.updateStreamSchedulers();

    if (bMotion){
        //GS._3DGSR.enableDriveLod = false;
        //GS._3DGSR.stochastic = true;

        //GS._3DGSR.minPixelRadius = ATON.GS.MIN_PXRAD * 2;
        //GS._3DGSR.minAlpha = GS.MIN_ALPHA * 3;
        //GS._3DGSR.maxPixelRadius = 10;
        //GS._3DGSR.minSortIntervalMs = GS.MIN_SORT_INT;
        
        //GS.toggleSchedulersRefinement(false);
        //if (GS._3DGSR.maxStdDev>1.0) GS._3DGSR.maxStdDev *= 0.99;
        
    }
    else {
        //GS._3DGSR.enableDriveLod = true;
        //GS._3DGSR.stochastic = false;

        //GS._3DGSR.minPixelRadius = ATON.GS.MIN_PXRAD;
        //GS._3DGSR.minAlpha = GS.MIN_ALPHA;
        //GS._3DGSR.maxPixelRadius = ATON.GS.MAX_PXRAD;
        //GS.updateStreamSchedulers();
        //GS._3DGSR.minSortIntervalMs = GS.MIN_SORT_INT * 100;
        
        //GS.toggleSchedulersRefinement(true);
        //if (GS._3DGSR.maxStdDev<GS.MAX_STDDEV) GS._3DGSR.maxStdDev *= 1.01;
    }

    GS._bMotion = ATON.Nav.motionDetected();

};


export default GS;