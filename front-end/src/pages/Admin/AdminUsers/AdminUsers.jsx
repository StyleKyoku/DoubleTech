import { useState } from "react";
import { Link } from "react-router-dom";
import { usePagination } from "../../../hooks/usePagination";
import { getUsersPage } from "../../../api/authApi";

import AdminPage from "../../../components/Admin/AdminPage/AdminPage";
import AdminPanel from "../../../components/Admin/AdminPanel/AdminPanel";
import AdminSearch from "../../../components/Admin/AdminSearch/AdminSearch";
import Pagination from "../../../components/Pagination/Pagination";
import tableStyles from "../../../components/Admin/ProductsTable/ProductsTable.module.scss";
import styles from "./AdminUsers.module.scss";

const defaultAvatar = `${import.meta.env.BASE_URL}assets/images/profile/default-avatar.svg`;

export default function AdminUsers() {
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
  } = usePagination(getUsersPage, PAGE_SIZE);

  const statusMessage = loading
    ? "Loading users..."
    : error || (totalCount === 0 ? "No users found." : null);

  return (
    <AdminPage
      title="Users"
      description="View all registered DoubleTech users."
    >
      <AdminPanel>
        <AdminSearch
          value={search}
          onChange={setSearch}
          label="Search users"
          placeholder="Search by name, e-mail, ID or phone"
        />
      </AdminPanel>
      <AdminPanel
        title="All users"
        description={!loading && !error && `${totalCount} users`}
        actions={
          <Link to="/admin/users/add" className={styles["add-user-button"]}>
            Add User
          </Link>
        }
      >
        <div className={tableStyles["items-table-wrapper"]}>
          <table className={tableStyles["items-table"]} aria-busy={loading}>
            <thead>
              <tr>
                <th scope="col">User</th>
                <th scope="col" className={styles["id-column"]}>ID</th>
                <th scope="col">E-mail</th>
                <th scope="col">Role</th>
                <th scope="col">Added</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {statusMessage ? (
                <tr>
                  <td className={tableStyles["loading-item"]} colSpan={6}>
                    {statusMessage}
                  </td>
                </tr>
              ) : (
                items.map((user) => {
                  const fullName = `${user.name} ${user.surname}`;

                  return (
                    <tr key={user.id}>
                      <td>
                        <div className={tableStyles["item-info"]}>
                          <div className={tableStyles["item-image-wrapper"]}>
                            <img
                              src={user.avatarUrl || defaultAvatar}
                              alt=""
                              className={`${tableStyles["item-image"]} ${styles.avatar}`}
                            />
                          </div>
                          <span
                            className={tableStyles["item-name"]}
                            title={fullName}
                          >
                            {fullName}
                          </span>
                        </div>
                      </td>
                      <td className={styles["id-column"]}>{user.id}</td>
                      <td className={styles.email}>{user.email}</td>
                      <td>
                        <span
                          className={`${tableStyles["item-status-badge"]} ${tableStyles[user.isAdmin ? "on-sale" : "regular"]}`}
                        >
                          {user.isAdmin ? "Administrator" : "User"}
                        </span>
                      </td>
                      <td title="Date added is unavailable">—</td>
                      <td>
                        <button
                          type="button"
                          className={tableStyles["item-edit-button"]}
                          title="User editing is unavailable"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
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
