import ProductRow from "./ProductRow";
import styles from "./ProductsTable.module.scss";

export default function ProductsTable({
  products,
  loading,
  error,
}) {
  return (
    <div className={styles["items-table-wrapper"]}>
      <table className={styles["items-table"]}>
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Category</th>
            <th scope="col">Price</th>
            <th scope="col">Sale price</th>
            <th scope="col">Pricing</th>
            <th scope="col">Action</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td className={styles["loading-item"]} colSpan={6}>
                Loading products...
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td className={styles["loading-item"]} colSpan={6}>
                {error}
              </td>
            </tr>
          ) : products.length === 0 ? (
            <tr>
              <td className={styles["loading-item"]} colSpan={6}>
                No products found.
              </td>
            </tr>
          ) : (
            products.map((product) => (
              <ProductRow key={product.id} product={product} />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
