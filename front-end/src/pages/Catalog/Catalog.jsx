import React from "react";

import { useProducts } from "../../context/ProductContext";
import { getCatalogProductsPage } from "../../api/productsApi";
import { usePagination } from "../../hooks/usePagination";

import styles from "./Catalog.module.scss";
import Card from "../../components/Card/Card.jsx";
import Pagination from "../../components/Pagination/Pagination";
import arrowIcon from "/assets/images/global_icons/arrow-down.svg";

function getCatalogPageSize(width = window.innerWidth) {
  if (width > 1024) return 12;
  if (width > 768) return 8;
  return 6;
}

const Catalog = () => {
  const MinPrice = 0;
  const MaxPrice = 3000;
  const step = 50;

  const { products } = useProducts();

  const types = React.useMemo(
    () => [...new Set(products.map((product) => product.type))],
    [products],
  );

  const categories = React.useMemo(
    () => [...new Set(products.map((product) => product.category))],
    [products],
  );

  const brands = React.useMemo(
    () => [...new Set(products.map((product) => product.brand))],
    [products],
  );

  const formatOption = (value) =>
    value.charAt(0).toUpperCase() + value.slice(1);

  const [isMenuOpen, setIsMenuOpen] = React.useState("None");

  const [minValue, setMinValue] = React.useState(MinPrice);
  const [maxValue, setMaxValue] = React.useState(MaxPrice);

  const minPercent = ((minValue - MinPrice) / (MaxPrice - MinPrice)) * 100;
  const maxPercent = ((maxValue - MinPrice) / (MaxPrice - MinPrice)) * 100;

  const handleMinRangeChange = (e) => {
    const value = Number(e.target.value);
    resetPage();
    setMinValue(Math.min(value, maxValue - step));
  };

  const handleMaxRangeChange = (e) => {
    const value = Number(e.target.value);
    resetPage();
    setMaxValue(Math.max(value, minValue + step));
  };

  const handleMinInputChange = (e) => {
    const value = Number(e.target.value) || MinPrice;
    const clampedValue = Math.max(MinPrice, Math.min(value, maxValue - step));
    resetPage();
    setMinValue(clampedValue);
  };

  const handleMaxInputChange = (e) => {
    const value = Number(e.target.value) || MaxPrice;
    const clampedValue = Math.min(MaxPrice, Math.max(value, minValue + step));
    resetPage();
    setMaxValue(clampedValue);
  };

  const [selectedType, setSelectedType] = React.useState([]);
  const [selectedCategory, setSelectedCategory] = React.useState([]);
  const [selectedBrand, setSelectedBrand] = React.useState([]);
  const [pageSize, setPageSize] = React.useState(getCatalogPageSize);

  const fetchCatalogPage = React.useCallback(
    (page, pageSize, signal) =>
      getCatalogProductsPage(
        page,
        pageSize,
        {
          types: selectedType,
          categories: selectedCategory,
          brands: selectedBrand,
          minPrice: minValue,
          maxPrice: maxValue,
        },
        signal,
      ),
    [selectedType, selectedCategory, selectedBrand, minValue, maxValue],
  );
  const { items, currentPage, totalPages, loading, error, changePage, resetPage } =
    usePagination(fetchCatalogPage, pageSize);

  React.useEffect(() => {
    const handleViewportChange = () => {
      const nextPageSize = getCatalogPageSize();
      if (nextPageSize !== pageSize) {
        resetPage();
        setPageSize(nextPageSize);
      }
    };

    window.addEventListener("resize", handleViewportChange);
    handleViewportChange();
    return () => window.removeEventListener("resize", handleViewportChange);
  }, [pageSize, resetPage]);

  const handleTypeChange = (type) => {
    resetPage();
    setSelectedType((prevSelected) => {
      if (prevSelected.includes(type)) {
        return prevSelected.filter((t) => t !== type);
      } else {
        return [...prevSelected, type];
      }
    });
  };

  const handleCategoryChange = (category) => {
    resetPage();
    setSelectedCategory((prevSelected) => {
      if (prevSelected.includes(category)) {
        return prevSelected.filter((c) => c !== category);
      } else {
        return [...prevSelected, category];
      }
    });
  };

  const handleBrandChange = (brand) => {
    resetPage();
    setSelectedBrand((prevSelected) => {
      if (prevSelected.includes(brand)) {
        return prevSelected.filter((b) => b !== brand);
      } else {
        return [...prevSelected, brand];
      }
    });
  };

  const toggleMenu = (menu) => {
    setIsMenuOpen((prevMenu) => (prevMenu === menu ? "None" : menu));
  };

  return (
    <div className={styles["catalog"]}>
      <h1>Catalog</h1>
      <div className={styles["catalog-menu"]}>
        <div className={styles["catalog-menu-item"]}>
          <div className={styles["item-heading-div"]}>
            <button
              onClick={() => toggleMenu("type")}
              className={`${styles["item-heading"]} ${isMenuOpen === "type" ? styles["active"] : ""}`}
            >
              Type of product
              <img
                src={arrowIcon}
                alt="arrow icon"
                className={`${styles["arrow-icon"]} ${isMenuOpen === "type" ? styles["active"] : ""}`}
              />
            </button>
          </div>
          <div
            className={`${styles["item-options"]} ${isMenuOpen === "type" ? styles["open"] : ""}`}
          >
            <div className={styles["option-heading"]}>
              <p>Selected({selectedType.length})</p>
            </div>
            <div className={styles["options-list"]}>
              {types.map((type) => (
                <div
                  key={type}
                  className={`${styles["option"]} ${selectedType.includes(type) ? styles["selected"] : ""}`}
                >
                  <button onClick={() => handleTypeChange(type)}>
                    {formatOption(type)}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={styles["catalog-menu-item"]}>
          <div className={styles["item-heading-div"]}>
            <button
              onClick={() => toggleMenu("price")}
              className={`${styles["item-heading"]} ${isMenuOpen === "price" ? styles["active"] : ""}`}
            >
              Price
              <img
                src={arrowIcon}
                alt="arrow icon"
                className={`${styles["arrow-icon"]} ${isMenuOpen === "price" ? styles["active"] : ""}`}
              />
            </button>
          </div>
          <div
            className={`${styles["item-options"]} ${isMenuOpen === "price" ? styles["open"] : ""}`}
          >
            <div className={styles["option-heading"]}>
              <p>Set price range</p>
            </div>
            <div
              className={`${styles["options-list"]} ${styles["price-options"]}`}
            >
              <div className={styles["price-range"]}>
                <div className={styles["inputs"]}>
                  <div className={styles["input-box"]}>
                    <span>from</span>
                    <input
                      type="number"
                      value={minValue}
                      onChange={handleMinInputChange}
                    />
                    <span>$</span>
                  </div>

                  <div className={styles["input-box"]}>
                    <span>to</span>
                    <input
                      type="number"
                      value={maxValue}
                      onChange={handleMaxInputChange}
                    />
                    <span>$</span>
                  </div>
                </div>

                <div className={styles["slider"]}>
                  <div className={styles["slider-track"]}></div>

                  <div
                    className={styles["slider-range"]}
                    style={{
                      left: `${minPercent}%`,
                      right: `${100 - maxPercent}%`,
                    }}
                  ></div>

                  <input
                    type="range"
                    min={MinPrice}
                    max={MaxPrice}
                    step={step}
                    value={minValue}
                    onChange={handleMinRangeChange}
                    className={`${styles["range-input"]} ${styles["range-input-left"]}`}
                  />

                  <input
                    type="range"
                    min={MinPrice}
                    max={MaxPrice}
                    step={step}
                    value={maxValue}
                    onChange={handleMaxRangeChange}
                    className={`${styles["range-input"]} ${styles["range-input-right"]}`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={styles["catalog-menu-item"]}>
          <div className={styles["item-heading-div"]}>
            <button
              onClick={() => toggleMenu("category")}
              className={`${styles["item-heading"]} ${isMenuOpen === "category" ? styles["active"] : ""}`}
            >
              Category
              <img
                src={arrowIcon}
                alt="arrow icon"
                className={`${styles["arrow-icon"]} ${isMenuOpen === "category" ? styles["active"] : ""}`}
              />
            </button>
          </div>
          <div
            className={`${styles["item-options"]} ${isMenuOpen === "category" ? styles["open"] : ""}`}
          >
            <div className={styles["option-heading"]}>
              <p>Selected({selectedCategory.length})</p>
            </div>
            <div className={styles["options-list"]}>
              {categories.map((type) => (
                <div
                  key={type}
                  className={`${styles["option"]} ${selectedCategory.includes(type) ? styles["selected"] : ""}`}
                >
                  <button onClick={() => handleCategoryChange(type)}>
                    {formatOption(type)}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={styles["catalog-menu-item"]}>
          <div className={styles["item-heading-div"]}>
            <button
              onClick={() => toggleMenu("brand")}
              className={`${styles["item-heading"]} ${isMenuOpen === "brand" ? styles["active"] : ""}`}
            >
              Brand
              <img
                src={arrowIcon}
                alt="arrow icon"
                className={`${styles["arrow-icon"]} ${isMenuOpen === "brand" ? styles["active"] : ""}`}
              />
            </button>
          </div>
          <div
            className={`${styles["item-options"]} ${isMenuOpen === "brand" ? styles["open"] : ""}`}
          >
            <div className={styles["option-heading"]}>
              <p>Selected({selectedBrand.length})</p>
            </div>
            <div className={styles["options-list"]}>
              {brands.map((type) => (
                <div
                  key={type}
                  className={`${styles["option"]} ${selectedBrand.includes(type) ? styles["selected"] : ""}`}
                >
                  <button onClick={() => handleBrandChange(type)}>
                    {formatOption(type)}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className={styles["catalog-content"]} aria-busy={loading}>
        {loading ? (
          <p className={styles["no-products"]} role="status">Loading products...</p>
        ) : error ? (
          <p className={styles["no-products"]} role="alert">{error}</p>
        ) : items.length === 0 ? (
          <p className={styles["no-products"]}>
            No products match the selected filters
          </p>
        ) : (
          <div className={styles["product-list"]}>
            {items.map((product) => (
              <Card key={product.id} product={product} />
            ))}
          </div>
        )}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={changePage}
          disabled={loading || error}
        />
      </div>
    </div>
  );
};

export default Catalog;
