/*
    ATON spatial UI

    author: bruno.fanini_AT_gmail.com

===========================================================*/
import Button from "./ATON.sui.button.js";
import Label from "./ATON.sui.label.js";
import MediaPanel from "./ATON.sui.mediapanel.js";
//import WebView from "./ATON.sui.webview.js";

/**
ATON Spatial UI
@namespace SUI
*/
let SUI = {};

SUI.STD_BTN_SIZE = 0.1;
SUI.STD_SELECTOR_TICKNESS = 1.05;

SUI.Button     = Button;
SUI.Label      = Label;
SUI.MediaPanel = MediaPanel;
//SUI.WebView    = WebView;



//Initializes Spatial UI module
SUI.init = ()=>{
    SUI.initSelector();

    SUI.fpTeleport = ATON.createUINode();
    let gTeleport = new THREE.CylinderGeometry(0.4,0.4, 0.9, 32,1, true);
    //let gTeleport = new THREE.CylinderGeometry(0.4,0.4, 0.9, 32,1, true);

    let mTeleport = new THREE.Mesh( gTeleport, ATON.MatHub.getMaterial("teleportLoc") );
    mTeleport.renderOrder = ATON.RO_SUI;
    SUI.fpTeleport.add( mTeleport );
    SUI.fpTeleport.disablePicking();
    SUI.fpTeleport.visible = false;
    ATON._rootUI.add(SUI.fpTeleport);

    // Sem-shapes icons
    //SUI.enableSemIcons();

    // Main Font
    if (!SUI.PATH_FONT_JSON) SUI.PATH_FONT_JSON = ATON.PATH_RES+"fonts/custom-msdf.json"
    if (!SUI.PATH_FONT_TEX)  SUI.PATH_FONT_TEX  = ATON.PATH_RES+"fonts/custom.png"
/*
    ThreeMeshUI.FontLibrary.addFont("mainFont", 
        SUI.PATH_FONT_JSON, 
        new THREE.TextureLoader().load(SUI.PATH_FONT_TEX)
    );
*/
    // Measurements
    SUI.gMeasures = ATON.createUINode();
    SUI._prevMPoint = undefined;
    SUI._measLabels = [];
    ATON._rootUI.add(SUI.gMeasures);

    // runtime measurement-line indicator
    let mLine = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);
    SUI._measLine = new THREE.Line( mLine, ATON.MatHub.getMaterial("measurement"));
    SUI._measLine.renderOrder = ATON.RO_SUI;
    SUI._measLine.visible = false;
    ATON._rootUI.add(SUI._measLine);

    // Sem convex-shapes edit points 
    SUI.gPoints = ATON.createUINode();
    ATON._rootUI.add(SUI.gPoints);

    // Loc-Nodes
    SUI.gLocNodes = ATON.createUINode();
    ATON._rootUI.add(SUI.gLocNodes);

    SUI.buildInfoNode();
    SUI.bShowInfo = true;

    // InfoNode scale
    //SUI._labelScale   = ATON.Utils.isMobile()? 50.0 : 60.0; //note: inverse. Orginally 1.2 : 1.0;
    SUI._labelScale   = ATON.Utils.isMobile()? 80.0 : 90.0; //note: inverse. Orginally 1.2 : 1.0;
    SUI._labelScaleVR = 2.0;

/*
    ATON.on("SemanticNodeHover", (semid)=>{
        SUI.setInfoNodeText(semid);
        if (SUI.gSemIcons) SUI.gSemIcons.hide();
    });
    ATON.on("SemanticNodeLeave", (semid)=>{
        if (SUI.gSemIcons) SUI.gSemIcons.show();
    });

    ATON.on("SemanticMaskHover", semid => {
        SUI.setInfoNodeText(semid);
    });
    ATON.on("SemanticMaskLeave", semid => {
    });
*/
    //SUI.setSemIconsOpacity(0.5);

/*
    ATON.on("UINodeHover", (uiid)=>{
        console.log("Hover UI node: "+uiid);
    });
    ATON.on("UINodeLeave", (uiid)=>{
        console.log("Leave UI node: "+uiid);
    });
*/

    SUI.sprites = {};

    SUI._sync = 0;
};

