# Proposed ERD Amendments (`docs/proposed-erd-amendments.md`)

**Rule:** Neither amendment introduces a new entity or table. Each is expressed strictly as a key refinement or relationship on existing ERD entities (`Rent`, `Client`, `Listed_Book`, `Order`, `Transaction`).

---

## Amendment 1: Composite Primary Key on `Rent` — `(Client, Listed_Book, Start_Date)`

### Current State in ERD
`Rent` models the relationship between `Client` and `Listed_Book` with attributes `Start_Date`, `End_Date`, `Weekly_Price`, `Total_Price`. In relational implementations where the relationship key defaults strictly to `(Client_ID, Listing_ID)`, a client borrowing the same `Listed_Book` across two periods—or renewing an active rental for another week—would collide on the primary key and overwrite prior rental history.

### Proposed Change
Define the key of `Rent` as the composite key **`(Client, Listed_Book, Start_Date)`**.

### Why It Is Strictly Necessary
1. Renewing an active book rental (`Account > Orders & Lendings` -> `Renew`) must **never overwrite or edit** the previous rental record; it inserts a brand-new rental period with `Start_Date = previous End_Date`.
2. Conflict detection across clients and full audit history of prior periods (plus distinct receipts per period) require `(Client, Listed_Book, Start_Date)` so prior rows remain intact alongside the renewal row.

### Rejected Alternative
- **Alternative:** Mutate `Rent.End_Date` and increment `Total_Price` in place on the original row.
- **Why rejected:** Overwrites historical rental duration/pricing, breaks per-period `Transaction` reconciliation, and makes it impossible to show renewals as separate history lines with individual receipts.

---

## Amendment 2: Payment Relationship Between `Rent` and `Order` / `Transaction`

### Current State in ERD
`Order_Item (Item_Item_ID, Quantity)` is explicitly restricted to **bought items only** (not rentals). `Transaction (Payment_Method, Datetime, Total_Quantity, Total_Price)` attaches at most once to an `Order`. Currently, `Rent` has no direct foreign-key relationship to `Order` or `Transaction`.

### Proposed Change
Add an optional/identifying relationship **`Rent` — paid_via — `Order` (with `Item_Count = 1` and its 1:1 `Transaction`)**, without adding `Rent` rows into `Order_Item`.

### Why It Is Strictly Necessary
1. Both initial soft-copy/physical rental checkouts and **rental renewals** collect payment (`Payment_Method`, `Datetime`, `Total_Price`) and issue a verifiable receipt tied to that specific `Rent` period (`Start_Date -> End_Date`).
2. Guarded soft-copy reader access (`/read/:listingId`) must verify that the active `Rent` period has a valid settled `Transaction` before resolving `Book.URL`.

### Rejected Alternative
- **Alternative A:** Put rentals inside `Order_Item`. **Rejected:** Explicitly violates the ERD rule `"Order_Item (bought items only, not rentals)"`.
- **Alternative B:** Duplicate `Payment_Method` and `Datetime` columns directly inside `Rent`. **Rejected:** Duplicates `Transaction` attributes across two entities instead of reusing the existing `Order`/`Transaction` payment structure.
