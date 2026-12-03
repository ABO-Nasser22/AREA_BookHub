import TableBookingForm from '../../components/hobby/TableBookingForm';
import HobbyHubLayout from './HobbyHubLayout';
import styles from './TablesSuppliesPage.module.css';

/**
 * /hobby-hub/tables — ERD-aligned Hobby Table & Available Equipment Booking page.
 * Supplies shelf removed per ERD alignment audit.
 */
export default function TablesSuppliesPage() {
  return (
    <HobbyHubLayout>
      <div className={styles.stack}>
        <header className={styles.header}>
          <h1 className={styles.title}>Reserve a Hobby Table &amp; Equipment</h1>
          <p className={styles.subtitle}>
            Choose a Listed Booking across AREA Hobby Hubs, pick your date and
            hours, specify places needed, and reserve Available Equipment by the hour.
          </p>
        </header>

        <TableBookingForm />
      </div>
    </HobbyHubLayout>
  );
}
