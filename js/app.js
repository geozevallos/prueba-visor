/**
 * app.js
 * -----------------------------------------------------------------------
 * Inicializa el mapa OpenLayers, construye las capas WMS / ArcGIS REST a
 * partir del catálogo definido en layers.js, y arma el panel de control
 * de capas (activar/desactivar, opacidad, agrupación por categoría).
 *
 * No implementa: popups, GetFeatureInfo, búsqueda, dibujo, medición,
 * geocodificación, análisis espacial, edición ni autenticación.
 */

(function () {
  "use strict";

  // ---------------------------------------------------------------------
  // 1. Mapa base y vista centrada en Perú
  // ---------------------------------------------------------------------

  const PERU_CENTER_LONLAT = [-75.0152, -9.19];
  const PERU_INITIAL_ZOOM = 6;

  const baseLayer = new ol.layer.Tile({
    source: new ol.source.OSM(),
  });

  const map = new ol.Map({
    target: "map",
    layers: [baseLayer],
    view: new ol.View({
      center: ol.proj.fromLonLat(PERU_CENTER_LONLAT),
      zoom: PERU_INITIAL_ZOOM,
    }),
    controls: ol.control.defaults.defaults({
      zoom: true,
      attribution: true,
    }),
  });

  // ---------------------------------------------------------------------
  // 2. Construcción de capas OpenLayers a partir del catálogo
  // ---------------------------------------------------------------------

  /**
   * Crea la capa OL (ol.layer.Tile o ol.layer.Image) correspondiente a una
   * entrada del catálogo, según su "type" (wms | arcgis).
   */
  function buildOlLayer(layerConfig) {
    const visible =
      layerConfig.visible !== undefined
        ? layerConfig.visible
        : LAYER_DEFAULTS.visible;
    const opacity =
      layerConfig.opacity !== undefined
        ? layerConfig.opacity
        : LAYER_DEFAULTS.opacity;

    let olLayer;

    if (layerConfig.type === "wms") {
      olLayer = new ol.layer.Tile({
        visible: visible,
        opacity: opacity,
        source: new ol.source.TileWMS({
          url: layerConfig.url,
          params: {
            LAYERS: layerConfig.layerName,
            TILED: true,
          },
          serverType: "geoserver",
          transition: 0,
        }),
      });
    } else if (layerConfig.type === "arcgis") {
      const arcgisSource = new ol.source.ImageArcGISRest({
        url: layerConfig.url,
        params: {
          LAYERS: "show:" + layerConfig.sublayer,
        },
      });

      // OpenLayers arma los parámetros de /export siempre en mayúsculas
      // (BBOX, SIZE, BBOXSR, IMAGESR, DPI, FORMAT, F...). La mayoría de
      // servidores ArcGIS Server los aceptan sin distinguir mayúsculas de
      // minúsculas, pero algunos (ej. ide.igp.gob.pe) son estrictos y
      // devuelven "bbox must be specified" aunque el parámetro esté
      // presente, solo que con otro casing. Para evitarlo, se reescribe
      // la URL bajando a minúsculas los nombres de parámetro (no los
      // valores) justo antes de pedir la imagen.
      arcgisSource.setImageLoadFunction(function (image, src) {
        const [base, query] = src.split("?");
        if (!query) {
          image.getImage().src = src;
          return;
        }
        const lowered = query
          .split("&")
          .map(function (pair) {
            const eqIndex = pair.indexOf("=");
            if (eqIndex === -1) return pair.toLowerCase();
            const key = pair.slice(0, eqIndex);
            const value = pair.slice(eqIndex + 1);
            return key.toLowerCase() + "=" + value;
          })
          .join("&");
        image.getImage().src = base + "?" + lowered;
      });

      olLayer = new ol.layer.Image({
        visible: visible,
        opacity: opacity,
        source: arcgisSource,
      });
    } else {
      console.warn(
        "Tipo de capa desconocido para '" +
          layerConfig.id +
          "': " +
          layerConfig.type
      );
      return null;
    }

    olLayer.set("catalogId", layerConfig.id);
    return olLayer;
  }

  // Índice id -> { config, olLayer } para acceso rápido desde la UI
  const layerIndex = {};

  LAYER_GROUPS.forEach(function (group) {
    group.layers.forEach(function (layerConfig) {
      const olLayer = buildOlLayer(layerConfig);
      if (!olLayer) return;

      map.addLayer(olLayer);
      layerIndex[layerConfig.id] = {
        config: layerConfig,
        olLayer: olLayer,
      };

      // Manejo de errores de carga: si el servicio falla (por CORS, capa
      // inexistente, servidor caído, etc.) no se detiene el resto de la
      // app; solo se marca visualmente esa capa en el panel.
      const source = olLayer.getSource();
      const onError = function () {
        markLayerAsFailed(layerConfig.id);
      };
      source.on("tileloaderror", onError);
      source.on("imageloaderror", onError);
    });
  });

  // ---------------------------------------------------------------------
  // 3. Panel de control de capas (UI)
  // ---------------------------------------------------------------------

  const panelBody = document.getElementById("layer-panel-body");

  LAYER_GROUPS.forEach(function (group, groupIndex) {
    const groupEl = document.createElement("div");
    groupEl.className = "layer-group";

    const groupHeader = document.createElement("button");
    groupHeader.type = "button";
    groupHeader.className = "layer-group-header";
    groupHeader.setAttribute("aria-expanded", "true");
    groupHeader.innerHTML =
      '<span class="layer-group-title">' +
      group.title +
      '</span><span class="layer-group-caret">▾</span>';

    const groupList = document.createElement("div");
    groupList.className = "layer-group-list";

    groupHeader.addEventListener("click", function () {
      const collapsed = groupList.classList.toggle("collapsed");
      groupHeader.setAttribute("aria-expanded", String(!collapsed));
      groupHeader.querySelector(".layer-group-caret").textContent = collapsed
        ? "▸"
        : "▾";
    });

    group.layers.forEach(function (layerConfig) {
      groupList.appendChild(buildLayerRow(layerConfig));
    });

    groupEl.appendChild(groupHeader);
    groupEl.appendChild(groupList);
    panelBody.appendChild(groupEl);
  });

  /**
   * Construye la fila de UI para una capa individual: checkbox de
   * visibilidad, etiqueta, control de opacidad y, si corresponde, aviso
   * de capa no verificada / con error de carga.
   */
  function buildLayerRow(layerConfig) {
    const row = document.createElement("div");
    row.className = "layer-row";
    row.id = "layer-row-" + layerConfig.id;

    const topLine = document.createElement("div");
    topLine.className = "layer-row-top";

    const checkboxId = "chk-" + layerConfig.id;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = checkboxId;
    checkbox.checked =
      layerConfig.visible !== undefined
        ? layerConfig.visible
        : LAYER_DEFAULTS.visible;

    const label = document.createElement("label");
    label.setAttribute("for", checkboxId);
    label.textContent = layerConfig.title;

    checkbox.addEventListener("change", function () {
      const entry = layerIndex[layerConfig.id];
      if (entry) {
        entry.olLayer.setVisible(checkbox.checked);
      }
    });

    topLine.appendChild(checkbox);
    topLine.appendChild(label);

    if (!layerConfig.verified) {
      const warnIcon = document.createElement("span");
      warnIcon.className = "layer-warning-icon";
      warnIcon.textContent = "⚠";
      warnIcon.title =
        layerConfig.note ||
        "Esta capa no pudo verificarse automáticamente contra el servicio de origen.";
      topLine.appendChild(warnIcon);
    }

    row.appendChild(topLine);

    // Control de opacidad
    const opacityLine = document.createElement("div");
    opacityLine.className = "layer-row-opacity";

    const opacitySlider = document.createElement("input");
    opacitySlider.type = "range";
    opacitySlider.min = "0";
    opacitySlider.max = "1";
    opacitySlider.step = "0.05";
    opacitySlider.value =
      layerConfig.opacity !== undefined
        ? layerConfig.opacity
        : LAYER_DEFAULTS.opacity;
    opacitySlider.setAttribute("aria-label", "Opacidad de " + layerConfig.title);

    opacitySlider.addEventListener("input", function () {
      const entry = layerIndex[layerConfig.id];
      if (entry) {
        entry.olLayer.setOpacity(parseFloat(opacitySlider.value));
      }
    });

    opacityLine.appendChild(opacitySlider);
    row.appendChild(opacityLine);

    // Nota de advertencia (capa no verificada), visible de forma permanente
    // debajo de la fila para que no dependa solo del tooltip del ícono.
    if (!layerConfig.verified && layerConfig.note) {
      const noteEl = document.createElement("p");
      noteEl.className = "layer-note";
      noteEl.textContent = layerConfig.note;
      row.appendChild(noteEl);
    }

    return row;
  }

  /**
   * Marca visualmente una capa como fallida (error de carga de tiles /
   * imagen) sin interrumpir el resto de la aplicación.
   */
  const failedLayers = {};
  function markLayerAsFailed(layerId) {
    if (failedLayers[layerId]) return; // evitar spam repetido de errores
    failedLayers[layerId] = true;

    const row = document.getElementById("layer-row-" + layerId);
    if (!row) return;

    if (row.querySelector(".layer-error")) return;

    const errorEl = document.createElement("p");
    errorEl.className = "layer-error";
    errorEl.textContent =
      "⚠ Error al cargar esta capa (servicio no disponible, CORS o LAYERS incorrecto). " +
      "Verificar el servicio de origen.";
    row.appendChild(errorEl);
  }

  // ---------------------------------------------------------------------
  // 4. Panel de capas: abrir/cerrar (toggle en móviles / pantallas chicas)
  // ---------------------------------------------------------------------

  const panelToggleBtn = document.getElementById("layer-panel-toggle");
  const panelEl = document.getElementById("layer-panel");

  panelToggleBtn.addEventListener("click", function () {
    panelEl.classList.toggle("open");
  });
})();