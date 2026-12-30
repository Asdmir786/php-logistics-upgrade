# Ravaan Logistics

[Live site](https://ravaan-logistics.vercel.app/) · [Follow the parcel](https://ravaan-logistics.vercel.app/#journey) · [Dispatch desk](https://ravaan-logistics.vercel.app/desk)

A portfolio case study for upgrading a parcel tracking service to current PHP. The company, pricing and locations are fictional. No carrier, payment, live GPS, customer data or delivery integrations are involved.

## Homepage motion

Follow RW-104582 from Karachi to Lahore by scrolling past the truck. The moving packing tape opens a five-stop story. Ammi’s recipe goes into the parcel in Karachi and returns with the delivery in Lahore. The city buttons move between scans. Skip story leads directly to customer services. Scroll past Lahore to see Sunday dinner, framed by the circle around the chillies. The closing route selector carries both cities into the existing rate calculator. The dinner photograph is generated artwork. The handwritten note uses the bundled Caveat typeface under the SIL Open Font License.

The opening shot combines generated mountain and truck artwork with moving road markings, wheels and suspension. Focusing the tracker pauses the story. The playback control resumes it. Reduced motion starts paused. The domestic service selector blends between photographs after decoding each frame. Shop dispatch uses a generated portrait of the handoff. Scrolling through the delivery section pans each photograph. The harbour opens as the marker travels between the selected branches. Switching the cities replays the route. The camera and route stay still with reduced motion or a viewport under 580px tall. Run `node tests/camera.mjs` against the local server to check these behaviours.

## Run

In this directory, use PHP 8.4 with PDO SQLite enabled.

~~~powershell
./start.ps1
~~~

Alternatively, run `php -d extension=pdo_sqlite -S 127.0.0.1:4746 -t public` from this directory, omitting the extension flag if already loaded. Open [the local site](http://127.0.0.1:4746/). Keep the web root at `public` so application code and SQLite remain private. Assets are bundled, including Archivo (OFL) and icons from Lucide (ISC). Dependency installation is only needed for tests.

## Review path

1. Track RW-104582. Switch to Before. The backend attempts to run the legacy reader and fails on PHP's removed `each()` function. After uses `foreach` on the same SQLite records. The same compatibility fault affects quoting. The project never starts an end-of-life server.
2. Check the runtime, each scan timestamp, shipment and scan checksum, and SQLite status at [/upgrade](http://127.0.0.1:4746/upgrade). The checksum compares the current session’s records before and after the reader checks. It does not represent a migration from another live system.
3. Choose a branch, compare rates and reserve a collection window. Open [/desk](http://127.0.0.1:4746/desk) and choose [Staff sign in](http://127.0.0.1:4746/login). Select **Fill in** or enter the public practice ID `KHI-07` and PIN `4826`. Sign in to advance the new parcel, then follow its number back to tracking. Sign out to return to read-only access without losing shipments.
4. Each browser session owns a separate set of shipments and scans. The guest role cannot advance shipments. The dispatcher role is available to any visitor within their own session. This is a practice workflow, not enterprise authentication or a security certification. No HTTPS, automatic backups or record expiry are configured. SQLite is written to `var/shipments.sqlite` on first use. Keep the site on loopback.

## Recovery rehearsal

Run `php -d extension=pdo_sqlite tests/recovery.php` from this directory. The test creates an isolated database in a new .review folder and verifies each reader against the seeded events. It creates a SQLite backup, changes a timestamp to confirm the checksum catches it, restores the backup to a separate file and compares the full records. The preview database is untouched.

## Browser tests

The four-scene opening follows the shipment from pickup through handoff. Its controls can pause or advance the story. Entering the tracking field pauses playback. Reduced motion starts paused.

Open [Services](http://127.0.0.1:4746/#delivery) to compare road freight, express, shop dispatch, returns and document delivery. Each opens the quote form with its own tariff and weight limit. The [dashboard](http://127.0.0.1:4746/desk) opens in read-only mode with status filters and search. Enter the dispatcher role to record a scan.

Run `node tests/dispatch.mjs` for desktop, tablet and mobile menu navigation, hero controls, merchant pickup and dashboard filtering.

Run `node tests/login.mjs` to check read-only access, credential validation, scan updates and sign-out across three screen sizes.

The five chapters of [A parcel’s journey](http://127.0.0.1:4746/#journey) follow a fictional delivery from Karachi to Lahore. The native scroll position drives the background, rotating parcel, barcode scan and route. Jump directly using the city names or arrow keys. On reduced-motion and short landscape displays use the same controls without scroll pinning. The photographs are generated illustrations. The shipping label and package use CSS perspective.

Run `node tests/story.mjs` for the three-viewport chapter and reverse-scroll checks. For the operational workflows, follow the steps below.

Run `bun install --frozen-lockfile` followed by `node tests/review.mjs` with the server running and Chrome installed. The suite uses disposable sessions, creates fictional pickup records and writes screenshots under .review. The intentional legacy failure returns HTTP 500 with a safe explanation. The route graphic is a schematic of the current stage, not a measured location.

Use the four progress segments, swipe, or press the arrow keys while a control is focused to change the opening scene. The tracking field pauses playback. In Domestic delivery, the photo arrows and the service list select the same service. Run `node tests/motion.mjs` to verify the reel, reduced motion and service selection.

## Hosting

The public version serves the same assets through Vercel. The [hosting notes](hosting/README.md) describe the rendering service and the isolated visitor sessions.
