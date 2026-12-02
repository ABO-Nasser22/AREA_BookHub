import { Package, ShoppingBag } from 'lucide-react';
import TableBookingForm from '../../components/hobby/TableBookingForm';
import { useArea } from '../../context/AreaContext';
import { HOBBY_SUPPLIES } from '../../data/hobbyData';
import HobbyHubLayout from './HobbyHubLayout';
import styles from './TablesSuppliesPage.module.css';

export default function TablesSuppliesPage() {
  const { addToCart, notify } = useArea();

  const handleAddSupply = (item) => {
    addToCart({
      id: `supply-${item.id}`,
      kind: 'hobby-supply',
      supplyId: item.id,
      title: item.name,
      author: item.category,
      unitPrice: item.price,
      quantity: 1,
    });
    notify(`"${item.name}" added to cart`);
  };

  return (
    <HobbyHubLayout>
      <div className={styles.stack}>
        <header className={styles.header}>
          <h1 className={styles.title}>Hobby Tables &amp; Supplies</h1>
          <p className={styles.subtitle}>
            Reserve a stocked Craft Table, Art Studio Nook, Game Table, or Group
            Table by the hour — or pick up a starter kit from our shelf.
          </p>
        </header>

        <TableBookingForm />

        {/* Supplies Shelf */}
        <section className={styles.suppliesSection} aria-label="Supplies shelf">
          <div className={styles.suppliesHeader}>
            <div>
              <h2 className={styles.suppliesTitle}>
                <Package size={20} aria-hidden="true" />
                <span>Studio Supplies Shelf</span>
              </h2>
              <p className={styles.suppliesSub}>
                Curated starter kits and archival tools ready for home projects or studio pick-up.
              </p>
            </div>
          </div>

          <div className={styles.suppliesGrid}>
            {HOBBY_SUPPLIES.map((item) => (
              <article key={item.id} className={styles.supplyCard}>
                <div
                  className={styles.supplyBanner}
                  style={{ background: item.coverGradient }}
                >
                  <span className={styles.supplyBadge}>{item.badge}</span>
                </div>

                <div className={styles.supplyBody}>
                  <span className={styles.supplyCat}>{item.category}</span>
                  <h3 className={styles.supplyName}>{item.name}</h3>
                  <p className={styles.supplyDesc}>{item.summary}</p>

                  <div className={styles.supplyFooter}>
                    <span className={styles.supplyPrice}>${item.price.toFixed(2)}</span>
                    <button
                      type="button"
                      onClick={() => handleAddSupply(item)}
                      className={styles.addBtn}
                    >
                      <ShoppingBag size={14} aria-hidden="true" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </HobbyHubLayout>
  );
}