SUI.visitor = (N, bAlpha)=>{
    if (!N) N = ATON.getRootUI();

    N.traverse((o)=>{
        if (o.isMesh) o.renderOrder = ATON.RO_SUI;
        if (bAlpha && o.material){
            o.material.transparent = true;
            o.material.depthWrite = false;
        }
    });
};

// Sprites
SUI.getOrCreateSpritePointEdit = ()=>{
    if (SUI.sprites.pointEdit) return SUI.sprites.pointEdit;

    SUI.sprites.pointEdit = new THREE.SpriteMaterial({ 
        map: new THREE.TextureLoader().load( ATON.PATH_RES+"sui-point.png" ), 
        color: ATON.MatHub.colors.orange,
        transparent: true,
        opacity: 1.0,
        //depthWrite: false, 
        depthTest: false
    });

    return SUI.sprites.pointEdit;
};

SUI.getOrCreateSpriteSemIcon = ()=>{
    if (SUI.sprites.semIcon) return SUI.sprites.semIcon;

    SUI.sprites.semIcon = new THREE.SpriteMaterial({ 
        map: new THREE.TextureLoader().load( ATON.PATH_RES+"sui-sem.png" ), 
        //color: ATON.MatHub.colors.sem, // multiply
        transparent: true,
        opacity: 1.0,
        depthWrite: false, 
        depthTest: false
    });

    //SUI.sprites.semIcon.sizeAttenuation = false;

    return SUI.sprites.semIcon;
};

SUI.getOrCreateSpriteLP = ()=>{
    if (SUI.sprites.lp) return SUI.sprites.lp;

    SUI.sprites.lp = new THREE.SpriteMaterial({ 
        map: new THREE.TextureLoader().load( ATON.PATH_RES+"sui-lp.png" ), 
        //color: ATON.MatHub.colors.sem, // multiply
        transparent: true,
        opacity: 1.0,
        depthWrite: false, 
        //depthTest: false
    });

    SUI.sprites.lp.sizeAttenuation = false;

    return SUI.sprites.lp;
};

SUI.getOrCreateSpriteWalk = ()=>{
    if (SUI.sprites.walk) return SUI.sprites.walk;

    SUI.sprites.walk = new THREE.SpriteMaterial({ 
        map: new THREE.TextureLoader().load( ATON.PATH_RES+"sui-walk.png" ), 
        transparent: true,
        opacity: 1.0,
        depthWrite: false, 
        //depthTest: false
        //depthFunc: THREE.GreaterDepth
    });

    //SUI.sprites.walk.sizeAttenuation = false;

    return SUI.sprites.walk;
};


// Realize main selector
SUI.initSelector = ()=>{
    SUI.mainSelector = ATON.createUINode();
    SUI._mSelectorSphere = new THREE.Mesh( ATON.Utils.geomUnitSphere, ATON.MatHub.getMaterial("selector") );
    SUI._mSelectorSphere.renderOrder = ATON.RO_SUI;
/*
    let mSelBorder = new THREE.Mesh( ATON.Utils.geomUnitSphere, ATON.MatHub.getMaterial("outline"));
    mSelBorder.scale.set(SUI.STD_SELECTOR_TICKNESS, SUI.STD_SELECTOR_TICKNESS, SUI.STD_SELECTOR_TICKNESS);
    mSelBorder.renderOrder = 100;
    SUI.mainSelector.add( mSelBorder );
*/
    SUI.mainSelector.add( SUI._mSelectorSphere );
    SUI.mainSelector.disablePicking();

    SUI.setSelectorRadius(0.05);
    SUI.mainSelector.visible = false;
    ATON._rootUI.add(SUI.mainSelector);

    SUI._selOffset = new THREE.Vector3();

    SUI._selRange = [0.01, 50.0]; // 3D Selector ranges

    SUI._bShowSelector = true;
};

SUI.getSelectorRange = ()=>{
    return SUI._selRange;
};

// note: before adding LPs
SUI.enableLPIcons = ()=>{
    SUI.gLPIcons = ATON.createUINode();
    SUI.gLPIcons.disablePicking();
    ATON._rootUI.add(SUI.gLPIcons);
};


SUI.enableSemIcons = ()=>{
    SUI.gSemIcons = ATON.createUINode();
    SUI.gSemIcons.disablePicking();
    ATON._rootUI.add(SUI.gSemIcons);
};

