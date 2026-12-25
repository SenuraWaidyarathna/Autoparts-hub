# AutoParts Hub

[**Open the live demo ↗**](https://senurawaidyarathna.github.io/Autoparts-hub/) · [Test runs](https://github.com/SenuraWaidyarathna/Autoparts-hub/actions/workflows/storefront.yml)

A five-page storefront for browsing auto parts, comparing sample prices in Sri Lankan rupees and building a parts list. This started as my Web Application Development coursework at SLIIT City Uni.

**Vanilla JavaScript · HTML · CSS · Node.js test runner**  
No package installation, database, credentials or third-party scripts required.

[![AutoParts Hub homepage with a brake rotor illustration and workshop picks priced in LKR](storefront.jpg)](https://senurawaidyarathna.github.io/Autoparts-hub/)

## Try the cart

1. Start a local server from the repository root with `python -m http.server 8000 --bind 127.0.0.1`. On Windows, `py` can replace `python`.
2. Open [the local storefront](http://127.0.0.1:8000/). ES modules need an HTTP server.
3. Go to **Parts**, search for **OEM oil filter** and add it twice. The cart should show **2 units · LKR 9,200**.
4. Visit **Brands** and reload. The cart should still contain both items if browser storage is available.
5. Remove the filter. The total should return to **LKR 0**.

## What changed after the first version

| Problem | Decision | How to check |
| --- | --- | --- |
| Some buttons stored a different price from the one shown | Card and cart use the same integer LKR price | Compare the oil filter card and subtotal |
| Two timing belts shared a name | Each catalogue entry has a permanent SKU | Add both belts, then remove just one |
| A missing cart container stopped JavaScript on other pages | All pages share a cart and initialise only their own features | Open a brand dialog, then check the cart |
| Search ran only after a menu click | Attach the search handler directly to the filter form | Search by SKU immediately after loading Parts |

[Catalogue](catalogue.js) → [Search, cart and totals](store.js) → [Page interactions](script.js) · [Regression tests](store.test.mjs)

## Run the checks

With Node.js 22 or later, run `npm test`. The suite checks SKU integrity, prices, quantities, malformed storage, sorting, filtering and the shared HTML controls. It does not simulate a full browser.

Open [the browser checks](https://senurawaidyarathna.github.io/Autoparts-hub/browser-checks.html) to exercise the real pages in a 360px frame. The checks cover filter reset, local enquiry preview, brand dialogs and narrow layouts.

For manual review, use the keyboard to open and dismiss both dialogs with Escape. Try a narrow viewport, a search with no matches and a browser with storage disabled. Confirm that the dashboard totals update after removing a line.

## Scope and limitations

- **51 sample SKUs** across eight categories. Prices and model examples are illustrative. The demo makes no fitment guarantees.
- **Contact** previews an enquiry locally. **Dashboard** summarises the catalogue and the current cart. No messages, orders or payments are sent.
- The cart stores only SKU and quantity pairs. The older name-based cart is ignored because a name can refer to multiple parts. Clearing site storage clears the cart.
- A production store would need server-side pricing, inventory and order validation. Browser storage is only a convenience for this demo.
