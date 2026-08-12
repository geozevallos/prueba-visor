/**
 * layers.js
 * -----------------------------------------------------------------------
 * Catálogo de capas del visor, organizado por grupo/categoría.
 *
 * Cada capa tiene:
 *  - id:        identificador único interno
 *  - title:     nombre mostrado en el panel de capas
 *  - type:      'wms'    -> GeoServer / servicio WMS estándar
 *               'arcgis' -> ArcGIS REST MapServer (se consume vía export/ImageArcGISRest)
 *  - url:       endpoint base del servicio
 *  - layerName: (solo wms) valor exacto del parámetro LAYERS, tomado de GetCapabilities
 *  - sublayer:  (solo arcgis) índice de la subcapa dentro del MapServer
 *  - verified:  true  -> el nombre de capa fue confirmado contra GetCapabilities / REST JSON
 *               false -> el servicio bloqueó la verificación automática (robots.txt) o
 *                        devolvió un error al consultar GetCapabilities; el valor de
 *                        LAYERS es una mejor aproximación basada en convención, NO confirmada.
 *  - note:      texto explicativo que se muestra como advertencia en el panel cuando verified=false
 *  - opacity:   opacidad inicial (0-1)
 *  - visible:   visibilidad inicial
 *
 * IMPORTANTE (capas no verificadas):
 * Los servicios de ANA (geosnirh.ana.gob.pe) bloquean el acceso automatizado a través de
 * robots.txt, por lo que no fue posible leer su GetCapabilities/REST JSON en este entorno.
 * Los servicios GeoServer de IGP (Geodinamica, Geomorfologia, Geologia, Suelos,
 * CapacidadPortante) devolvieron un error del dispatcher de GeoServer al intentar leer su
 * GetCapabilities. En ambos casos la capa se deja en el árbol (no se elimina en silencio),
 * pero el parámetro LAYERS es una suposición razonable que DEBE confirmarse manualmente
 * (por ejemplo abriendo la URL de GetCapabilities directamente en el navegador) antes de
 * usar esto en producción.
 */

