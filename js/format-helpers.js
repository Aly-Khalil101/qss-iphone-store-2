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
    return extractRawColors(product).map((color) => ({
      name: color.name,
      hex: color.hex || DEFAULT_SILVER.hex,
    }));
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

  window.QSSFormat = {
    formatStorage,
    parseRawColorObject,
    extractRawColors,
    extractProductColors,
    extractTaxIncluded,
    parseStoreStorages,
    parseAdminStorageList,
    serializeAdminStorageList,
  };
})();