/**
Show or hide selector
@param {boolean} b
*/
SUI.showSelector = (b)=>{
    SUI._bShowSelector = b;
    SUI.mainSelector.visible = b;
};

/**
Set selector radius
@param {number} r - the radius
*/
SUI.setSelectorRadius = (r)=>{
    SUI._selectorRad = r;
    SUI.mainSelector.scale.set(r,r,r);
    //console.log(r);
};

/**
Set selector offset
@param {number} dx
@param {number} dy
@param {number} dz
*/
SUI.setSelectorOffset = (dx,dy,dz)=>{
    if (dx !== undefined){
        SUI._selOffset.x = dx;
    }
    if (dy !== undefined){
        SUI._selOffset.y = dy;
    }
    if (dz !== undefined){
        SUI._selOffset.z = dz;
    }

    let p = ATON.getSceneQueriedPoint();
    if (p === undefined) return;

    SUI.mainSelector.position.x = p.x + SUI._selOffset.x;
    SUI.mainSelector.position.y = p.y + SUI._selOffset.y;
    SUI.mainSelector.position.z = p.z + SUI._selOffset.z;
}

/**
Get selector current radius
@returns {number}
*/
SUI.getSelectorRadius = ()=>{
    //return SUI.mainSelector.scale.x;
    return SUI._selectorRad;
};

/**
Get selector current location
@returns {THREE.Vector3}
*/
SUI.getSelectorLocation = ()=>{
    return SUI.mainSelector.position;
};

/**
Set selector 3D model
@param {string} path - the model path (usually gltf or glb)
@param {boolean} bUseStdMat - (optional) overwrites 3D model materials with standard selector material 
*/
SUI.setSelectorModel = (path, bUseStdMat)=>{
    if (path === undefined) return;

    SUI.mainSelector.removeChildren();

    SUI.mainSelector.load(path).disablePicking();
    if (bUseStdMat) SUI.mainSelector.setMaterial( ATON.MatHub.getMaterial("selector") );
};

/**
Set selector color
@param {THREE.Color} color - color
@param {number} opacity - (optional) opacity 
*/
SUI.setSelectorColor = (color, opacity)=>{
    let matSel = ATON.MatHub.materials.selector;

    //ATON.MatHub.materials.selector.color = color;
    //if (opacity !== undefined) ATON.MatHub.materials.selector.opacity = opacity;

    matSel.uniforms.tint.value = color;
    if (opacity !== undefined) matSel.uniforms.opacity.value = opacity;
};

// Sem-shape icons
SUI.addSemIcon = (semid, meshape)=>{
    if (SUI.gSemIcons === undefined) return;

    let bb = new THREE.Box3().setFromObject( meshape );
    let bs = new THREE.Sphere();
    bb.getBoundingSphere(bs);

    // icon sprite
    let semicon = new THREE.Sprite( SUI.getOrCreateSpriteSemIcon() );
    semicon.renderOrder = ATON.RO_SUI;
    semicon.position.copy(bs.center);

    //let ss = 0.06; // 0.035; //bs.radius * 0.3;
    let ss = 0.8;
    semicon.scale.set(ss,ss,1.0);
    semicon.name = semid;

    SUI.gSemIcons.add(semicon);
};

SUI.addLPIcon = (LP)=>{
    if (SUI.gLPIcons === undefined) return;

    let rn = LP._near;
    let isize = 0.1; //rn * 0.3;

    let lpicon = new THREE.Sprite( SUI.getOrCreateSpriteLP() );
    lpicon.renderOrder = ATON.RO_SUI;
    lpicon.position.copy(LP.pos);
    lpicon.scale.set(isize,isize,isize);

    let s = new THREE.Mesh( ATON.Utils.geomUnitSphere, ATON.MatHub.materials.lp );
    s.renderOrder = ATON.RO_SUI;
    s.scale.set(rn,rn,rn);
    s.position.copy(LP.pos);

    SUI.gLPIcons.add( lpicon );
    SUI.gLPIcons.add( s );
};

SUI.setSemIconsOpacity = (f)=>{
    if (f === undefined) ATON.MatHub.spriteSemIcon.opacity = 1.0;
    else ATON.MatHub.spriteSemIcon.opacity = f;
};


