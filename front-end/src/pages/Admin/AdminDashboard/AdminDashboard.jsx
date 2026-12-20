import { Link } from "react-router-dom";
import styles from "./AdminDashboard.module.scss";

import { getUsersPage } from "../../../api/authApi";
import { getProductsPage } from "../../../api/productsApi";
import { usePagination } from "../../../hooks/usePagination";

import AdminPage from "../../../components/Admin/AdminPage/AdminPage";
import AdminPanel from "../../../components/Admin/AdminPanel/AdminPanel";
import ProductsTable from "../../../components/Admin/ProductsTable/ProductsTable";

import RecentUserCard from "./components/RecentUserCard";

import ProductsIcon from "../../../components/Admin/Sidebar/icons/ProductsIcon";
import UsersIcon from "../../../components/Admin/Sidebar/icons/UsersIcon";

export default function AdminDashboard() {
  const recentItemsLimit = 4;
  const productsPagination = usePagination(getProductsPage, recentItemsLimit);
  const usersPagination = usePagination(getUsersPage, recentItemsLimit);

  return (
    <AdminPage
      title="Admin Dashboard"
      description="Overview of DoubleTech products and users."
    >
      <div className={styles["dashboard-cards-wrapper"]}>
        <AdminPanel>
          <div className={styles["general-info"]}>
            <div className={styles["card-content"]}>
              <div className={styles["card-info"]}>
                <div className={styles["card-image-wrapper"]}>
                  <ProductsIcon className={styles["card-icon"]} />
                </div>

                <div className={styles["card-text"]}>
                  <h3>Products</h3>
                  <p>
                    {productsPagination.loading
                      ? "Loading..."
                      : productsPagination.error
                        ? "—"
                        : productsPagination.totalCount}
                  </p>
                </div>
              </div>

              <div className={styles["view-all-button-wrapper"]}>
                <Link to="/admin/products" className={styles["view-all-button"]}>
                  View All
                </Link>
              </div>
            </div>
          </div>
        </AdminPanel>

        <AdminPanel>
          <div className={styles["general-info"]}>
            <div className={styles["card-content"]}>
              <div className={styles["card-info"]}>
                <div className={styles["card-image-wrapper"]}>
                  <UsersIcon className={styles["card-icon"]} />
                </div>

                <div className={styles["card-text"]}>
                  <h3>Users</h3>
                  <p>
                    {usersPagination.loading
                      ? "Loading..."
                      : usersPagination.error
                        ? "—"
                        : usersPagination.totalCount}
                  </p>
                </div>
              </div>

              <div className={styles["view-all-button-wrapper"]}>
                <Link to="/admin/users" className={styles["view-all-button"]}>
                  View All
                </Link>
              </div>
            </div>
          </div>
        </AdminPanel>
      </div>

      <AdminPanel
        title="Recent Products"
        description="Latest products added to the catalog."
        actions={
          <>
            <Link
              to="/admin/products"
              className={`${styles["action-button"]} ${styles["view-action"]}`}
            >
              View All
            </Link>

            <Link
              to="/admin/products/add"
              className={`${styles["action-button"]} ${styles["add-action"]}`}
            >
              Add product
            </Link>
          </>
        }
      >
        <ProductsTable
          products={productsPagination.items}
          loading={productsPagination.loading}
          error={productsPagination.error}
        />
      </AdminPanel>

      <AdminPanel
        title="Recent Users"
        description="Latest accounts created by administrators or users."
        actions={
          <>
            <Link
              to="/admin/users"
              className={`${styles["action-button"]} ${styles["view-action"]}`}
            >
              View All
            </Link>

            <Link
              to="/admin/users/add"
              className={`${styles["action-button"]} ${styles["add-action"]}`}
            >
              Add user
            </Link>
          </>
        }
      >
        <div className={styles["items-table-wrapper"]}>
          <table
            className={styles["items-table"]}
            aria-busy={usersPagination.loading}
          >
            <thead>
              <tr>
                <th scope="col">User</th>
                <th scope="col">Email</th>
                <th scope="col">Added</th>
                <th scope="col">Action</th>
              </tr>
            </thead>

            <tbody>
              {usersPagination.loading ? (
                <tr>
                  <td className={styles["loading-item"]} colSpan={4}>
                    Loading users...
                  </td>
                </tr>
              ) : usersPagination.error ? (
                <tr>
                  <td className={styles["loading-item"]} colSpan={4}>
                    {usersPagination.error}
                  </td>
                </tr>
              ) : usersPagination.items.length === 0 ? (
                <tr>
                  <td className={styles["loading-item"]} colSpan={4}>
                    No users found.
                  </td>
                </tr>
              ) : (
                usersPagination.items.map((user) => (
                  <RecentUserCard key={user.id} user={user} />
                ))
              )}
            </tbody>
          </table>
        </div>
      </AdminPanel>
    </AdminPage>
  );
}
