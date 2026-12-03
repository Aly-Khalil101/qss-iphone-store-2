(function () {
  const DEFAULT_SILVER = { name: "Silver", hex: "#e3e4e6" };

  function parseRawColorObject(product) {
    let rawColor = product?.color;
    if (typeof rawColor === "string") {
      try {
        rawColor = JSON.parse(rawColor);
      } catch (error) {
        rawColor = null;
      }
    }
    return rawColor;
  }

  function formatStorage(storage) {
    return String(storage || "")
      .replace(/(\d)(GB|TB)/i, "$1 $2")
      .toUpperCase();
  }

  function extractRawColors(product) {
    const rawColor = parseRawColorObject(product);
    if (Array.isArray(product?.colors) && product.colors.length) {
      return product.colors;
    }
    if (Array.isArray(rawColor?.variants) && rawColor.variants.length) {
      return rawColor.variants;
    }
    if (rawColor && rawColor.name) {
      return [rawColor];
    }
    return [DEFAULT_SILVER];
  }

  function extractProductColors(product) {
    return extractRawColors(product).map((color) => {
      const rawOldPrice =
        color.oldPrice != null && String(color.oldPrice).trim() !== ""
          ? color.oldPrice
          : color.old_price;
      const oldPrice = Number(rawOldPrice);
      return {
        ...color,
        name: color.name,
        hex: color.hex || DEFAULT_SILVER.hex,
        oldPrice:
          rawOldPrice != null &&
          String(rawOldPrice).trim() !== "" &&
          Number.isFinite(oldPrice) &&
          oldPrice > 0
            ? oldPrice
            : null,
      };
    });
  }

  function getColorPrice(color, fallbackPrice) {
    const price = Number(color?.price);
    if (
      color?.price !== undefined &&
      color.price !== null &&
      String(color.price).trim() !== "" &&
      Number.isFinite(price) &&
      price >= 0
    ) {
      return price;
    }
    return Number(fallbackPrice) || 0;
  }

  function getColorOldPrice(color, fallbackOldPrice) {
    const rawOldPrice =
      color?.oldPrice != null && String(color.oldPrice).trim() !== ""
        ? color.oldPrice
        : color?.old_price;
    const oldPrice = Number(rawOldPrice);
    if (
      rawOldPrice != null &&
      String(rawOldPrice).trim() !== "" &&
      Number.isFinite(oldPrice) &&
      oldPrice > 0
    ) {
      return oldPrice;
    }

    const customPrice = Number(color?.price);
    const hasCustomPrice =
      color?.price != null &&
      String(color.price).trim() !== "" &&
      Number.isFinite(customPrice) &&
      customPrice >= 0;
    if (hasCustomPrice) return null;

    const fallback = Number(fallbackOldPrice);
    return Number.isFinite(fallback) && fallback > 0 ? fallback : null;
  }

  function getDefaultColorIndex(colors) {
    if (!Array.isArray(colors) || !colors.length) return 0;
    const blackIndex = colors.findIndex((color) =>
      /black|أسود|اسود/i.test(String(color?.name || "")),
    );
    return blackIndex < 0 ? 0 : blackIndex;
  }

  function extractTaxIncluded(product) {
    if (typeof product?.taxIncluded === "boolean") {
      return product.taxIncluded;
    }
    const rawColor = parseRawColorObject(product);
    return Boolean(rawColor?.taxIncluded);
  }

  function parseStoreStorages(rawStorage, fallbackPrice, fallbackOldPrice) {
    return String(rawStorage || "")
      .split(",")
      .map((token) => token.trim())
      .filter(Boolean)
      .map((token) => {
        const [rawSize, rawPrice, rawOld] = token.split("|");
        const label = formatStorage(rawSize.trim());
        const hasCustomPrice =
          rawPrice !== undefined && rawPrice.trim() !== "";
        const price = hasCustomPrice ? Number(rawPrice) || 0 : fallbackPrice;
        const parsedOld =
          rawOld !== undefined && rawOld.trim() !== "" ? Number(rawOld) : null;
        const oldPrice = hasCustomPrice
          ? parsedOld && parsedOld > price
            ? parsedOld
            : null
          : fallbackOldPrice && fallbackOldPrice > price
            ? fallbackOldPrice
            : null;
        return { label, price, oldPrice };
      });
  }

  function parseAdminStorageList(
    rawStorage,
    fallbackPrice = "",
    fallbackOldPrice = "",
  ) {
    return String(rawStorage || "")
      .split(",")
      .map((token) => token.trim())
      .filter(Boolean)
      .map((token) => {
        const [rawId, rawPrice, rawOld] = token.split("|");
        const id = rawId.trim().replace(/\s+/g, "").toUpperCase();
        const price =
          rawPrice !== undefined && rawPrice.trim() !== ""
            ? rawPrice.trim()
            : fallbackPrice !== null && fallbackPrice !== undefined
              ? String(fallbackPrice)
              : "";
        const oldPrice =
          rawOld !== undefined && rawOld.trim() !== ""
            ? rawOld.trim()
            : rawPrice === undefined && fallbackOldPrice
              ? String(fallbackOldPrice)
              : "";
        return { id, price, oldPrice };
      });
  }

  function serializeAdminStorageList(list) {
    return list
      .map((storage) => {
        const price = Number(storage.price);
        const oldPrice =
          storage.oldPrice !== "" &&
          storage.oldPrice != null &&
          Number(storage.oldPrice) > price
            ? Number(storage.oldPrice)
            : "";
        return oldPrice !== ""
          ? `${storage.id}|${price}|${oldPrice}`
          : `${storage.id}|${price}`;
      })
      .join(", ");
  }

  function cleanModelName(name) {
    return String(name || "")
      .toLowerCase()
      .replace(/\b\d+\s*(?:gb|tb|w|mah|hz|mm)\b/g, " ")
      .replace(/\b(?:5g|4g)\b/g, " ")
      .replace(/[()[\]]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function modelDetails(name) {
    const model = cleanModelName(name);
    let generation = -1;
    const generationPatterns = [
      [/\biphone\s*(\d{1,2})(?:e)?\b/, 1],
      [/\biphone\s*x(?:s|r)?\b/, 10],
      [/\biphone\s*se\b/, 9],
      [/\b(?:galaxy\s*)?s(\d{2})\b/, 1],
      [/\bz\s*(?:fold|flip)\s*(\d+)\b/, 1],
      [/\b(?:watch\s*)?(?:series\s*|s)(\d{1,2})\b/, 1],
      [/\bultra\s*(\d+)\b/, 1],
      [
        /\bairpods(?:\s*(?:pro|max))?\s*(?:(\d+)(?:st|nd|rd|th)?(?:\s*(?:gen|generation))?|\b(?:gen|generation)\s*(\d+))\b/,
        1,
      ],
      [/\bm(\d)\b/, 1],
    ];
    for (const [pattern, group] of generationPatterns) {
      const match = model.match(pattern);
      if (match) {
        generation =
          group === 1
            ? Number(match[1] || match[2])
            : group;
        break;
      }
    }

    let tier = 3;
    if (/\bpro\s*max\b|\bultra\b/.test(model)) tier = 0;
    else if (/\bpro\b/.test(model)) tier = 1;
    else if (/\bplus\b|\bair\b/.test(model)) tier = 2;
    else if (/\bmini\b|\bse\b|\d+e\b/.test(model)) tier = 4;

    return { generation, tier, model };
  }

  function getProductGenerationGroup(product) {
    const model = cleanModelName(
      product?.model || product?.title || product?.name,
    );
    let match = model.match(/\biphone\s*(\d{1,2})(?:e)?\b/);
    if (match) {
      const gen = Number(match[1]);
      return { key: `iphone-${gen}`, label: `iPhone ${gen}`, gen };
    }

    if (/\biphone\s*x(?:s|r)?\b/.test(model)) {
      return { key: "iphone-x", label: "iPhone X", gen: 10 };
    }
    if (/\biphone\s*se\b/.test(model)) {
      return { key: "iphone-se", label: "iPhone SE", gen: 9 };
    }

    match = model.match(/\b(?:galaxy\s*)?s(\d{2})\b/);
    if (match) {
      const gen = Number(match[1]);
      return {
        key: `galaxy-s${gen}`,
        label: `Galaxy S${gen}`,
        gen,
      };
    }

    match = model.match(/\b(?:galaxy\s*)?z\s*(fold|flip)\s*(\d+)\b/);
    if (match) {
      const variant = match[1][0].toUpperCase() + match[1].slice(1);
      const gen = Number(match[2]);
      return {
        key: `galaxy-z-${match[1]}-${gen}`,
        label: `Galaxy Z ${variant} ${gen}`,
        gen,
      };
    }

    match = model.match(/\b(?:apple\s*)?watch\s*series\s*(\d{1,2})\b/);
    if (match) {
      const gen = Number(match[1]);
      return {
        key: `apple-watch-series-${gen}`,
        label: `Apple Watch Series ${gen}`,
        gen,
      };
    }

    match = model.match(/\b(?:apple\s*)?watch\s*ultra\s*(\d+)\b/);
    if (match) {
      const gen = Number(match[1]);
      return {
        key: `apple-watch-ultra-${gen}`,
        label: `Apple Watch Ultra ${gen}`,
        gen,
      };
    }

    match = model.match(
      /\bairpods(?:\s*(?:pro|max))?\s*(?:(\d+)(?:st|nd|rd|th)?(?:\s*(?:gen|generation))?|\b(?:gen|generation)\s*(\d+))\b/,
    );
    if (match) {
      const gen = Number(match[1] || match[2]);
      return { key: `airpods-${gen}`, label: `AirPods ${gen}`, gen };
    }

    match = model.match(/\bipad\b.*?\bm(\d)\b/);
    if (match) {
      const gen = Number(match[1]);
      return { key: `ipad-m${gen}`, label: `iPad M${gen}`, gen };
    }

    return null;
  }

  function compareProductsByModelRank(a, b) {
    const modelA = modelDetails(a?.model || a?.name);
    const modelB = modelDetails(b?.model || b?.name);
    if (modelA.generation !== modelB.generation) {
      return modelB.generation - modelA.generation;
    }
    if (modelA.tier !== modelB.tier) return modelA.tier - modelB.tier;

    const dateA = Date.parse(a?.createdAt || a?.created_at || "") || 0;
    const dateB = Date.parse(b?.createdAt || b?.created_at || "") || 0;
    return dateB - dateA;
  }

  function compareModelNames(nameA, nameB) {
    const rank = compareProductsByModelRank(
      { model: nameA },
      { model: nameB },
    );
    if (rank) return rank;
    return String(nameA || "").localeCompare(String(nameB || ""), undefined, {
      numeric: true,
      sensitivity: "base",
    });
  }

  function rankDefaultCatalog(products, isAllCategory) {
    const sorted = [...products].sort(compareProductsByModelRank);
    if (!isAllCategory) return sorted;

    const isAccessory = (product) =>
      [product?.category, product?.cat, product?.catLabel].some((value) =>
        ["accessories", "acc"].includes(String(value || "").toLowerCase()),
      );
    const devices = sorted.filter((product) => !isAccessory(product));
    const accessories = sorted.filter(isAccessory);
    const ranked = [];
    let deviceIndex = 0;
    let accessoryIndex = 0;

    while (
      deviceIndex < devices.length ||
      accessoryIndex < accessories.length
    ) {
      ranked.push(...devices.slice(deviceIndex, deviceIndex + 5));
      deviceIndex += 5;
      if (accessoryIndex < accessories.length) {
        ranked.push(accessories[accessoryIndex]);
        accessoryIndex += 1;
      }
    }
    return ranked;
  }

  window.QSSFormat = {
    formatStorage,
    parseRawColorObject,
    extractRawColors,
    extractProductColors,
    getColorPrice,
    getColorOldPrice,
    getDefaultColorIndex,
    extractTaxIncluded,
    parseStoreStorages,
    parseAdminStorageList,
    serializeAdminStorageList,
    compareProductsByModelRank,
    compareModelNames,
    rankDefaultCatalog,
    getProductGenerationGroup,
  };
})();