SUI.buildInfoNode = ()=>{
    SUI.infoNode = ATON.createUINode();
    SUI.infoNode.attachToRoot();

    SUI.infoContainer = new ThreeMeshUI.Block({
        width: 0.2,
        height: 0.05, //0.07,
        padding: 0.01,
        borderRadius: 0.02,
        backgroundColor: ATON.MatHub.colors.black, //darksem,
        backgroundOpacity: 0.4,

        fontFamily: SUI.PATH_FONT_JSON,
        fontTexture: SUI.PATH_FONT_TEX,
        //fontFamily: "mainFont",
        //fontTexture: "mainFont",

        justifyContent: 'center', // could be 'center' or 'left'
        textAlign: 'center',
    });

    SUI.infoContainer.position.y = 0.03; // vertical offset
    SUI.infoNode.add(SUI.infoContainer);

    SUI.infoNodeText = new ThreeMeshUI.Text({ 
        content: "Info",
        fontSize: 0.02,
        fontColor: ATON.MatHub.colors.white
    });

    SUI.infoContainer.add(SUI.infoNodeText);
    //SUI.infoNode.scale.set(0.07,0.07,0.07);

    ThreeMeshUI.update();
};

/**
Get main UI Info Node
@returns {Node}
*/
SUI.getInfoNode = ()=>{
    return SUI.infoNode;
};

/**
Set text for main info node
@param {string} txt - the text
*/
SUI.setInfoNodeText = (txt)=>{
    if (!SUI.bShowInfo) return;
    SUI.infoNodeText.set({ content: txt });
    
    ThreeMeshUI.update();  
};

/**
Create a SpatialUI toolbar from a list of SUI buttons
This can be arranged anywhere in the scene or attached to other UI nodes
@param {array} buttonlist - a list (array) of SUI buttons
@param {THREE.Color} color - (optional) base color for the toolbar
@returns {Node}
*/
SUI.createToolbar = (buttonlist, color, opacity, marginf=1.1)=>{
    let T = ATON.createUINode();

    let num = buttonlist.length;
    let padding = SUI.STD_BTN_SIZE * 0.3;
    //let marginf = margin;

    let cont = new ThreeMeshUI.Block({
        width: (SUI.STD_BTN_SIZE * num * marginf) + padding,
        height: SUI.STD_BTN_SIZE + padding,
        padding: 0.01,
        borderRadius: 0.02,
        backgroundColor: color? color : ATON.MatHub.colors.black,
        backgroundOpacity: (opacity!==undefined)? opacity : 0.3,

        fontFamily: SUI.PATH_FONT_JSON,
        fontTexture: SUI.PATH_FONT_TEX,

        justifyContent: 'center', // could be 'center' or 'left'
        textAlign: 'center',
        contentDirection: 'row-reverse'
    });
    //cont.position.set(0,0,0);

    let m = (num*0.5) * SUI.STD_BTN_SIZE * marginf;
    m -= (SUI.STD_BTN_SIZE*0.5);

    for (let i=0; i<num; i++){
        let button = buttonlist[i];
        if (button){

            button.position.set(
                (i * SUI.STD_BTN_SIZE * marginf) - m, // *marginf
                0.0,
                0.005
            );

            cont.add(button);
        }
    }

    T.add(cont);
    //T.traverse((o)=>{ if (o.material) o.material.depthWrite = false; });

    ThreeMeshUI.update();
    return T;
};


/**
Create a UI Node with a textured panel from URL
This can be arranged anywhere in the scene or attached to other UI nodes
@param {string} suid - The SUI Node ID (e.g.: "myPanel")
@param {string} url - URL to image
@param {number} w - (Optional) width
@param {number} h - (Optional) height
@returns {Node}
*/
SUI.buildPanelNode = (suid, url, w,h)=>{
    if (w === undefined) w = 1.0;
    if (h === undefined) h = 1.0;

    let suiNode = ATON.createUINode(suid);

    let pmesh = new THREE.Mesh(
        new THREE.PlaneGeometry( w, h, 2 ), 
        ATON.MatHub.materials.fullyTransparent
    );
    
    pmesh.renderOrder = ATON.RO_SUI;
    suiNode.add( pmesh );

    if (url !== undefined){
        ATON.Utils.textureLoader.load(url, (texture) => {
            pmesh.material = new THREE.MeshStandardMaterial({
                map: texture,
                transparent: true,
                depthWrite: false,
                side: THREE.DoubleSide
            });
        });
    }

    return suiNode;
};

