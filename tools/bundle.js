/*!
    @preserve

    Bundle includes:
    - THREE.js library (https://threejs.org/)
    - THREE mesh BVH (https://www.npmjs.com/package/three-mesh-bvh)
    - THREE mesh UI (https://www.npmjs.com/package/three-mesh-ui)
    - 3D Tiles Renderer (https://github.com/NASA-AMMOS/3DTilesRendererJS)
    - THREE custom shader material (https://www.npmjs.com/package/three-custom-shader-material)
    - Gaussian Splat Lite for THREE.js (https://github.com/WilliamLiu-1997/Gaussian-Splat-Lite)
    
=================================================================================================*/

import * as THREE_BASE from "three";

/*
    THREE Addons
*/
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
//import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
//import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
//import { SSAARenderPass } from 'three/addons/postprocessing/SSAARenderPass.js';
//import { TAARenderPass } from 'three/addons/postprocessing/TAARenderPass.js';
import { GammaCorrectionShader } from 'three/addons/shaders/GammaCorrectionShader.js';
//import { SSAOPass } from "three/addons/postprocessing/SSAOPass.js";
import { SAOPass } from 'three/addons/postprocessing/SAOPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
//import { SobelOperatorShader } from 'three/addons/shaders/SobelOperatorShader.js';
import { SSRPass } from 'three/addons/postprocessing/SSRPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { AnaglyphEffect } from 'three/addons/effects/AnaglyphEffect.js';
import { CSM } from 'three/addons/csm/CSM.js';
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
//import { DeviceOrientationControls } from 'three/addons/controls/DeviceOrientationControls.js';
//import { FirstPersonControls } from "three/addons/controls/FirstPersonControls.js";

import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { OBJExporter } from 'three/addons/exporters/OBJExporter.js';
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
//import { IFCLoader } from "three/addons/loaders/IFCLoader.js"
import { USDZExporter } from 'three/addons/exporters/USDZExporter.js';

//import { CSS3DRenderer, CSS3DObject } from "three/addons/renderers/CSS3DRenderer.js";
import { HTMLMesh } from 'three/addons/interactive/HTMLMesh.js';
import { InteractiveGroup } from 'three/addons/interactive/InteractiveGroup.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
//import { BufferGeometryUtils } from 'three/addons/utils/BufferGeometryUtils.js';
//import { GeometryUtils } from 'three/addons/utils/GeometryUtils.js';

import { Reflector } from 'three/addons/objects/Reflector.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';

//import { RoughnessMipmapper } from 'three/addons/utils/RoughnessMipmapper.js';
import { LightProbeHelper } from 'three/addons/helpers/LightProbeHelper.js';
import { LightProbeGenerator } from 'three/addons/lights/LightProbeGenerator.js';

//import { XREstimatedLight } from 'three/addons/webxr/XREstimatedLight.js';
import { XRControllerModelFactory } from 'three/addons/webxr/XRControllerModelFactory.js';

import { XRHandModelFactory } from 'three/addons/webxr/XRHandModelFactory.js';

//import { BasisTextureLoader } from "three/addons/loaders/BasisTextureLoader.js";
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';

import { TransformControls } from 'three/addons/controls/TransformControls.js';

const THREE = {
    ...THREE_BASE,

    EffectComposer,
    RenderPass,
    ShaderPass,
    SAOPass,
    GTAOPass,
    UnrealBloomPass,
    SSRPass,
    BokehPass,
    GammaCorrectionShader,
    OutputPass,

    AnaglyphEffect,
    CSM,

    OrbitControls,
    
    GLTFLoader,
    DRACOLoader,
    KTX2Loader,
    GLTFExporter,
    OBJExporter,
    USDZExporter,

    HTMLMesh,
    InteractiveGroup,

    Line2,
    LineMaterial,

    LineGeometry,
    ConvexGeometry,

    Reflector,
    HDRLoader,
    EXRLoader,

    LightProbeHelper,
    LightProbeGenerator,

    XRControllerModelFactory,
    XRHandModelFactory,

    TransformControls
};

window.THREE = THREE;


import CustomShaderMaterial from 'three-custom-shader-material/vanilla';
window.CustomShaderMaterial = CustomShaderMaterial;

import ThreeMeshUI from "three-mesh-ui/build/three-mesh-ui.module.js";
window.ThreeMeshUI = ThreeMeshUI;



/*
    ThreeMesh BVH
*/
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
import * as ThreeMeshBVH from 'three-mesh-bvh';

//import { GenerateMeshBVHWorker } from 'three-mesh-bvh/src/workers/GenerateMeshBVHWorker.js';
window.ThreeMeshBVH = ThreeMeshBVH;

// Add the extension functions
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

/*
    3D Tiles Renderer
*/
import * as TILES_BASE from '3d-tiles-renderer';

import { TilesFadePlugin, DeepZoomOverlay, GeneratedSurfacePlugin, ImplicitTilingPlugin, DebugTilesPlugin, UpdateOnChangePlugin } from '3d-tiles-renderer/plugins';


/*
    Spark

import * as SPARK from "@sparkjsdev/spark";
//var SPARK = require("@sparkjsdev/spark");
window.SPARK = SPARK;
*/

/*
    GS Lite
*/
import { GaussianSplatRenderer, SplatMesh, RadStreamScheduler, SogStreamScheduler, Lcc2StreamScheduler } from 'gaussian-splat-lite';

window.GaussianSplatRenderer = GaussianSplatRenderer;
window.SplatMesh             = SplatMesh;
window.RadStreamScheduler    = RadStreamScheduler;
window.SogStreamScheduler    = SogStreamScheduler;
window.Lcc2StreamScheduler   = Lcc2StreamScheduler;

/*
    3DTR 3DGS Plugin
*/
//import { GaussianSplatRenderer } from 'gaussian-splat-lite';
import { GaussianSplatPlugin } from '3d-tiles-rendererjs-3dgs-plugin';

const TILES = {
    ...TILES_BASE,

    TilesFadePlugin,
    ImplicitTilingPlugin,
    DeepZoomOverlay,
    UpdateOnChangePlugin,
    DebugTilesPlugin,
    GeneratedSurfacePlugin,
/*
    GaussianSplatPlugin,
    getSparkRendererForScene
*/
    GaussianSplatPlugin,
    //GaussianSplatRenderer
};

window.TILES = TILES;

/*
export {
    THREE,
    ThreeMeshUI,
    ThreeMeshBVH,
    TILES,
    SPARK
};
*/

/*
export default {
    external: ["THREE","ThreeMeshUI","ThreeMeshBVH","TILES","SPARK"]
};
*/