![](https://github.com/M-Zoghi/SteamCurrencytoToman/blob/main/Images/InfoStore.png?raw=true)

## Installation
1. Install [<img src="https://img.shields.io/badge/Tampermonkey-212121?style=flat-square&logo=tampermonkey" align="center">](https://www.tampermonkey.net/) for [<img src="https://img.shields.io/badge/Chrome-f76b6b?style=flat-square&logo=googlechrome&logoColor=white" align="center">](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
    [<img src="https://img.shields.io/badge/Firefox-ee8424?style=flat-square&logo=firefox&logoColor=white" align="center">](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey)
    [<img src="https://img.shields.io/badge/Edge-2A6FB9?style=flat-square&logo=microsoftedge&logoColor=white" align="center">](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd)
    [<img src="https://img.shields.io/badge/Opera-fa1e4e?style=flat-square&logo=opera&logoColor=white" align="center">](https://addons.opera.com/en/extensions/details/tampermonkey-beta/)

2. **Allow User Scripts (Chrome / Edge / Opera / Brave)** *(Firefox users can skip this step)*:
   - Open your browser's Extensions page (`chrome://extensions`, `edge://extensions`, or `opera://extensions`).
   - Open **Details** for **Tampermonkey** and turn on **Allow User Scripts** *(on older Chromium versions, turn on **Developer Mode** in the top-right corner instead)*.
   - Reference: [Tampermonkey FAQ #Q209](https://www.tampermonkey.net/faq.php#Q209)

3. Install Script

    [<img src="https://img.shields.io/badge/Install-Steam%20Currency%20to%20Toman%20%F0%9F%94%91-55682D?style=for-the-badge&logo=tampermonkey">](https://github.com/M-Zoghi/SteamCurrencytoToman/raw/main/SteamCurrencyToToman.user.js)

## Features
- **All 46 Steam Currencies Supported**: Automatically detects and converts prices across every Steam Store & Community Market currency (`UAH`, `USD` + CIS/SA/LATAM/MENA, `EUR`, `GBP`, `RUB`, `PLN`, `BRL`, `JPY`, `CNY`, `INR`, `KRW`, `CAD`, `AUD`, `KZT`, `SAR`, `AED`, `VND`, `IDR`, and more) with a clickable **Quick Currency Switcher** right on the widget & cart card.
- **Exact Valve Live Fee Engine**: Uses Steam's real 2-tier fee formula (reading live `g_rgWalletInfo` fee parameters when available) instead of a rough hardcoded 13% cut — accurately handling minimum 1-cent fees on cheap CS2 items and showing **"You Receive"** seller payouts in CS2 Market tooltips and the Sell Item dialog.
- **Redesigned CS2 Market & Full Steam Store Coverage**: Covers CS2 Market search grid/list cards, Wear/StatTrak™ tabs, Buy/Sell order tables, individual seller listings, live Recharts graph tooltips & axis labels, Min/Max price filter Toman previews, Store React hubs, bundles, DLCs, Search price slider, Wishlist, Personal Calendar, and Inventory.
- **Native Steam UI & Order Calculators**:
  - **Game Page Sidebar Widget**: Live TF2 Key (`🔑`) & Tour of Duty Ticket (`🎟️`) rates from Fast Keys, Iranian Steam & Dragon Steam (or Live Gift Cards & Direct Top-Up), stock badges, **"For This Game"** optimal Key + Ticket combo & wallet leftover breakdown, and **Stock-Aware** provider warnings.
  - **Shopping Cart Calculator (`/cart`)**: Native checkout summary card showing Cart Total in Toman, wallet deduction, optimal keys/tickets needed, leftover credit, and direct `Buy 🔑` / `Buy 🎟️` links to the cheapest fulfilling shops.
  - **Clean Account Dropdown & `Buy` Button**: Keeps Steam's top-right account menu minimal with a single `⚙ Currency Settings` entry (optional toggle to also show live prices in the menu).
- **3-Tab Settings, Live Prices & 3-Way Calculator Modal (`⚙` / `📊` / `🧮`)**: Override currency, switch between **TF2 Keys (+ Tickets)**, **Live Gift Cards & Direct Top-Up**, and **Direct Exchange Rate** mode, view all live shop & market rates in one place, skip out-of-stock shops, customize Toman format (`T` / `تومان`), **Persian UI (`فارسی` RTL with Vazirmatn font) & Persian digits (`۰-۹`)**, rounding mode, cache TTL, and toggle individual features — with **instant live in-place re-conversion (zero page reload)**.
- **Built-in Iranian (Jalali) Release Dates**: Automatically adds Persian calendar dates to upcoming games and Steam Personal Calendar (toggleable in Settings).
- **Cross-Origin Caching**: Uses `GM_getValue`/`GM_setValue` to share cached provider & per-currency market prices across both `store.steampowered.com` and `steamcommunity.com`.

![](https://github.com/M-Zoghi/SteamCurrencytoToman/blob/main/Images/InfoMarket.png?raw=true)

![](https://github.com/M-Zoghi/SteamCurrencytoToman/blob/main/Images/UpcomingIranianDate.png?raw=true)

## Author
Created by **[EmZi](https://github.com/M-Zoghi)** — [GitHub Repository](https://github.com/M-Zoghi/SteamCurrencytoToman) · Licensed under the MIT License.