/**
Create a 3D layout, starting from a list (array) of SUI elements and a layout function.
@param {string} parent - The parent SUI node (group) holding all nodes to be arranged
@param {function} layoutfunction - the layout function, taking a SUI node and list index as arguments. It is used to transform each SUI node (location, rotation and scale) depending on some custom logic
@returns {Node}
*/
SUI.createLayout = (parent, layoutfunction)=>{

    let numChildren = parent.children.length;

    for (let i=0; i<numChildren; i++){
        let N = parent.children[i];

        // Apply layout function
        layoutfunction(N,i);
    }

    ThreeMeshUI.update();
    return parent;
};


// Measurements
SUI.addMeasurementPoint = (P)=>{
    if (P === undefined) return undefined;

    let s = 0.01;
    let linetick = 0.001;
/*
    let M = new THREE.Mesh( ATON.Utils.geomUnitSphere, ATON.MatHub.getMaterial("measurement"));
    M.position.copy(P);
    M.scale.set(s,s,s);
    SUI.gMeasures.add(M);
*/

    let A = undefined;

    // First point
    if (SUI._prevMPoint === undefined){
        SUI._prevMPoint = P;
        
        let mlArr = SUI._measLine.geometry.attributes.position.array;
        mlArr[0] = P.x;
        mlArr[1] = P.y;
        mlArr[2] = P.z;
        //mlArr[3] = P.x;
        //mlArr[4] = P.y;
        //mlArr[5] = P.z;

        //SUI._measLine.geometry.attributes.position.needsUpdate = true;
/*
        A = new THREE.Mesh( ATON.Utils.geomUnitCube, ATON.MatHub.getMaterial("measurement"));
        A.renderOrder = ATON.RO_SUI;
        A.position.copy(SUI._prevMPoint);
        A.scale.set(s,s,s);
        SUI.gMeasures.add(A);
*/
        //SUI._measLine.visible = true;
        return undefined;
    }

    SUI._measLine.visible = false;

    // Second point
    let d = SUI._prevMPoint.distanceTo(P);
    //console.log(d);

    s *= d;
    linetick *= d;

    A = new THREE.Mesh( ATON.Utils.geomUnitCube, ATON.MatHub.getMaterial("measurement"));
    A.renderOrder = ATON.RO_SUI;
    A.position.copy(SUI._prevMPoint);
    A.scale.set(s,s,s);
    SUI.gMeasures.add(A);

    let B = new THREE.Mesh( ATON.Utils.geomUnitCube, ATON.MatHub.getMaterial("measurement"));
    B.renderOrder = ATON.RO_SUI;
    B.position.copy(P);
    B.scale.set(s,s,s);
    SUI.gMeasures.add(B);
    
    let scale = d * 2.0; //1.5; //Math.max(d*1.5, 1.0);

    //let gLine = new THREE.CylinderBufferGeometry( linetick,linetick, d, 4 );
    let gLine = new THREE.BufferGeometry().setFromPoints([SUI._prevMPoint,P]);
    
    let mLine = new THREE.Line( gLine, ATON.MatHub.getMaterial("measurement"))
    mLine.renderOrder = ATON.RO_SUI;
    SUI.gMeasures.add( mLine );

    let L = new SUI.Label();
    L.setBaseColor(ATON.MatHub.colors.white).setTextColor(ATON.MatHub.colors.black);
    
    L.userData.vStart = new THREE.Vector3();
    L.userData.vEnd   = new THREE.Vector3();
    L.userData.vStart.copy(SUI._prevMPoint);
    L.userData.vEnd.copy(P);

    L.userData.vSEdir = new THREE.Vector3();
    L.userData.vSEdir.x = L.userData.vStart.x - L.userData.vEnd.x;
    L.userData.vSEdir.y = L.userData.vStart.y - L.userData.vEnd.y;
    L.userData.vSEdir.z = L.userData.vStart.z - L.userData.vEnd.z;
    L.userData.vSEdir.normalize();

    L.setPosition(
        (SUI._prevMPoint.x + P.x)*0.5,
        (SUI._prevMPoint.y + P.y)*0.5,
        (SUI._prevMPoint.z + P.z)*0.5,
    );

    L.setScale(scale).setText( ATON.Utils.getHumanReadableDistance(d) ); // setScale(d*2.0)

    SUI.gMeasures.add(L);

    SUI._measLabels.push(L);

    // return obj
    let R = {};
    R.A = L.userData.vStart; //SUI._prevMPoint.clone();
    R.B = L.userData.vEnd;   //P.clone();

    SUI._prevMPoint = undefined;

    SUI.visitor(SUI.gMeasures, true);

    return R;   
};

