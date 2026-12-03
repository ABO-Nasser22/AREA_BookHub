# Database Alignment Traceability Matrix (`docs/db-alignment.md`)

**Source of Truth:** Project ER Diagram & Report (`ER_Report.pdf` + `Erd_Updated_with_attributes.png`)

Entities audited against:
- `User (User_ID, FName, LName, Name, Email, Username, Password, Phone, Address[Street, City], Registration_Date, Account_Status)` with subtypes `System_Administrator`, `Library_Administrator`, `Hub_Administrator`, `Client`
- `Provider (Provider_ID, type = 'user' | 'library')` (`Client` and `Library` are subtypes)
- `Library (Library_ID, Name, Phone, Library_Location)`
- `Book (Book_ID, Author, Description, URL, Digital_or_Physical)` + `Book_Category (Category_ID, Category_Name, Description)`
- `Listed_Book (Listing_ID, Price, Status, Quantity, Rent_Capability, Rent_Price_Per_Week)`
- `Rent (Client–Listed_Book: Start_Date, End_Date, Weekly_Price, Total_Price)`
- `Order (Order_ID, Item_Count)`, `Order_Item (Item_Item_ID, Quantity; bought items only)`, `Transaction (Payment_Method, Datetime, Total_Quantity, Total_Price)`
- `Hub (Hub_ID, Hub_Name, Phone, Opening_Hours, Location)` with subtypes `Reading_Space_Hub (Price_per_Hour, Capacity)` and `Hobby_Hub`
- `Room (Name, Capacity, Price_per_hour)`, `Hobby_Category (Category_ID, Name, Description)`
- `Equipment (Equipment_ID, Name)`, `Available_Equipment (Available_Equipment_ID, Quantity, Price_per_hour)`
- `Listed_Booking (Listing_ID, Type, Available_Places)`
- `Booking (Booking_ID, Date, Start_Time, End_Time, Total_Price)` with subtypes `Normal_Booking` and `Hobby_Booking` (+ `Available_Equipment` with `Booked_Quantity`)

---

## 1. Hobby Hub Section (`/hobby-hub/*` & Account Hobby Tabs)