const LAYER_GROUPS = [
  {
    title: "Salud",
    layers: [
      {
        id: "puestos_salud",
        title: "Puestos de salud",
        type: "wms",
        url: "https://espacialg.geoperu.gob.pe/geoserver/subsistemas/20250730114920___Puestos_salud_jul25/wms",
        layerName: "20250730114920___Puestos_salud_jul25",
        verified: true,
      },
      {
        id: "centros_salud",
        title: "Centros de salud",
        type: "wms",
        url: "https://espacialg.geoperu.gob.pe/geoserver/subsistemas/20250730114649___Centros_salud_jul25/wms",
        layerName: "20250730114649___Centros_salud_jul25",
        verified: true,
      },
      {
        id: "hospitales",
        title: "Hospitales",
        type: "wms",
        url: "https://espacialg.geoperu.gob.pe/geoserver/subsistemas/20250730114336___Hospitales_jul25/wms",
        layerName: "20250730114336___Hospitales_jul25",
        verified: true,
      },
      {
        id: "institutos",
        title: "Institutos",
        type: "wms",
        url: "https://espacialg.geoperu.gob.pe/geoserver/subsistemas/20250730114534___Institutos_Jul25/wms",
        layerName: "20250730114534___Institutos_Jul25",
        verified: true,
      },
      {
        id: "otros_salud",
        title: "Otros establecimientos",
        type: "wms",
        url: "https://espacialg.geoperu.gob.pe/geoserver/subsistemas/20250730115806___Otros_jul25/wms",
        layerName: "20250730115806___Otros_jul25",
        verified: true,
      },
    ],
  },

  {
    title: "Educación y seguridad",
    layers: [
      {
        id: "peru_conect_educacion",
        title: "Perú Conect Educación",
        type: "wms",
        url: "https://espacialg.geoperu.gob.pe/geoserver/geoperu/peru_conect_educacion_/wms",
        layerName: "peru_conect_educacion_",
        verified: true,
      },
      {
        id: "internet_comisarias",
        title: "Internet en comisarías",
        type: "wms",
        url: "https://espacialg.geoperu.gob.pe/geoserver/geoperu/peru_internet_comisarias_/wms",
        layerName: "peru_internet_comisarias_",
        verified: true,
      },
      {
        id: "companias",
        title: "Compañías",
        type: "wms",
        url: "https://espacialg.geoperu.gob.pe/geoserver/subsistemas/20260811083626___Companias_30_07_2026/wms",
        layerName: "20260811083626___Companias_30_07_2026",
        verified: true,
      },
    ],
  },

  {
    // Nombres tomados del REST JSON de cada subcapa (?f=json), no del nombre del servicio.
    // Se conserva el número de subcapa (ID) del MapServer entre paréntesis para trazabilidad.
    title: "Peligros geológicos",
    layers: [
      {
        id: "peligros_zonas_criticas",
        title: "Zonas críticas (ID 2)",
        type: "arcgis",
        url: "https://geocatmin.ingemmet.gob.pe/arcgis/rest/services/SERV_PELIGROS_GEOLOGICOS/MapServer",
        sublayer: 2,
        verified: true,
      },
      {
        id: "peligros_geologicos",
        title: "Peligros geológicos (ID 0)",
        type: "arcgis",
        url: "https://geocatmin.ingemmet.gob.pe/arcgis/rest/services/SERV_PELIGROS_GEOLOGICOS/MapServer",
        sublayer: 0,
        verified: true,
      },
      {
        id: "otros_peligros_geologicos",
        title: "Otros peligros geológicos (ID 1)",
        type: "arcgis",
        url: "https://geocatmin.ingemmet.gob.pe/arcgis/rest/services/SERV_PELIGROS_GEOLOGICOS/MapServer",
        sublayer: 1,
        verified: true,
      },
      {
        id: "cartografia_peligros",
        title: "Cartografía de peligros (ID 6)",
        type: "arcgis",
        url: "https://geocatmin.ingemmet.gob.pe/arcgis/rest/services/SERV_PELIGROS_GEOLOGICOS/MapServer",
        sublayer: 6,
        verified: true,
      },
      {
        id: "cartografia_peligros_foto",
        title: "Cartografía de peligros fotointerpretado (ID 7)",
        type: "arcgis",
        url: "https://geocatmin.ingemmet.gob.pe/arcgis/rest/services/SERV_PELIGROS_GEOLOGICOS/MapServer",
        sublayer: 7,
        verified: true,
      },
      {
        id: "susceptibilidad_mov_masa",
        title: "Susceptibilidad a movimientos en masa",
        type: "arcgis",
        url: "https://geocatmin.ingemmet.gob.pe/arcgis/rest/services/SERV_SUSCEPTIBLE_MOV_MASA_REGIONAL/MapServer",
        sublayer: 1,
        verified: true,
      },
      {
        id: "susceptibilidad_inundacion_fluvial",
        title: "Susceptibilidad a inundación fluvial",
        type: "arcgis",
        url: "https://geocatmin.ingemmet.gob.pe/arcgis/rest/services/SERV_SUSCEPTIBILIDAD_INUNDACION_FLUVIAL_MIL1/MapServer",
        sublayer: 0,
        verified: true,
      },
    ],
  },

  {
    title: "ANA",
    layers: [
      {
        id: "ana_puntos_criticos",
        title: "Puntos críticos",
        type: "wms",
        url: "https://geosnirh.ana.gob.pe/server/services/P%C3%BAblico/PuntosCriticos/MapServer/WMSServer",
        layerName: "0",
        verified: false,
        note: "geosnirh.ana.gob.pe bloquea GetCapabilities a accesos automatizados (robots.txt). LAYERS=0 es una suposición basada en la convención de ArcGIS Server WMS (índice numérico de subcapa), no confirmada. Verificar manualmente.",
      },
      {
        id: "ana_faja_marginal",
        title: "Faja marginal",
        type: "wms",
        url: "https://geosnirh.ana.gob.pe/server/services/P%C3%BAblico/FajaMarginal/MapServer/WMSServer",
        layerName: "0",
        verified: false,
        note: "geosnirh.ana.gob.pe bloquea GetCapabilities a accesos automatizados (robots.txt). LAYERS=0 es una suposición basada en la convención de ArcGIS Server WMS, no confirmada. Verificar manualmente.",
      },
      {
        id: "ana_areas_agricolas_vulnerables",
        title: "Áreas agrícolas vulnerables a inundaciones",
        type: "arcgis",
        url: "https://geosnirh.ana.gob.pe/server/rest/services/ONRH/Areas_Agricolas_Vulnerables_Inundaciones_AAVI/MapServer",
        sublayer: 0,
        verified: false,
        note: "geosnirh.ana.gob.pe bloquea el acceso automatizado a su REST API (robots.txt). El índice de subcapa (0) no pudo confirmarse contra el JSON del servicio. Verificar manualmente.",
      },
      {
        id: "ana_poblaciones_vulnerables",
        title: "Poblaciones vulnerables",
        type: "wms",
        url: "https://geosnirh.ana.gob.pe/server/services/Emergencias/Poblaciones_vulnerables_2016_2017/MapServer/WMSServer",
        layerName: "0",
        verified: false,
        note: "geosnirh.ana.gob.pe bloquea GetCapabilities a accesos automatizados (robots.txt). LAYERS=0 es una suposición basada en la convención de ArcGIS Server WMS, no confirmada. Verificar manualmente.",
      },
    ],
  },

  {
    title: "IGP",
    layers: [
      {
        id: "igp_estudios_zonificacion",
        title: "Estudios de zonificación",
        type: "arcgis",
        url: "https://ide.igp.gob.pe/arcgis/rest/services/cienciastierrasolida/EstudiosZonificacion/MapServer",
        sublayer: 9,
        verified: true,
        // Ojo: Default Visibility = false en el servicio de origen; se fuerza a mostrar vía LAYERS=show:9
      },
      {
        id: "igp_geodinamica",
        title: "Geodinámica",
        type: "wms",
        url: "https://ide.igp.gob.pe/geoserver/Geodinamica/wms",
        layerName: "geodinamica",
        verified: false,
        note: "El GetCapabilities de este workspace de GeoServer devolvió un error del dispatcher (MissingParameterValue) en este entorno, y no se pudo confirmar el workspace ni el LAYERS real. Verificar manualmente en el navegador.",
      },
      {
        id: "igp_geomorfologia",
        title: "Geomorfología",
        type: "wms",
        url: "https://ide.igp.gob.pe/geoserver/Geomorfologia/wms",
        layerName: "geomorfologia",
        verified: false,
        note: "El GetCapabilities de este workspace de GeoServer devolvió un error del dispatcher (MissingParameterValue) en este entorno, y no se pudo confirmar el workspace ni el LAYERS real. Verificar manualmente en el navegador.",
      },
      {
        id: "igp_geologia",
        title: "Geología",
        type: "wms",
        url: "https://ide.igp.gob.pe/geoserver/Geologia/wms",
        layerName: "geologia",
        verified: false,
        note: "El GetCapabilities de este workspace de GeoServer devolvió un error del dispatcher (MissingParameterValue) en este entorno, y no se pudo confirmar el workspace ni el LAYERS real. Verificar manualmente en el navegador.",
      },
      {
        id: "igp_suelos",
        title: "Suelos",
        type: "wms",
        url: "https://ide.igp.gob.pe/geoserver/Suelos/wms",
        layerName: "suelos",
        verified: false,
        note: "El GetCapabilities de este workspace de GeoServer devolvió un error del dispatcher (MissingParameterValue) en este entorno, y no se pudo confirmar el workspace ni el LAYERS real. Verificar manualmente en el navegador.",
      },
      {
        id: "igp_capacidad_portante",
        title: "Capacidad portante",
        type: "wms",
        url: "https://ide.igp.gob.pe/geoserver/CapacidadPortante/wms",
        layerName: "capacidad_portante",
        verified: false,
        note: "El GetCapabilities de este workspace de GeoServer devolvió un error del dispatcher (MissingParameterValue) en este entorno, y no se pudo confirmar el workspace ni el LAYERS real. Verificar manualmente en el navegador.",
      },
    ],
  },

  {
    title: "INDECI",
    layers: [
      {
        id: "indeci_emergencias_sinpad",
        title: "Emergencias SINPAD",
        type: "wms",
        url: "https://geosinpad.indeci.gob.pe/indeci/services/Emergencias/SDE_EMERGENCIAS_SINPAD_PCM/MapServer/WMSServer",
        layerName: "0",
        verified: true,
      },
    ],
  },
    {
    title: "MTC",
    layers: [
      {
        id: "mtc_red_vial_nacional",
        title: "Red vial nacional",
        type: "wms",
        url: "https://espacialg.geoperu.gob.pe/geoserver/subsistemas/20260731165154___red_vial_nacional_dic25/wms",
        layerName: "20260731165154___red_vial_nacional_dic25",
        verified: true,
      },
      {
        id: "mtc_red_vial_departamental",
        title: "Red vial departamental",
        type: "wms",
        url: "https://espacialg.geoperu.gob.pe/geoserver/subsistemas/20260804155338___red_vial_departamental_dic25/wms",
        layerName: "20260804155338___red_vial_departamental_dic25",
        verified: true,
      },
      {
        id: "mtc_red_vial_vecinal",
        title: "Red vial vecinal",
        type: "wms",
        url: "https://espacialg.geoperu.gob.pe/geoserver/geoperu/Red_vial_vec_jun25/wms",
        layerName: "Red_vial_vec_jun25",
        verified: true,
      },
    ],
  },
    {
    // Nombres tomados del REST JSON de cada subcapa (?f=json), no del nombre del servicio.
    // Se conserva el número de subcapa (ID) del MapServer entre paréntesis para trazabilidad.
    title: "CISMID / MVCS",
    layers: [
      {
        id: "mapa_riesgo_sismico",
        title: "Mapa de riesgo sísmico interpolado",
        type: "arcgis",
        url: "https://portalgis.vivienda.gob.pe/servergis/rest/services/PNC/Microzonificaci%C3%B3n_S%C3%ADsmica/MapServer/",
        sublayer: 2,
        verified: true,
      },
      {
        id: "microzonificacion_sismica",
        title: "Microzonificación sísmica",
        type: "arcgis",
        url: "https://portalgis.vivienda.gob.pe/servergis/rest/services/PNC/Microzonificaci%C3%B3n_S%C3%ADsmica/MapServer/",
        sublayer: 1,
        verified: true,
      },
    ],
  },
];

// Valores por defecto aplicados a toda capa que no los especifique explícitamente.
const LAYER_DEFAULTS = {
  visible: false,
  opacity: 1,
};
