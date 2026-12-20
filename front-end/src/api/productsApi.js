import { products } from "../data/products";

export async function getProducts() {
  return products;
}

export async function getProductsPage(page, pageSize) {
  const count = products.length;
  // The local catalog is ordered by ascending ID.
  const endIndex = Math.max(0, count - (page - 1) * pageSize);
  const startIndex = Math.max(0, endIndex - pageSize);
  const results = products.slice(startIndex, endIndex).reverse();
  return {
    count,
    results,
  };
}

export async function getCatalogProductsPage(page, pageSize, filters, signal) {
  signal?.throwIfAborted();

  const { types, categories, brands, minPrice, maxPrice } = filters;
  const filteredProducts = products.filter((product) => {
    const matchesType = types.length === 0 || types.includes(product.type);
    const matchesCategory =
      categories.length === 0 || categories.includes(product.category);
    const matchesBrand = brands.length === 0 || brands.includes(product.brand);
    const matchesPrice = product.price >= minPrice && product.price <= maxPrice;

    return matchesType && matchesCategory && matchesBrand && matchesPrice;
  });
  const startIndex = (page - 1) * pageSize;

  return {
    count: filteredProducts.length,
    results: filteredProducts.slice(startIndex, startIndex + pageSize),
  };
}