| GUI Element | Model / Type / Service | ERD Entity.Attribute | Status | Resolution / Mapping |
|---|---|---|---|---|
| Route `/hobby-hub` overview page (`HobbyOverviewPage`) | `HobbyOverviewPage`, `HubHero`, `CategoryChips` | `Hub`, `Hobby_Hub`, `Reading_Space_Hub`, `Hobby_Category`, `Room`, `Listed_Booking`, `Available_Equipment` | **MAP** | Refocus overview around `Hobby_Hub` venues, `Hobby_Category` list, open `Listed_Booking` table slots, `Room`/`Equipment` overview, and Book picks linking to `/books`. |
| Route `/hobby-hub/tables` (`TablesSuppliesPage` -> Hobby Tables) | `TableBookingForm`, `HOBBY_TABLE_TYPES`, `reserveHobbyTable` | `Hobby_Hub`, `Room`, `Listed_Booking`, `Booking`, `Hobby_Booking`, `Available_Equipment (Booked_Quantity)` | **MAP** | Rename to Hobby Tables reservation flow backed directly by `Hub`, `Room`, `Listed_Booking`, `Available_Equipment`, and `Booking`/`Hobby_Booking`. |
| Studio Supplies Shelf section + `hobby-supply` cart items (`TablesSuppliesPage`) | `HOBBY_SUPPLIES`, `AreaContext.cart (kind: 'hobby-supply')` | *None* (supplies inventory is not `Book` or `Available_Equipment` rental) | **REMOVE** | Remove Supplies shelf UI, `HOBBY_SUPPLIES`, and `'hobby-supply'` cart kind. |
| Route `/hobby-hub/workshops` & `/hobby-hub/workshops/:id` (`WorkshopsPage`, `WorkshopDetailPage`) | `WORKSHOPS`, `WorkshopCard`, `WorkshopFilters`, `SeatPicker`, `CalendarView`, `bookWorkshop` | *None* (requires Workshop, Host, SeatRegistration entities) | **REMOVE** | Remove routes, pages, components, filters, mock data, context state (`waitlistedWorkshopIds`, `registrations`), and nav/footer links. |
| Workshop filters (skill level, age group, format, price, date range, seat badge, waitlist) | `WorkshopFilters`, `WorkshopRegistration` | *None* | **REMOVE** | Removed along with Workshops. |
| Route `/hobby-hub/clubs` & `/hobby-hub/clubs/:id` (`ClubsPage`, `ClubDetailPage`) | `CLUBS`, `ClubCard`, `MeetupList`, `joinedClubIds`, `createdClubs`, `joinClub`, `requestClub` | *None* (requires Club, Membership, Meetup, DiscussionPost entities) | **REMOVE** | Remove routes, pages, components, Create-a-club form, announcement/discussion feed, and nav/footer links. |
| Route `/hobby-hub/showcase` (`ShowcasePage`) + member likes | `SHOWCASE_ITEMS`, `ShowcaseGrid`, `ProjectUploadForm`, `likedProjectIds`, `userProjects` | *None* (requires ShowcaseProject & Like entities) | **REMOVE** | Remove route, page, components, project upload form, and showcase feed. |
| Hobby Hub sub-navigation links (`Workshops`, `Clubs`, `Member Showcase`) | `HobbySubnav.jsx` | *None* | **REMOVE** | Keep only `Overview` (`/hobby-hub`) and `Reserve a Table` (`/hobby-hub/tables`). |
| Hobby Category chips (`Painting & Watercolor`, `Crochet & Yarn`, etc.) | `HOBBY_CATEGORIES` (`hobbyData.js`) | `Hobby_Category (Category_ID, Name, Description)` linked to `Hobby_Hub` | **MATCH** | Filter `Hobby_Hub` venues, `Room`s, and `Listed_Booking` offerings on `/hobby-hub` and `/hobby-hub/tables`. |
| Table reservation selector (Venue/Room/Table slot) | `HobbyRoom` / `Listed_Booking` | `Hub (Hub_ID, Hub_Name, Phone, Opening_Hours, Location)`, `Room (Name, Capacity, Price_per_hour)`, `Listed_Booking (Listing_ID, Type, Available_Places)` | **MATCH / MAP** | Select a `Hobby_Hub` / `Room` / `Listed_Booking` offering, respecting `Available_Places` and hourly pricing from `Room.Price_per_hour` / `Reading_Space_Hub.Price_per_Hour`. |
| Table add-ons (easel, watercolors, embroidery hoop, crochet kit) & quantities | `TABLE_ADDONS` -> `Available_Equipment` | `Equipment (Equipment_ID, Name)`, `Available_Equipment (Available_Equipment_ID, Quantity, Price_per_hour)`, `Hobby_Booking.Booked_Quantity` | **MAP** | Replaced flat `TABLE_ADDONS` with `Available_Equipment` rows + `Booked_Quantity` selector validated against remaining equipment `Quantity`. |
| Table booking confirmation & time range (`Date`, `Start_Time`, `End_Time`, `Total_Price`) | `TableReservation` -> `Booking` / `Hobby_Booking` | `Booking (Booking_ID, Date, Start_Time, End_Time, Total_Price)` + `Hobby_Booking` | **MATCH** | Align field names (`Booking_ID`, `Listing_ID`, `Hub_ID`, `Date`, `Start_Time`, `End_Time`, `Total_Price`, `Booked_Places`, `equipmentBookings`). |
| Book lovers' picks on `/hobby-hub` | `BOOK_LOVERS_PICKS` linking to `/books` | `Book (Book_ID, Author, Description)` | **MAP** | Map picks cleanly to existing `BOOKS` / `Listed_Book` entries filtered by `Book_Category`. |
| Account `My Workshops` (`/account/workshops`) & nav links | `AccountWorkshopsPage`, `AccountSidebar`, `Navbar` dropdown | *None* | **REMOVE** | Remove route, page, sidebar item, overview widget, and navbar dropdown link. |
| Account `My Clubs` (`/account/clubs`) & nav links | `AccountClubsPage`, `AccountSidebar` | *None* | **REMOVE** | Remove route, page, sidebar item, and overview widget. |
| Account `My Table Bookings` (`/account/tables`) | `AccountTablesPage` (`HobbyTableBookings`) | `Booking`, `Hobby_Booking`, `Listed_Booking`, `Available_Equipment` | **MAP** | Keep as ERD-backed `Hobby_Booking` list under `/account/tables` (and `/account/bookings`). Cancellation uses deferred-commit Undo and **deletes** the `Booking` row while restoring `Listed_Booking.Available_Places` and `Available_Equipment.Quantity` (no `status` column added to `Booking`). |

