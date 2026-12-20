import { useState } from "react";
import { Link } from "react-router-dom";

import { getProductsPage } from "../../../api/productsApi";
import { usePagination } from "../../../hooks/usePagination";

import AdminPage from "../../../components/Admin/AdminPage/AdminPage";
import AdminPanel from "../../../components/Admin/AdminPanel/AdminPanel";
import AdminSearch from "../../../components/Admin/AdminSearch/AdminSearch";
import ProductsTable from "../../../components/Admin/ProductsTable/ProductsTable";
import Pagination from "../../../components/Pagination/Pagination";

import styles from "./AdminProducts.module.scss";

export default function AdminProducts() {
  const PAGE_SIZE = 9;
  const [search, setSearch] = useState("");
  const {
    currentPage,
    items,
    totalCount,
    totalPages,
    loading,
    error,
    changePage,
  } = usePagination(getProductsPage, PAGE_SIZE);

  return (
    <AdminPage
      title="Products"
      description="View and manage products in the DoubleTech catalog."
    >
      <AdminPanel>
        <AdminSearch
          value={search}
          onChange={setSearch}
          label="Search products"
          placeholder="Search by name, ID, brand or category"
        />
      </AdminPanel>
      <AdminPanel
        title="All products"
        description={loading ? "Loading..." : `${totalCount} products`}
        actions={
          <Link
            to="/admin/products/add"
            className={styles["add-product-button"]}
          >
            Add Product
          </Link>
        }
      >
        <ProductsTable
          products={items}
          loading={loading}
          error={error}
        />
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={changePage}
          disabled={loading || error || totalCount === 0}
        />
      </AdminPanel>
    </AdminPage>
  );
}