SUI.cancelMeasurement = ()=>{
    SUI._measLine.visible = false;
    SUI._prevMPoint = undefined;
};

SUI.clearMeasurements = ()=>{
    SUI.gMeasures.removeChildren();
    SUI._measLabels = [];
};

SUI._updateMeasurements = ()=>{
    if (SUI._measLabels.length <= 0) return;
/*
    const eye = ATON.Nav.getCurrentEyeLocation();
    let v  = new THREE.Vector3();
    let dn = new THREE.Vector3();
    let op = new THREE.Vector3();
*/
    for (let ml in SUI._measLabels){
        let L = SUI._measLabels[ml];
        L.orientToCamera();

        // Orientation based on segment - TODO: improve
/*    
        let A = L.userData.vStart;
        let B = L.userData.vEnd;
        let D = L.userData.vSEdir;

        v.crossVectors(D, ATON.Nav._vDir);
        dn.crossVectors(D, v);

        op.set(
            L.position.x + dn.x,
            L.position.y + dn.y,
            L.position.z + dn.z
        );

        L.lookAt(op);
*/
    }
/*
    v = null;
    dn = null;
    op = null;
*/
};

// CSS3D
SUI.realizeCSS3DRenderer = ()=>{
    if (SUI._rCSS3D) return; // Already realized

    SUI._rCSS3D = new THREE.CSS3DRenderer();
	SUI._rCSS3D.setSize( window.innerWidth, window.innerHeight );

	SUI._rCSS3D.domElement.style.position      = "absolute";
	SUI._rCSS3D.domElement.style.top           = '0';
	SUI._rCSS3D.domElement.style.outline       = "none";
    SUI._rCSS3D.domElement.style.border        = "none";
	SUI._rCSS3D.domElement.style.pointerEvents = 'none';

	document.body.appendChild( SUI._rCSS3D.domElement );
};