---

## 2. Sell a Book Section (`/sell`, `/sell/new`, `/account/sales`)

| GUI Element | Model / Type / Service | ERD Entity.Attribute | Status | Resolution / Mapping |
|---|---|---|---|---|
| Route `/sell` & `/sell/new` (`SellBookLandingPage`, `SellWizardPage`) | `SellHero`, `SellWizard`, `sellService` | `Provider (type='user')` + `Book` + `Listed_Book` | **MAP** | Client (`Provider.type = 'user'`) lists a `Listed_Book` associated with a `Book`. |
| ISBN-10 / ISBN-13 lookup input, sample ISBNs, external API lookup | `IsbnLookup.jsx`, `lookupBookByIsbn`, `Listing.isbn` | *None* (`Book` has no `ISBN` column) | **REMOVE** | Remove ISBN input, sample ISBN chips, and external ISBN lookup; search existing `Book` records by title/author or create a new `Book` record. |
| Publisher & Publication Year inputs (`IsbnLookup.jsx`) | `Listing.publisher`, `Listing.publishYear` | `Book.Description` (optional note) or **REMOVE** | **REMOVE** | Remove separate columns; fold any optional note into `Book.Description`. |
| Book Title & Author fields (`IsbnLookup.jsx`) | `Listing.title`, `Listing.author` | `Book (Book_ID, Author, Description, Digital_or_Physical, URL)`, `Listed_Book` | **MATCH / MAP** | `Author` is `Book.Author` (MATCH); book title stored/displayed cleanly alongside `Book.Description` (`Book.Title` label + `Book.Description`). |
| Digital or Physical selector & Digital URL field | *(missing in Sell wizard)* | `Book.Digital_or_Physical`, `Book.URL` | **MATCH** | Expose `Digital_or_Physical` (`Physical` / `Digital` / `Both`) and `URL` (when digital/both) mapped directly to `Book`. |
| Book Category select (`SELL_CATEGORIES`) | `Listing.category` | `Book_Category (Category_ID, Category_Name, Description)` | **MATCH** | Map to ERD `Book_Category` IDs/names (`Category_ID`, `Category_Name`). |
| Condition selector (`Like New`, `Very Good`, `Good`, `Acceptable`), Language, Edition, Damage flags/notes | `ConditionSelector.jsx`, `CONDITION_GRADES`, `DAMAGE_FLAGS` | `Listed_Book.Status` / `Book.Description` | **MAP** | Remove standalone `condition`, `language`, `edition`, `damageFlags` columns; encode condition/notes cleanly into `Book.Description` / `Listed_Book.Status` text (never invent columns). |
| Multi-photo upload (`PhotoUploader.jsx`) | `Listing.photos`, `PhotoUploader` | *None* (no ListingPhoto entity/attribute) | **REMOVE** | Remove `PhotoUploader.jsx`, `ListingPhoto`, and `photos` field. |
| Price & Rent Capability inputs (`PriceSuggestion.jsx`) | `Listed_Book.Price`, `Listed_Book.Quantity`, `Listed_Book.Rent_Capability`, `Listed_Book.Rent_Price_Per_Week` | `Listed_Book (Listing_ID, Price, Status, Quantity, Rent_Capability, Rent_Price_Per_Week)` | **MATCH** | Direct 1:1 controls for `Price`, `Quantity`, `Status` (`Available`/`Active`), `Rent_Capability` toggle, and `Rent_Price_Per_Week`. |
| Payout method (`AREA Store Credit +15% bonus` vs `Cash`) | `Listing.payoutType`, `CREDIT_BONUS_PERCENT`, `PriceSuggestion` | *None* (no Wallet/StoreCredit entity) | **REMOVE** | Remove payout choice, `+15%` bonus, and `storeCreditBalance`. |
| Counter-offer negotiation (`Offer Ready`, `OfferCard`, `Accept Offer` / `Decline Offer`) | `Offer`, `ListingStatus = 'Offer Ready'`, `respondToSellOffer`, `OfferCard.jsx` | *None* (no Offer entity) | **REMOVE** | Remove `OfferCard.jsx`, `respondToSellOffer`, counter-offer negotiation flow, and quote statuses (`Submitted`, `Under Review`, `Offer Ready`, `Accepted`, `Shipped/Received`, `Paid`). |
| Delivery method (`Drop-off`, `Courier pickup`, `Mail-in`), pickup address, slot, Print Shipping Label | `DeliveryOptions.jsx`, `deliveryMethod`, `pickupSlot`, `labelOpen` modal in `ListingCard.jsx` | *None* (no Shipment/Label entity; seller location comes from `User.Address` / `User.Phone` if needed) | **REMOVE** | Remove `DeliveryOptions.jsx`, shipping slip generator modal, courier pickup, and drop-off branch routing from `sellService`. |
| Stored `SellerSummary` (`totalBooksSold`, `totalEarned`, `storeCreditBalance`, `offerReadyCount`) | `SellerSummary` in `sellService.js` / `AccountSalesPage.jsx` | *None* (stored totals not an entity; derived read-only counts from `Listed_Book` are allowed) | **REMOVE / MAP** | Remove stored `SellerSummary` / `storeCreditBalance`; replace overview stats with derived read-only counts computed directly from the user's `Listed_Book`s (`activeListingsCount`, `totalCopiesListed`, `rentableListingsCount`). |
| `Listed_Book` status values (`Available` / `Active` / `Out of Stock` / `Paused`) | `ListingCard.jsx`, `AccountSalesPage.jsx` | `Listed_Book.Status` | **MATCH** | Keep statuses strictly within `Listed_Book.Status`; deleting/removing a user's `Listed_Book` removes the `Listed_Book` record via deferred-commit Undo. |

