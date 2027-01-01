/* ============================================================
   1a bis · CAIXES DE 40 A 100 € MÉS VENUDES A ESPANYA
   Mides de la fitxa de la botiga o del fabricant (gener de 2027). Mateixos camps que compact.js.
   On va la font: totes la porten sota el carenat, com es veu a les fotos de producte.
   ============================================================ */
const PCC = s => `https://www.pccomponentes.com/${s}`, MSI_S = s => `https://www.msi.com/PC-Case/${s}/Specification`, EST_P = ['els marges interiors que la fitxa no dona', 'el cabal dels ventiladors de sèrie'];
CATALOG.case.push(
  { id:'umbra', mpn:'TP-ATX-CS-UMB', name:'Tempest Airflow Umbra', ff:'ATX', L:365, W:210, H:447, maxGpu:310, maxCool:165, shroud:88, feet:20, topGap:20, rearIn:14,
    fans:{front:3,rear:1,top:2,bottom:0,side:0}, rad:{front:[240]}, front:'mesh', air:1, color:0x1a1b1e, btf:false, bays:{ big:2, small:2 }, psuRef:['PcComponentes: fitxa de la Umbra',PCC('torre-pc-tempest-airflow-umbra-rgb-atx-negra')], est:EST_P },
  { id:'garrison', mpn:'TP-CAS-GAB', name:'Tempest Airflow Garrison', ff:'ATX', L:367, W:216, H:465, maxGpu:330, maxCool:175, shroud:90, feet:20, topGap:36, rearIn:8,
    fans:{front:3,rear:1,top:2,bottom:0,side:0}, rad:{top:[240],front:[240,280,360]}, front:'mesh', air:1.02, color:0x1a1b1e, btf:false, bays:{ big:2, small:2 }, psuRef:['PcComponentes: fitxa de la Garrison',PCC('torre-pc-tempest-airflow-garrison-argb-atx-negra')], est:EST_P },
  { id:'mirage', mpn:'TP-ATX-CS-MI', name:'Tempest Airflow Mirage', ff:'ATX', eatx:true, L:360, W:210, H:470, maxGpu:315, gpuOpen:340, maxCool:165, shroud:92, feet:20, topGap:38, rearIn:8,
    fans:{front:3,rear:1,top:2,bottom:0,side:0}, rad:{top:[240,280],front:[240,280,360]}, front:'mesh', air:.98, color:0x1a1b1e, btf:false, bays:{ big:2, small:3 }, psuRef:['PcComponentes: fitxa de la Mirage',PCC('torre-pc-tempest-airflow-mirage-rgb-mesh-atx-negra')], est:['la gràfica màxima amb ventiladors al davant', ...EST_P] },
  { id:'rampart', mpn:'TP-CAS-RAB', name:'Tempest Airflow Rampart', ff:'mATX', L:365, W:200, H:422, maxGpu:325, maxCool:160, shroud:92, feet:20, topGap:50, rearIn:10,
    fans:{front:3,rear:1,top:2,bottom:0,side:0}, rad:{top:[240],front:[240]}, front:'mesh', air:1, color:0x1a1b1e, btf:false, bays:{ big:2, small:2 }, psuRef:['PcComponentes: fitxa de la Rampart',PCC('torre-pc-tempest-airflow-rampart-argb-m-atx-blanca')], est:EST_P },
  { id:'lumina', mpn:'TP-CAS-LUM-B', name:'Tempest Compact Lumina', ff:'mATX', L:425, W:212, H:420, maxGpu:400, maxCool:165, shroud:95, feet:16, topGap:54, rearIn:12, botY:'shroud',
    fans:{front:0,rear:1,top:3,bottom:3,side:2}, rad:{top:[240,280,360]}, front:'glass', air:.9, color:0x17181b, btf:false, bays:{ big:1, small:1 }, psuRef:['PcComponentes: fitxa de la Lumina',PCC('torre-pc-tempest-compact-lumina-argb-m-atx-negra')], est:['on van els ventiladors de sèrie', ...EST_P] },
  { id:'mithril', mpn:'FO-ATX-MIT1B', io:{ c:1 }, name:'Forgeon Airflow Mithril', ff:'ATX', eatx:true, L:460, W:231, H:490, maxGpu:380, maxCool:175, shroud:95, feet:20, topGap:54, rearIn:18, botY:'shroud',
    fans:{front:3,rear:1,top:3,bottom:1,side:0}, rad:{top:[240,280,360],front:[240,280,360]}, front:'mesh', air:1.05, color:0x1a1b1e, btf:false, bays:{ big:2, small:3 }, psuRef:['PcComponentes: fitxa de la Mithril',PCC('torre-pc-forgeon-airflow-mithril-argb-mesh-atx-negra')], est:EST_P },
  { id:'forgem100r', name:'MSI MAG Forge M100R', ff:'mATX', L:388, W:200, H:423, maxGpu:300, maxCool:160, shroud:92, feet:22, topGap:50, rearIn:14,
    fans:{front:3,rear:1,top:2,bottom:0,side:0}, rad:{top:[240],front:[240]}, front:'mesh', air:.97, color:0x1a1b1e, btf:false, bays:{ big:2, small:2 }, psuRef:['MSI: fitxa de la Forge M100R',MSI_S('MAG-FORGE-M100R')], est:EST_P },
  { id:'forge100r', name:'MSI MAG Forge 100R', ff:'ATX', L:421, W:210, H:499, maxGpu:330, maxCool:160, shroud:98, feet:28, topGap:50, rearIn:16,
    fans:{front:3,rear:1,top:2,bottom:0,side:0}, rad:{top:[240],front:[240]}, front:'mesh', air:.95, color:0x1a1b1e, btf:false, bays:{ big:2, small:3 }, psuRef:['MSI: fitxa de la Forge 100R',MSI_S('MAG-FORGE-100R')], est:EST_P },
  { id:'forge320r', name:'MSI MAG Forge 320R Airflow', ff:'ATX', L:472.5, W:210, H:498, maxGpu:390, maxGpuW:150, maxCool:160, shroud:98, feet:28, topGap:50, rearIn:20, botY:'shroud',
    fans:{front:3,rear:1,top:3,bottom:2,side:2}, rad:{top:[240,280,360],front:[240]}, front:'mesh', air:1.02, color:0x1a1b1e, btf:false, bays:{ big:2, small:1 }, psuRef:['MSI: fitxa de la Forge 320R Airflow',MSI_S('MAG-FORGE-320R-AIRFLOW')], est:EST_P }
);
{
  const f = (ATX, tip = 'A baix i al darrere, sota el carenat.') => [{ id:'floor', n:'Sota el carenat', wall:'floor', fan:['out','in'], max:{ ATX }, tip }], hdd = 'A baix i al darrere. La llargada màxima és sense la safata de discos de 3,5".';
  Object.assign(PSU_POS, { umbra:f(240), garrison:f(180), mirage:f(213), rampart:f(193), lumina:f(200), mithril:f(190), forgem100r:f(300, hdd), forge100r:f(200), forge320r:f(200, hdd) });
  STOCK.argb12 = { id:'argb12', name:'Ventilador ARGB de 120 mm de sèrie', S:120, th:25, cfm:48, mm:1.3, db:27, color:0x1c1d20, rgb:true, stock:true };
  const a3 = [3,120,'argb12'], r1 = [1,120,'argb12'], t2 = { 120:2, 140:2 }, t3 = { 120:3, 140:2 };
  Object.assign(VENT, {
    umbra:{ vent:{ front:{ 120:3 }, top:{ 120:2 }, rear:{ 120:1 } }, inc:{ front:a3, rear:r1 } },
    garrison:{ vent:{ front:t3, top:t2, rear:{ 120:1 } }, inc:{ front:a3, rear:r1 } },
    mirage:{ vent:{ front:t3, top:t2, rear:{ 120:1 } }, inc:{ front:a3, rear:r1 } },
    rampart:{ vent:{ front:t3, top:{ 120:2 }, rear:{ 120:1 } }, inc:{ front:a3, rear:r1 } },
    lumina:{ vent:{ side:{ 120:2 }, top:t3, bottom:{ 120:3 }, rear:{ 120:1 } }, inc:{ side:[2,120,'argb12'], rear:r1 } },
    mithril:{ vent:{ front:{ 120:3, 140:3 }, top:t3, bottom:{ 120:1 }, rear:{ 120:1, 140:1 } }, inc:{ front:a3, rear:r1 } },
    forgem100r:{ vent:{ front:{ 120:3 }, top:{ 120:2 }, rear:{ 120:1 } }, inc:{ front:a3, rear:r1 } },
    forge100r:{ vent:{ front:t3, top:t2, rear:{ 120:1 } }, inc:{ front:[2,120,'argb12'], rear:[1,120,'cm12'] } },
    forge320r:{ vent:{ front:t3, top:t3, side:{ 120:2 }, bottom:{ 120:2 }, rear:{ 120:1 } }, inc:{ front:a3, rear:r1 } }
  });
}