// Main update routine
SUI.update = ()=>{
    if (ATON.Nav.isTransitioning() || ATON._bPauseQuery){
        SUI.infoNode.visible = false;
        return;
    }
/*
    SUI._sync = (SUI._sync+1) % 10;
    if (SUI._sync===0){
        ThreeMeshUI.update();
        //console.log("sync");
    } 
*/

    //if (SUI._rCSS3D) SUI._rCSS3D.render( ATON._mainRoot, ATON.Nav._camera );

    // Meas-line indicator
    if (SUI._prevMPoint){
        if (ATON._queryDataScene){
            let mlArr = SUI._measLine.geometry.attributes.position.array;
            mlArr[3] = ATON._queryDataScene.p.x;
            mlArr[4] = ATON._queryDataScene.p.y;
            mlArr[5] = ATON._queryDataScene.p.z;
            SUI._measLine.geometry.attributes.position.needsUpdate = true;
        }
        
        SUI._measLine.visible = true;
    }
    else SUI._measLine.visible = false;

    // Selector
    if (ATON._queryDataScene && !ATON.Nav._bInteracting){
        if (SUI._bShowSelector) SUI.mainSelector.visible = true;

        SUI.mainSelector.position.x = ATON._queryDataScene.p.x + SUI._selOffset.x;
        SUI.mainSelector.position.y = ATON._queryDataScene.p.y + SUI._selOffset.y;
        SUI.mainSelector.position.z = ATON._queryDataScene.p.z + SUI._selOffset.z;
    }
    else {
        SUI.mainSelector.visible = false;
        //SUI.fpTeleport.visible = false;
    }

    // SemIcons
    if (SUI.gSemIcons){
        if (ATON.Nav._bInteracting){
            SUI.gSemIcons.hide();
        }
        else {
            if (ATON._hoveredSemNode === undefined) SUI.gSemIcons.show();
        }
    }

    // Teleport SUI
    if ((!ATON.Nav.isOrbit() || ATON.XR._bPresenting) && ATON.Nav.currentQueryValidForLocomotion()){
        SUI.fpTeleport.visible = true;
        SUI.fpTeleport.position.copy(ATON._queryDataScene.p);
    }
    else SUI.fpTeleport.visible = false;

    // Pointer-line
    if (ATON.XR._pointerLineMesh){

        let d = 0.0;
        if (ATON._queryDataScene) d = ATON._queryDataScene.d;
        if (ATON._queryDataUI && (d <= 0.0 || ATON._queryDataUI.d<d)){
            d = ATON._queryDataUI.d;
            SUI.mainSelector.visible = false;
            SUI.fpTeleport.visible   = false;
        }

        if (d>0.0){
            ATON.XR._pointerLineMesh.visible = true;
            ATON.XR._pointerLineMesh.scale.set(1,1,d);
        }
        else ATON.XR._pointerLineMesh.visible = false;
    }

    // Measures
    SUI._updateMeasurements();

    // InfoNode (semantics)
    if (ATON._queryDataSem){

        // Immersive Session
        if (ATON.XR._bPresenting){
            if (SUI.bShowInfo) SUI.infoNode.visible = true;

            if (!ATON.XR._bGaze){
                let C = ATON.XR.getPrimaryController();
                if (C){
                    SUI.infoNode.position.copy(C.userData.pos);          //.lerpVectors(ATON._queryDataSem.p, C.userData.pos, 0.8);
                    SUI.infoNode.position.x -= (C.userData.dir.x * 0.1);
                    SUI.infoNode.position.y -= (C.userData.dir.y * 0.1); // + 0.1;
                    SUI.infoNode.position.z -= (C.userData.dir.z * 0.1);
                    SUI.infoNode.setScale(1.0);
                }
            }
            else {
                SUI.infoNode.position.lerpVectors(ATON._queryDataSem.p, ATON.Nav._currPOV.pos, 0.1);
                SUI.infoNode.setScale(ATON._queryDataSem.d * SUI._labelScaleVR);
            }

            SUI.infoNode.orientToCamera();
        }
/*
        // Default session
        else {
            SUI.infoNode.position.lerpVectors(ATON._queryDataSem.p, ATON.Nav._currPOV.pos, 0.5);
            const ls = ATON._queryDataSem.d * (ATON.Nav._currPOV.fov / SUI._labelScale);
            SUI.infoNode.setScale(ls);
        }
        SUI.infoNode.orientToCamera();

        if (SUI.bShowInfo) SUI.infoNode.visible = true;
*/      
        if (!ATON.Photon._bStreamFocus) SUI.mainSelector.visible = false;
    }
    else {
        // XPF
        if (ATON.XR._bPresenting && SUI.bShowInfo && ATON._queryDataScene && ATON.XPFNetwork._semCurr !== undefined){
            SUI.infoNode.position.lerpVectors(ATON._queryDataScene.p, ATON.Nav._currPOV.pos, 0.5);

            const ls = ATON._queryDataScene.d * (ATON.Nav._currPOV.fov / SUI._labelScale);
            SUI.infoNode.setScale(ls);
            SUI.infoNode.orientToCamera();

            SUI.infoNode.visible = true;
        }
        else SUI.infoNode.visible = false;
    }

    if (SUI.mainSelector.visible && ATON.Photon._bStreamFocus){
        let time = ATON._clock.getElapsed();
        let ss = SUI._selectorRad * (1.0 + (Math.cos(time*10.0) * 0.05) );
        
        SUI.mainSelector.scale.set(ss,ss,ss);

        let fp = ATON.getSceneFocalPoint();
        if (fp !== undefined && ATON.plight !== undefined){
            ATON.enablePointLight();
            ATON.plight.position.copy( fp );
            ATON.plight.distance  = SUI._selectorRad * 2.0;
            //ATON.plight.intensity = SUI._selectorRad;
            //fp = null;
        }
    }

};

export default SUI;