---

## 3. Wishlist / Saved Books & Bookings Status Audit

| GUI Element | Model / Type / Service | ERD Entity.Attribute | Status | Resolution / Mapping |
|---|---|---|---|---|
| `WishlistCard.jsx` in Account Overview & Bookmark "Save book" button in `BooksPage.jsx` | `AreaContext.savedBookIds`, `AuthContext.wishlist`, `accountService.removeWishlistItem` | *None* (no Wishlist entity in ERD) | **REMOVE** | Remove `WishlistCard.jsx`, `savedBookIds`, `wishlist` state, and the Bookmark save button on `BooksPage.jsx`. Keep `Add to cart` as client-side cart state before creating an `Order`. |
| `Booking.status` mutation (`'Cancelled'`) | `accountService.cancelBooking` | `Booking (Booking_ID, Date, Start_Time, End_Time, Total_Price)` (no `Status` column) | **MAP / REMOVE** | Do not keep `'Cancelled'` rows on `Booking`. Cancelling a `Booking` deletes the `Booking` row and restores `Listed_Booking.Available_Places` and `Available_Equipment.Quantity`. |
| Cart checkout converting books into mixed items | `AreaContext.checkoutCart` | `Order (Order_ID, Item_Count)`, `Order_Item (Item_Item_ID, Quantity)`, `Transaction`, `Rent` | **MAP** | `Order_Item` holds **bought items only**. Rentals create `Rent` rows (with proposed `Rent -> Order/Transaction` payment link in `docs/proposed-erd-amendments.md`). |
