// ==UserScript==
// @name               Steam Currency To Toman
// @version            2.0.5
// @description        Converts Steam Store, Market & Wallet prices (all Steam currencies) to Toman using TF2 key pricing, with Iranian release dates & native Steam UI
// @author             EmZi
// @namespace          SteamCurrencyToToman
// @icon               https://store.steampowered.com/favicon.ico
// @match              http*://store.steampowered.com/*
// @match              http*://steamcommunity.com/*
// @grant              GM_xmlhttpRequest
// @grant              GM_getValue
// @grant              GM_setValue
// @grant              GM_deleteValue
// @grant              GM_registerMenuCommand
// @grant              unsafeWindow
// @homepageURL        https://github.com/M-Zoghi/SteamCurrencytoToman
// @supportURL         https://github.com/M-Zoghi/SteamCurrencytoToman/issues
// @updateURL          https://raw.githubusercontent.com/M-Zoghi/SteamCurrencytoToman/main/SteamCurrencyToToman.user.js
// @downloadURL        https://raw.githubusercontent.com/M-Zoghi/SteamCurrencytoToman/main/SteamCurrencyToToman.user.js
// @connect            fastkeys.ir
// @connect            iraniansteam.ir
// @connect            dragonsteam.net
// @connect            steamcommunity.com
// @connect            cdn.jsdelivr.net
// @license            MIT License
// ==/UserScript==

(function () {
    'use strict';

    // =========================================================================
    // 1. CONSTANTS, ASSETS & CONFIGURATION
    // =========================================================================

    const VERSION = '2.0.5';
    const REPO_URL = 'https://github.com/M-Zoghi/SteamCurrencytoToman';
    const AUTHOR_NAME = 'EmZi';
    const LOG_TAG = '%c[SteamCurrencyToToman] %c';
    const LOG_STYLES = ['color:#67c1f5; font-weight:bold;', ''];
    const DEFAULT_FEE_CONFIG = {
        steamFeePercent: 0.05,
        publisherFeePercent: 0.10,
        feeMin: 1,
        feeBase: 0,
    };

    const STORAGE_KEYS = {
        SETTINGS: 'sctt_settings_v2',
        CACHE_PREFIX: 'sctt_cache_v2_',
        LEGACY_LOCAL_KEY: 'SCTTData',
    };

    const MARKET_KEY_URL = 'https://steamcommunity.com/market/listings/440/Mann%20Co.%20Supply%20Crate%20Key';
    const MARKET_OVERVIEW_BASE = 'https://steamcommunity.com/market/priceoverview/?appid=440&market_hash_name=Mann%20Co.%20Supply%20Crate%20Key&currency=';
    const MARKET_TICKET_URL = 'https://steamcommunity.com/market/listings/440/Tour%20of%20Duty%20Ticket';
    const MARKET_TICKET_OVERVIEW_BASE = 'https://steamcommunity.com/market/priceoverview/?appid=440&market_hash_name=Tour%20of%20Duty%20Ticket&currency=';
    const KEY_ART_URL = 'https://community.cloudflare.steamstatic.com/economy/image/fWFc82js0fmoRAP-qOIPu5THSWqfSmTELLqcUywGkijVjZULUrsm1j-9xgEAaR4uURrwvz0N252yVaDVWrRTno9m4ccG2GNqxlQoZrC2aG9hcVGUWflbX_drrVu5UGki5sAij6tOtQ/54fx54f';
    const TICKET_ART_URL = 'https://community.steamstatic.com/economy/image/fWFc82js0fmoRAP-qOIPu5THSWqfSmTELLqcUywGkijVjZULUrsm1j-9xgEGegouSRLhsz1Xt8TnH_WJRuNVy49itMUB32JtklgoN7OzZTQxJFPEV_lfBa1irV-9C3Zr6sU6AdH457UBdvwbXdU';

    const MARKET_FAVICON = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAADF0lEQVR4AVSRa0gUURiG33POzGw7MzuzbheNtciKLkbRSleyIgszutcPIyXDoIKIILpRFEK3H9GN6EYlKGlZidW/LINSKQoq0Iwwak0tS1utxGrdPdM5lrYNPMycw/u855sZithr5EiXlZiSYfkDV+3EiU2CbkFE0CT3rMTAAohMrNJXYAycnKB3eY9whxRz0Myow/wCRcAinPojHJkRTor0LvuIzPaW9BTIDa6Qc9yhmyOcxQnQSzhCoBsWkpKS4PMNiItykRFZ6cgSiuRkLczU3VFHWcodBbHIkjmzpqPg7EGcP7YPl88fRm72SlDmWiod6VJXaOBcRpQsQhTE4jgMo0YMQ96O9Wj+0IbXb96jpu4t1mUvQ0baDHBOs6RLCVXWgKg+QlRR8A9ZMHNaCkLtnRjiT0Bu1mKkz5mKmpdvMT9tOlTm8kmXcs5SpUypBvoXufZ547AkYyYURYEDIl9XIO6EipWAqqBUS6WZK+bG+xMHgyguEKaBirtkbfZCpKdNwpSUMWho/Iz84nLce/gCE8aNQEVVTU+eaf0S6KUTW3GzIA97t2UjEBiL+MHxWLQgFVvWL4fCGLy2ibWr0jE5MArjk4ejsPQB7j9+Bc1tgLnc4kBV+Txu9FDs3LQSpRd3oSx/N3Iy56G+4ROiUS4+loPqZ/XYc7wUubsuoPD2I3AxJXPrYP30Fpp/s7qq8vkbdP0MY1B/G+PHDMXsackIfmzH05dBnCy+jw0HilBZ24BQtwNqmiACGCYcw6iiW0+UFeTsvxLKOXAF1TVBfO/6BVVVYIrR7zytx9FrlQhFAMW2QD1/ZGIaIIYeYrpRSL8N8lR0OKyovLYRB0sqUVb9CgXlz9EY6sSLphB+qFqPCMNALOL0olZbq6C4nhdWVPWQapm3njR14HRFLe7UNePGsyCqgm0gHg8cMfJ/6O5blKmHpEvFz0Xr9R0t1KNthOk+Vd/Z3X733RfUfQ3D8ViAGL0Py9MuMzIrHen2FMiH1jObWuKofzvxmKtVyyqhXrsZXjsCW2BZzcQwS7juzpIZmZWO5DcAAAD//9mcDx8AAAAGSURBVAMAuGEjOcYdU2UAAAAASUVORK5CYII=';
    const LAST_UPDATE_ICON = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAACBElEQVR4AaSST2hTQRDGf/NeSRMUTUsvWsWLgiCCRUUQPIiCR0UoWqwgBT3VJHoQL0KusVCSgAcFFaUHJQj2JCh68KRQi3gRCvUQ/yIUG9T+0+w4u8WQlkYPHd43b3Znvm/mvd2IVdqKAnqeHs1R0CxPDY/0At2t+iwRsMKUZnhCB+MoWSOlUTpJ8EOz8VnNRdc1Fw9oJj6qF9lseRoCmieJ44P5w9Q4KSWSht1SZp8UqDnRbro4R1pvInrbatcuEeAbD0nSibLBiPdZZpG6Z8zZZqTm3GMp8tYCwgQ2+k7SHGGWYzLEF1Yyocp3ecGUXibJCePs8GVBwLr2M828jTtKK5vhIx31AzZdgTnqztHvSxcFHD22eGVo+cgNfkme375AYcyIu3xsb2wAHxLiEP3HCdStxF4skkR4Dew1oL3EmqfNx//AHqeM+XzougAjpIyY4RIb4+dMs4kWpjmOs55E1MZdXxIE2ku8sROo0GUnvk7324BbfHI5wuVJ8UBrVGSYCZ8PAjrIdvuaQ6hAO7g4OuiTzbDOp0hQZYZ38om+v7kgQIKfRh5gSs64r1yLkKoR0natX2qWccM8axhxs9yjg21Swf/EoBF5L8O8l3J91HAnLrtBKdZv2X4KYUKVSZQrLLA1LtEneRxNFgSa1o1QinyWEqejMr12wa7KEJONZFPwBwAA///Nt6gKAAAABklEQVQDANSPqiHtvF0gAAAAAElFTkSuQmCC';

    const PROVIDERS = {
        fk: {
            id: 'fk',
            name: 'Fast Keys',
            url: 'https://fastkeys.ir/products/tf2-key',
            cls: 'fksteamprice',
            popupCls: 'popupfksteamprice',
            favicon: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAACzklEQVR4AXxTTUhbQRD+dqNt1LMWiUWCwVQjSk4aDBKoxB/wZiEWDx56bYM/p0YPhR48KCTYQ3u0akUkGhQPetCojdWDJkrRVDQitRjjTVCTqnmd2VaoBft4s+y+t/PNN9/MSPx5jEbjI7vd7unu7v46NjaWnJyc1IaHh7WhoSFtYmJC8/v9qd7e3mhdXd3boqKix3/coACKi4uflJWVfWxtbX2Tl5dnCQQCD/v7++H1euHz+dDX14eRkZEHUkpzS0vLa5vN9qm0tNTKIJIjE4CvubnZGY1GdYODg9jZ2cHFxQU0TVOWTCZxcHCA0dFRLC4uioaGBrvVan1XWFholPn5+S8aGxufbm5uIhgMKgedTgchBAdQJoQARVcWDocxNzcHp9Nps1gsL2V1dbULgG5paUldEELQ8f6Xwbe2tnB0dCQcDsczWVFRYVpbW8P19bXySqfTioU6/GdZXV2FyWQyyOzsbP3h4aGiXFBQgNraWuTk5NwBYfqMdasJnxOJBK6uroS8ubnB5eWlAqCcYDAY0NHRAbfbrYz3Ho8HXV1d6OnpQX19PWOxM05PT3+Xkb8w+tnZGTIzM8F6LCwsgG1+fh6zs7NglpQu4vH4XXYsSlZWlmKwsbGB6elpLhUikQhY8fX1dYRCISwvL2NgYABcTg7IgXJzcyHPz89/Uj3B4qVSKZycnCgwBr41vnx8fIwglZlZMltqOMVWUv1jlZWVyMjIYGBVSrX5ZxFC3PlXVVWF3d3duFxZWfEDSNfU1CgWjE7ne18Wvby8XIlNXRmQRPnDzMxMiAVyOByKPl/6G4j3nCIbtTB3IQsbjsViXrm/v/+dhHGPj49/MZvNWltbG0pKSkD9ocCEENDr9aCZAQ0SmOnU1FSEUn/1jR41jdvb2+G9vb3nNL5eatEfTU1N6OzsRHt7u+oF7gGXywUaqgRN5XuqkIt8PnOevwAAAP//4InftgAAAAZJREFUAwA0DlaXQT/VpwAAAABJRU5ErkJggg==',
        },
        ir: {
            id: 'ir',
            name: 'Iranian Steam',
            url: 'https://iraniansteam.ir/tf2',
            cls: 'irsteamprice',
            popupCls: 'popupirsteamprice',
            favicon: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABx0lEQVR4AaSRTUhUURTHf+8+nBlp3mhFThRCTcxUtMhajBAPYqZFi9pERESkURFItaiFbYImojZtZt1CW1gDZQMtQjeiDIPgiGs/QBTUjfg5ouPIeMf34M3gVUcFL1z+5x7O/3fuvUdwxHU4QDcn6vt5lE6nI5lMpn57z4MBSUIeD/3+Y7wzTbM3HA5PHR7Qod+tcjMQMrioIzLbjaVYlAJFf6OL7+Kza37zX1BS69EYLyzIj0qNc9gNiHFaG9d6vLPyw6UzCOOUliouYw5FmHM8iqiAV5xkg3SdKN48fw7chohX54q3riVeZpui0bOK0zmogCJNNVVcOF6rYboeDjePxb2ta/8HrwcCWc/o2PRTITocX1lUgGSuWoPA/A3ueJsvGz7fi5n2Hw2LsU96YGYaa34rZacTqIAREnKD1ppVf3s+l38fbGvrcnf+Ibieo1GIuC7lG8dXFhXQR2H2K98SX5LPQvfvJX2p1O0g5BvhcUTKtzEolJ1OoAKcpC0uaDBA1EGLdfVfdm6vXRGwBkNWu+xr+LuXsZSrCLgKE+vw3Jrmzweglww7tSLALrwCnX54EgXrFXZm994XYJdbH7fUApNUWFsAAAD//7TtisYAAAAGSURBVAMA3Zp1IYz5quEAAAAASUVORK5CYII=',
        },
        dr: {
            id: 'dr',
            name: 'Dragon Steam',
            url: 'https://dragonsteam.net/tf2/mann-co-supply-crate-key',
            priceApi: 'https://dragonsteam.net/api/tf2/prices',
            stockApi: 'https://dragonsteam.net/api/tf2/inventory-summary',
            cls: 'dragonsteamprice',
            popupCls: 'popupdragonsteamprice',
            favicon: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAADHklEQVR4AVyS3W8UVRjGf2dmh+7sDmuRllVi3e2mUPstUSP1ZjcQ02pMFMOVRGJIavRKL4z/hBdeEG5oJJGYKBol0ZhIwkVNcAX8gFC+2tKlmy7Q7XbZj86y3Z2dOZxpmyYwOU/eOTPv85znfc+r8dQTj8eTCt8ozMfjMamiD/Ue978ln0rnCYFYLHZSJUwpHFNIhEyXsEI82kpsD7nHpJRTmznq98baElAn/SGEmDBNSbTDI9HlsW8Q9vbA/kGNkV6HaNQlGGTCz92gs+FgU3XMMCSvDHh8+q7LF+87fJRqMXbwOdp7jtC/7yAD/TvpjjuEw3Jsk4Om1JKaJiYsC/r6dN4b0xkY1uja00nq9QBvJdd4qfdZ9GA/nbv2MzT0PIluD8NYd5JUJcijkYhkdDTA6GsewoTFRpQrhR7+Xh4hk5cU8j9x/eL3lAv3aLW6GBk2VTnrRRzVQKR0XdDT3eLQuGS1pqPrNfLL8N3ZIBf+iZG+lOPi1QzFcoaFbJMXXwix4xmJampKAxKlkuTGLRfNcQms2VRXPGZvV1laqnHixCVm5+oMvdxO1RbUHzVo2k3aDA9NI+ELKA3J6qrD4kydWKDB/+k8l/+dx6ldQ/dWyWQC5BZ3USm3USisICs2NFvKwcYtZASC+7kWV/+rU19p4NoNysUH3Jh5yFefBzn8Zjux3RWq1RKaV8Iu2lTL+AIZ38GUJwUh1YfmWou5xSbDnQ4HXg3ywSGLmXmXjkCeju02kVCN3s4KuaUmhYqOmpspX+C0qoGyHaC2ZtCxQ8dsE8QiDtPTDt+e1zl7WZDPO7yxp8He3Q5zSyaVuu7TTmsLCwt/qm5OlmyDO8Uw0grR1xviwwM6n70j+PIwfPK2xhG1H+zWuX7fIls08Twx6XN9B2Sz2Y8R2rnpbJAf0iF+n7VI5y0eahGsnRbutjAXbpqc+SvMlbsmDUc7t85RHtYFVESpjds1MTl9x+DMeYPjv2zj6x91jv9scPI3g1/TAeZyOk0H/+Rxn+NjS8Df+KquK1K2zanlghpCfwqLUKnIjOtySuWk/BwVt9ZjAAAA///2DmFTAAAABklEQVQDANLIU6Diw3D7AAAAAElFTkSuQmCC',
        },
    };

    const PROVIDER_ORDER = ['fk', 'ir', 'dr'];

    const TICKET_PROVIDERS = {
        fk: {
            id: 'fk',
            name: 'Fast Keys',
            url: 'https://fastkeys.ir/products/tf2-tod',
            favicon: PROVIDERS.fk.favicon,
        },
        dr: {
            id: 'dr',
            name: 'Dragon Steam',
            url: 'https://dragonsteam.net/tf2/tour-of-duty-ticket',
            favicon: PROVIDERS.dr.favicon,
        },
    };
    const TICKET_PROVIDER_ORDER = ['fk', 'dr'];

    const GIFTCARD_PROVIDER_ORDER = ['fk', 'dr', 'fk_topup'];
    const FASTKEYS_TOPUP_URL = 'https://fastkeys.ir/products/steam-topup';
    const FASTKEYS_TOPUP_CURRENCIES = new Set(['USD', 'UAH', 'RUB', 'KZT']);
    const GIFTCARD_REGIONS = {
        fk: {
            USD: 'https://fastkeys.ir/products/steam-wallet?region=usa',
            UAH: 'https://fastkeys.ir/products/steam-wallet?region=ua',
            EUR: 'https://fastkeys.ir/products/steam-wallet?region=euro',
            GBP: 'https://fastkeys.ir/products/steam-wallet?region=pound',
            INR: 'https://fastkeys.ir/products/steam-wallet?region=inr',
            JPY: 'https://fastkeys.ir/products/steam-wallet?region=jpy',
            MYR: 'https://fastkeys.ir/products/steam-wallet?region=myr',
            THB: 'https://fastkeys.ir/products/steam-wallet?region=thb',
            BRL: 'https://fastkeys.ir/products/steam-wallet?region=brl',
            TWD: 'https://fastkeys.ir/products/steam-wallet?region=twd',
            AED: 'https://fastkeys.ir/products/steam-wallet?region=aed',
            CNY: 'https://fastkeys.ir/products/steam-wallet?region=cny',
        },
        dr: {
            USD: 'https://dragonsteam.net/products/steam/steam-global',
            UAH: 'https://dragonsteam.net/products/steam/steam-ukraine',
            EUR: 'https://dragonsteam.net/products/steam/steam-euro',
            INR: 'https://dragonsteam.net/products/steam/steam-india',
            IDR: 'https://dragonsteam.net/products/steam/steam-indonesia',
            BRL: 'https://dragonsteam.net/products/steam/steam-brazil',
            CNY: 'https://dragonsteam.net/products/steam/steam-china',
        },
    };

    function getGiftCardUrl(providerId, currencyCode) {
        if (providerId === 'fk_topup') {
            return FASTKEYS_TOPUP_CURRENCIES.has(currencyCode) ? FASTKEYS_TOPUP_URL : null;
        }
        return GIFTCARD_REGIONS[providerId]?.[currencyCode] || null;
    }

    const DEFAULT_SETTINGS = {
        uiLanguage: 'en',                  // 'en' | 'fa' (Persian UI with RTL)
        currencyOverride: 'AUTO',          // 'AUTO' or ISO code (e.g. 'UAH', 'USD', 'EUR', 'JPY', ...)
        cacheTtlMinutes: 30,               // 1 - 1440 minutes
        pricingMode: 'tf2',                // 'tf2' (TF2 key pricing) | 'direct' (custom exchange rate)
        directRateToman: 0,                // Full Toman per 1 unit of active currency (when pricingMode === 'direct')
        enabledProviders: {
            fk: true,
            ir: true,
            dr: true,
        },
        preferredProvider: 'CHEAPEST',     // 'CHEAPEST' | 'fk' | 'ir' | 'dr'
        excludeOutOfStock: true,           // Skip providers with 0 stock when picking cheapest (falls back if all are 0)
        stockAwareProvider: true,          // Warn when cheapest shop lacks enough keys for game/cart & pick fulfilling shop
        useTf2Tickets: true,               // Combine TF2 Keys + Tour of Duty Tickets (🎟️) for optimal cost & minimal leftover
        customKeyPriceToman: 0,            // Full Toman override (0 = disabled, use live providers)
        tomanUnit: 'thousands',            // 'thousands' (3,100 T, classic) | 'full' (3,100,000 T)
        tomanLabelStyle: 'short-en',       // 'short-en' ('T') | 'fa' ('تومان')
        usePersianDigits: false,           // Convert rendered digits to Persian numerals (۰-۹)
        storeRoundingMode: 'ceil',         // 'ceil' (whole keys if >1 key) | 'exact' (fractional)
        showKeyCount: true,                // Show "(20🔑)" beside Toman price
        showOriginalOnStore: false,        // Keep original price next to converted price on store
        showWalletTooltip: true,           // Custom Steam-styled hover tooltip with wallet math
        showSellerNetTooltip: true,        // Show Valve live fee seller-net ("You Receive") on Market tooltips
        showFilterPreview: true,           // Live Toman preview under CS2 Market Min/Max price inputs
        showChartAxisToman: true,          // Show compact Toman labels on Market Recharts price axes
        showGameWidget: true,              // Game page sidebar TF2 key price widget + game breakdown
        showCartCalculator: true,          // Native Steam Cart TF2 key & leftover summary card
        showBuyKeyButton: true,            // Game page "Buy 🔑" button next to Ignore
        showLoadingBar: true,              // Top progress bar during live fetches
        enableIranianDates: true,          // Integrated Steam Upcoming Iranian Date (Jalali calendar)
        debugLogs: false,                  // Verbose console logging
    };

    const I18N = {
        en: {
            widgetTitle: 'TF2 Key Pricing',
            giftCardTitle: 'Gift Cards & Top-Up',
            fkTopupName: 'Fast Keys Top-Up',
            directRateTitle: 'Direct Rate Pricing',
            lastUpdated: 'Last Updated',
            loading: 'Loading...',
            error: 'Error',
            notOffered: 'N/A',
            never: 'Never',
            lowStock: 'Low stock',
            inStock: 'in stock',
            buyKeys: 'Buy 🔑',
            buyTickets: 'Buy 🎟️',
            buyGiftCard: 'Buy 🎁',
            buyKeysFrom: 'Buy {keys}🔑 from {provider}',
            buyTicketsFrom: 'Buy {tickets}🎟️ from {provider}',
            buyGiftCardFrom: 'Buy Gift Card from {provider}',
            buyKeysTooltip: 'Buy TF2 Keys ({provider})',
            buyTicketsTooltip: 'Buy Tour of Duty Tickets ({provider})',
            viewMarketKeyTip: 'View Mann Co. Supply Crate Key on Steam Market',
            viewMarketTicketTip: 'View Tour of Duty Ticket on Steam Market',
            fkTopupTip: 'Direct Steam Wallet Top-Up on Fast Keys',
            switchCurrencyTip: 'Click to switch Steam currency (all 46 currencies)',
            feeIncludedTip: '{pct}% service fee included',
            steamMarket: 'Steam Market',
            tf2Ticket: 'TF2 Ticket 🎟️',
            marketTicket: 'Market 🎟️',
            gcNotSupported: 'No live gift cards for {code} — switch to TF2 Keys or set a manual Direct Rate',
            gcCardsAvail: '{count} cards',
            thisGame: 'This Game',
            coveredByWallet: '✓ Covered by wallet',
            needKeys: 'Need {keys}🔑 ({cost})',
            needShort: '{keys}🔑 ({cost})',
            needItems: 'Need {items} ({cost})',
            needItemsShort: '{items} ({cost})',
            leftover: 'Leftover: +{amount}',
            originalPrice: 'Original Price:',
            youReceive: 'You Receive:',
            yourWallet: 'Your Wallet:',
            youNeed: 'You Need:',
            canBuyIt: 'You can buy it!',
            feeCut: '-{pct}% fee',
            srcOverride: 'Manual Override',
            srcWallet: 'Steam Wallet',
            srcMeta: 'Store Metadata',
            srcAuto: 'Auto-Detected',
            calcTomanPlaceholder: 'e.g. 1,550,000',
            lblShortEn: 'T (e.g. 3,100 T)',
            lblShortFa: 'تومان (e.g. 3,100 تومان)',
            close: 'Close',
            byAuthor: 'by {author}',
            cartCardTitle: 'TF2 Key Checkout Estimate',
            cartTotal: 'Cart Total',
            keysNeeded: 'Keys to Buy',
            walletLeftover: 'Est. Wallet Leftover',
            lowStockNote: '{cheapest} has only {stock} keys — using {fallback}',
            allLowStockNote: 'No single shop has {need} keys in stock right now',
            currencySettings: 'Currency Settings',
            settingsTitle: 'Steam Currency To Toman',
            tabSettings: 'Settings',
            tabPrices: 'Live Prices',
            tabCalculator: 'Calculator',
            activeCurrency: 'Active Currency',
            notDetected: 'Not detected',
            updatedAt: 'Updated {time}',
            notCached: 'Not cached yet',
            secRegion: 'Language, Region & Currency',
            lblUiLang: 'Interface Language',
            descUiLang: 'Switch widget, tooltips, and settings between English & Persian',
            lblCurrOverride: 'Currency / Region Override',
            descCurrOverride: 'Force any of the 46 Steam currencies instead of auto-detection',
            autoDetect: 'Auto-Detect (Recommended)',
            secPricing: 'Pricing Mode & TF2 Key Providers',
            lblPricingMode: 'Pricing Mode',
            descPricingMode: 'Use live TF2 key market rates or a custom direct exchange rate',
            modeTf2: 'TF2 Key Pricing (Market Net)',
            modeGiftCard: 'Live Gift Cards & Direct Top-Up (FK / DR)',
            modeDirect: 'Manual Direct Rate (Custom Toman/Unit)',
            lblDirectRate: 'Direct Rate (Full Toman per 1 unit)',
            descDirectRate: 'e.g. 2300 for 1₴ or 85000 for $1 when using Direct Mode',
            lblKeySource: 'Key Price Source',
            descKeySource: 'Pick cheapest automatically or lock to one shop',
            prefCheapest: 'Auto — Cheapest Available',
            lblExcludeOos: 'Skip out-of-stock shops',
            descExcludeOos: 'Ignore providers with 0 keys in stock when picking cheapest',
            lblStockAware: 'Stock-aware game & cart recommendations',
            descStockAware: 'Warn when cheapest shop lacks enough keys & highlight a shop that can fulfill',
            lblUseTickets: 'Factor in TF2 Tour of Duty Tickets (🎟️)',
            descUseTickets: 'Combine keys + tickets (Fast Keys / Dragon Steam) for lower cost & less leftover',
            lblCustomKey: 'Manual Key Price (Full Toman)',
            descCustomKey: 'Set > 0 (e.g. 155000) to override live shop prices',
            lblCacheTtl: 'Price Cache Duration (minutes)',
            descCacheTtl: 'Shared across Store & Community (default: 30)',
            secDisplay: 'Display & Formatting',
            lblTomanUnit: 'Toman Format',
            descTomanUnit: 'Shorthand in thousands or full Toman digits',
            unitThousands: 'Thousands — e.g. 3,100 T',
            unitFull: 'Full Toman — e.g. 3,100,000 T',
            lblTomanStyle: 'Currency Label',
            descTomanStyle: 'Show "T" or Persian "تومان"',
            lblPersianDigits: 'Use Persian digits (۰-۹)',
            descPersianDigits: 'Render converted numbers using Persian numerals',
            lblStoreRound: 'Store Key Rounding',
            descStoreRound: 'Round games > 1 key up to whole keys or use exact fraction',
            roundCeil: 'Whole Keys (Ceil > 1🔑)',
            roundExact: 'Exact Fractional Keys',
            lblShowKeys: 'Show key count (🔑)',
            descShowKeys: 'Display required TF2 keys alongside Toman price',
            lblShowOrigStore: 'Keep original price on Store',
            descShowOrigStore: 'Show original store currency next to Toman price',
            lblWalletTip: 'Wallet-aware hover tooltips',
            descWalletTip: 'Show original price, wallet deduction, and remaining keys needed',
            lblSellerNet: 'CS2 Market "You Receive" seller net',
            descSellerNet: 'Calculate exact Valve live fee payout in Market tooltips & Sell dialog',
            secUi: 'Steam UI & Extra Features',
            lblFilterPreview: 'CS2 Market Min/Max filter Toman preview',
            descFilterPreview: 'Show live Toman values under Market price filter inputs',
            lblChartAxis: 'Market price chart axis Toman labels',
            descChartAxis: 'Add compact Toman equivalents on Recharts price axes',
            lblGameWidget: 'Game page TF2 Key widget & breakdown',
            descGameWidget: 'Native Steam sidebar card with key rates & game leftover math',
            lblCartCalc: 'Shopping Cart key & leftover calculator',
            descCartCalc: 'Show checkout key count & leftover credit on /cart',
            lblBuyBtn: 'Game page "Buy 🔑" button',
            descBuyBtn: 'Quick-link button next to Ignore pointing to cheapest shop',
            lblLoadingBar: 'Top fetch progress bar',
            descLoadingBar: 'Subtle progress bar while fetching fresh prices',
            lblIrDates: 'Iranian (Jalali) release dates',
            descIrDates: 'Add Persian calendar dates to upcoming games & Personal Calendar',
            lblDebug: 'Verbose debug logs',
            descDebug: 'Log detailed detection & conversion diagnostics in console',
            btnRefresh: 'Refresh Prices',
            btnReset: 'Reset Defaults',
            btnCancel: 'Cancel',
            btnSave: 'Save & Apply',
            searchCurrencyPlaceholder: 'Search currency (UAH, USD, JPY, Euro...)',
            calcTitle: 'Live 3-Way Converter',
            calcCurrencyLabel: 'Steam Currency',
            calcSteamAmt: 'Steam Price',
            calcKeysAmt: 'TF2 Keys (🔑)',
            calcTomanAmt: 'Toman (Full)',
            calcWholeKeys: 'Optimal Buy Needed',
            calcLeftover: 'Wallet Leftover',
            calcSellerNet: 'Seller Receives (Valve Live Fee)',
            calcRateNote: 'Active Key Rate',
            calcTicketRateNote: 'Active Ticket Rate',
            calcFetching: 'Fetching Steam Market key rate...',
            sellBuyerPays: 'Buyer pays:',
            sellYouReceive: 'You receive:',
            filterMin: 'Min',
            filterMax: 'Max',
        },
        fa: {
            widgetTitle: 'قیمت کلید TF2',
            giftCardTitle: 'گیفت کارت و شارژ مستقیم',
            fkTopupName: 'فست کیز (شارژ مستقیم)',
            directRateTitle: 'نرخ مستقیم تومان',
            lastUpdated: 'آخرین بروزرسانی',
            loading: 'در حال بارگذاری...',
            error: 'خطا',
            notOffered: 'ندارد',
            never: 'هرگز',
            lowStock: 'موجودی کم',
            inStock: 'موجود',
            buyKeys: 'خرید 🔑',
            buyTickets: 'خرید 🎟️',
            buyGiftCard: 'خرید 🎁',
            buyKeysFrom: 'خرید {keys}🔑 از {provider}',
            buyTicketsFrom: 'خرید {tickets}🎟️ از {provider}',
            buyGiftCardFrom: 'خرید گیفت کارت از {provider}',
            buyKeysTooltip: 'خرید کلید TF2 ({provider})',
            buyTicketsTooltip: 'خرید تیکت TF2 ({provider})',
            viewMarketKeyTip: 'مشاهده کلید TF2 در مارکت استیم',
            viewMarketTicketTip: 'مشاهده تیکت TF2 در مارکت استیم',
            fkTopupTip: 'شارژ مستقیم کیف پول استیم در فست کیز',
            switchCurrencyTip: 'برای تغییر ارز استیم کلیک کنید (هر ۴۶ ارز)',
            feeIncludedTip: 'شامل {pct}٪ کارمزد سرویس',
            steamMarket: 'مارکت استیم',
            tf2Ticket: 'تیکت TF2 🎟️',
            marketTicket: 'مارکت 🎟️',
            gcNotSupported: 'گیفت کارت زنده برای {code} موجود نیست — از کلید TF2 یا نرخ دستی استفاده کنید',
            gcCardsAvail: '{count} کارت',
            thisGame: 'این بازی',
            coveredByWallet: '✓ با والت قابل خرید است',
            needKeys: 'نیاز به {keys}🔑 ({cost})',
            needShort: '{keys}🔑 ({cost})',
            needItems: 'نیاز به {items} ({cost})',
            needItemsShort: '{items} ({cost})',
            leftover: 'باقیمانده والت: +{amount}',
            originalPrice: 'قیمت اصلی:',
            youReceive: 'دریافتی شما:',
            yourWallet: 'موجودی والت:',
            youNeed: 'مقدار مورد نیاز:',
            canBuyIt: 'موجودی والت کافی است!',
            feeCut: '({pct}٪ کارمزد)',
            srcOverride: 'انتخاب دستی',
            srcWallet: 'کیف پول استیم',
            srcMeta: 'اطلاعات صفحه',
            srcAuto: 'تشخیص خودکار',
            calcTomanPlaceholder: 'مثلاً 1,550,000',
            lblShortEn: 'T (مثلاً 3,100 T)',
            lblShortFa: 'تومان (مثلاً 3,100 تومان)',
            close: 'بستن',
            byAuthor: 'ساخته شده توسط {author}',
            cartCardTitle: 'محاسبه‌گر کلید سبد خرید',
            cartTotal: 'جمع سبد خرید',
            keysNeeded: 'کلید مورد نیاز',
            walletLeftover: 'باقیمانده تقریبی والت',
            lowStockNote: 'موجودی {cheapest} فقط {stock} کلید است — پیشنهاد: {fallback}',
            allLowStockNote: 'هیچ فروشگاهی الان {need} کلید موجودی ندارد',
            currencySettings: 'تنظیمات تبدیل ارز',
            settingsTitle: 'تبدیل ارز استیم به تومان',
            tabSettings: 'تنظیمات',
            tabPrices: 'قیمت‌های زنده',
            tabCalculator: 'ماشین‌حساب',
            activeCurrency: 'ارز فعال',
            notDetected: 'شناسایی نشد',
            updatedAt: 'بروزرسانی {time}',
            notCached: 'هنوز کش نشده',
            secRegion: 'زبان، ریجن و ارز',
            lblUiLang: 'زبان رابط کاربری',
            descUiLang: 'تغییر زبان ویجت، تولتیپ و تنظیمات بین فارسی و انگلیسی',
            lblCurrOverride: 'تغییر دستی ارز / ریجن',
            descCurrOverride: 'انتخاب دستی هرکدام از ۴۶ ارز استیم به‌جای تشخیص خودکار',
            autoDetect: 'تشخیص خودکار (پیشنهادی)',
            secPricing: 'روش محاسبه و فروشگاه‌های کلید',
            lblPricingMode: 'روش محاسبه قیمت',
            descPricingMode: 'محاسبه با نرخ کلید TF2 یا نرخ مستقیم گیفت‌کارت',
            modeTf2: 'قیمت کلید TF2 (خالص مارکت)',
            modeGiftCard: 'گیفت کارت و شارژ مستقیم زنده (FK / DR)',
            modeDirect: 'نرخ مستقیم دستی (تومان به ازای ۱ واحد)',
            lblDirectRate: 'نرخ مستقیم (تومان کامل برای هر ۱ واحد)',
            descDirectRate: 'مثلاً ۲۳۰۰ برای ۱ گریونا یا ۸۵۰۰۰ برای ۱ دلار در حالت مستقیم',
            lblKeySource: 'منبع قیمت کلید',
            descKeySource: 'انتخاب خودکار ارزان‌ترین یا قفل روی یک فروشگاه',
            prefCheapest: 'خودکار — ارزان‌ترین موجود',
            lblExcludeOos: 'نادیده گرفتن فروشگاه‌های ناموجود',
            descExcludeOos: 'فروشگاه‌هایی با موجودی صفر در انتخاب ارزان‌ترین لحاظ نشوند',
            lblStockAware: 'بررسی موجودی برای بازی و سبد خرید',
            descStockAware: 'هشدار کمبود موجودی و معرفی ارزان‌ترین فروشگاه با موجودی کافی',
            lblUseTickets: 'لحاظ کردن تیکت TF2 (🎟️)',
            descUseTickets: 'ترکیب کلید و تیکت (فست کیز / دراگون استیم) برای کاهش هزینه و باقیمانده والت',
            lblCustomKey: 'قیمت دستی کلید (تومان کامل)',
            descCustomKey: 'عدد بزرگتر از ۰ (مثلاً ۱۵۵۰۰۰) برای جایگزینی نرخ فروشگاه‌ها',
            lblCacheTtl: 'مدت زمان کش قیمت‌ها (دقیقه)',
            descCacheTtl: 'مشترک بین فروشگاه و مارکت (پیش‌فرض: ۳۰)',
            secDisplay: 'نمایش و فرمت اعداد',
            lblTomanUnit: 'واحد نمایش تومان',
            descTomanUnit: 'نمایش خلاصه (هزار تومان) یا تومان کامل',
            unitThousands: 'هزار تومان — مثلاً ۳,۱۰۰ تومان',
            unitFull: 'تومان کامل — مثلاً ۳,۱۰۰,۰۰۰ تومان',
            lblTomanStyle: 'برچسب واحد تومان',
            descTomanStyle: 'نمایش «T» یا «تومان»',
            lblPersianDigits: 'استفاده از ارقام فارسی (۰-۹)',
            descPersianDigits: 'نمایش اعداد تبدیل‌شده با ارقام فارسی',
            lblStoreRound: 'گرد کردن کلید در فروشگاه',
            descStoreRound: 'گرد به بالا برای بازی‌های بالای ۱ کلید یا مقدار دقیق کسری',
            roundCeil: 'کلید کامل (گرد به بالا بالای ۱🔑)',
            roundExact: 'مقدار دقیق کسری',
            lblShowKeys: 'نمایش تعداد کلید (🔑)',
            descShowKeys: 'نمایش تعداد کلید TF2 کنار مبلغ تومان',
            lblShowOrigStore: 'حفظ قیمت اصلی در فروشگاه',
            descShowOrigStore: 'نمایش قیمت اصلی ارز استیم کنار مبلغ تومان',
            lblWalletTip: 'تولتیپ محاسبه با والت',
            descWalletTip: 'نمایش قیمت اصلی، کسر موجودی والت و کلید باقیمانده مورد نیاز',
            lblSellerNet: 'محاسبه دریافتی فروشنده در مارکت CS2',
            descSellerNet: 'محاسبه دقیق کارمزد زنده استیم در تولتیپ مارکت و پنجره فروش',
            secUi: 'رابط کاربری و امکانات جانبی',
            lblFilterPreview: 'پیش‌نمایش تومانی فیلتر Min/Max مارکت CS2',
            descFilterPreview: 'نمایش معادل تومانی زیر کادرهای فیلتر قیمت مارکت',
            lblChartAxis: 'برچسب تومانی محور نمودار قیمت مارکت',
            descChartAxis: 'افزودن معادل تومانی خلاصه روی محورهای نمودار مارکت',
            lblGameWidget: 'ویجت کلید و خلاصه خرید در صفحه بازی',
            descGameWidget: 'کارت نیتیو استیم شامل قیمت کلیدها و محاسبه باقیمانده والت',
            lblCartCalc: 'ماشین‌حساب سبد خرید استیم',
            descCartCalc: 'نمایش کلید مورد نیاز و باقیمانده والت در صفحه سبد خرید',
            lblBuyBtn: 'دکمه «خرید 🔑» در صفحه بازی',
            descBuyBtn: 'لینک مستقیم به ارزان‌ترین فروشگاه کنار دکمه Ignore',
            lblLoadingBar: 'نوار پیشرفت بالای صفحه',
            descLoadingBar: 'نمایش نوار باریک هنگام دریافت قیمت‌های تازه',
            lblIrDates: 'تاریخ شمسی بازی‌های آینده',
            descIrDates: 'افزودن تاریخ شمسی به صفحه بازی‌های آینده و تقویم شخصی',
            lblDebug: 'لاگ‌های دیباگ کنسول',
            descDebug: 'ثبت جزئیات تشخیص ارز و تبدیل در کنسول مرورگر',
            btnRefresh: 'بروزرسانی قیمت‌ها',
            btnReset: 'بازنشانی پیش‌فرض',
            btnCancel: 'انصراف',
            btnSave: 'ذخیره و اعمال',
            searchCurrencyPlaceholder: 'جستجوی ارز (UAH, USD, JPY, Euro...)',
            calcTitle: 'تبدیل زنده سه‌طرفه',
            calcCurrencyLabel: 'ارز استیم',
            calcSteamAmt: 'مبلغ استیم',
            calcKeysAmt: 'تعداد کلید (🔑)',
            calcTomanAmt: 'تومان (کامل)',
            calcWholeKeys: 'بهترین ترکیب خرید',
            calcLeftover: 'باقیمانده والت',
            calcSellerNet: 'دریافتی فروشنده (کارمزد دقیق استیم)',
            calcRateNote: 'نرخ کلید فعال',
            calcTicketRateNote: 'نرخ تیکت فعال',
            calcFetching: 'در حال دریافت نرخ کلید مارکت استیم...',
            sellBuyerPays: 'پرداختی خریدار:',
            sellYouReceive: 'دریافتی شما:',
            filterMin: 'حداقل',
            filterMax: 'حداکثر',
        },
    };

    const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

    function toPersianDigits(str) {
        return String(str).replace(/\d/g, d => PERSIAN_DIGITS[d]);
    }

    function normalizeDigitsToAscii(str) {
        return String(str || '')
            .replace(/[۰-۹]/g, d => String(PERSIAN_DIGITS.indexOf(d)))
            .replace(/[٠-٩]/g, d => String(ARABIC_DIGITS.indexOf(d)))
            .replace(/٬/g, ',');
    }

    function localizeDigits(str, settings = DEFAULT_SETTINGS) {
        return settings?.usePersianDigits ? toPersianDigits(str) : String(str);
    }

    function t(key, settings = DEFAULT_SETTINGS, vars = null) {
        const lang = settings?.uiLanguage === 'fa' ? 'fa' : 'en';
        let str = I18N[lang]?.[key] ?? I18N.en[key] ?? key;
        if (vars) {
            for (const [k, v] of Object.entries(vars)) {
                str = str.replaceAll(`{${k}}`, String(v));
            }
        }
        return str;
    }

    // Complete Steam ECurrencyCode catalog (live-verified against Steam Store & Market)
    const CURRENCY_LIST = [
        { id: 1,  code: 'USD', name: 'US Dollar',              symbol: '$',     altSymbols: ['USD'],                    prefix: true,  space: '',  decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 2,  code: 'GBP', name: 'British Pound',          symbol: '£',     altSymbols: ['GBP'],                    prefix: true,  space: '',  decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 3,  code: 'EUR', name: 'Euro',                   symbol: '€',     altSymbols: ['EUR'],                    prefix: false, space: '',  decimal: ',', thousands: '.', wholeUnits: false, marketNetFloor: false },
        { id: 4,  code: 'CHF', name: 'Swiss Franc',            symbol: 'CHF',   altSymbols: [],                         prefix: true,  space: ' ', decimal: '.', thousands: "'", wholeUnits: false, marketNetFloor: false },
        { id: 5,  code: 'RUB', name: 'Russian Ruble',          symbol: 'руб.',  altSymbols: ['pуб.', '₽', 'RUB'],       prefix: false, space: ' ', decimal: ',', thousands: ' ', wholeUnits: false, marketNetFloor: false },
        { id: 6,  code: 'PLN', name: 'Polish Złoty',           symbol: 'zł',    altSymbols: ['PLN'],                    prefix: false, space: ' ', decimal: ',', thousands: ' ', wholeUnits: false, marketNetFloor: false },
        { id: 7,  code: 'BRL', name: 'Brazilian Real',         symbol: 'R$',    altSymbols: ['BRL'],                    prefix: true,  space: ' ', decimal: ',', thousands: '.', wholeUnits: false, marketNetFloor: false },
        { id: 8,  code: 'JPY', name: 'Japanese Yen',           symbol: '¥',     altSymbols: ['￥', 'JPY'],              prefix: true,  space: ' ', decimal: '.', thousands: ',', wholeUnits: true,  marketNetFloor: true  },
        { id: 9,  code: 'NOK', name: 'Norwegian Krone',        symbol: 'kr',    altSymbols: ['NOK'],                    prefix: false, space: ' ', decimal: ',', thousands: ' ', wholeUnits: false, marketNetFloor: false },
        { id: 10, code: 'IDR', name: 'Indonesian Rupiah',      symbol: 'Rp',    altSymbols: ['IDR'],                    prefix: true,  space: ' ', decimal: ',', thousands: ' ', wholeUnits: true,  marketNetFloor: true  },
        { id: 11, code: 'MYR', name: 'Malaysian Ringgit',      symbol: 'RM',    altSymbols: ['MYR'],                    prefix: true,  space: '',  decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 12, code: 'PHP', name: 'Philippine Peso',        symbol: 'P',     altSymbols: ['₱', 'PHP'],               prefix: true,  space: '',  decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 13, code: 'SGD', name: 'Singapore Dollar',       symbol: 'S$',    altSymbols: ['SGD'],                    prefix: true,  space: '',  decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 14, code: 'THB', name: 'Thai Baht',              symbol: '฿',     altSymbols: ['THB'],                    prefix: true,  space: '',  decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 15, code: 'VND', name: 'Vietnamese Dong',        symbol: '₫',     altSymbols: ['VND'],                    prefix: false, space: '',  decimal: ',', thousands: '.', wholeUnits: true,  marketNetFloor: true  },
        { id: 16, code: 'KRW', name: 'South Korean Won',       symbol: '₩',     altSymbols: ['KRW'],                    prefix: true,  space: ' ', decimal: '.', thousands: ',', wholeUnits: true,  marketNetFloor: true  },
        { id: 17, code: 'TRY', name: 'Turkish Lira (Legacy)',  symbol: '₺',     altSymbols: ['TL', 'TRY'],              prefix: false, space: ' ', decimal: ',', thousands: '.', wholeUnits: false, marketNetFloor: false },
        { id: 18, code: 'UAH', name: 'Ukrainian Hryvnia',      symbol: '₴',     altSymbols: ['UAH'],                    prefix: false, space: '',  decimal: ',', thousands: ' ', wholeUnits: false, marketNetFloor: true  },
        { id: 19, code: 'MXN', name: 'Mexican Peso',           symbol: 'Mex$',  altSymbols: ['MXN'],                    prefix: true,  space: ' ', decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 20, code: 'CAD', name: 'Canadian Dollar',        symbol: 'CDN$',  altSymbols: ['CA$', 'CAD'],             prefix: true,  space: ' ', decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 21, code: 'AUD', name: 'Australian Dollar',      symbol: 'A$',    altSymbols: ['AUD'],                    prefix: true,  space: ' ', decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 22, code: 'NZD', name: 'New Zealand Dollar',     symbol: 'NZ$',   altSymbols: ['NZD'],                    prefix: true,  space: ' ', decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 23, code: 'CNY', name: 'Chinese Yuan',           symbol: '¥',     altSymbols: ['￥', 'CNY', 'RMB'],       prefix: true,  space: ' ', decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 24, code: 'INR', name: 'Indian Rupee',           symbol: '₹',     altSymbols: ['INR'],                    prefix: true,  space: ' ', decimal: '.', thousands: ',', wholeUnits: true,  marketNetFloor: true  },
        { id: 25, code: 'CLP', name: 'Chilean Peso',           symbol: 'CLP$',  altSymbols: ['CLP'],                    prefix: true,  space: ' ', decimal: ',', thousands: '.', wholeUnits: true,  marketNetFloor: true  },
        { id: 26, code: 'PEN', name: 'Peruvian Sol',           symbol: 'S/.',   altSymbols: ['PEN'],                    prefix: true,  space: '',  decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 27, code: 'COP', name: 'Colombian Peso',         symbol: 'COL$',  altSymbols: ['COP'],                    prefix: true,  space: ' ', decimal: ',', thousands: '.', wholeUnits: true,  marketNetFloor: true  },
        { id: 28, code: 'ZAR', name: 'South African Rand',     symbol: 'R',     altSymbols: ['ZAR'],                    prefix: true,  space: ' ', decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 29, code: 'HKD', name: 'Hong Kong Dollar',       symbol: 'HK$',   altSymbols: ['HKD'],                    prefix: true,  space: ' ', decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 30, code: 'TWD', name: 'New Taiwan Dollar',      symbol: 'NT$',   altSymbols: ['TWD'],                    prefix: true,  space: ' ', decimal: '.', thousands: ',', wholeUnits: true,  marketNetFloor: true  },
        { id: 31, code: 'SAR', name: 'Saudi Riyal',            symbol: 'SR',    altSymbols: ['SAR', '﷼'],               prefix: false, space: ' ', decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 32, code: 'AED', name: 'UAE Dirham',             symbol: 'AED',   altSymbols: [],                         prefix: false, space: ' ', decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 33, code: 'SEK', name: 'Swedish Krona',          symbol: 'kr',    altSymbols: ['SEK'],                    prefix: false, space: ' ', decimal: ',', thousands: ' ', wholeUnits: false, marketNetFloor: false },
        { id: 34, code: 'ARS', name: 'Argentine Peso (Legacy)',symbol: 'ARS$',  altSymbols: ['ARS'],                    prefix: true,  space: ' ', decimal: ',', thousands: '.', wholeUnits: false, marketNetFloor: false },
        { id: 35, code: 'ILS', name: 'Israeli New Shekel',     symbol: '₪',     altSymbols: ['ILS'],                    prefix: true,  space: '',  decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 36, code: 'BYN', name: 'Belarusian Ruble',       symbol: 'Br',    altSymbols: ['BYN'],                    prefix: false, space: ' ', decimal: ',', thousands: ' ', wholeUnits: false, marketNetFloor: false },
        { id: 37, code: 'KZT', name: 'Kazakhstani Tenge',      symbol: '₸',     altSymbols: ['KZT'],                    prefix: false, space: '',  decimal: ',', thousands: ' ', wholeUnits: true,  marketNetFloor: true  },
        { id: 38, code: 'KWD', name: 'Kuwaiti Dinar',          symbol: 'KD',    altSymbols: ['KWD'],                    prefix: false, space: ' ', decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 39, code: 'QAR', name: 'Qatari Riyal',           symbol: 'QR',    altSymbols: ['QAR'],                    prefix: false, space: ' ', decimal: '.', thousands: ',', wholeUnits: false, marketNetFloor: false },
        { id: 40, code: 'CRC', name: 'Costa Rican Colón',      symbol: '₡',     altSymbols: ['CRC'],                    prefix: true,  space: '',  decimal: ',', thousands: '.', wholeUnits: true,  marketNetFloor: true  },
        { id: 41, code: 'UYU', name: 'Uruguayan Peso',         symbol: '$U',    altSymbols: ['UYU'],                    prefix: true,  space: '',  decimal: ',', thousands: '.', wholeUnits: true,  marketNetFloor: true  },
        { id: 42, code: 'BGN', name: 'Bulgarian Lev',          symbol: 'лв',    altSymbols: ['BGN'],                    prefix: false, space: ' ', decimal: ',', thousands: ' ', wholeUnits: false, marketNetFloor: false },
        { id: 44, code: 'CZK', name: 'Czech Koruna',           symbol: 'Kč',    altSymbols: ['CZK'],                    prefix: false, space: ' ', decimal: ',', thousands: ' ', wholeUnits: false, marketNetFloor: false },
        { id: 45, code: 'DKK', name: 'Danish Krone',           symbol: 'kr.',   altSymbols: ['DKK'],                    prefix: false, space: ' ', decimal: ',', thousands: '.', wholeUnits: false, marketNetFloor: false },
        { id: 46, code: 'HUF', name: 'Hungarian Forint',       symbol: 'Ft',    altSymbols: ['HUF'],                    prefix: false, space: ' ', decimal: ',', thousands: ' ', wholeUnits: true,  marketNetFloor: true  },
        { id: 47, code: 'RON', name: 'Romanian Leu',           symbol: 'lei',   altSymbols: ['RON'],                    prefix: false, space: ' ', decimal: ',', thousands: '.', wholeUnits: false, marketNetFloor: false },
    ];

    const CURRENCY_BY_CODE = Object.create(null);
    const CURRENCY_BY_ID = Object.create(null);
    for (const c of CURRENCY_LIST) {
        CURRENCY_BY_CODE[c.code] = c;
        CURRENCY_BY_ID[c.id] = c;
    }

    // Country-code hint map for disambiguating shared symbols (¥ -> JPY vs CNY, kr -> NOK vs SEK vs DKK)
    const COUNTRY_TO_CURRENCY = {
        us: 'USD', tr: 'USD', ar: 'USD', am: 'USD', az: 'USD', ge: 'USD', kg: 'USD', md: 'USD', tj: 'USD', tm: 'USD', uz: 'USD',
        gb: 'GBP', uk: 'GBP',
        de: 'EUR', fr: 'EUR', es: 'EUR', it: 'EUR', nl: 'EUR', be: 'EUR', at: 'EUR', fi: 'EUR', ie: 'EUR', pt: 'EUR', gr: 'EUR', sk: 'EUR', si: 'EUR', ee: 'EUR', lv: 'EUR', lt: 'EUR', hr: 'EUR', lu: 'EUR', mt: 'EUR', cy: 'EUR',
        ch: 'CHF', ru: 'RUB', pl: 'PLN', br: 'BRL', jp: 'JPY', no: 'NOK', id: 'IDR', my: 'MYR', ph: 'PHP', sg: 'SGD',
        th: 'THB', vn: 'VND', kr: 'KRW', ua: 'UAH', mx: 'MXN', ca: 'CAD', au: 'AUD', nz: 'NZD', cn: 'CNY', in: 'INR',
        cl: 'CLP', pe: 'PEN', co: 'COP', za: 'ZAR', hk: 'HKD', tw: 'TWD', sa: 'SAR', ae: 'AED', se: 'SEK', il: 'ILS',
        by: 'BYN', kz: 'KZT', kw: 'KWD', qa: 'QAR', cr: 'CRC', uy: 'UYU', bg: 'BGN', cz: 'CZK', dk: 'DKK', hu: 'HUF', ro: 'RON',
    };

    // Selectors preserved from v1.75 + live Steam React classes
    const SELECTORS = {
        REGION_PROBE: [
            'discount_final_price', 'game_purchase_price', 'game_area_dlc_price',
            'salepreviewwidgets_InGameHover_2uFQ-', 'salepreviewwidgets_StoreSalePriceBox_3j4dI',
            'salepreviewwidgets_StoreSalePriceBox_Wh0L8', 'salepreviewwidgets_StoreOriginalPrice_1EKGZ',
            'salepreviewwidgets_StoreSalePrepurchaseLabel_Wxeyn', 'salepreviewwidgets_StoreSaleDiscountedPriceCtn_3GLeQ',
            'salepreviewwidgets_StoreSalePriceWidgetContainer_tqNH0', '_1EKGZBnKFWOr3RqVdnLMRN',
            'Wh0L8EnwsPV_8VAu8TOYr', 'cart_estimated_total', 'discount_original_price',
            'price', 'savings', 'item_def_price', '_79DIT7RUQ5g-', 'global_action_link',
            'market_commodity_orders_header_promote', 'market_listing_price', 'normal_price',
            'NI9oaXH36YQ-', 'IokSIloSPlA-', 'LL0I8Yv1KjM-', 'EZ-ocZV850k-', 'Thio3V0imwc-',
            'OySWwOLLxFc-', 'D3fuhd6kG6I-',
            'f6hU22EA7Z8peFWZVBJU', 'oDEFTUumdv8-', '_3hEeummFKRey8l5VXxZwxz',
        ],
        STORE_PRICES: [
            'discount_original_price', 'discount_final_price', 'game_purchase_price',
            'game_area_dlc_price', 'browse_tag_game_price',
            'salepreviewwidgets_InGameHover_2uFQ-', 'salepreviewwidgets_StoreSalePriceBox_3j4dI',
            'salepreviewwidgets_StoreSalePriceBox_Wh0L8', 'salepreviewwidgets_StoreOriginalPrice_1EKGZ',
            'salepreviewwidgets_StoreSalePrepurchaseLabel_Wxeyn', 'salepreviewwidgets_StoreSaleDiscountedPriceCtn_3GLeQ',
            'salepreviewwidgets_StoreSalePriceWidgetContainer_tqNH0',
            '_1EKGZBnKFWOr3RqVdnLMRN', '_2vwJCCeSZV6bqiwKh5cRxd', '_2WLaY5TxjBGVyuWe_6KS3N',
            '_3h9iQSuChRQXyzpsu2ip8m', '_2WBvzE2CywKDLD0QTnbmUE', '_3j4dI1yA7cRfCvK8h406OB',
            '_3fFFsvII7Y2KXNLDk_krOW', '_1xgg-R84IHS6h5_x6ZycXi', '_2L23Sk2CNSFCplu_7mMmQx',
            't7Gt8aeopD7JPlhcNTqGV', 'Wh0L8EnwsPV_8VAu8TOYr', 'DOnsaVcV0Is-', 'ywNldZ-YzEE-',
            'price', 'savings', 'item_def_price', 'cart_estimated_total',
            'market_commodity_orders_header_promote', 'market_listing_price', 'normal_price',
            'NI9oaXH36YQ-', 'IokSIloSPlA-', 'LL0I8Yv1KjM-', 'EZ-ocZV850k-', 'Thio3V0imwc-',
            'OySWwOLLxFc-', 'D3fuhd6kG6I-', 'StoreOriginalPrice', '-nS4ZC0Bruo-', 'n9HLAjXXhvI-', 'Rj6X0djBIxk-',
            'f6hU22EA7Z8peFWZVBJU', '_3hEeummFKRey8l5VXxZwxz', '_90cZ1dqsBUk-',
        ],
        MARKET_PRICES: [
            'NI9oaXH36YQ-', 'IokSIloSPlA-', 'market_commodity_orders_header_promote',
            'market_listing_price', 'normal_price', 'Thio3V0imwc-', 'EZ-ocZV850k-', 'LL0I8Yv1KjM-',
        ],
        WALLET: [
            'global_action_link', '_79DIT7RUQ5g-', 'account_name', 'lHc2D8LzCAM-', 'HOrB6lehQpg-',
        ],
        OWN_PRICE_CLASSES: [
            'popupfksteamprice', 'popupirsteamprice', 'popupdragonsteamprice', 'popupmarketsteamprice',
            'fksteamprice', 'irsteamprice', 'dragonsteamprice', 'marketsteamprice',
            'sctt-own',
        ],
    };

    // =========================================================================
    // 2. UTILITIES & LOGGER
    // =========================================================================

    function escapeRegex(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function isValidValue(val) {
        return val !== undefined && val !== null && val !== '' && !Number.isNaN(val);
    }

    function formatTime(date, settings = DEFAULT_SETTINGS) {
        const raw = date.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
        }).toUpperCase();
        if (settings?.uiLanguage === 'fa') {
            const faTime = raw.replace(/\bAM\b/i, 'ق.ظ').replace(/\bPM\b/i, 'ب.ظ');
            return localizeDigits(faTime, settings);
        }
        return localizeDigits(raw, settings);
    }

    /**
     * Converts numbers (including small scientific notation like "3.8e-4") to
     * plain decimal string without exponent.
     */
    function formatNoExponent(value) {
        const str = String(value).trim();
        if (!/[eE]/.test(str)) return str;

        const sign = str.startsWith('-') ? '-' : '';
        const unsigned = sign ? str.slice(1) : str;
        const [mantissa, expStr] = unsigned.split(/[eE]/);
        const exp = parseInt(expStr, 10);
        if (Number.isNaN(exp)) return str;

        const [intPart, fracPart = ''] = mantissa.split('.');
        const digits = (intPart + fracPart).replace(/^0+/, '') || '0';
        if (digits === '0') return '0';

        // Position of decimal point relative to start of (intPart + fracPart)
        const rawDigits = intPart + fracPart;
        const newPos = intPart.length + exp;

        if (newPos <= 0) {
            return `${sign}0.${'0'.repeat(-newPos)}${rawDigits}`.replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '');
        }
        if (newPos >= rawDigits.length) {
            return `${sign}${rawDigits}${'0'.repeat(newPos - rawDigits.length)}`;
        }
        return `${sign}${rawDigits.slice(0, newPos)}.${rawDigits.slice(newPos)}`;
    }

    function createLogger(getDebugFlag) {
        return {
            info(msg) {
                console.log(LOG_TAG + msg, ...LOG_STYLES);
            },
            debug(msg) {
                if (getDebugFlag && getDebugFlag()) {
                    console.log(LOG_TAG + '[debug] ' + msg, ...LOG_STYLES);
                }
            },
            warn(msg) {
                console.warn(LOG_TAG + msg, ...LOG_STYLES);
            },
        };
    }

    // =========================================================================
    // 3. UNIVERSAL CURRENCY ENGINE (DETECTION, PARSING & FORMATTING)
    // =========================================================================

    // Numeric pattern matching Steam numbers: "1 499,00", "1,234.56", "165.000", "15.--", "13,--", "229"
    const NUM_CORE = '\\d{1,3}(?:[\\s.,\u00A0\u202F\']\\d{3})*(?:[.,](?:\\d{1,2}|--))?|\\d+(?:[.,](?:\\d{1,2}|--))?';

    /**
     * Build a cached RegExp that finds all prices matching `currency` in a text string.
     * Supports both prefix and suffix placements because Steam Store & React Market
     * occasionally swap symbol position (e.g., "13,99€" on Store vs "€0.06" on React Market).
     */
    const _currencyRegexCache = Object.create(null);

    function getCurrencyRegex(currency) {
        if (_currencyRegexCache[currency.code]) return _currencyRegexCache[currency.code];

        const tokens = [currency.symbol, ...(currency.altSymbols || [])]
            .filter(Boolean)
            .sort((a, b) => b.length - a.length);

        const symAlt = tokens.map(t => {
            const escaped = escapeRegex(t);
            // Word-like ASCII tokens (e.g. "P", "R", "RM", "Rp", "CHF", "USD", "UAH", "SR", "AED", "KD", "QR", "kr", "lei", "Br", "Ft")
            // must not match inside regular words!
            if (/^[A-Za-z]+$/.test(t)) {
                return `(?<![A-Za-z])${escaped}(?![A-Za-z])`;
            }
            if (/^[A-Za-z]+\.?$/.test(t)) {
                return `(?<![A-Za-z])${escaped}`;
            }
            // Prevent "$" matching inside "R$", "A$", "S$", "CDN$", "HK$", "NT$", "NZ$", "Mex$", "CLP$", "COL$", "ARS$", "$U"
            if (t === '$') {
                return `(?<![A-Za-z])\\$(?!U)`;
            }
            return escaped;
        }).join('|');

        // Prefix form: (SYM)(optional space)(NUM)(optional " USD" / ISO code)
        // Suffix form: (NUM)(optional space)(SYM)
        const pattern =
            `(?:(?:${symAlt})[\\s\u00A0]*(?<numPre>${NUM_CORE})(?:[\\s\u00A0]+${escapeRegex(currency.code)})?)` +
            `|` +
            `(?:(?<numSuf>${NUM_CORE})[\\s\u00A0]*(?:${symAlt}))`;

        const re = new RegExp(pattern, 'g');
        _currencyRegexCache[currency.code] = re;
        return re;
    }

    /**
     * Parses a raw numeric string captured from Steam into a JS Number,
     * aware of Steam's thousands/decimal conventions across all 46 currencies.
     */
    function parseCurrencyNumber(rawNum, currency) {
        if (rawNum === null || rawNum === undefined) return NaN;
        let s = String(rawNum)
            .trim()
            .replace(/[\s\u00A0\u202F']/g, '')
            .replace(/[.,]--$/, '.00');

        if (!s) return NaN;

        const hasDot = s.includes('.');
        const hasComma = s.includes(',');

        if (hasDot && hasComma) {
            // Whichever separator appears last is the decimal separator
            if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
                s = s.replace(/\./g, '').replace(',', '.');
            } else {
                s = s.replace(/,/g, '');
            }
        } else if (hasComma) {
            const parts = s.split(',');
            if (parts.length > 2) {
                // Multiple commas -> thousands separators ("1,234,567")
                s = parts.join('');
            } else {
                const [intPart, decPart] = parts;
                // Exactly 3 digits after comma on non-zero integer -> thousands separator ("1,480", "UAH 1,499")
                if (decPart.length === 3 && intPart !== '0') {
                    s = intPart + decPart;
                } else {
                    s = `${intPart}.${decPart}`;
                }
            }
        } else if (hasDot) {
            const parts = s.split('.');
            if (parts.length > 2) {
                // Multiple dots -> thousands separators ("1.234.567")
                s = parts.join('');
            } else {
                const [intPart, decPart] = parts;
                // Exactly 3 digits after dot on whole-unit or dot-thousands currency ("165.000₫", "CLP$ 7.500")
                if (decPart.length === 3 && intPart !== '0' && (currency?.wholeUnits || currency?.thousands === '.')) {
                    s = intPart + decPart;
                }
            }
        }

        const n = parseFloat(s);
        return Number.isFinite(n) ? n : NaN;
    }

    /**
     * Ordered symbol rules for auto-detecting currency from free text when
     * metadata/wallet globals are absent. Most specific tokens first!
     */
    const TEXT_DETECTION_RULES = [
        // Specific multi-char dollar variants BEFORE plain "$"
        { code: 'CDN', map: 'CAD', re: /CDN\$\s*\d/ },
        { code: 'CAD', map: 'CAD', re: /CA\$\s*\d/ },
        { code: 'MXN', map: 'MXN', re: /Mex\$\s*\d/ },
        { code: 'CLP', map: 'CLP', re: /CLP\$\s*\d/ },
        { code: 'COP', map: 'COP', re: /COL\$\s*\d/ },
        { code: 'ARS', map: 'ARS', re: /ARS\$\s*\d/ },
        { code: 'HKD', map: 'HKD', re: /HK\$\s*\d/ },
        { code: 'TWD', map: 'TWD', re: /NT\$\s*\d/ },
        { code: 'NZD', map: 'NZD', re: /NZ\$\s*\d/ },
        { code: 'AUD', map: 'AUD', re: /(?<![A-Za-z])A\$\s*\d/ },
        { code: 'SGD', map: 'SGD', re: /(?<![A-Za-z])S\$\s*\d/ },
        { code: 'BRL', map: 'BRL', re: /(?<![A-Za-z])R\$\s*\d/ },
        { code: 'UYU', map: 'UYU', re: /\$U\s*\d/ },
        { code: 'PEN', map: 'PEN', re: /S\/\.\s*\d/ },
        // Unique currency symbols
        { code: 'UAH', map: 'UAH', re: /₴|\bUAH\s*\d/i },
        { code: 'EUR', map: 'EUR', re: /€/ },
        { code: 'GBP', map: 'GBP', re: /£/ },
        { code: 'RUB', map: 'RUB', re: /\d\s*(?:руб\.|pуб\.|₽)/i },
        { code: 'PLN', map: 'PLN', re: /\d\s*zł(?![A-Za-z\u00C0-\u024F])/i },
        { code: 'CHF', map: 'CHF', re: /\bCHF\s*\d/ },
        { code: 'IDR', map: 'IDR', re: /\bRp\s*\d/ },
        { code: 'MYR', map: 'MYR', re: /\bRM\s*\d/ },
        { code: 'THB', map: 'THB', re: /฿\s*\d/ },
        { code: 'VND', map: 'VND', re: /\d\s*₫/ },
        { code: 'KRW', map: 'KRW', re: /₩\s*\d/ },
        { code: 'INR', map: 'INR', re: /₹\s*\d/ },
        { code: 'ILS', map: 'ILS', re: /₪\s*\d/ },
        { code: 'KZT', map: 'KZT', re: /\d\s*₸/ },
        { code: 'CRC', map: 'CRC', re: /₡\s*\d/ },
        { code: 'TRY', map: 'TRY', re: /₺/ },
        { code: 'PHP', map: 'PHP', re: /₱\s*\d|(?<![A-Za-z])P\d[\d,]*\.\d{2}\b/ },
        { code: 'SAR', map: 'SAR', re: /\d\s*SR\b/ },
        { code: 'AED', map: 'AED', re: /\d\s*AED\b/ },
        { code: 'KWD', map: 'KWD', re: /\d\s*KD\b/ },
        { code: 'QAR', map: 'QAR', re: /\d\s*QR\b/ },
        { code: 'CZK', map: 'CZK', re: /\d\s*Kč(?![A-Za-z\u00C0-\u024F])/i },
        { code: 'HUF', map: 'HUF', re: /\d\s*Ft\b/ },
        { code: 'RON', map: 'RON', re: /\d\s*lei\b/ },
        { code: 'BGN', map: 'BGN', re: /\d\s*лв(?![\u0400-\u04FF])/i },
        { code: 'ZAR', map: 'ZAR', re: /(?<![A-Za-z])R\s+\d[\d,]*\.\d{2}\b/ },
        // Shared symbols with smart disambiguation
        { code: 'DKK', map: 'DKK', re: /\d\s*kr\./i },
        { code: 'NOK', map: 'NOK', re: /\d\s*kr\b/i },
        { code: 'YEN_YUAN', map: null, re: /[¥￥]\s*(\d[\d,.]*)/ },
        // Generic USD last
        { code: 'USD', map: 'USD', re: /(?<![A-Za-z])\$\s*\d|\b\d+(?:\.\d{2})?\s*USD\b/ },
    ];

    function detectCurrencyFromText(text, countryHint = '') {
        if (!text) return null;
        const cc = String(countryHint || '').toLowerCase();

        for (const rule of TEXT_DETECTION_RULES) {
            const m = rule.re.exec(text);
            if (!m) continue;

            if (rule.code === 'YEN_YUAN') {
                if (cc === 'cn') return CURRENCY_BY_CODE.CNY;
                if (cc === 'jp') return CURRENCY_BY_CODE.JPY;
                // Live Steam heuristic: CNY has ".XX" decimals ("¥ 48.00"), JPY is whole ("¥ 1,480")
                return /\.\d{2}$/.test(m[1]) ? CURRENCY_BY_CODE.CNY : CURRENCY_BY_CODE.JPY;
            }
            if (rule.code === 'NOK') {
                if (cc === 'se') return CURRENCY_BY_CODE.SEK;
                if (cc === 'dk') return CURRENCY_BY_CODE.DKK;
                return CURRENCY_BY_CODE.NOK;
            }
            return CURRENCY_BY_CODE[rule.map] || null;
        }
        return null;
    }

    /**
     * Extract all price matches for `currency` from `text`.
     * Returns array of { raw, value, index, end, hasFromPrefix }
     */
    function extractPrices(text, currency) {
        if (!text || !currency) return [];
        const re = getCurrencyRegex(currency);
        re.lastIndex = 0;
        const results = [];
        let m;
        while ((m = re.exec(text)) !== null) {
            const numStr = m.groups?.numPre ?? m.groups?.numSuf;
            const value = parseCurrencyNumber(numStr, currency);
            if (!Number.isFinite(value) || value < 0) continue;
            const prefixSlice = text.slice(Math.max(0, m.index - 10), m.index);
            results.push({
                raw: m[0].trim(),
                numStr,
                value,
                index: m.index,
                end: m.index + m[0].length,
                hasFromPrefix: /\bfrom\s*$/i.test(prefixSlice),
            });
        }
        return results;
    }

    /**
     * Format a numeric value cleanly using the currency's native Steam conventions.
     */
    function formatCurrencyValue(amount, currency, { forceDecimals = false } = {}) {
        if (!Number.isFinite(amount) || !currency) return '';
        const useDecimals = forceDecimals || (!currency.wholeUnits && !Number.isInteger(amount));
        const fixed = useDecimals ? amount.toFixed(2) : Math.round(amount).toString();
        const [intRaw, decRaw] = fixed.split('.');

        const intGrouped = currency.thousands
            ? intRaw.replace(/\B(?=(\d{3})+(?!\d))/g, currency.thousands)
            : intRaw;

        const numFormatted = decRaw !== undefined ? `${intGrouped}${currency.decimal}${decRaw}` : intGrouped;

        return currency.prefix
            ? `${currency.symbol}${currency.space}${numFormatted}`
            : `${numFormatted}${currency.space}${currency.symbol}`;
    }

    // =========================================================================
    // 4. VALVE LIVE FEE ENGINE & PRICE MATH ENGINE
    // =========================================================================

    /**
     * Read Valve's live fee config from `g_rgWalletInfo` when available on Steam pages,
     * falling back to Steam's standard 5% Steam + 10% publisher (CS2/TF2/Dota) fees.
     */
    function getLiveSteamFeeConfig(win = null) {
        const pageWin = win || (typeof unsafeWindow !== 'undefined' ? unsafeWindow : (typeof window !== 'undefined' ? window : null));
        const wi = pageWin?.g_rgWalletInfo;
        if (!wi) return { ...DEFAULT_FEE_CONFIG };

        const steamFeePercent = Number.isFinite(parseFloat(wi.wallet_fee_percent))
            ? parseFloat(wi.wallet_fee_percent)
            : DEFAULT_FEE_CONFIG.steamFeePercent;
        const publisherFeePercent = Number.isFinite(parseFloat(wi.wallet_publisher_fee_percent_default))
            ? parseFloat(wi.wallet_publisher_fee_percent_default)
            : DEFAULT_FEE_CONFIG.publisherFeePercent;
        const feeMin = Number.isFinite(parseInt(wi.wallet_fee_minimum, 10))
            ? parseInt(wi.wallet_fee_minimum, 10)
            : DEFAULT_FEE_CONFIG.feeMin;
        const feeBase = Number.isFinite(parseInt(wi.wallet_fee_base, 10))
            ? parseInt(wi.wallet_fee_base, 10)
            : DEFAULT_FEE_CONFIG.feeBase;

        return { steamFeePercent, publisherFeePercent, feeMin, feeBase };
    }

    /**
     * Valve's exact Steam Community Market fee solver (matching Steam's economy_v2.js):
     * Given what the buyer pays, computes exact seller net payout, Steam fee,
     * publisher fee, and true effective cut % (accurately handles minimum 1-unit fees on cheap items!).
     */
    function calcSteamSellerNet(buyerPays, currency, feeConfig = DEFAULT_FEE_CONFIG) {
        if (!Number.isFinite(buyerPays) || buyerPays <= 0) return null;
        const scale = currency?.wholeUnits ? 1 : 100;
        const totalUnits = Math.round(buyerPays * scale);
        if (totalUnits <= 0) return null;

        const {
            steamFeePercent = 0.05,
            publisherFeePercent = 0.10,
            feeMin = 1,
            feeBase = 0,
        } = feeConfig || DEFAULT_FEE_CONFIG;

        const minUnit = Math.max(1, feeMin);

        const computeForReceive = (recv) => {
            if (recv <= 0) return { steam: 0, pub: 0, total: 0 };
            const steam = Math.max(Math.floor(recv * steamFeePercent), minUnit) + feeBase;
            const pub = publisherFeePercent > 0 ? Math.max(Math.floor(recv * publisherFeePercent), minUnit) : 0;
            return { steam, pub, total: recv + steam + pub };
        };

        // Initial estimate using inverse of (1 + steamFee + pubFee)
        let recv = Math.max(1, Math.floor((totalUnits - feeBase) / (1 + steamFeePercent + publisherFeePercent)));
        let res = computeForReceive(recv);

        // Step up if we can still fit inside totalUnits
        while (computeForReceive(recv + 1).total <= totalUnits) {
            recv += 1;
            res = computeForReceive(recv);
        }
        // Step down if we overshot totalUnits
        while (recv > 1 && res.total > totalUnits) {
            recv -= 1;
            res = computeForReceive(recv);
        }
        if (res.total > totalUnits) {
            // Item price is smaller than minimum possible fee (e.g. 0.01 or 0.02)
            recv = 0;
            res = { steam: totalUnits, pub: 0, total: totalUnits };
        }

        const sellerNet = recv / scale;
        const steamFee = res.steam / scale;
        const publisherFee = res.pub / scale;
        const totalFee = Math.max(0, buyerPays - sellerNet);
        const effectiveCutPct = buyerPays > 0 ? Number(((totalFee / buyerPays) * 100).toFixed(1)) : 0;

        return {
            sellerNet: currency?.wholeUnits ? Math.round(sellerNet) : parseFloat(sellerNet.toFixed(2)),
            steamFee: currency?.wholeUnits ? Math.round(steamFee) : parseFloat(steamFee.toFixed(2)),
            publisherFee: currency?.wholeUnits ? Math.round(publisherFee) : parseFloat(publisherFee.toFixed(2)),
            totalFee: currency?.wholeUnits ? Math.round(totalFee) : parseFloat(totalFee.toFixed(2)),
            effectiveCutPct,
        };
    }

    /**
     * Inverse of calcSteamSellerNet: given desired seller net payout, compute exact buyer listing price.
     */
    function calcSteamBuyerPays(desiredNet, currency, feeConfig = DEFAULT_FEE_CONFIG) {
        if (!Number.isFinite(desiredNet) || desiredNet <= 0) return null;
        const scale = currency?.wholeUnits ? 1 : 100;
        const recv = Math.round(desiredNet * scale);
        const {
            steamFeePercent = 0.05,
            publisherFeePercent = 0.10,
            feeMin = 1,
            feeBase = 0,
        } = feeConfig || DEFAULT_FEE_CONFIG;
        const minUnit = Math.max(1, feeMin);
        const steam = Math.max(Math.floor(recv * steamFeePercent), minUnit) + feeBase;
        const pub = publisherFeePercent > 0 ? Math.max(Math.floor(recv * publisherFeePercent), minUnit) : 0;
        const buyerPays = (recv + steam + pub) / scale;
        return currency?.wholeUnits ? Math.round(buyerPays) : parseFloat(buyerPays.toFixed(2));
    }

    function formatTomanAmount(tomanThousands, settings = DEFAULT_SETTINGS) {
        const suffix = settings?.tomanLabelStyle === 'fa' ? 'تومان' : 'T';
        if (!Number.isFinite(tomanThousands)) return localizeDigits(`0 ${suffix}`, settings);
        const amount = settings?.tomanUnit === 'full'
            ? Math.ceil(tomanThousands) * 1000
            : Math.ceil(tomanThousands);
        return localizeDigits(`${amount.toLocaleString('en-US')} ${suffix}`, settings);
    }

    function formatCompactToman(tomanThousands, settings = DEFAULT_SETTINGS) {
        if (!Number.isFinite(tomanThousands)) return '';
        const suffix = settings?.tomanLabelStyle === 'fa' ? 'ت' : 'T';
        const val = Math.ceil(tomanThousands);
        if (val >= 1000) {
            const millions = (val / 1000).toFixed(val >= 10000 ? 0 : 1).replace(/\.0$/, '');
            return localizeDigits(`${millions}M ${suffix}`, settings);
        }
        return localizeDigits(`${val.toLocaleString('en-US')} ${suffix}`, settings);
    }

    function formatConvertedBadge(tomanThousands, keysDisplay, settings = DEFAULT_SETTINGS) {
        const tomanStr = formatTomanAmount(tomanThousands, settings);
        if (!settings?.showKeyCount || !keysDisplay || settings?.pricingMode === 'direct') return tomanStr;
        return `${tomanStr} (${localizeDigits(keysDisplay, settings)}🔑)`;
    }

    function formatKeyTicketCombo(keys, tickets, settings = DEFAULT_SETTINGS) {
        const parts = [];
        if (keys > 0) parts.push(`${localizeDigits(keys, settings)}🔑`);
        if (tickets > 0) parts.push(`${localizeDigits(tickets, settings)}🎟️`);
        return parts.join('+');
    }

    function formatComboBadge(tomanThousands, keys, tickets, settings = DEFAULT_SETTINGS) {
        const tomanStr = formatTomanAmount(tomanThousands, settings);
        const combo = formatKeyTicketCombo(keys, tickets, settings);
        if (!settings?.showKeyCount || !combo || settings?.pricingMode === 'direct') return tomanStr;
        return `${tomanStr} (${combo})`;
    }

    /**
     * Optimal TF2 Key + Tour of Duty Ticket remainder solver:
     * Tests `t = 0 .. ceil(keyNet / ticketNet)` tickets to fill any fractional key remainder
     * at minimum Toman cost (tie-breaking on smaller leftover, then fewer total items).
     */
    function solveOptimalKeyTicketCombo(targetAmount, keyNet, keyCostThousands, ticketNet, ticketCostThousands) {
        if (!Number.isFinite(targetAmount) || targetAmount <= 0 || !Number.isFinite(keyNet) || keyNet <= 0 || !Number.isFinite(keyCostThousands) || keyCostThousands <= 0) {
            return null;
        }
        const keysOnly = Math.ceil(targetAmount / keyNet);
        const keysOnlyCost = keysOnly * keyCostThousands;
        const keysOnlyFunded = keysOnly * keyNet;

        let best = {
            keys: keysOnly,
            tickets: 0,
            tomanThousands: keysOnlyCost,
            fundedAmount: keysOnlyFunded,
            leftover: Math.max(0, keysOnlyFunded - targetAmount),
            savedToman: 0,
        };

        if (!Number.isFinite(ticketNet) || ticketNet <= 0 || !Number.isFinite(ticketCostThousands) || ticketCostThousands <= 0) {
            return best;
        }

        const maxTickets = Math.min(4, Math.max(2, Math.ceil(keyNet / ticketNet)));
        for (let t = 1; t <= maxTickets; t++) {
            const rem = Math.max(0, targetAmount - (t * ticketNet));
            const k = rem > 0 ? Math.ceil(rem / keyNet) : 0;
            const cost = (k * keyCostThousands) + (t * ticketCostThousands);
            const funded = (k * keyNet) + (t * ticketNet);
            const leftover = Math.max(0, funded - targetAmount);

            const isBetter =
                cost < best.tomanThousands ||
                (cost === best.tomanThousands && leftover + 0.001 < best.leftover) ||
                (cost === best.tomanThousands && Math.abs(leftover - best.leftover) <= 0.001 && (k + t) < (best.keys + best.tickets));

            if (isBetter) {
                best = {
                    keys: k,
                    tickets: t,
                    tomanThousands: cost,
                    fundedAmount: funded,
                    leftover,
                    savedToman: Math.max(0, keysOnlyCost - cost),
                };
            }
        }
        return best;
    }

    function getActiveTicketInfo(state, settings = DEFAULT_SETTINGS) {
        if (!settings?.useTf2Tickets || settings?.pricingMode !== 'tf2') return null;
        const ticketNet = state?.ticketMarket?.ok && state.ticketMarket.net > 0 ? state.ticketMarket.net : 0;
        const ticketPriceThousands = state?.bestTicketProvider?.ok && state.bestTicketProvider.priceThousands > 0
            ? state.bestTicketProvider.priceThousands
            : 0;
        if (!ticketNet || !ticketPriceThousands) return null;
        return { marketNet: ticketNet, priceThousands: ticketPriceThousands };
    }

    /**
     * Store price conversion:
     * - Supports Direct Rate mode (`pricingMode === 'direct'` with `directRateToman > 0`)
     * - Classic TF2 'ceil' mode: whole keys (or optimal Key+Ticket combo when `ticketInfo` is active) if price > marketNetKey, fractional toPrecision(2) otherwise
     * - TF2 'exact' mode: always fractional toPrecision(2)
     */
    function convertStorePrice(price, marketNetKey, keyPriceThousands, settings = DEFAULT_SETTINGS, ticketInfo = null) {
        if (!Number.isFinite(price) || price <= 0) return null;

        if (settings?.pricingMode === 'direct' && settings.directRateToman > 0) {
            const tomanThousands = Math.ceil((price * settings.directRateToman) / 1000);
            return {
                keys: null,
                tickets: 0,
                keysDisplay: null,
                tomanThousands,
                formatted: formatTomanAmount(tomanThousands, settings),
            };
        }

        if (!Number.isFinite(marketNetKey) || marketNetKey <= 0 || !Number.isFinite(keyPriceThousands) || keyPriceThousands <= 0) {
            return null;
        }
        const useWholeKeys = settings?.storeRoundingMode !== 'exact' && price > marketNetKey;
        let keysNum, ticketsNum = 0, keysDisplay, tomanThousands, formatted;

        if (useWholeKeys) {
            const canUseTickets = Boolean(settings?.useTf2Tickets && ticketInfo?.marketNet > 0 && ticketInfo?.priceThousands > 0);
            if (canUseTickets) {
                const combo = solveOptimalKeyTicketCombo(price, marketNetKey, keyPriceThousands, ticketInfo.marketNet, ticketInfo.priceThousands);
                keysNum = combo.keys;
                ticketsNum = combo.tickets;
                keysDisplay = formatKeyTicketCombo(combo.keys, combo.tickets, { ...settings, usePersianDigits: false });
                tomanThousands = combo.tomanThousands;
                formatted = formatComboBadge(tomanThousands, combo.keys, combo.tickets, settings);
            } else {
                keysNum = Math.ceil(price / marketNetKey);
                keysDisplay = String(keysNum);
                tomanThousands = keysNum * keyPriceThousands;
                formatted = formatConvertedBadge(tomanThousands, keysDisplay, settings);
            }
        } else {
            const precStr = (price / marketNetKey).toPrecision(2);
            keysNum = parseFloat(precStr);
            keysDisplay = formatNoExponent(precStr);
            tomanThousands = Math.ceil(keysNum * keyPriceThousands);
            formatted = formatConvertedBadge(tomanThousands, keysDisplay, settings);
        }

        return {
            keys: keysNum,
            tickets: ticketsNum,
            keysDisplay,
            tomanThousands,
            formatted,
        };
    }

    /**
     * Market / Inventory / Community price conversion:
     * Always fractional keys (2 significant digits, scientific-notation-safe) or Direct Rate.
     */
    function convertMarketPrice(price, marketNetKey, keyPriceThousands, settings = DEFAULT_SETTINGS) {
        if (!Number.isFinite(price) || price <= 0) return null;

        if (settings?.pricingMode === 'direct' && settings.directRateToman > 0) {
            const tomanThousands = Math.ceil((price * settings.directRateToman) / 1000);
            return {
                keys: null,
                keysDisplay: null,
                tomanThousands,
                formatted: formatTomanAmount(tomanThousands, settings),
            };
        }

        if (!Number.isFinite(marketNetKey) || marketNetKey <= 0 || !Number.isFinite(keyPriceThousands) || keyPriceThousands <= 0) {
            return null;
        }
        const precStr = (price / marketNetKey).toPrecision(2);
        const keysNum = parseFloat(precStr);
        const keysDisplay = formatNoExponent(precStr);
        const tomanThousands = Math.ceil(keysNum * keyPriceThousands);

        return {
            keys: keysNum,
            keysDisplay,
            tomanThousands,
            formatted: formatConvertedBadge(tomanThousands, keysDisplay, settings),
        };
    }

    /**
     * Wallet balance conversion to keys (3 significant digits, scientific-notation-safe).
     */
    function convertWalletToKeys(walletAmount, marketNetKey) {
        if (!Number.isFinite(walletAmount) || !Number.isFinite(marketNetKey) || marketNetKey <= 0) {
            return null;
        }
        const precStr = (walletAmount / marketNetKey).toPrecision(3);
        return formatNoExponent(precStr);
    }

    /**
     * Compute Steam Community Market TF2 key price & exact seller-net payout using Valve's live fee formula.
     */
    function computeMarketNetPrice(lowestPriceStr, currency, feeConfig = DEFAULT_FEE_CONFIG) {
        if (!lowestPriceStr || !currency) return null;
        const matches = extractPrices(lowestPriceStr, currency);
        let rawVal = matches.length > 0 ? matches[0].value : parseCurrencyNumber(lowestPriceStr.replace(/[^\d.,\s-]/g, ''), currency);
        if (!Number.isFinite(rawVal) || rawVal <= 0) return null;

        const feeInfo = calcSteamSellerNet(rawVal, currency, feeConfig);
        if (!feeInfo || feeInfo.sellerNet <= 0) return null;

        const netVal = feeInfo.sellerNet;
        const rawDisplay = formatCurrencyValue(rawVal, currency, { forceDecimals: !currency.wholeUnits });
        const netDisplay = formatCurrencyValue(netVal, currency, { forceDecimals: !currency.wholeUnits });

        return {
            raw: rawVal,
            net: netVal,
            effectiveCutPct: feeInfo.effectiveCutPct,
            rawDisplay,
            netDisplay,
            displayPair: `${rawDisplay} (${netDisplay})`,
        };
    }

    /**
     * Stock-aware best provider selection:
     * - Supports manual custom key price override
     * - Supports preferred provider lock & excludeOutOfStock
     * - When `requiredKeys > 0` and `settings.stockAwareProvider` is enabled, detects
     *   if the cheapest shop cannot fulfill the full order and recommends the cheapest
     *   shop with sufficient stock (`stock >= requiredKeys`)!
     */
    function selectBestProvider(providerResults, settings = DEFAULT_SETTINGS, requiredKeys = 0) {
        if (settings?.customKeyPriceToman && settings.customKeyPriceToman > 0) {
            return {
                id: 'custom',
                name: 'Custom Price',
                url: PROVIDERS.dr.url,
                rawToman: Math.ceil(settings.customKeyPriceToman),
                priceThousands: Math.ceil(settings.customKeyPriceToman / 1000),
                stock: null,
                lowStockWarning: false,
                cheapestProvider: null,
                fulfillingProvider: null,
            };
        }

        const allValid = PROVIDER_ORDER
            .filter(id => settings?.enabledProviders?.[id] !== false)
            .map(id => providerResults?.[id])
            .filter(p => p && p.ok && Number.isFinite(p.priceThousands) && p.priceThousands > 0);

        if (!allValid.length) return null;

        const inStock = allValid.filter(p => Number.isFinite(p.stock) && p.stock > 0);
        // If excludeOutOfStock is on, use in-stock shops — gracefully fall back to allValid only if EVERY shop has 0 stock
        const usedZeroStockFallback = Boolean(settings?.excludeOutOfStock && inStock.length === 0);
        const candidates = (settings?.excludeOutOfStock && inStock.length > 0) ? inStock : allValid;

        const sorted = [...candidates].sort((a, b) => a.priceThousands - b.priceThousands);
        const cheapest = sorted[0];

        if (settings?.preferredProvider && settings.preferredProvider !== 'CHEAPEST') {
            const preferred = candidates.find(c => c.id === settings.preferredProvider)
                || allValid.find(c => c.id === settings.preferredProvider);
            if (preferred) {
                const lowStock = Boolean(
                    (requiredKeys > 0 && Number.isFinite(preferred.stock) && preferred.stock < requiredKeys) ||
                    (settings?.excludeOutOfStock && (!Number.isFinite(preferred.stock) || preferred.stock <= 0))
                );
                return {
                    ...preferred,
                    lowStockWarning: lowStock,
                    allLowStock: usedZeroStockFallback,
                    cheapestProvider: cheapest,
                    fulfillingProvider: lowStock ? sorted.find(c => c.stock >= Math.max(1, requiredKeys)) || null : preferred,
                    requiredKeys,
                };
            }
        }

        // Stock-aware order fulfillment check
        if (requiredKeys > 0 && settings?.stockAwareProvider !== false) {
            const cheapestHasEnough = Number.isFinite(cheapest.stock) && cheapest.stock >= requiredKeys;
            if (!cheapestHasEnough) {
                const fulfilling = sorted.find(c => Number.isFinite(c.stock) && c.stock >= requiredKeys) || null;
                const chosen = fulfilling || cheapest;
                return {
                    ...chosen,
                    lowStockWarning: true,
                    allLowStock: !fulfilling,
                    cheapestProvider: cheapest,
                    fulfillingProvider: fulfilling,
                    requiredKeys,
                };
            }
        }

        return {
            ...cheapest,
            lowStockWarning: usedZeroStockFallback,
            allLowStock: usedZeroStockFallback,
            cheapestProvider: cheapest,
            fulfillingProvider: usedZeroStockFallback ? null : cheapest,
            requiredKeys,
        };
    }

    function selectBestTicketProvider(ticketResults, settings = DEFAULT_SETTINGS, requiredTickets = 0) {
        const allValid = TICKET_PROVIDER_ORDER
            .filter(id => settings?.enabledProviders?.[id] !== false)
            .map(id => ticketResults?.[id])
            .filter(p => p && p.ok && Number.isFinite(p.priceThousands) && p.priceThousands > 0);

        if (!allValid.length) return null;

        const inStock = allValid.filter(p => Number.isFinite(p.stock) && p.stock > 0);
        const usedZeroStockFallback = Boolean(settings?.excludeOutOfStock && inStock.length === 0);
        const candidates = (settings?.excludeOutOfStock && inStock.length > 0) ? inStock : allValid;

        const sorted = [...candidates].sort((a, b) => a.priceThousands - b.priceThousands);
        const cheapest = sorted[0];

        if (settings?.preferredProvider && TICKET_PROVIDER_ORDER.includes(settings.preferredProvider)) {
            const preferred = candidates.find(c => c.id === settings.preferredProvider)
                || allValid.find(c => c.id === settings.preferredProvider);
            if (preferred) {
                const lowStock = Boolean(
                    (requiredTickets > 0 && Number.isFinite(preferred.stock) && preferred.stock < requiredTickets) ||
                    (settings?.excludeOutOfStock && (!Number.isFinite(preferred.stock) || preferred.stock <= 0))
                );
                return {
                    ...preferred,
                    lowStockWarning: lowStock,
                    allLowStock: usedZeroStockFallback,
                    cheapestProvider: cheapest,
                    fulfillingProvider: lowStock ? sorted.find(c => c.stock >= Math.max(1, requiredTickets)) || null : preferred,
                    requiredTickets,
                };
            }
        }

        if (requiredTickets > 0 && settings?.stockAwareProvider !== false) {
            const cheapestHasEnough = Number.isFinite(cheapest.stock) && cheapest.stock >= requiredTickets;
            if (!cheapestHasEnough) {
                const fulfilling = sorted.find(c => Number.isFinite(c.stock) && c.stock >= requiredTickets) || null;
                const chosen = fulfilling || cheapest;
                return {
                    ...chosen,
                    lowStockWarning: true,
                    allLowStock: !fulfilling,
                    cheapestProvider: cheapest,
                    fulfillingProvider: fulfilling,
                    requiredTickets,
                };
            }
        }

        return {
            ...cheapest,
            lowStockWarning: usedZeroStockFallback,
            allLowStock: usedZeroStockFallback,
            cheapestProvider: cheapest,
            fulfillingProvider: usedZeroStockFallback ? null : cheapest,
            requiredTickets,
        };
    }

    function resolveEffectivePricingSettings(settings, state) {
        if (settings?.pricingMode === 'giftcard') {
            const rate = state?.bestGiftCard?.ok && state.bestGiftCard.ratePerUnit > 0
                ? state.bestGiftCard.ratePerUnit
                : (settings.directRateToman > 0 ? settings.directRateToman : 0);
            return { ...settings, pricingMode: 'direct', directRateToman: rate };
        }
        return settings;
    }

    function selectBestGiftCardProvider(gcResults, settings = DEFAULT_SETTINGS) {
        const isProvEnabled = (id) => {
            const baseId = id === 'fk_topup' ? 'fk' : id;
            return settings?.enabledProviders?.[baseId] !== false;
        };
        const candidates = GIFTCARD_PROVIDER_ORDER
            .filter(isProvEnabled)
            .map(id => gcResults?.[id])
            .filter(p => p && p.ok && Number.isFinite(p.ratePerUnit) && p.ratePerUnit > 0);

        if (!candidates.length) return null;

        if (settings?.preferredProvider && settings.preferredProvider !== 'CHEAPEST') {
            const prefMatches = candidates.filter(c => c.id === settings.preferredProvider || (settings.preferredProvider === 'fk' && c.id === 'fk_topup'));
            if (prefMatches.length) {
                return prefMatches.reduce((best, curr) => (curr.ratePerUnit < best.ratePerUnit ? curr : best));
            }
        }

        return candidates.reduce((best, curr) => (curr.ratePerUnit < best.ratePerUnit ? curr : best));
    }

    /**
     * Order breakdown calculator for Game Page widget (#4) and Shopping Cart card (#5):
     * Calculates exact keys needed after wallet deduction + exact leftover wallet credit!
     */
    function calcOrderBreakdown({ price, walletBalance, marketNetKey, keyPriceThousands, currency, settings = DEFAULT_SETTINGS, ticketInfo = null }) {
        if (!Number.isFinite(price) || price <= 0 || !currency) return null;

        const hasWallet = Number.isFinite(walletBalance) && walletBalance >= 0;
        const wallet = hasWallet ? walletBalance : 0;

        if (hasWallet && price <= wallet) {
            const leftover = wallet - price;
            return {
                coveredByWallet: true,
                price,
                priceDisplay: formatCurrencyValue(price, currency, { forceDecimals: !currency.wholeUnits }),
                wallet,
                walletDisplay: formatCurrencyValue(wallet, currency, { forceDecimals: !currency.wholeUnits }),
                shortfall: 0,
                keysNeeded: 0,
                ticketsNeeded: 0,
                comboLabel: '',
                tomanThousands: 0,
                formattedCost: formatTomanAmount(0, settings),
                leftover,
                leftoverDisplay: formatCurrencyValue(leftover, currency, { forceDecimals: !currency.wholeUnits }),
            };
        }

        const shortfall = Math.max(0, price - wallet);

        if (settings?.pricingMode === 'direct' && settings.directRateToman > 0) {
            const tomanThousands = Math.ceil((shortfall * settings.directRateToman) / 1000);
            return {
                coveredByWallet: false,
                directMode: true,
                price,
                priceDisplay: formatCurrencyValue(price, currency, { forceDecimals: !currency.wholeUnits }),
                wallet,
                walletDisplay: hasWallet ? formatCurrencyValue(wallet, currency, { forceDecimals: !currency.wholeUnits }) : null,
                shortfall,
                shortfallDisplay: formatCurrencyValue(shortfall, currency, { forceDecimals: !currency.wholeUnits }),
                keysNeeded: 0,
                ticketsNeeded: 0,
                comboLabel: '',
                tomanThousands,
                formattedCost: formatTomanAmount(tomanThousands, settings),
                leftover: 0,
                leftoverDisplay: null,
            };
        }

        if (!Number.isFinite(marketNetKey) || marketNetKey <= 0 || !Number.isFinite(keyPriceThousands) || keyPriceThousands <= 0) {
            return null;
        }

        const canUseTickets = Boolean(settings?.useTf2Tickets && ticketInfo?.marketNet > 0 && ticketInfo?.priceThousands > 0);
        const combo = canUseTickets
            ? solveOptimalKeyTicketCombo(shortfall, marketNetKey, keyPriceThousands, ticketInfo.marketNet, ticketInfo.priceThousands)
            : solveOptimalKeyTicketCombo(shortfall, marketNetKey, keyPriceThousands, 0, 0);

        const keysNeeded = combo.keys;
        const ticketsNeeded = combo.tickets;
        const tomanThousands = combo.tomanThousands;
        const fundedTotal = wallet + combo.fundedAmount;
        const leftover = Math.max(0, fundedTotal - price);

        return {
            coveredByWallet: false,
            directMode: false,
            price,
            priceDisplay: formatCurrencyValue(price, currency, { forceDecimals: !currency.wholeUnits }),
            wallet,
            walletDisplay: hasWallet ? formatCurrencyValue(wallet, currency, { forceDecimals: !currency.wholeUnits }) : null,
            shortfall,
            shortfallDisplay: formatCurrencyValue(shortfall, currency, { forceDecimals: !currency.wholeUnits }),
            keysNeeded,
            ticketsNeeded,
            comboLabel: formatKeyTicketCombo(keysNeeded, ticketsNeeded, settings),
            savedToman: combo.savedToman,
            tomanThousands,
            formattedCost: formatTomanAmount(tomanThousands, settings),
            leftover,
            leftoverDisplay: formatCurrencyValue(leftover, currency, { forceDecimals: !currency.wholeUnits }),
        };
    }

    /**
     * Build structured hover tooltip payload (supports ALL currencies + Market Seller-Net via Valve live fee!).
     * mode: 'store' (whole keys/tickets for deficit in ceil mode) | 'market' (fractional keys + seller-net)
     */
    function buildWalletTooltipData({
        itemPrice,
        origDisplay,
        walletBalance,
        marketNetKey,
        keyPriceThousands,
        currency,
        mode = 'store',
        settings = DEFAULT_SETTINGS,
        feeConfig = DEFAULT_FEE_CONFIG,
        ticketInfo = null,
    }) {
        if (!Number.isFinite(itemPrice) || !currency) return null;

        const cleanOrig = origDisplay || formatCurrencyValue(itemPrice, currency);
        let sellerNetInfo = null;

        if (mode === 'market' && settings?.showSellerNetTooltip !== false) {
            const fee = calcSteamSellerNet(itemPrice, currency, feeConfig);
            if (fee) {
                const netConv = fee.sellerNet > 0
                    ? convertMarketPrice(fee.sellerNet, marketNetKey, keyPriceThousands, settings)
                    : null;
                sellerNetInfo = {
                    netValue: fee.sellerNet,
                    netDisplay: formatCurrencyValue(fee.sellerNet, currency, { forceDecimals: !currency.wholeUnits }),
                    netBadge: netConv ? netConv.formatted : formatTomanAmount(0, settings),
                    effectiveCutPct: fee.effectiveCutPct,
                };
            }
        }

        if (!Number.isFinite(walletBalance)) {
            return {
                hasWallet: false,
                origDisplay: cleanOrig,
                sellerNet: sellerNetInfo,
            };
        }

        const walletDisplay = formatCurrencyValue(walletBalance, currency, { forceDecimals: !currency.wholeUnits });

        if (itemPrice <= walletBalance) {
            return {
                hasWallet: true,
                canAfford: true,
                origDisplay: cleanOrig,
                walletDisplay,
                sellerNet: sellerNetInfo,
            };
        }

        const needed = itemPrice - walletBalance;
        const neededDisplay = formatCurrencyValue(needed, currency, { forceDecimals: !currency.wholeUnits });

        if (settings?.pricingMode === 'direct' && settings.directRateToman > 0) {
            const neededTomanThousands = Math.ceil((needed * settings.directRateToman) / 1000);
            return {
                hasWallet: true,
                canAfford: false,
                origDisplay: cleanOrig,
                walletDisplay,
                neededAmount: needed,
                neededDisplay,
                neededBadge: formatTomanAmount(neededTomanThousands, settings),
                sellerNet: sellerNetInfo,
            };
        }

        let neededBadge;
        let leftoverDisplay = null;
        if (mode === 'store' && settings?.storeRoundingMode !== 'exact') {
            const canUseTickets = Boolean(settings?.useTf2Tickets && ticketInfo?.marketNet > 0 && ticketInfo?.priceThousands > 0);
            const combo = solveOptimalKeyTicketCombo(
                needed,
                marketNetKey,
                keyPriceThousands,
                canUseTickets ? ticketInfo.marketNet : 0,
                canUseTickets ? ticketInfo.priceThousands : 0
            );
            if (combo) {
                neededBadge = canUseTickets
                    ? formatComboBadge(combo.tomanThousands, combo.keys, combo.tickets, settings)
                    : formatConvertedBadge(combo.tomanThousands, String(combo.keys), settings);
                leftoverDisplay = formatCurrencyValue(combo.leftover, currency, { forceDecimals: !currency.wholeUnits });
            } else {
                const k = Math.ceil(needed / marketNetKey);
                neededBadge = formatConvertedBadge(k * keyPriceThousands, String(k), settings);
            }
        } else {
            const kStr = (needed / marketNetKey).toPrecision(2);
            const neededKeysDisplay = formatNoExponent(kStr);
            const neededTomanThousands = Math.ceil(parseFloat(kStr) * keyPriceThousands);
            neededBadge = formatConvertedBadge(neededTomanThousands, neededKeysDisplay, settings);
        }

        return {
            hasWallet: true,
            canAfford: false,
            origDisplay: cleanOrig,
            walletDisplay,
            neededAmount: needed,
            neededDisplay,
            neededBadge,
            leftoverDisplay,
            sellerNet: sellerNetInfo,
        };
    }

    // =========================================================================
    // 5. IRANIAN (JALALI) RELEASE DATE ENGINE
    //    (Integrated from Steam Upcoming Iranian Date v1.2)
    // =========================================================================

    const MONTHS = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
    ];
    const CALENDAR_LONG_DATE_RE = new RegExp(`^(\\d{1,2})\\s+(${MONTHS.join('|')})$`);
    const CALENDAR_SHORT_DATE_RE = /^(\d{2})\/(\d{2})$/;
    const COMING_RE = /Coming\s+([^\n\r]+)/;
    const PLANNED_RE = /Planned Release Date:\s*([^\n\r]+)/;
    const EXCLUDED_COMING_RE = /\bsoon\b/i;
    const EXCLUDED_PLANNED_RE = /\b(?:TBC|TBA|TBD|to|soon)\b|Q[1-4]/i;

    function formatJalaliDate(date) {
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
        try {
            return date.toLocaleDateString('fa-IR-u-nu-latn');
        } catch {
            return null;
        }
    }

    function resolveCalendarYear(monthIndex, now = new Date()) {
        let year = now.getFullYear();
        const curMonth = now.getMonth();
        if (monthIndex < curMonth - 6) year += 1;
        if (monthIndex > curMonth + 6) year -= 1;
        return year;
    }

    function parseUpcomingReleaseText(text) {
        if (!text) return null;

        const comingMatch = COMING_RE.exec(text);
        if (comingMatch) {
            const dateStr = comingMatch[1].trim();
            if (!dateStr || EXCLUDED_COMING_RE.test(dateStr) || /\(\d{4}\//.test(dateStr)) return null;
            const jalali = formatJalaliDate(new Date(dateStr));
            if (!jalali) return null;
            return { kind: 'coming', dateStr, jalali };
        }

        const plannedMatch = PLANNED_RE.exec(text);
        if (plannedMatch) {
            const dateStr = plannedMatch[1].trim();
            if (!dateStr || EXCLUDED_PLANNED_RE.test(dateStr) || /\(\d{4}\//.test(dateStr)) return null;
            const jalali = formatJalaliDate(new Date(dateStr));
            if (!jalali) return null;
            return { kind: 'planned', dateStr, jalali };
        }

        return null;
    }

    function parseCalendarDateLabel(text, now = new Date()) {
        if (!text) return null;
        const trimmed = text.trim();

        const mLong = CALENDAR_LONG_DATE_RE.exec(trimmed);
        if (mLong) {
            const day = parseInt(mLong[1], 10);
            const monthIndex = MONTHS.indexOf(mLong[2]);
            const year = resolveCalendarYear(monthIndex, now);
            const jalali = formatJalaliDate(new Date(year, monthIndex, day));
            return jalali ? { text: trimmed, jalali } : null;
        }

        const mShort = CALENDAR_SHORT_DATE_RE.exec(trimmed);
        if (mShort) {
            const day = parseInt(mShort[1], 10);
            const monthIndex = parseInt(mShort[2], 10) - 1;
            if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) return null;
            const year = resolveCalendarYear(monthIndex, now);
            const jalali = formatJalaliDate(new Date(year, monthIndex, day));
            return jalali ? { text: trimmed, jalali } : null;
        }

        return null;
    }

    // =========================================================================
    // 6. PERSISTENCE (GM STORAGE + SETTINGS + REGION-KEYED CACHE)
    // =========================================================================

    function createStorageAdapter(env = {}) {
        const hasGM = typeof env.gmGet === 'function'
            ? true
            : (typeof GM_getValue === 'function' && typeof GM_setValue === 'function');

        const gmGet = env.gmGet || (hasGM ? GM_getValue : null);
        const gmSet = env.gmSet || (hasGM ? GM_setValue : null);
        const gmDelete = env.gmDelete || (typeof GM_deleteValue === 'function' ? GM_deleteValue : null);
        const ls = env.localStorage || (typeof localStorage !== 'undefined' ? localStorage : null);

        return {
            get(key, fallback = null) {
                try {
                    if (gmGet) {
                        const raw = gmGet(key, null);
                        if (raw === null || raw === undefined) return fallback;
                        return typeof raw === 'string' ? JSON.parse(raw) : raw;
                    }
                    if (ls) {
                        const raw = ls.getItem(key);
                        return raw ? JSON.parse(raw) : fallback;
                    }
                } catch { /* ignore corrupt storage */ }
                return fallback;
            },
            set(key, value) {
                try {
                    const serialized = JSON.stringify(value);
                    if (gmSet) {
                        gmSet(key, serialized);
                        return true;
                    }
                    if (ls) {
                        ls.setItem(key, serialized);
                        return true;
                    }
                } catch { /* ignore quota/storage errors */ }
                return false;
            },
            remove(key) {
                try {
                    if (gmDelete) gmDelete(key);
                    else if (gmSet) gmSet(key, null);
                    if (ls) ls.removeItem(key);
                } catch { /* ignore */ }
            },
        };
    }

    function normalizeSettings(raw) {
        const src = raw && typeof raw === 'object' ? raw : {};
        const merged = {
            ...DEFAULT_SETTINGS,
            ...src,
            enabledProviders: {
                ...DEFAULT_SETTINGS.enabledProviders,
                ...(src.enabledProviders && typeof src.enabledProviders === 'object' ? src.enabledProviders : {}),
            },
        };

        // Sanitize values
        if (!['en', 'fa'].includes(merged.uiLanguage)) merged.uiLanguage = 'en';
        if (merged.currencyOverride !== 'AUTO' && !CURRENCY_BY_CODE[merged.currencyOverride]) {
            merged.currencyOverride = 'AUTO';
        }
        const ttl = Number(merged.cacheTtlMinutes);
        merged.cacheTtlMinutes = Number.isFinite(ttl) ? Math.min(1440, Math.max(1, Math.round(ttl))) : DEFAULT_SETTINGS.cacheTtlMinutes;

        if (!['tf2', 'giftcard', 'direct'].includes(merged.pricingMode)) merged.pricingMode = 'tf2';
        const directRate = Number(merged.directRateToman);
        merged.directRateToman = Number.isFinite(directRate) && directRate >= 0 ? Math.round(directRate) : 0;

        if (!['CHEAPEST', 'fk', 'ir', 'dr'].includes(merged.preferredProvider)) {
            merged.preferredProvider = 'CHEAPEST';
        }
        const customPrice = Number(merged.customKeyPriceToman);
        merged.customKeyPriceToman = Number.isFinite(customPrice) && customPrice >= 0 ? Math.round(customPrice) : 0;

        if (!['thousands', 'full'].includes(merged.tomanUnit)) merged.tomanUnit = 'thousands';
        if (!['short-en', 'fa'].includes(merged.tomanLabelStyle)) merged.tomanLabelStyle = 'short-en';
        if (!['ceil', 'exact'].includes(merged.storeRoundingMode)) merged.storeRoundingMode = 'ceil';

        // Ensure at least one provider remains enabled unless custom override is used
        if (!merged.enabledProviders.fk && !merged.enabledProviders.ir && !merged.enabledProviders.dr) {
            merged.enabledProviders = { ...DEFAULT_SETTINGS.enabledProviders };
        }

        return merged;
    }

    function createSettingsManager(storage) {
        let current = normalizeSettings(storage.get(STORAGE_KEYS.SETTINGS, null));
        const listeners = new Set();

        return {
            get() {
                return current;
            },
            update(patch) {
                current = normalizeSettings({
                    ...current,
                    ...patch,
                    enabledProviders: patch?.enabledProviders
                        ? { ...current.enabledProviders, ...patch.enabledProviders }
                        : current.enabledProviders,
                });
                storage.set(STORAGE_KEYS.SETTINGS, current);
                for (const fn of listeners) {
                    try { fn(current); } catch { /* ignore listener errors */ }
                }
                return current;
            },
            reset() {
                current = normalizeSettings(DEFAULT_SETTINGS);
                storage.set(STORAGE_KEYS.SETTINGS, current);
                for (const fn of listeners) {
                    try { fn(current); } catch { /* ignore */ }
                }
                return current;
            },
            subscribe(fn) {
                listeners.add(fn);
                return () => listeners.delete(fn);
            },
        };
    }

    function createPriceCache(storage) {
        const provKey = `${STORAGE_KEYS.CACHE_PREFIX}PROVIDERS`;
        const ticketProvKey = `${STORAGE_KEYS.CACHE_PREFIX}TICKET_PROVIDERS`;
        const mktKey = (code) => `${STORAGE_KEYS.CACHE_PREFIX}MARKET_${code}`;
        const ticketMktKey = (code) => `${STORAGE_KEYS.CACHE_PREFIX}TICKET_MARKET_${code}`;
        const gcKey = (code) => `${STORAGE_KEYS.CACHE_PREFIX}GIFTCARD_${code}`;

        function isFresh(entry, ttlMinutes, now = Date.now()) {
            if (!entry || !Number.isFinite(entry.timestamp)) return false;
            return (now - entry.timestamp) < (ttlMinutes * 60 * 1000);
        }

        return {
            getProviders(ttlMinutes, now = Date.now()) {
                const entry = storage.get(provKey, null);
                return isFresh(entry, ttlMinutes, now) ? entry : null;
            },
            setProviders(providers, now = Date.now()) {
                const entry = { providers, timestamp: now };
                storage.set(provKey, entry);
                return entry;
            },
            getTicketProviders(ttlMinutes, now = Date.now()) {
                const entry = storage.get(ticketProvKey, null);
                return isFresh(entry, ttlMinutes, now) ? entry : null;
            },
            setTicketProviders(ticketProviders, now = Date.now()) {
                const entry = { ticketProviders, timestamp: now };
                storage.set(ticketProvKey, entry);
                return entry;
            },
            getMarket(currencyCode, ttlMinutes, now = Date.now()) {
                const entry = storage.get(mktKey(currencyCode), null);
                return isFresh(entry, ttlMinutes, now) ? entry : null;
            },
            setMarket(currencyCode, market, now = Date.now()) {
                const entry = { currencyCode, market, timestamp: now };
                storage.set(mktKey(currencyCode), entry);
                return entry;
            },
            getTicketMarket(currencyCode, ttlMinutes, now = Date.now()) {
                const entry = storage.get(ticketMktKey(currencyCode), null);
                return isFresh(entry, ttlMinutes, now) ? entry : null;
            },
            setTicketMarket(currencyCode, ticketMarket, now = Date.now()) {
                const entry = { currencyCode, ticketMarket, timestamp: now };
                storage.set(ticketMktKey(currencyCode), entry);
                return entry;
            },
            getGiftCards(currencyCode, ttlMinutes, now = Date.now()) {
                const entry = storage.get(gcKey(currencyCode), null);
                return isFresh(entry, ttlMinutes, now) ? entry : null;
            },
            setGiftCards(currencyCode, giftCards, now = Date.now()) {
                const entry = { currencyCode, giftCards, timestamp: now };
                storage.set(gcKey(currencyCode), entry);
                return entry;
            },
            clearAll(currencyCode) {
                storage.remove(provKey);
                storage.remove(ticketProvKey);
                if (currencyCode) {
                    storage.remove(mktKey(currencyCode));
                    storage.remove(ticketMktKey(currencyCode));
                    storage.remove(gcKey(currencyCode));
                }
                storage.remove(STORAGE_KEYS.LEGACY_LOCAL_KEY);
                for (const c of CURRENCY_LIST) {
                    storage.remove(mktKey(c.code));
                    storage.remove(ticketMktKey(c.code));
                    storage.remove(gcKey(c.code));
                }
            },
        };
    }

    // =========================================================================
    // 7. MULTI-SIGNAL REGION DETECTOR
    // =========================================================================

    function getCountryHintFromUrl(href = '') {
        if (!href) return '';
        try {
            const url = new URL(href);
            const cc = url.searchParams.get('cc');
            return cc ? cc.toLowerCase() : '';
        } catch {
            const m = /[?&]cc=([a-z]{2})\b/i.exec(href);
            return m ? m[1].toLowerCase() : '';
        }
    }

    function detectRegionOnce({ settings, doc = document, win = null, href = '' }) {
        // 1. User settings override (highest priority)
        if (settings?.currencyOverride && settings.currencyOverride !== 'AUTO') {
            const forced = CURRENCY_BY_CODE[settings.currencyOverride];
            if (forced) return { currency: forced, source: 'override' };
        }

        const pageWin = win || (typeof unsafeWindow !== 'undefined' ? unsafeWindow : (typeof window !== 'undefined' ? window : null));
        const ccHint = getCountryHintFromUrl(href || pageWin?.location?.href || '');

        // 2. Steam native wallet global (exact ECurrencyCode for logged-in users)
        const walletCurrencyId = pageWin?.g_rgWalletInfo?.wallet_currency;
        if (walletCurrencyId && CURRENCY_BY_ID[walletCurrencyId]) {
            return { currency: CURRENCY_BY_ID[walletCurrencyId], source: 'g_rgWalletInfo' };
        }

        // 3. Store page <meta itemprop="priceCurrency">
        if (doc) {
            const metaCurrency = doc.querySelector('meta[itemprop="priceCurrency"]')?.getAttribute('content')?.trim()?.toUpperCase();
            if (metaCurrency && CURRENCY_BY_CODE[metaCurrency]) {
                return { currency: CURRENCY_BY_CODE[metaCurrency], source: 'meta' };
            }

            // 4. Header wallet balance element (very reliable across Store & Community)
            const walletEl = doc.getElementById('header_wallet_balance') || doc.querySelector('a[href*="addfunds"]');
            if (walletEl) {
                const fromWallet = detectCurrencyFromText(walletEl.textContent, ccHint);
                if (fromWallet) return { currency: fromWallet, source: 'wallet-dom' };
            }

            // 5. Known price selectors (single batched query)
            const probeSelector = SELECTORS.REGION_PROBE.map(c => `.${c}`).join(', ');
            try {
                const probeEls = doc.querySelectorAll(probeSelector);
                for (const el of probeEls) {
                    if (SELECTORS.OWN_PRICE_CLASSES.some(c => el.classList?.contains(c))) continue;
                    const found = detectCurrencyFromText(el.textContent, ccHint);
                    if (found) return { currency: found, source: 'price-selector' };
                }
            } catch { /* ignore selector edge cases */ }

            // 6. Body text fallback
            const bodyText = doc.body?.innerText || doc.body?.textContent || '';
            const fromBody = detectCurrencyFromText(bodyText, ccHint);
            if (fromBody) return { currency: fromBody, source: 'body-fallback' };
        }

        // 7. URL ?cc= country hint last resort (e.g. store page with only free games visible)
        if (ccHint && COUNTRY_TO_CURRENCY[ccHint]) {
            return { currency: CURRENCY_BY_CODE[COUNTRY_TO_CURRENCY[ccHint]], source: 'url-cc' };
        }

        return null;
    }

    function waitForRegion({ settings, doc, win, href, maxAttempts = 15, intervalMs = 450 }) {
        return new Promise(resolve => {
            let attempts = 0;
            const tryDetect = () => {
                const result = detectRegionOnce({ settings, doc, win, href });
                if (result || attempts >= maxAttempts) {
                    resolve(result);
                    return;
                }
                attempts += 1;
                setTimeout(tryDetect, intervalMs);
            };
            tryDetect();
        });
    }

    // =========================================================================
    // 8. ASYNC HTTP & PROVIDER / MARKET FETCHERS
    // =========================================================================

    function parseFastKeysHtml(html, { url = PROVIDERS.fk.url } = {}) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const priceEl = doc.querySelector('.font-semibold.text-base:not(.toman-price)');
        if (!priceEl) throw new Error('Fast Keys price element not found');
        const rawToman = Math.ceil(parseFloat(normalizeDigitsToAscii(priceEl.textContent).trim().replace(/,/g, '')));
        if (!Number.isFinite(rawToman) || rawToman <= 0) throw new Error('Invalid Fast Keys price');
        const availEl = doc.querySelector('p.bg-primary-800');
        const stockMatch = normalizeDigitsToAscii(availEl?.textContent || '').match(/\d+/);
        const stock = stockMatch ? parseInt(stockMatch[0], 10) : 0;
        return {
            id: 'fk',
            name: PROVIDERS.fk.name,
            url,
            ok: true,
            rawToman,
            displayPrice: rawToman.toLocaleString('en-US'),
            priceThousands: Math.ceil(rawToman / 1000),
            stock,
        };
    }

    function parseFastKeysTicketHtml(html) {
        return parseFastKeysHtml(html, { url: TICKET_PROVIDERS.fk.url });
    }

    function parseIranianSteamHtml(html) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const nextDataEl = doc.getElementById('__NEXT_DATA__');
        if (!nextDataEl) throw new Error('Iranian Steam __NEXT_DATA__ not found');
        const json = JSON.parse(nextDataEl.textContent || nextDataEl.innerHTML);
        const tf2 = json?.props?.pageProps?.tf2;
        const rawToman = Math.ceil(parseFloat(String(tf2?.prices?.keyPrice ?? '').replace(/,/g, '')));
        if (!Number.isFinite(rawToman) || rawToman <= 0) throw new Error('Invalid Iranian Steam price');
        const stock = Number.isFinite(Number(tf2?.quantity)) ? Math.ceil(Number(tf2.quantity)) : 0;
        return {
            id: 'ir',
            name: PROVIDERS.ir.name,
            url: PROVIDERS.ir.url,
            ok: true,
            rawToman,
            displayPrice: rawToman.toLocaleString('en-US'),
            priceThousands: Math.ceil(rawToman / 1000),
            stock,
        };
    }

    function parseDragonSteamResponses(priceJsonText, stockJsonText) {
        const priceJson = JSON.parse(priceJsonText);
        const rawToman = Math.ceil(Number(priceJson?.keySell));
        if (!Number.isFinite(rawToman) || rawToman <= 0) throw new Error('Invalid Dragon Steam price');
        let stock = 0;
        let ticketStock = 0;
        if (stockJsonText) {
            try {
                const stockJson = JSON.parse(stockJsonText);
                stock = Number.isFinite(Number(stockJson?.keys)) ? Number(stockJson.keys) : 0;
                ticketStock = Number.isFinite(Number(stockJson?.tickets)) ? Number(stockJson.tickets) : 0;
            } catch {
                stock = 0;
                ticketStock = 0;
            }
        }
        const ticketRawToman = Math.ceil(Number(priceJson?.ticketSell));
        const ticket = Number.isFinite(ticketRawToman) && ticketRawToman > 0
            ? {
                id: 'dr',
                name: TICKET_PROVIDERS.dr.name,
                url: TICKET_PROVIDERS.dr.url,
                ok: true,
                rawToman: ticketRawToman,
                displayPrice: ticketRawToman.toLocaleString('en-US'),
                priceThousands: Math.ceil(ticketRawToman / 1000),
                stock: ticketStock,
            }
            : null;
        return {
            id: 'dr',
            name: PROVIDERS.dr.name,
            url: PROVIDERS.dr.url,
            ok: true,
            rawToman,
            displayPrice: rawToman.toLocaleString('en-US'),
            priceThousands: Math.ceil(rawToman / 1000),
            stock,
            ticket,
        };
    }

    function parseMarketOverviewResponse(jsonText, currency, feeConfig = DEFAULT_FEE_CONFIG) {
        const data = JSON.parse(jsonText);
        if (!data || (!data.lowest_price && !data.median_price)) {
            throw new Error('Market priceoverview missing lowest_price');
        }
        const computed = computeMarketNetPrice(data.lowest_price || data.median_price, currency, feeConfig);
        if (!computed) throw new Error('Failed to parse Steam Market key price');
        return {
            ok: true,
            currencyCode: currency.code,
            ...computed,
        };
    }

    function httpRequest({ url, method = 'GET', timeout = 4500, retries = 1, retryDelay = 450 }) {
        return new Promise((resolve, reject) => {
            const attempt = (n) => {
                GM_xmlhttpRequest({
                    method,
                    url,
                    timeout,
                    nocache: true,
                    onload(res) {
                        if (res.status >= 200 && res.status < 400 && typeof res.responseText === 'string') {
                            resolve(res.responseText);
                        } else if (n < retries) {
                            setTimeout(() => attempt(n + 1), retryDelay * (n + 1));
                        } else {
                            reject(new Error(`HTTP ${res.status} for ${url}`));
                        }
                    },
                    ontimeout() {
                        if (n < retries) setTimeout(() => attempt(n + 1), retryDelay * (n + 1));
                        else reject(new Error(`Timeout for ${url}`));
                    },
                    onerror(err) {
                        if (n < retries) setTimeout(() => attempt(n + 1), retryDelay * (n + 1));
                        else reject(new Error(`Network error for ${url}: ${err?.error || 'unknown'}`));
                    },
                });
            };
            attempt(0);
        });
    }

    async function fetchProvider(id, logger) {
        const failResult = (reason) => {
            logger.warn(`${PROVIDERS[id].name} fetch failed: ${reason}`);
            return { id, name: PROVIDERS[id].name, url: PROVIDERS[id].url, ok: false, rawToman: 0, displayPrice: '', priceThousands: 0, stock: 0 };
        };

        try {
            if (id === 'fk') {
                const html = await httpRequest({ url: PROVIDERS.fk.url, timeout: 4500, retries: 1 });
                const parsed = parseFastKeysHtml(html);
                logger.info(`Fast Keys: ${parsed.displayPrice} T (${parsed.stock} in stock)`);
                return parsed;
            }
            if (id === 'ir') {
                const html = await httpRequest({ url: PROVIDERS.ir.url, timeout: 4500, retries: 1 });
                const parsed = parseIranianSteamHtml(html);
                logger.info(`Iranian Steam: ${parsed.displayPrice} T (${parsed.stock} in stock)`);
                return parsed;
            }
            if (id === 'dr') {
                const [priceRes, stockRes] = await Promise.allSettled([
                    httpRequest({ url: PROVIDERS.dr.priceApi, timeout: 5500, retries: 1 }),
                    httpRequest({ url: PROVIDERS.dr.stockApi, timeout: 5500, retries: 1 }),
                ]);
                if (priceRes.status !== 'fulfilled') throw priceRes.reason;
                const stockText = stockRes.status === 'fulfilled' ? stockRes.value : null;
                const parsed = parseDragonSteamResponses(priceRes.value, stockText);
                logger.info(`Dragon Steam: ${parsed.displayPrice} T (${parsed.stock} in stock)`);
                return parsed;
            }
            return failResult('unknown provider');
        } catch (err) {
            return failResult(err?.message || 'unknown error');
        }
    }

    function parseFastKeysGiftCardsHtml(html, currency) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const cards = [];
        const cardEls = doc.querySelectorAll('.border-card-1');

        cardEls.forEach(card => {
            if (/ناموجود/.test(card.textContent || '')) return;
            const denomEl = card.querySelector('p.font-poppins');
            const priceEl = card.querySelector('p.font-semibold');
            if (!denomEl || !priceEl) return;

            const denomStr = normalizeDigitsToAscii(denomEl.textContent);
            const denomMatch = denomStr.match(/\d[\d,]*(?:\.\d+)?/);
            const amount = denomMatch ? parseFloat(denomMatch[0].replace(/,/g, '')) : NaN;

            const priceStr = normalizeDigitsToAscii(priceEl.textContent);
            const priceMatch = priceStr.match(/\d[\d,]*/);
            const priceToman = priceMatch ? parseInt(priceMatch[0].replace(/,/g, ''), 10) : NaN;

            if (Number.isFinite(amount) && amount > 0 && Number.isFinite(priceToman) && priceToman > 0) {
                cards.push({
                    amount,
                    priceToman,
                    ratePerUnit: priceToman / amount,
                });
            }
        });

        if (!cards.length) throw new Error('No Fast Keys gift cards parsed');
        cards.sort((a, b) => a.ratePerUnit - b.ratePerUnit);
        const bestRate = Math.round(cards[0].ratePerUnit);

        return {
            id: 'fk',
            name: PROVIDERS.fk.name,
            url: getGiftCardUrl('fk', currency.code),
            currencyCode: currency.code,
            ok: true,
            ratePerUnit: bestRate,
            displayRate: bestRate.toLocaleString('en-US'),
            cardCount: cards.length,
            cards,
        };
    }

    function parseDragonSteamGiftCardsHtml(html, currency) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const cards = [];
        const articles = doc.querySelectorAll('article.product-card, article');

        articles.forEach(art => {
            const fullText = art.textContent || '';
            if (/ناموجود/.test(fullText)) return;

            const linkEl = art.querySelector('h3 a, a[href*="/products/"]');
            const priceEl = art.querySelector('span.tabular');
            if (!linkEl || !priceEl) return;

            // Parse denomination from title text first (e.g. "گیفت کارت استیم اوکراین 560 هریونیا", "18.9 USD"), fallback to href slug
            let amount = NaN;
            const titleAscii = normalizeDigitsToAscii(linkEl.textContent);
            const titleMatch = titleAscii.match(/\d[\d,]*(?:\.\d+)?/);
            if (titleMatch) {
                amount = parseFloat(titleMatch[0].replace(/,/g, ''));
            } else {
                const href = linkEl.getAttribute('href') || '';
                const slugMatch = href.match(/(\d+(?:-\d+)?)(?:-[a-z]{3})?$/i);
                if (slugMatch) amount = parseFloat(slugMatch[1].replace('-', '.'));
            }

            const priceDigits = normalizeDigitsToAscii(priceEl.textContent).replace(/[^\d]/g, '');
            const priceToman = priceDigits ? parseInt(priceDigits, 10) : NaN;

            if (Number.isFinite(amount) && amount > 0 && Number.isFinite(priceToman) && priceToman > 0) {
                cards.push({
                    amount,
                    priceToman,
                    ratePerUnit: priceToman / amount,
                });
            }
        });

        if (!cards.length) throw new Error('No Dragon Steam gift cards parsed');
        cards.sort((a, b) => a.ratePerUnit - b.ratePerUnit);
        const bestRate = Math.round(cards[0].ratePerUnit);

        return {
            id: 'dr',
            name: PROVIDERS.dr.name,
            url: getGiftCardUrl('dr', currency.code),
            currencyCode: currency.code,
            ok: true,
            ratePerUnit: bestRate,
            displayRate: bestRate.toLocaleString('en-US'),
            cardCount: cards.length,
            cards,
        };
    }

    /**
     * Parse Fast Keys Direct Steam Top-Up page (`https://fastkeys.ir/products/steam-topup`).
     * Extracts USD Toman base rate, service fee % (default 5%), and local currency
     * conversion ratio (UAH / RUB / KZT) from the inline script, with live Steam Market
     * USD/local key ratio as a resilient fallback if the inline script format changes.
     */
    function parseFastKeysTopupHtml(html, currency, { usdMarket = null, localMarket = null } = {}) {
        if (!FASTKEYS_TOPUP_CURRENCIES.has(currency?.code)) {
            return { id: 'fk_topup', name: 'Fast Keys Top-Up', url: null, currencyCode: currency?.code || '', ok: false, unsupported: true, ratePerUnit: 0, displayRate: '', isTopup: true };
        }

        const ascii = normalizeDigitsToAscii(html);

        // 1. Base USD Toman price (e.g. "هر دلار <span ...>295,000</span> تومان")
        let baseUsdToman = NaN;
        if (typeof DOMParser !== 'undefined') {
            try {
                const doc = new DOMParser().parseFromString(html, 'text/html');
                const priceEl = doc.querySelector('.font-semibold.text-base:not(.toman-price)');
                if (priceEl) {
                    const digits = normalizeDigitsToAscii(priceEl.textContent).replace(/[^\d]/g, '');
                    if (digits) baseUsdToman = parseInt(digits, 10);
                }
            } catch { /* fallback to regex */ }
        }
        if (!Number.isFinite(baseUsdToman) || baseUsdToman <= 0) {
            const mBase = /هر دلار[\s\S]{0,120}?(\d[\d,]{3,})/.exec(ascii);
            if (mBase) baseUsdToman = parseInt(mBase[1].replace(/,/g, ''), 10);
        }
        if (!Number.isFinite(baseUsdToman) || baseUsdToman <= 0) {
            throw new Error('Could not parse Fast Keys Top-Up USD base rate');
        }

        // 2. Service fee % (e.g. "کارمزد این سرویس 5 درصد است")
        const mFee = /کارمزد[^\d]{0,40}(\d+(?:\.\d+)?)\s*درصد/.exec(ascii);
        const feePercent = mFee ? parseFloat(mFee[1]) : 5;
        const usdFinalToman = Math.ceil(baseUsdToman * (1 + (Number.isFinite(feePercent) ? feePercent : 5) / 100));

        // 3. Local currency units per 1 USD (1 for USD; inline script or Steam ratio for UAH/RUB/KZT)
        let unitsPerUsd = 1;
        if (currency.code !== 'USD') {
            const keyMap = {
                UAH: { id: 'ua-rate', aliases: 'UAH|uah|ua_rate|uaRate|ukraine|ua' },
                RUB: { id: 'ru-rate', aliases: 'RUB|rub|ru_rate|ruRate|russia|ru' },
                KZT: { id: 'kz-rate', aliases: 'KZT|kzt|kz_rate|kzRate|kazakhstan|kz' },
            };
            const meta = keyMap[currency.code];
            let extracted = NaN;

            // Search inline <script> blocks first
            const scriptBlocks = [];
            const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
            let sm;
            while ((sm = scriptRe.exec(ascii)) !== null) {
                if (sm[1] && sm[1].trim()) scriptBlocks.push(sm[1]);
            }
            const scriptText = scriptBlocks.join('\n');

            if (scriptText && meta) {
                const patterns = [
                    // e.g. ua: 45.28  or  "UAH": 45.278  or  const uaRate = 45.28
                    new RegExp(`(?:["']?(?:${meta.aliases})["']?\\s*[:=]\\s*)(\\d+(?:\\.\\d+)?)`),
                    // e.g. getElementById('ua-rate')... * 45.28
                    new RegExp(`${meta.id}[\\s\\S]{0,180}?\\*\\s*(\\d+(?:\\.\\d+)?)`),
                    // e.g. 45.28 * amount ... ua-rate
                    new RegExp(`(\\d+(?:\\.\\d+)?)\\s*\\*\\s*[A-Za-z_$][\\w$]*[\\s\\S]{0,120}?${meta.id}`),
                ];
                for (const re of patterns) {
                    const m = re.exec(scriptText);
                    if (m) {
                        const val = parseFloat(m[1]);
                        if (Number.isFinite(val) && val > 1 && val < 100000) {
                            extracted = val;
                            break;
                        }
                    }
                }
            }

            // Resilient fallback: derive exact live USD -> local rate from Steam Market TF2 key prices
            if (!Number.isFinite(extracted) && localMarket?.ok && usdMarket?.ok && localMarket.raw > 0 && usdMarket.raw > 0) {
                extracted = localMarket.raw / usdMarket.raw;
            }

            if (!Number.isFinite(extracted) || extracted <= 0) {
                throw new Error(`Could not determine ${currency.code}/USD rate for Fast Keys Top-Up`);
            }
            unitsPerUsd = extracted;
        }

        const ratePerUnit = Math.round(usdFinalToman / unitsPerUsd);
        return {
            id: 'fk_topup',
            name: 'Fast Keys Top-Up',
            url: FASTKEYS_TOPUP_URL,
            currencyCode: currency.code,
            ok: true,
            unsupported: false,
            isTopup: true,
            feePercent,
            usdFinalToman,
            unitsPerUsd: Number(unitsPerUsd.toFixed(4)),
            ratePerUnit,
            displayRate: ratePerUnit.toLocaleString('en-US'),
            cardCount: null,
            cards: [],
        };
    }

    async function fetchGiftCardProvider(id, currency, logger, extraPromise = null) {
        const url = getGiftCardUrl(id, currency.code);
        const displayName = id === 'fk_topup' ? 'Fast Keys Top-Up' : PROVIDERS[id].name;
        if (!url) {
            return { id, name: displayName, url: null, currencyCode: currency.code, ok: false, unsupported: true, ratePerUnit: 0, displayRate: '', cardCount: 0, cards: [] };
        }
        try {
            if (id === 'fk_topup') {
                const [html, extra] = await Promise.all([
                    httpRequest({ url, timeout: 5500, retries: 1 }),
                    extraPromise || Promise.resolve({}),
                ]);
                const parsed = parseFastKeysTopupHtml(html, currency, extra);
                logger.info(`Fast Keys Direct Top-Up (${currency.code}): ${parsed.displayRate} T/unit (${parsed.feePercent}% fee)`);
                return parsed;
            }
            const html = await httpRequest({ url, timeout: 5500, retries: 1 });
            const parsed = id === 'fk'
                ? parseFastKeysGiftCardsHtml(html, currency)
                : parseDragonSteamGiftCardsHtml(html, currency);
            logger.info(`${displayName} Gift Cards (${currency.code}): ${parsed.displayRate} T/unit (${parsed.cardCount} cards)`);
            return parsed;
        } catch (err) {
            logger.warn(`${displayName} (${currency.code}) failed: ${err?.message || 'unknown'}`);
            return { id, name: displayName, url, currencyCode: currency.code, ok: false, unsupported: false, ratePerUnit: 0, displayRate: '', cardCount: 0, cards: [] };
        }
    }

    async function fetchTicketProvider(id, logger) {
        const meta = TICKET_PROVIDERS[id];
        const failResult = (reason) => {
            logger.warn(`${meta?.name || id} Ticket fetch failed: ${reason}`);
            return { id, name: meta?.name || id, url: meta?.url || '', ok: false, rawToman: 0, displayPrice: '', priceThousands: 0, stock: 0 };
        };

        try {
            if (id === 'fk') {
                const html = await httpRequest({ url: TICKET_PROVIDERS.fk.url, timeout: 4500, retries: 1 });
                const parsed = parseFastKeysTicketHtml(html);
                logger.info(`Fast Keys Ticket: ${parsed.displayPrice} T (${parsed.stock} in stock)`);
                return parsed;
            }
            if (id === 'dr') {
                const [priceRes, stockRes] = await Promise.allSettled([
                    httpRequest({ url: PROVIDERS.dr.priceApi, timeout: 5500, retries: 1 }),
                    httpRequest({ url: PROVIDERS.dr.stockApi, timeout: 5500, retries: 1 }),
                ]);
                if (priceRes.status !== 'fulfilled') throw priceRes.reason;
                const stockText = stockRes.status === 'fulfilled' ? stockRes.value : null;
                const parsed = parseDragonSteamResponses(priceRes.value, stockText);
                if (!parsed.ticket) throw new Error('Dragon Steam ticketSell missing');
                logger.info(`Dragon Steam Ticket: ${parsed.ticket.displayPrice} T (${parsed.ticket.stock} in stock)`);
                return parsed.ticket;
            }
            return failResult('unknown ticket provider');
        } catch (err) {
            return failResult(err?.message || 'unknown error');
        }
    }

    async function fetchSteamMarketKeyPrice(currency, logger, feeConfig = null) {
        const url = `${MARKET_OVERVIEW_BASE}${currency.id}`;
        try {
            const text = await httpRequest({ url, timeout: 5000, retries: 1 });
            const parsed = parseMarketOverviewResponse(text, currency, feeConfig || getLiveSteamFeeConfig());
            logger.info(`Steam Market (${currency.code}): ${parsed.displayPair}`);
            return parsed;
        } catch (err) {
            logger.warn(`Steam Market (${currency.code}) fetch failed: ${err?.message || 'unknown'}`);
            return { ok: false, currencyCode: currency.code, raw: 0, net: 0, rawDisplay: '', netDisplay: '', displayPair: 'Error!' };
        }
    }

    async function fetchSteamMarketTicketPrice(currency, logger, feeConfig = null) {
        const url = `${MARKET_TICKET_OVERVIEW_BASE}${currency.id}`;
        try {
            const text = await httpRequest({ url, timeout: 5000, retries: 1 });
            const parsed = parseMarketOverviewResponse(text, currency, feeConfig || getLiveSteamFeeConfig());
            logger.info(`Steam Market Ticket (${currency.code}): ${parsed.displayPair}`);
            return parsed;
        } catch (err) {
            logger.warn(`Steam Market Ticket (${currency.code}) fetch failed: ${err?.message || 'unknown'}`);
            return { ok: false, currencyCode: currency.code, raw: 0, net: 0, rawDisplay: '', netDisplay: '', displayPair: 'Error!' };
        }
    }

    // =========================================================================
    // 9. NATIVE STEAM LOADING BAR CONTROLLER
    // =========================================================================

    function createLoadingBar() {
        let el = null;
        let finished = false;

        return {
            start(enabled = true) {
                if (!enabled || finished || el || !document.body) return;
                el = document.createElement('div');
                el.id = 'sctt-loading-bar';
                el.className = 'sctt-own';
                document.body.appendChild(el);
                requestAnimationFrame(() => {
                    if (el) el.style.width = '12%';
                });
            },
            setProgress(fraction) {
                if (!el || finished) return;
                const pct = Math.min(96, Math.max(12, Math.round(fraction * 100)));
                el.style.width = `${pct}%`;
            },
            finish() {
                if (finished) return;
                finished = true;
                if (!el) return;
                el.style.width = '100%';
                const ref = el;
                el = null;
                setTimeout(() => {
                    ref.style.opacity = '0';
                    setTimeout(() => ref.remove(), 350);
                }, 250);
            },
        };
    }

    // =========================================================================
    // 10. NATIVE STEAM STYLESHEET & CUSTOM SVG ICONS
    // =========================================================================

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const SVG_ICON_SHAPES = {
        gear: [
            ['circle', { cx: '12', cy: '12', r: '3' }],
            ['path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z' }],
        ],
        calculator: [
            ['rect', { x: '4', y: '2', width: '16', height: '20', rx: '2' }],
            ['line', { x1: '8', y1: '6', x2: '16', y2: '6' }],
            ['line', { x1: '8', y1: '11', x2: '10', y2: '11' }],
            ['line', { x1: '14', y1: '11', x2: '16', y2: '11' }],
            ['line', { x1: '8', y1: '15', x2: '10', y2: '15' }],
            ['line', { x1: '14', y1: '15', x2: '16', y2: '15' }],
            ['line', { x1: '8', y1: '19', x2: '16', y2: '19' }],
        ],
        chart: [
            ['path', { d: 'M3 3v18h18' }],
            ['rect', { x: '7', y: '12', width: '3', height: '6', rx: '0.6' }],
            ['rect', { x: '12', y: '8', width: '3', height: '10', rx: '0.6' }],
            ['rect', { x: '17', y: '5', width: '3', height: '13', rx: '0.6' }],
        ],
        refresh: [
            ['path', { d: 'M21 12a9 9 0 1 1-2.64-6.36' }],
            ['polyline', { points: '21 3 21 9 15 9' }],
        ],
        close: [
            ['line', { x1: '18', y1: '6', x2: '6', y2: '18' }],
            ['line', { x1: '6', y1: '6', x2: '18', y2: '18' }],
        ],
        clock: [
            ['circle', { cx: '12', cy: '12', r: '9' }],
            ['polyline', { points: '12 7 12 12 15.5 14' }],
        ],
        key: [
            ['circle', { cx: '7.5', cy: '15.5', r: '4.5' }],
            ['path', { d: 'm21 2-9.6 9.6' }],
            ['path', { d: 'm15.5 7.5 3 3L22 7l-3-3' }],
        ],
        ticket: [
            ['path', { d: 'M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z' }],
            ['path', { d: 'M13 5v2' }],
            ['path', { d: 'M13 17v2' }],
            ['path', { d: 'M13 11v2' }],
        ],
        gift: [
            ['rect', { x: '3', y: '8', width: '18', height: '4', rx: '1' }],
            ['path', { d: 'M12 8v13' }],
            ['path', { d: 'M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7' }],
            ['path', { d: 'M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5' }],
        ],
    };

    function createSvgIcon(name, size = 14) {
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', String(size));
        svg.setAttribute('height', String(size));
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        svg.classList.add('sctt-svg-ico');
        for (const [tag, attrs] of (SVG_ICON_SHAPES[name] || [])) {
            const el = document.createElementNS(SVG_NS, tag);
            for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
            svg.appendChild(el);
        }
        return svg;
    }

    const VAZIRMATN_WOFF2_URLS = [
        'https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/fonts/webfonts/Vazirmatn%5Bwght%5D.woff2',
        'https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/fonts/webfonts/Vazirmatn-Regular.woff2',
    ];
    let _persianFontState = 'idle'; // 'idle' | 'loading' | 'loaded'

    /**
     * Load crisp Vazirmatn variable font into document.fonts via GM_xmlhttpRequest ArrayBuffer
     * so it renders cleanly even under Steam's strict CSP (only fetched when Persian mode/labels/digits are used).
     */
    function ensurePersianFont(settings) {
        const needsFa = Boolean(settings?.uiLanguage === 'fa' || settings?.tomanLabelStyle === 'fa' || settings?.usePersianDigits);
        if (typeof document !== 'undefined' && document.documentElement) {
            document.documentElement.classList.toggle('sctt-fa-font', needsFa);
        }
        if (!needsFa || _persianFontState !== 'idle') return;
        if (typeof GM_xmlhttpRequest !== 'function' || typeof FontFace === 'undefined' || !document.fonts) return;
        _persianFontState = 'loading';

        const tryLoad = (idx) => {
            if (idx >= VAZIRMATN_WOFF2_URLS.length) {
                _persianFontState = 'idle';
                return;
            }
            const url = VAZIRMATN_WOFF2_URLS[idx];
            const weight = idx === 0 ? '100 900' : '400';
            GM_xmlhttpRequest({
                method: 'GET',
                url,
                responseType: 'arraybuffer',
                timeout: 10000,
                onload(res) {
                    if (res.status >= 200 && res.status < 400 && res.response && res.response.byteLength > 1000) {
                        try {
                            const face = new FontFace('SCTT-Vazirmatn', res.response, {
                                weight,
                                style: 'normal',
                                display: 'swap',
                            });
                            face.load()
                                .then(loaded => {
                                    document.fonts.add(loaded);
                                    _persianFontState = 'loaded';
                                })
                                .catch(() => tryLoad(idx + 1));
                            return;
                        } catch { /* fall through to next candidate */ }
                    }
                    tryLoad(idx + 1);
                },
                onerror() { tryLoad(idx + 1); },
                ontimeout() { tryLoad(idx + 1); },
            });
        };

        tryLoad(0);
    }

    function injectStyles() {
        if (document.getElementById('sctt-styles')) return;
        const style = document.createElement('style');
        style.id = 'sctt-styles';
        style.textContent = `
            /* --- Loading Bar --- */
            #sctt-loading-bar {
                position: fixed;
                top: 0;
                left: 0;
                width: 0%;
                height: 2px;
                background: linear-gradient(90deg, #06bfff 0%, #67c1f5 55%, #a4d007 100%);
                box-shadow: 0 0 8px rgba(103, 193, 245, 0.7);
                z-index: 2147483646;
                pointer-events: none;
                transition: width 0.35s ease, opacity 0.35s ease;
            }

            /* --- Shared Icons & Inline Elements --- */
            .sctt-ico16 {
                display: inline-block;
                width: 16px;
                height: 16px;
                vertical-align: -2px;
                border-radius: 2px;
                flex-shrink: 0;
                image-rendering: -webkit-optimize-contrast;
            }
            .sctt-svg-ico {
                display: inline-block;
                vertical-align: middle;
                flex-shrink: 0;
            }
            .sctt-orig-inline {
                opacity: 0.72;
                font-size: 0.85em;
                margin-right: 4px;
            }

            /* --- Steam Market React Alignment & ::after Overlay --- */
            .U1qtAHnPvEo-:not(.eHC015acU04-) { display: block; text-align: center; }
            .WlnQdqsCe5s- > .NI9oaXH36YQ-:not(.KX9eQJSfx5A-):not(.U1qtAHnPvEo-):not(.LB7oRJG7djU-):not(.ifBXpA-M7mM-) {
                display: block;
                text-align: right;
            }
            .iRapBRRENfU- .NI9oaXH36YQ-[data-sctt-conv]::after,
            [data-sctt-after]::after {
                content: attr(data-sctt-conv);
                display: block;
                text-align: center;
                color: #b8c6d1;
                font-size: 0.86em;
                font-weight: 400;
                line-height: 1.3;
                white-space: nowrap;
            }
            /* Inline CS2 Market overlays (Wear/StatTrak tabs, Buy/Sell order summaries, Search price slider) */
            .E-F5JVsCXEo- > [data-sctt-after]::after,
            .h9k0m4mdzeY-[data-sctt-after]::after,
            [data-sctt-inline-after]::after {
                content: " · " attr(data-sctt-conv);
                display: inline;
                text-align: inherit;
                color: #67c1f5;
                font-size: 0.9em;
                font-weight: 400;
                white-space: nowrap;
            }
            .yXwEBVt-iw4-[data-sctt-after]::after {
                content: " (" attr(data-sctt-conv) ")";
                display: inline;
                text-align: inherit;
                color: inherit;
                opacity: 0.84;
                font-size: 0.86em;
                font-weight: 400;
                white-space: nowrap;
            }
            [data-sctt-wallet-after]::after {
                content: " (" attr(data-sctt-wallet-after) ")";
                display: inline;
                color: inherit;
                white-space: nowrap;
            }
            /* Individual CS2 seller listings & detail modal: align cleanly with listing price */
            a[href*="?detail="] [data-sctt-after]::after {
                text-align: right;
            }
            /* Recharts graph tooltips: crisp contrast on dark tooltip card */
            [data-elevation] [data-sctt-after]::after {
                color: #67c1f5;
                text-align: left;
                margin-top: 2px;
            }

            /* --- Native Steam Game Page Sidebar Widget --- */
            .sctt-widget {
                font-family: "Motiva Sans", Arial, Helvetica, sans-serif;
                position: relative;
            }
            .sctt-widget-inner {
                position: relative;
                overflow: hidden;
            }
            .sctt-widget-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 10px;
                padding-bottom: 6px;
                border-bottom: 1px solid rgba(103, 193, 245, 0.14);
            }
            .sctt-widget-title {
                display: flex;
                align-items: center;
                gap: 6px;
                font-size: 11px;
                font-weight: 500;
                letter-spacing: 0.06em;
                text-transform: uppercase;
                color: #8f98a0;
            }
            .sctt-currency-pill {
                display: inline-block;
                padding: 1px 5px;
                border-radius: 2px;
                background: rgba(103, 193, 245, 0.14);
                color: #67c1f5;
                font-size: 10px;
                font-weight: 600;
                letter-spacing: 0.04em;
            }
            .sctt-widget-actions {
                display: flex;
                align-items: center;
                gap: 4px;
            }
            .sctt-icon-btn {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 22px;
                height: 22px;
                padding: 0;
                border: none;
                border-radius: 2px;
                background: rgba(103, 193, 245, 0.1);
                color: #67c1f5;
                font-size: 13px;
                line-height: 1;
                cursor: pointer;
                transition: background 0.15s ease, color 0.15s ease;
            }
            .sctt-icon-btn:hover {
                background: #67c1f5;
                color: #101822;
            }
            .sctt-widget-body {
                display: flex;
                flex-direction: column;
                gap: 5px;
                position: relative;
                z-index: 1;
            }
            .sctt-widget-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 4px 6px;
                border-radius: 2px;
                background: rgba(0, 0, 0, 0.18);
                text-decoration: none !important;
                transition: background 0.15s ease;
            }
            .sctt-widget-row:hover {
                background: rgba(103, 193, 245, 0.12);
            }
            .sctt-widget-row.sctt-is-best {
                background: rgba(164, 208, 7, 0.09);
                box-shadow: inset 2px 0 0 #a4d007;
            }
            .sctt-widget-row.sctt-is-best:hover {
                background: rgba(164, 208, 7, 0.16);
            }
            .sctt-row-left {
                display: flex;
                align-items: center;
                gap: 7px;
                min-width: 0;
                color: #c6d4df;
                font-size: 12px;
                white-space: nowrap;
            }
            .sctt-row-right {
                display: flex;
                align-items: center;
                gap: 5px;
                font-size: 12px;
                font-weight: 500;
                color: #67c1f5;
                white-space: nowrap;
            }
            .sctt-widget-row.sctt-is-best .sctt-row-right {
                color: #beee11;
            }
            .sctt-row-right.sctt-is-error {
                color: #cd5444;
            }
            .sctt-stock-tag {
                font-size: 10px;
                font-weight: 400;
                color: #8f98a0;
                background: rgba(0, 0, 0, 0.28);
                padding: 1px 4px;
                border-radius: 2px;
            }
            .sctt-widget-footer {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-top: 8px;
                padding-top: 6px;
                border-top: 1px solid rgba(103, 193, 245, 0.1);
                font-size: 11px;
                color: #8f98a0;
            }
            .sctt-widget-footer-left {
                display: flex;
                align-items: center;
                gap: 5px;
            }
            .sctt-lastupdated-btn {
                color: #67c1f5;
                cursor: pointer;
                text-decoration: none;
            }
            .sctt-lastupdated-btn:hover {
                color: #ffffff;
                text-decoration: underline;
            }
            .sctt-key-art {
                width: 18px;
                height: 18px;
                object-fit: contain;
                flex-shrink: 0;
                filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
            }

            /* --- Account Menu Divider & Items --- */
            .sctt-menu-divider {
                height: 1px;
                margin: 4px 8px;
                background: rgba(103, 193, 245, 0.16);
                pointer-events: none;
            }
            .popup_body .sctt-menu-item,
            .sctt-menu-item {
                display: flex !important;
                align-items: center;
                gap: 8px;
            }
            .sctt-menu-item .sctt-svg-ico {
                margin-inline-end: 2px;
            }
            .sctt-menu-val {
                margin-inline-start: auto;
                color: #67c1f5;
            }

            /* --- Native Steam Top-Layer Popover Tooltip --- */
            #sctt-tooltip {
                position: fixed;
                margin: 0;
                padding: 8px 10px;
                min-width: 190px;
                max-width: 380px;
                background: linear-gradient(180deg, #212f41 0%, #16202d 100%);
                color: #c6d4df;
                font-family: "Motiva Sans", Arial, Helvetica, sans-serif;
                font-size: 12px;
                line-height: 1.45;
                border: 1px solid rgba(103, 193, 245, 0.32);
                border-radius: 3px;
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65);
                pointer-events: none;
                opacity: 0;
                transition: opacity 0.14s ease;
                z-index: 2147483647;
            }
            #sctt-tooltip.sctt-tip-visible {
                opacity: 1;
            }
            .sctt-tip-grid {
                display: grid;
                grid-template-columns: auto 1fr;
                gap: 3px 14px;
                align-items: baseline;
            }
            .sctt-tip-label {
                color: #8f98a0;
                font-size: 11px;
                white-space: nowrap;
            }
            .sctt-tip-val {
                color: #ffffff;
                font-weight: 500;
                text-align: right;
                white-space: nowrap;
            }
            .sctt-tip-val.sctt-tip-need {
                color: #67c1f5;
            }
            .sctt-tip-banner {
                margin-top: 6px;
                padding-top: 5px;
                border-top: 1px solid rgba(103, 193, 245, 0.16);
                text-align: center;
                font-weight: 600;
                font-size: 11.5px;
                color: #a4d007;
            }
            [data-sctt-tip], [data-sctt-tip-html] {
                cursor: help;
            }

            /* --- Native Steam Settings Modal --- */
            #sctt-settings-popover {
                position: fixed;
                inset: 0;
                width: 100vw;
                height: 100vh;
                max-width: none;
                max-height: none;
                margin: 0;
                padding: 20px;
                border: none;
                background: rgba(8, 12, 18, 0.78);
                backdrop-filter: blur(3px);
                box-sizing: border-box;
                overflow-y: auto;
            }
            #sctt-settings-popover:popover-open {
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .sctt-modal {
                width: 100%;
                max-width: 580px;
                max-height: 90vh;
                display: flex;
                flex-direction: column;
                background: linear-gradient(180deg, #1f2d3d 0%, #151f2b 100%);
                color: #c6d4df;
                font-family: "Motiva Sans", Arial, Helvetica, sans-serif;
                border: 1px solid rgba(103, 193, 245, 0.24);
                border-radius: 4px;
                box-shadow: 0 22px 56px rgba(0, 0, 0, 0.8);
                overflow: hidden;
            }
            .sctt-modal-accent {
                height: 2px;
                background: linear-gradient(90deg, #06bfff 0%, #2d73ff 100%);
                flex-shrink: 0;
            }
            .sctt-modal-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 14px 18px;
                background: rgba(0, 0, 0, 0.22);
                border-bottom: 1px solid rgba(103, 193, 245, 0.12);
            }
            .sctt-modal-title-wrap {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .sctt-modal-title {
                margin: 0;
                font-size: 16px;
                font-weight: 500;
                color: #ffffff;
                letter-spacing: 0.02em;
            }
            .sctt-modal-version {
                font-size: 11px;
                color: #8f98a0;
                background: rgba(103, 193, 245, 0.12);
                padding: 2px 6px;
                border-radius: 2px;
            }
            .sctt-modal-author {
                font-size: 11px;
                color: #8f98a0;
                text-decoration: none !important;
                transition: color 0.15s ease;
            }
            .sctt-modal-author:hover {
                color: #67c1f5;
                text-decoration: underline !important;
            }
            .sctt-modal-close {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 28px;
                height: 28px;
                border: none;
                border-radius: 2px;
                background: transparent;
                color: #8f98a0;
                cursor: pointer;
                transition: background 0.15s ease, color 0.15s ease;
            }
            .sctt-modal-close:hover {
                background: rgba(255, 255, 255, 0.1);
                color: #ffffff;
            }
            .sctt-modal-body {
                padding: 16px 18px;
                overflow-y: auto;
                display: flex;
                flex-direction: column;
                gap: 14px;
                scrollbar-width: thin;
                scrollbar-color: rgba(103, 193, 245, 0.35) rgba(0, 0, 0, 0.2);
            }
            .sctt-modal-body::-webkit-scrollbar { width: 6px; }
            .sctt-modal-body::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.2); }
            .sctt-modal-body::-webkit-scrollbar-thumb { background: rgba(103, 193, 245, 0.32); border-radius: 3px; }
            .sctt-modal-body::-webkit-scrollbar-thumb:hover { background: rgba(103, 193, 245, 0.55); }
            .sctt-section {
                background: rgba(0, 0, 0, 0.24);
                border: 1px solid rgba(103, 193, 245, 0.09);
                border-radius: 3px;
                padding: 13px 15px;
                display: flex;
                flex-direction: column;
                gap: 10px;
            }
            .sctt-section-title {
                display: flex;
                align-items: center;
                gap: 6px;
                font-size: 11px;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.08em;
                color: #67c1f5;
                margin-bottom: 2px;
            }
            .sctt-field {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 14px;
                font-size: 13px;
            }
            .sctt-field + .sctt-field {
                padding-top: 9px;
                border-top: 1px solid rgba(255, 255, 255, 0.045);
            }
            .sctt-field-label {
                display: flex;
                flex-direction: column;
                gap: 2px;
                flex: 1;
                min-width: 0;
                color: #dbe6ef;
            }
            .sctt-field-desc {
                font-size: 11px;
                color: #8f98a0;
            }
            .sctt-select,
            .sctt-input {
                background: #101822;
                color: #ffffff;
                border: 1px solid rgba(103, 193, 245, 0.24);
                border-radius: 2px;
                padding: 6px 9px;
                font-family: inherit;
                font-size: 12.5px;
                outline: none;
                min-width: 195px;
                max-width: 245px;
                box-sizing: border-box;
            }
            .sctt-input-sm {
                min-width: 110px;
                width: 120px;
                text-align: right;
            }
            .sctt-select:focus,
            .sctt-input:focus {
                border-color: #67c1f5;
                box-shadow: 0 0 0 1px rgba(103, 193, 245, 0.35);
            }
            .sctt-provider-checks {
                display: flex;
                gap: 12px;
                flex-wrap: wrap;
            }
            .sctt-check-chip {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 5px 10px;
                background: rgba(16, 24, 34, 0.85);
                border: 1px solid rgba(103, 193, 245, 0.16);
                border-radius: 3px;
                font-size: 12px;
                color: #c6d4df;
                cursor: pointer;
                user-select: none;
                transition: border-color 0.15s ease, background 0.15s ease;
            }
            .sctt-check-chip:hover {
                border-color: rgba(103, 193, 245, 0.42);
                background: rgba(26, 40, 56, 0.9);
            }
            .sctt-check-chip:has(input:checked) {
                border-color: rgba(103, 193, 245, 0.48);
                background: rgba(26, 159, 255, 0.12);
                color: #ffffff;
            }
            .sctt-check-chip input {
                accent-color: #1a9fff;
                margin: 0;
                cursor: pointer;
            }
            /* Native Steam Toggle Switch */
            .sctt-switch {
                position: relative;
                display: inline-block;
                width: 38px;
                height: 20px;
                flex-shrink: 0;
            }
            .sctt-switch input {
                opacity: 0;
                width: 0;
                height: 0;
            }
            .sctt-slider {
                position: absolute;
                inset: 0;
                background: #232d3b;
                border: 1px solid rgba(255, 255, 255, 0.12);
                border-radius: 12px;
                cursor: pointer;
                transition: background 0.18s ease, border-color 0.18s ease;
            }
            .sctt-slider::before {
                content: '';
                position: absolute;
                height: 14px;
                width: 14px;
                left: 2px;
                top: 2px;
                background: #8f98a0;
                border-radius: 50%;
                transition: transform 0.18s ease, background 0.18s ease;
            }
            .sctt-switch input:checked + .sctt-slider {
                background: #1a9fff;
                border-color: #67c1f5;
            }
            .sctt-switch input:checked + .sctt-slider::before {
                transform: translateX(18px);
                background: #ffffff;
            }
            .sctt-status-bar {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                flex-wrap: wrap;
                padding: 8px 10px;
                background: rgba(26, 159, 255, 0.08);
                border: 1px solid rgba(103, 193, 245, 0.18);
                border-radius: 2px;
                font-size: 12px;
                color: #c6d4df;
            }
            .sctt-modal-footer {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 12px 18px;
                background: rgba(0, 0, 0, 0.28);
                border-top: 1px solid rgba(103, 193, 245, 0.12);
                flex-wrap: wrap;
            }
            .sctt-footer-group {
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .sctt-btn {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                padding: 7px 14px;
                border: none;
                border-radius: 2px;
                font-family: inherit;
                font-size: 12.5px;
                font-weight: 500;
                cursor: pointer;
                transition: filter 0.15s ease, background 0.15s ease;
            }
            .sctt-btn-secondary {
                background: rgba(103, 193, 245, 0.14);
                color: #67c1f5;
            }
            .sctt-btn-secondary:hover {
                background: rgba(103, 193, 245, 0.26);
                color: #ffffff;
            }
            .sctt-btn-danger {
                background: rgba(205, 84, 68, 0.16);
                color: #e28477;
            }
            .sctt-btn-danger:hover {
                background: rgba(205, 84, 68, 0.3);
                color: #ffffff;
            }
            .sctt-btn-primary {
                background: linear-gradient(90deg, #06bfff 0%, #2d73ff 100%);
                color: #ffffff;
                padding: 7px 18px;
            }
            .sctt-btn-primary:hover {
                filter: brightness(1.12);
            }

            /* --- Persian (RTL) Typography, BiDi Isolation & Clean Layout --- */
            [data-sctt-dir="rtl"],
            [data-sctt-dir="rtl"] button,
            [data-sctt-dir="rtl"] input,
            [data-sctt-dir="rtl"] select {
                direction: rtl;
                text-align: right;
                font-family: "SCTT-Vazirmatn", "Vazirmatn", "Vazir", "IRANSansX", "IRANSans", "Shabnam", "Estedad", "Yekan Bakh", "Segoe UI Variable", system-ui, sans-serif !important;
                -webkit-font-smoothing: antialiased;
                font-variant-numeric: tabular-nums;
            }
            /* Critical for Persian cursive script: never apply letter-spacing or uppercase */
            [data-sctt-dir="rtl"],
            [data-sctt-dir="rtl"] * {
                letter-spacing: 0 !important;
                text-transform: none !important;
            }
            /* Apply crisp Vazirmatn fallback to inline Store/Market/Inventory Persian labels & digits while keeping Latin in Motiva Sans */
            .sctt-fa-font [data-sctt-rev],
            .sctt-fa-font [data-sctt-tn],
            .sctt-fa-font [data-sctt-after]::after,
            .sctt-fa-font [data-sctt-inline-after]::after,
            .sctt-fa-font .sctt-menu-item,
            .sctt-fa-font .buytf2btn {
                font-family: "Motiva Sans", "SCTT-Vazirmatn", "Vazirmatn", "Vazir", "IRANSansX", Arial, Helvetica, sans-serif !important;
                letter-spacing: 0 !important;
            }
            [data-sctt-dir="rtl"] .sctt-modal-body,
            [data-sctt-dir="rtl"] .sctt-widget,
            [data-sctt-dir="rtl"] .sctt-cart-card,
            [data-sctt-dir="rtl"] .sctt-tip-grid {
                line-height: 1.65;
            }
            [data-sctt-dir="rtl"] .sctt-tip-val {
                text-align: left;
                unicode-bidi: isolate;
            }
            [data-sctt-dir="rtl"] .sctt-row-right,
            [data-sctt-dir="rtl"] .sctt-cart-row strong,
            [data-sctt-dir="rtl"] .sctt-calc-row strong,
            [data-sctt-dir="rtl"] .sctt-game-breakdown-val {
                unicode-bidi: isolate;
            }
            [data-sctt-dir="rtl"] .sctt-widget-row.sctt-is-best {
                box-shadow: inset -2px 0 0 #a4d007;
            }
            [data-sctt-dir="rtl"] .sctt-widget-row.sctt-is-lowstock {
                box-shadow: inset -2px 0 0 #e6a23c;
            }
            [data-sctt-dir="rtl"] .sctt-curr-opt {
                text-align: right;
            }
            [data-sctt-dir="rtl"] .sctt-switch {
                direction: ltr;
            }
            [data-sctt-dir="rtl"] .sctt-input-sm,
            [data-sctt-dir="rtl"] .sctt-calc-grid input.sctt-input {
                direction: ltr;
                text-align: left;
            }
            [data-sctt-dir="rtl"] .sctt-select {
                padding-left: 24px;
                padding-right: 10px;
            }
            [data-sctt-dir="rtl"] .sctt-modal-version,
            [data-sctt-dir="rtl"] .sctt-currency-pill {
                direction: ltr;
                unicode-bidi: isolate;
            }
            .sctt-fa-text {
                font-family: "SCTT-Vazirmatn", "Vazirmatn", "Vazir", "IRANSansX", "IRANSans", system-ui, sans-serif;
            }
            .sctt-currency-pill-btn {
                border: 1px solid rgba(103, 193, 245, 0.28);
                cursor: pointer;
                transition: background 0.15s ease, color 0.15s ease;
            }
            .sctt-currency-pill-btn:hover {
                background: #67c1f5;
                color: #101822;
            }
            .sctt-widget-row.sctt-is-lowstock {
                box-shadow: inset 2px 0 0 #e6a23c;
            }
            .sctt-lowstock-tag {
                font-size: 9.5px;
                font-weight: 600;
                color: #101822;
                background: #e6a23c;
                padding: 1px 4px;
                border-radius: 2px;
                margin-inline-start: 4px;
            }
            .sctt-game-breakdown {
                margin-top: 8px;
                padding: 7px 8px;
                border-radius: 2px;
                background: rgba(26, 159, 255, 0.08);
                border: 1px solid rgba(103, 193, 245, 0.18);
                font-size: 11.5px;
                color: #c6d4df;
                display: flex;
                flex-direction: column;
                gap: 3px;
            }
            .sctt-game-breakdown-top {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 6px;
            }
            .sctt-game-breakdown-label { color: #8f98a0; font-size: 11px; }
            .sctt-game-breakdown-val { color: #ffffff; font-weight: 600; }
            .sctt-game-breakdown-val.sctt-ok { color: #a4d007; }
            .sctt-game-breakdown-sub {
                font-size: 10.5px;
                color: #8f98a0;
                display: flex;
                justify-content: space-between;
                gap: 6px;
            }
            .sctt-warn-note {
                margin-top: 4px;
                font-size: 10.5px;
                color: #f0b85b;
            }

            /* --- Tooltip Seller Net Row --- */
            .sctt-tip-val.sctt-tip-net { color: #a4d007; }
            .sctt-tip-fee-tag {
                font-size: 10px;
                color: #8f98a0;
                margin-inline-start: 4px;
            }

            /* --- Modal Tabs & 3-Way Calculator --- */
            .sctt-tabs {
                display: flex;
                gap: 4px;
                padding: 0 18px;
                background: rgba(0, 0, 0, 0.22);
                border-bottom: 1px solid rgba(103, 193, 245, 0.12);
            }
            .sctt-tab-btn {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 9px 14px;
                border: none;
                border-bottom: 2px solid transparent;
                background: transparent;
                color: #8f98a0;
                font-family: inherit;
                font-size: 12.5px;
                font-weight: 500;
                cursor: pointer;
                transition: color 0.15s ease, border-color 0.15s ease;
            }
            .sctt-tab-btn:hover { color: #ffffff; }
            .sctt-tab-btn.sctt-tab-active {
                color: #67c1f5;
                border-bottom-color: #1a9fff;
            }
            .sctt-calc-grid {
                display: grid;
                grid-template-columns: 1fr;
                gap: 10px;
            }
            .sctt-calc-summary {
                background: rgba(16, 24, 34, 0.72);
                border: 1px solid rgba(103, 193, 245, 0.18);
                border-radius: 2px;
                padding: 10px 12px;
                display: flex;
                flex-direction: column;
                gap: 6px;
                font-size: 12.5px;
            }
            .sctt-calc-row {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 8px;
            }
            .sctt-calc-row span:first-child { color: #8f98a0; }
            .sctt-calc-row strong { color: #ffffff; }

            /* --- Quick 46-Currency Switcher Popover --- */
            #sctt-currency-popover {
                position: fixed;
                margin: 0;
                padding: 8px;
                width: 280px;
                max-height: 360px;
                background: linear-gradient(180deg, #1f2d3d 0%, #15202d 100%);
                color: #c6d4df;
                font-family: "Motiva Sans", Arial, Helvetica, sans-serif;
                border: 1px solid rgba(103, 193, 245, 0.32);
                border-radius: 3px;
                box-shadow: 0 12px 32px rgba(0, 0, 0, 0.72);
                z-index: 2147483647;
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            #sctt-currency-popover:not(:popover-open) { display: none; }
            .sctt-curr-list {
                overflow-y: auto;
                max-height: 290px;
                display: flex;
                flex-direction: column;
                gap: 2px;
            }
            .sctt-curr-opt {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 6px 8px;
                border: none;
                border-radius: 2px;
                background: transparent;
                color: #c6d4df;
                font-family: inherit;
                font-size: 12px;
                text-align: left;
                cursor: pointer;
            }
            .sctt-curr-opt:hover { background: rgba(103, 193, 245, 0.16); color: #ffffff; }
            .sctt-curr-opt.sctt-curr-active { background: rgba(26, 159, 255, 0.24); color: #67c1f5; font-weight: 600; }

            /* --- Native Steam Shopping Cart Summary Card --- */
            .sctt-cart-card {
                margin-top: 12px;
                padding: 14px 16px;
                background: linear-gradient(180deg, rgba(22, 32, 45, 0.92) 0%, rgba(16, 24, 34, 0.96) 100%);
                border: 1px solid rgba(103, 193, 245, 0.18);
                border-radius: 2px;
                font-family: "Motiva Sans", Arial, Helvetica, sans-serif;
                color: #c6d4df;
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            .sctt-cart-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding-bottom: 6px;
                border-bottom: 1px solid rgba(103, 193, 245, 0.14);
                font-size: 11px;
                text-transform: uppercase;
                letter-spacing: 0.06em;
                color: #8f98a0;
            }
            .sctt-cart-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                font-size: 13px;
            }
            .sctt-cart-row span { color: #8f98a0; }
            .sctt-cart-row strong { color: #ffffff; }
            .sctt-cart-row strong.sctt-accent { color: #67c1f5; }
            .sctt-cart-row strong.sctt-ok { color: #a4d007; }
            .sctt-cart-cta {
                display: block;
                text-align: center;
                margin-top: 4px;
                padding: 8px 12px;
                border-radius: 2px;
                background: linear-gradient(90deg, #06bfff 0%, #2d73ff 100%);
                color: #ffffff !important;
                font-size: 13px;
                font-weight: 500;
                text-decoration: none !important;
                transition: filter 0.15s ease;
            }
            .sctt-cart-cta:hover { filter: brightness(1.12); }
            .sctt-cart-cta-row {
                display: flex;
                gap: 6px;
                margin-top: 4px;
            }
            .sctt-cart-cta-row .sctt-cart-cta {
                flex: 1;
                margin-top: 0;
                font-size: 12px;
                padding: 7px 8px;
            }
            .sctt-cart-cta.sctt-cta-ticket {
                background: linear-gradient(90deg, #5c7e10 0%, #75b022 100%);
            }
            .sctt-widget-sep {
                display: flex;
                align-items: center;
                gap: 6px;
                margin-top: 6px;
                padding-top: 6px;
                padding-bottom: 2px;
                border-top: 1px solid rgba(103, 193, 245, 0.14);
                font-size: 11px;
                font-weight: 500;
                letter-spacing: 0.06em;
                text-transform: uppercase;
                color: #8f98a0;
            }

            /* --- CS2 Market Filter & Sell Dialog Helpers --- */
            .sctt-filter-preview {
                margin-top: 5px;
                font-size: 11px;
                color: #67c1f5;
                font-family: "Motiva Sans", Arial, Helvetica, sans-serif;
                line-height: 1.35;
            }
            .sctt-sell-helper {
                margin-top: 4px;
                font-size: 11.5px;
                color: #67c1f5;
                font-family: "Motiva Sans", Arial, Helvetica, sans-serif;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    // =========================================================================
    // 11. DELEGATED POPOVER TOOLTIP SINGLETON (ZERO LEAKS, LIVE SELLER NET, RTL)
    // =========================================================================

    function createTooltipManager(getSettings) {
        let tipEl = null;
        let activeTarget = null;
        let activeViaOverlay = false;
        let activeOverlayEl = null;
        let hideTimer = null;
        let moveRaf = 0;
        let initialized = false;

        const OVERLAY_SELECTOR = 'a.hero_click_overlay, .hero_click_overlay, .hero_capsule, .store_main_capsule, .home_cluster_ctn, [class*="click_overlay" i], [class*="capsule_overlay" i]';

        function ensureElement() {
            if (tipEl && tipEl.isConnected) return tipEl;
            tipEl = document.createElement('div');
            tipEl.id = 'sctt-tooltip';
            tipEl.className = 'sctt-own';
            try { tipEl.setAttribute('popover', 'manual'); } catch { /* fallback to fixed */ }
            document.body.appendChild(tipEl);
            return tipEl;
        }

        function findTooltipTargetAtPoint(clientX, clientY) {
            if (typeof document.elementsFromPoint !== 'function') return null;
            const stack = document.elementsFromPoint(clientX, clientY);
            for (const node of stack) {
                if (!node || node.id === 'sctt-tooltip') continue;
                const match = node.closest?.('[data-sctt-tip], [data-sctt-tip-html]');
                if (match) return match;
            }
            return null;
        }

        function renderStructuredTip(data, settings) {
            const frag = document.createDocumentFragment();
            const grid = document.createElement('div');
            grid.className = 'sctt-tip-grid';

            const makeLtr = (txt) => {
                const b = document.createElement('bdi');
                b.dir = 'ltr';
                b.textContent = txt;
                return b;
            };

            const addRow = (label, valueNodes, extraClass = '', subTag = '') => {
                const l = document.createElement('span');
                l.className = 'sctt-tip-label';
                l.textContent = label;
                const v = document.createElement('span');
                v.className = `sctt-tip-val ${extraClass}`.trim();
                for (const node of valueNodes) v.appendChild(node);
                if (subTag) {
                    const tag = document.createElement('span');
                    tag.className = 'sctt-tip-fee-tag';
                    tag.textContent = subTag;
                    v.appendChild(tag);
                }
                grid.append(l, v);
            };

            addRow(t('originalPrice', settings), [makeLtr(localizeDigits(data.origDisplay, settings))]);

            if (data.sellerNet) {
                const netBdi = document.createElement('bdi');
                netBdi.textContent = data.sellerNet.netBadge;
                const feeText = t('feeCut', settings, { pct: localizeDigits(data.sellerNet.effectiveCutPct, settings) });
                addRow(
                    t('youReceive', settings),
                    [makeLtr(localizeDigits(data.sellerNet.netDisplay, settings)), document.createTextNode(' · '), netBdi],
                    'sctt-tip-net',
                    feeText
                );
            }

            if (data.hasWallet) {
                const wDisp = localizeDigits(data.walletDisplay, settings);
                addRow(t('yourWallet', settings), [makeLtr(data.canAfford ? wDisp : `- ${wDisp}`)]);
                if (!data.canAfford) {
                    const badgeBdi = document.createElement('bdi');
                    badgeBdi.textContent = data.neededBadge;
                    addRow(
                        t('youNeed', settings),
                        [badgeBdi, document.createTextNode(' = '), makeLtr(localizeDigits(data.neededDisplay, settings))],
                        'sctt-tip-need'
                    );
                    if (data.leftoverDisplay) {
                        addRow(
                            `${t('walletLeftover', settings)}:`,
                            [makeLtr(`+${localizeDigits(data.leftoverDisplay, settings)}`)],
                            'sctt-tip-net'
                        );
                    }
                }
            }
            frag.appendChild(grid);

            if (data.hasWallet && data.canAfford) {
                const banner = document.createElement('div');
                banner.className = 'sctt-tip-banner';
                banner.textContent = t('canBuyIt', settings);
                frag.appendChild(banner);
            }
            return frag;
        }

        function positionTip(el, clientX, clientY) {
            const pad = 12;
            const rect = el.getBoundingClientRect();
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            let left = clientX + 14;
            let top = clientY + 14;
            if (left + rect.width + pad > vw) left = Math.max(pad, clientX - rect.width - 14);
            if (top + rect.height + pad > vh) top = Math.max(pad, clientY - rect.height - 14);
            el.style.left = `${Math.round(left)}px`;
            el.style.top = `${Math.round(top)}px`;
        }

        function hide() {
            clearTimeout(hideTimer);
            if (activeOverlayEl && activeOverlayEl.dataset.scttPrevCursor !== undefined) {
                activeOverlayEl.style.cursor = activeOverlayEl.dataset.scttPrevCursor;
                delete activeOverlayEl.dataset.scttPrevCursor;
            }
            activeTarget = null;
            activeViaOverlay = false;
            activeOverlayEl = null;
            if (!tipEl) return;
            tipEl.classList.remove('sctt-tip-visible');
            try { tipEl.hidePopover(); } catch { tipEl.style.display = 'none'; }
        }

        function showForTarget(target, clientX, clientY, overlayEl = null) {
            const settings = getSettings();
            if (!settings.showWalletTooltip) return;
            ensurePersianFont(settings);
            const el = ensureElement();
            el.dataset.scttDir = settings.uiLanguage === 'fa' ? 'rtl' : 'ltr';
            el.textContent = '';

            if (target.dataset.scttTip) {
                try {
                    const data = JSON.parse(target.dataset.scttTip);
                    el.appendChild(renderStructuredTip(data, settings));
                } catch {
                    return;
                }
            } else if (target.dataset.scttTipHtml) {
                const lines = target.dataset.scttTipHtml.split(/<br\s*\/?>|\n/i);
                lines.forEach((line, idx) => {
                    if (idx > 0) el.appendChild(document.createElement('br'));
                    el.appendChild(document.createTextNode(line));
                });
            } else {
                return;
            }

            if (activeOverlayEl && activeOverlayEl !== overlayEl && activeOverlayEl.dataset.scttPrevCursor !== undefined) {
                activeOverlayEl.style.cursor = activeOverlayEl.dataset.scttPrevCursor;
                delete activeOverlayEl.dataset.scttPrevCursor;
            }

            activeTarget = target;
            activeViaOverlay = Boolean(overlayEl);
            activeOverlayEl = overlayEl || null;
            if (activeOverlayEl) {
                if (activeOverlayEl.dataset.scttPrevCursor === undefined) {
                    activeOverlayEl.dataset.scttPrevCursor = activeOverlayEl.style.cursor || '';
                }
                activeOverlayEl.style.cursor = 'help';
            }

            el.style.display = 'block';
            try { el.showPopover(); } catch { /* fixed positioning fallback */ }
            positionTip(el, clientX, clientY);
            el.classList.add('sctt-tip-visible');

            clearTimeout(hideTimer);
            hideTimer = setTimeout(hide, 7000);
        }

        return {
            init() {
                if (initialized) return;
                initialized = true;

                document.addEventListener('mouseover', (e) => {
                    const direct = e.target?.closest?.('[data-sctt-tip], [data-sctt-tip-html]');
                    if (direct) {
                        if (direct !== activeTarget) showForTarget(direct, e.clientX, e.clientY, null);
                        return;
                    }
                    // Pierce full-card overlays (e.g. Store homepage .hero_capsule > a.hero_click_overlay)
                    const overlay = e.target?.closest?.(OVERLAY_SELECTOR);
                    if (overlay) {
                        const underneath = findTooltipTargetAtPoint(e.clientX, e.clientY);
                        if (underneath && underneath !== activeTarget) {
                            showForTarget(underneath, e.clientX, e.clientY, overlay);
                        }
                    }
                }, true);

                document.addEventListener('mousemove', (e) => {
                    const overlay = e.target?.closest?.(OVERLAY_SELECTOR);
                    if (overlay || activeViaOverlay) {
                        if (moveRaf) return;
                        const cx = e.clientX;
                        const cy = e.clientY;
                        moveRaf = requestAnimationFrame(() => {
                            moveRaf = 0;
                            const underneath = findTooltipTargetAtPoint(cx, cy);
                            if (underneath) {
                                if (underneath !== activeTarget) {
                                    showForTarget(underneath, cx, cy, overlay || activeOverlayEl);
                                } else if (tipEl) {
                                    positionTip(tipEl, cx, cy);
                                }
                            } else if (activeViaOverlay) {
                                hide();
                            }
                        });
                        return;
                    }
                    if (!activeTarget || !tipEl) return;
                    positionTip(tipEl, e.clientX, e.clientY);
                }, { passive: true });

                document.addEventListener('mouseout', (e) => {
                    if (!activeTarget) return;
                    const related = e.relatedTarget;
                    if (activeViaOverlay) {
                        if (!related || (activeOverlayEl && !activeOverlayEl.contains(related))) {
                            hide();
                        }
                        return;
                    }
                    if (!related || !activeTarget.contains(related)) {
                        hide();
                    }
                }, true);

                window.addEventListener('scroll', hide, { passive: true });
            },
            attach(el, tooltipData) {
                if (!el || !tooltipData) return;
                el.dataset.scttTip = JSON.stringify(tooltipData);
            },
            attachText(el, text) {
                if (!el || !text) return;
                el.dataset.scttTipHtml = String(text);
            },
            hide,
        };
    }

    // =========================================================================
    // 12. QUICK 46-CURRENCY SWITCHER & 2-TAB NATIVE STEAM SETTINGS / CALCULATOR MODAL
    // =========================================================================

    function createCurrencyQuickSwitcher({ settingsManager, getRuntimeState, onSelectCurrency }) {
        let popEl = null;

        function close() {
            if (!popEl) return;
            try { popEl.hidePopover(); } catch { /* ignore */ }
            popEl.remove();
            popEl = null;
        }

        function open(anchorEl) {
            injectStyles();
            close();

            const s = settingsManager.get();
            ensurePersianFont(s);
            const rt = getRuntimeState();

            popEl = document.createElement('div');
            popEl.id = 'sctt-currency-popover';
            popEl.className = 'sctt-own';
            popEl.dataset.scttDir = s.uiLanguage === 'fa' ? 'rtl' : 'ltr';
            try { popEl.setAttribute('popover', 'manual'); } catch { /* fallback */ }

            const search = document.createElement('input');
            search.type = 'text';
            search.className = 'sctt-input';
            search.style.minWidth = '0';
            search.style.width = '100%';
            search.placeholder = t('searchCurrencyPlaceholder', s);

            const list = document.createElement('div');
            list.className = 'sctt-curr-list';

            const sorted = [...CURRENCY_LIST].sort((a, b) => a.code.localeCompare(b.code));
            const allOptions = [
                { code: 'AUTO', label: t('autoDetect', s), symbol: rt.currency?.code || 'AUTO' },
                ...sorted.map(c => ({ code: c.code, label: `${c.code} — ${c.name}`, symbol: c.symbol })),
            ];

            const renderList = (query = '') => {
                const q = query.trim().toLowerCase();
                list.textContent = '';
                for (const opt of allOptions) {
                    if (q && !opt.code.toLowerCase().includes(q) && !opt.label.toLowerCase().includes(q) && !opt.symbol.toLowerCase().includes(q)) {
                        continue;
                    }
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'sctt-curr-opt';
                    if (s.currencyOverride === opt.code) btn.classList.add('sctt-curr-active');

                    const left = document.createElement('span');
                    left.textContent = opt.label;
                    const right = document.createElement('span');
                    right.style.color = '#8f98a0';
                    right.textContent = opt.symbol;

                    btn.append(left, right);
                    btn.addEventListener('click', () => {
                        close();
                        onSelectCurrency(opt.code);
                    });
                    list.appendChild(btn);
                }
            };

            search.addEventListener('input', () => renderList(search.value));
            renderList();

            popEl.append(search, list);
            document.body.appendChild(popEl);
            try { popEl.showPopover(); } catch { popEl.style.display = 'flex'; }

            // Anchor right below clicked currency pill with viewport clamping
            if (anchorEl) {
                const rect = anchorEl.getBoundingClientRect();
                const pad = 10;
                const w = 280;
                let left = Math.min(window.innerWidth - w - pad, Math.max(pad, rect.left));
                let top = rect.bottom + 6;
                if (top + 360 > window.innerHeight) top = Math.max(pad, rect.top - 366);
                popEl.style.left = `${Math.round(left)}px`;
                popEl.style.top = `${Math.round(top)}px`;
            }

            setTimeout(() => search.focus(), 10);

            const onDocClick = (e) => {
                if (popEl && !popEl.contains(e.target) && e.target !== anchorEl) {
                    close();
                    document.removeEventListener('mousedown', onDocClick, true);
                }
            };
            const onEsc = (e) => {
                if (e.key === 'Escape') {
                    close();
                    document.removeEventListener('keydown', onEsc);
                    document.removeEventListener('mousedown', onDocClick, true);
                }
            };
            document.addEventListener('mousedown', onDocClick, true);
            document.addEventListener('keydown', onEsc);
        }

        return { open, close };
    }

    function createSettingsModal({ settingsManager, getRuntimeState, onSaveAndApply, onRefreshPrices, getMarketForCurrency, getTicketMarketForCurrency }) {
        let popoverEl = null;

        function close() {
            if (!popoverEl) return;
            try { popoverEl.hidePopover(); } catch { /* ignore */ }
            popoverEl.remove();
            popoverEl = null;
        }

        function buildToggleRow(id, label, desc, checked) {
            const row = document.createElement('div');
            row.className = 'sctt-field';

            const lblWrap = document.createElement('div');
            lblWrap.className = 'sctt-field-label';
            const titleSpan = document.createElement('span');
            titleSpan.textContent = label;
            lblWrap.appendChild(titleSpan);
            if (desc) {
                const descSpan = document.createElement('span');
                descSpan.className = 'sctt-field-desc';
                descSpan.textContent = desc;
                lblWrap.appendChild(descSpan);
            }

            const sw = document.createElement('label');
            sw.className = 'sctt-switch';
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.id = id;
            input.checked = Boolean(checked);
            const slider = document.createElement('span');
            slider.className = 'sctt-slider';
            sw.append(input, slider);

            row.append(lblWrap, sw);
            return { row, input };
        }

        function buildSelectRow(label, desc, options, value) {
            const row = document.createElement('div');
            row.className = 'sctt-field';
            const lblWrap = document.createElement('div');
            lblWrap.className = 'sctt-field-label';
            const sp1 = document.createElement('span');
            sp1.textContent = label;
            lblWrap.appendChild(sp1);
            if (desc) {
                const sp2 = document.createElement('span');
                sp2.className = 'sctt-field-desc';
                sp2.textContent = desc;
                lblWrap.appendChild(sp2);
            }
            const select = document.createElement('select');
            select.className = 'sctt-select';
            for (const [val, txt] of options) {
                const opt = document.createElement('option');
                opt.value = val;
                opt.textContent = txt;
                select.appendChild(opt);
            }
            select.value = value;
            row.append(lblWrap, select);
            return { row, select };
        }

        function buildNumberRow(label, desc, value, { min = 0, max = null, step = 1 } = {}) {
            const row = document.createElement('div');
            row.className = 'sctt-field';
            const lblWrap = document.createElement('div');
            lblWrap.className = 'sctt-field-label';
            const sp1 = document.createElement('span');
            sp1.textContent = label;
            lblWrap.appendChild(sp1);
            if (desc) {
                const sp2 = document.createElement('span');
                sp2.className = 'sctt-field-desc';
                sp2.textContent = desc;
                lblWrap.appendChild(sp2);
            }
            const input = document.createElement('input');
            input.type = 'number';
            input.min = String(min);
            if (max !== null) input.max = String(max);
            input.step = String(step);
            input.className = 'sctt-input sctt-input-sm';
            input.value = String(value ?? 0);
            row.append(lblWrap, input);
            return { row, input };
        }

        function open(initialTab = 'settings') {
            injectStyles();
            close();

            const s = settingsManager.get();
            ensurePersianFont(s);
            const rt = getRuntimeState();
            const dir = s.uiLanguage === 'fa' ? 'rtl' : 'ltr';

            popoverEl = document.createElement('div');
            popoverEl.id = 'sctt-settings-popover';
            popoverEl.className = 'sctt-own';
            try { popoverEl.setAttribute('popover', 'manual'); } catch { /* fallback */ }

            popoverEl.addEventListener('click', (e) => {
                if (e.target === popoverEl) close();
            });

            const modal = document.createElement('div');
            modal.className = 'sctt-modal';
            modal.dataset.scttDir = dir;

            const accent = document.createElement('div');
            accent.className = 'sctt-modal-accent';

            // Header
            const header = document.createElement('div');
            header.className = 'sctt-modal-header';
            const titleWrap = document.createElement('div');
            titleWrap.className = 'sctt-modal-title-wrap';
            const title = document.createElement('h2');
            title.className = 'sctt-modal-title';
            title.textContent = t('settingsTitle', s);
            const ver = document.createElement('span');
            ver.className = 'sctt-modal-version';
            ver.textContent = `v${VERSION}`;
            const authorLink = document.createElement('a');
            authorLink.className = 'sctt-modal-author';
            authorLink.href = REPO_URL;
            authorLink.target = '_blank';
            authorLink.rel = 'noopener';
            authorLink.title = REPO_URL;
            authorLink.textContent = t('byAuthor', s, { author: AUTHOR_NAME });
            titleWrap.append(title, ver, authorLink);

            const closeBtn = document.createElement('button');
            closeBtn.type = 'button';
            closeBtn.className = 'sctt-modal-close';
            closeBtn.appendChild(createSvgIcon('close', 16));
            closeBtn.title = t('close', s);
            closeBtn.addEventListener('click', close);
            header.append(titleWrap, closeBtn);

            // Tabs: Settings | Live Prices | Calculator
            const tabsBar = document.createElement('div');
            tabsBar.className = 'sctt-tabs';
            const tabSettingsBtn = document.createElement('button');
            tabSettingsBtn.type = 'button';
            tabSettingsBtn.className = 'sctt-tab-btn';
            tabSettingsBtn.append(createSvgIcon('gear', 14), document.createTextNode(t('tabSettings', s)));
            const tabPricesBtn = document.createElement('button');
            tabPricesBtn.type = 'button';
            tabPricesBtn.className = 'sctt-tab-btn';
            tabPricesBtn.append(createSvgIcon('chart', 14), document.createTextNode(t('tabPrices', s)));
            const tabCalcBtn = document.createElement('button');
            tabCalcBtn.type = 'button';
            tabCalcBtn.className = 'sctt-tab-btn';
            tabCalcBtn.append(createSvgIcon('calculator', 14), document.createTextNode(t('tabCalculator', s)));
            tabsBar.append(tabSettingsBtn, tabPricesBtn, tabCalcBtn);

            // Body container
            const body = document.createElement('div');
            body.className = 'sctt-modal-body';

            // --- TAB 1: SETTINGS PANEL ---
            const settingsPanel = document.createElement('div');
            settingsPanel.style.display = 'flex';
            settingsPanel.style.flexDirection = 'column';
            settingsPanel.style.gap = '14px';

            // Active status summary
            const statusBar = document.createElement('div');
            statusBar.className = 'sctt-status-bar';
            const statusLeft = document.createElement('span');
            const activeCode = rt.currency ? `${rt.currency.code} (${rt.currency.symbol})` : t('notDetected', s);
            const srcMap = {
                override: t('srcOverride', s),
                g_rgWalletInfo: t('srcWallet', s),
                'wallet-dom': t('srcWallet', s),
                meta: t('srcMeta', s),
            };
            const srcPretty = rt.regionSource ? (srcMap[rt.regionSource] || t('srcAuto', s)) : '';
            const srcLabel = srcPretty ? ` · ${srcPretty}` : '';
            statusLeft.textContent = `${t('activeCurrency', s)}: ${activeCode}${srcLabel}`;
            const statusRight = document.createElement('span');
            statusRight.style.color = '#67c1f5';
            const updatedStr = rt.lastUpdatedTs ? formatTime(new Date(rt.lastUpdatedTs), s) : (rt.lastUpdated ? localizeDigits(rt.lastUpdated, s) : '');
            statusRight.textContent = updatedStr ? t('updatedAt', s, { time: updatedStr }) : t('notCached', s);
            statusBar.append(statusLeft, statusRight);
            settingsPanel.appendChild(statusBar);

            // Section 1: Language, Region & Currency
            const secRegion = document.createElement('div');
            secRegion.className = 'sctt-section';
            const secRegionTitle = document.createElement('div');
            secRegionTitle.className = 'sctt-section-title';
            secRegionTitle.textContent = t('secRegion', s);
            secRegion.appendChild(secRegionTitle);

            const langCtrl = buildSelectRow(
                t('lblUiLang', s),
                t('descUiLang', s),
                [['en', 'English'], ['fa', 'فارسی (Persian)']],
                s.uiLanguage
            );

            const sortedCurrencies = [...CURRENCY_LIST].sort((a, b) => a.code.localeCompare(b.code));
            const currCtrl = buildSelectRow(
                t('lblCurrOverride', s),
                t('descCurrOverride', s),
                [['AUTO', t('autoDetect', s)], ...sortedCurrencies.map(c => [c.code, `${c.code} — ${c.name} (${c.symbol})`])],
                s.currencyOverride
            );
            secRegion.append(langCtrl.row, currCtrl.row);
            settingsPanel.appendChild(secRegion);

            // Section 2: Pricing Mode & Providers
            const secProv = document.createElement('div');
            secProv.className = 'sctt-section';
            const secProvTitle = document.createElement('div');
            secProvTitle.className = 'sctt-section-title';
            secProvTitle.textContent = t('secPricing', s);
            secProv.appendChild(secProvTitle);

            const modeCtrl = buildSelectRow(
                t('lblPricingMode', s),
                t('descPricingMode', s),
                [
                    ['tf2', t('modeTf2', s)],
                    ['giftcard', t('modeGiftCard', s)],
                    ['direct', t('modeDirect', s)],
                ],
                s.pricingMode
            );
            const directRateCtrl = buildNumberRow(t('lblDirectRate', s), t('descDirectRate', s), s.directRateToman, { min: 0, step: 100 });
            const prefCtrl = buildSelectRow(
                t('lblKeySource', s),
                t('descKeySource', s),
                [
                    ['CHEAPEST', t('prefCheapest', s)],
                    ['fk', 'Fast Keys'],
                    ['ir', 'Iranian Steam'],
                    ['dr', 'Dragon Steam'],
                ],
                s.preferredProvider
            );

            const checksWrap = document.createElement('div');
            checksWrap.className = 'sctt-provider-checks';
            const provInputs = {};
            for (const id of PROVIDER_ORDER) {
                const p = PROVIDERS[id];
                const chip = document.createElement('label');
                chip.className = 'sctt-check-chip';
                const cb = document.createElement('input');
                cb.type = 'checkbox';
                cb.checked = s.enabledProviders[id] !== false;
                provInputs[id] = cb;
                const icon = document.createElement('img');
                icon.className = 'sctt-ico16';
                icon.src = p.favicon;
                const span = document.createElement('span');
                span.textContent = p.name;
                chip.append(cb, icon, span);
                checksWrap.appendChild(chip);
            }

            const excludeOos = buildToggleRow('sctt-exclude-oos', t('lblExcludeOos', s), t('descExcludeOos', s), s.excludeOutOfStock);
            const stockAware = buildToggleRow('sctt-stock-aware', t('lblStockAware', s), t('descStockAware', s), s.stockAwareProvider);
            const useTickets = buildToggleRow('sctt-use-tickets', t('lblUseTickets', s), t('descUseTickets', s), s.useTf2Tickets);
            const customCtrl = buildNumberRow(t('lblCustomKey', s), t('descCustomKey', s), s.customKeyPriceToman, { min: 0, step: 500 });
            const ttlCtrl = buildNumberRow(t('lblCacheTtl', s), t('descCacheTtl', s), s.cacheTtlMinutes, { min: 1, max: 1440, step: 1 });

            secProv.append(modeCtrl.row, directRateCtrl.row, prefCtrl.row, checksWrap, excludeOos.row, stockAware.row, useTickets.row, customCtrl.row, ttlCtrl.row);
            settingsPanel.appendChild(secProv);

            // Section 3: Display & Formatting
            const secDisp = document.createElement('div');
            secDisp.className = 'sctt-section';
            const secDispTitle = document.createElement('div');
            secDispTitle.className = 'sctt-section-title';
            secDispTitle.textContent = t('secDisplay', s);
            secDisp.appendChild(secDispTitle);

            const unitCtrl = buildSelectRow(
                t('lblTomanUnit', s),
                t('descTomanUnit', s),
                [['thousands', t('unitThousands', s)], ['full', t('unitFull', s)]],
                s.tomanUnit
            );
            const labelStyleCtrl = buildSelectRow(
                t('lblTomanStyle', s),
                t('descTomanStyle', s),
                [['short-en', t('lblShortEn', s)], ['fa', t('lblShortFa', s)]],
                s.tomanLabelStyle
            );
            const persianDigits = buildToggleRow('sctt-fa-digits', t('lblPersianDigits', s), t('descPersianDigits', s), s.usePersianDigits);
            const roundCtrl = buildSelectRow(
                t('lblStoreRound', s),
                t('descStoreRound', s),
                [['ceil', t('roundCeil', s)], ['exact', t('roundExact', s)]],
                s.storeRoundingMode
            );
            const showKeys = buildToggleRow('sctt-show-keys', t('lblShowKeys', s), t('descShowKeys', s), s.showKeyCount);
            const showOrigStore = buildToggleRow('sctt-show-orig', t('lblShowOrigStore', s), t('descShowOrigStore', s), s.showOriginalOnStore);
            const showWalletTip = buildToggleRow('sctt-wallet-tip', t('lblWalletTip', s), t('descWalletTip', s), s.showWalletTooltip);
            const showSellerNet = buildToggleRow('sctt-seller-net', t('lblSellerNet', s), t('descSellerNet', s), s.showSellerNetTooltip);

            secDisp.append(
                unitCtrl.row, labelStyleCtrl.row, persianDigits.row, roundCtrl.row,
                showKeys.row, showOrigStore.row, showWalletTip.row, showSellerNet.row
            );
            settingsPanel.appendChild(secDisp);

            // Smart conditional visibility so irrelevant pricing fields stay cleanly tucked away
            const syncFieldVisibility = () => {
                const mode = modeCtrl.select.value;
                const isTf2 = mode === 'tf2';
                const isDirect = mode === 'direct';
                directRateCtrl.row.style.display = isDirect ? 'flex' : 'none';
                prefCtrl.row.style.display = isDirect ? 'none' : 'flex';
                checksWrap.style.display = isDirect ? 'none' : 'flex';
                excludeOos.row.style.display = isTf2 ? 'flex' : 'none';
                stockAware.row.style.display = isTf2 ? 'flex' : 'none';
                useTickets.row.style.display = isTf2 ? 'flex' : 'none';
                customCtrl.row.style.display = isTf2 ? 'flex' : 'none';
                roundCtrl.row.style.display = isTf2 ? 'flex' : 'none';
                showKeys.row.style.display = isTf2 ? 'flex' : 'none';
            };
            modeCtrl.select.addEventListener('change', syncFieldVisibility);
            syncFieldVisibility();

            // Section 4: Steam UI & Features
            const secUi = document.createElement('div');
            secUi.className = 'sctt-section';
            const secUiTitle = document.createElement('div');
            secUiTitle.className = 'sctt-section-title';
            secUiTitle.textContent = t('secUi', s);
            secUi.appendChild(secUiTitle);

            const showFilterPrev = buildToggleRow('sctt-ui-filter', t('lblFilterPreview', s), t('descFilterPreview', s), s.showFilterPreview);
            const showChartAxis = buildToggleRow('sctt-ui-axis', t('lblChartAxis', s), t('descChartAxis', s), s.showChartAxisToman);
            const showWidget = buildToggleRow('sctt-ui-widget', t('lblGameWidget', s), t('descGameWidget', s), s.showGameWidget);
            const showCartCalc = buildToggleRow('sctt-ui-cart', t('lblCartCalc', s), t('descCartCalc', s), s.showCartCalculator);
            const showBuyBtn = buildToggleRow('sctt-ui-buybtn', t('lblBuyBtn', s), t('descBuyBtn', s), s.showBuyKeyButton);
            const showBar = buildToggleRow('sctt-ui-bar', t('lblLoadingBar', s), t('descLoadingBar', s), s.showLoadingBar);
            const enableDates = buildToggleRow('sctt-ir-dates', t('lblIrDates', s), t('descIrDates', s), s.enableIranianDates);
            const debugLogs = buildToggleRow('sctt-debug', t('lblDebug', s), t('descDebug', s), s.debugLogs);

            secUi.append(
                showFilterPrev.row, showChartAxis.row, showWidget.row, showCartCalc.row,
                showBuyBtn.row, showBar.row, enableDates.row, debugLogs.row
            );
            settingsPanel.appendChild(secUi);

            // --- TAB 2: LIVE PRICES PANEL (replaces cluttered Account Menu rows) ---
            const pricesPanel = document.createElement('div');
            pricesPanel.style.display = 'none';
            pricesPanel.style.flexDirection = 'column';
            pricesPanel.style.gap = '12px';

            const renderPricesPanel = () => {
                pricesPanel.textContent = '';
                const curS = settingsManager.get();
                const curRt = getRuntimeState();
                const suffix = curS.tomanLabelStyle === 'fa' ? 'تومان' : 'T';
                const sym = curRt.currency?.symbol || '';

                const topBar = document.createElement('div');
                topBar.className = 'sctt-status-bar';
                const topLeft = document.createElement('span');
                const upd = curRt.lastUpdatedTs ? formatTime(new Date(curRt.lastUpdatedTs), curS) : (curRt.lastUpdated ? localizeDigits(curRt.lastUpdated, curS) : '');
                topLeft.textContent = `${t('activeCurrency', curS)}: ${curRt.currency ? `${curRt.currency.code} (${sym})` : t('notDetected', curS)}${upd ? ` · ${t('updatedAt', curS, { time: upd })}` : ''}`;
                const topRefBtn = document.createElement('button');
                topRefBtn.type = 'button';
                topRefBtn.className = 'sctt-btn sctt-btn-secondary';
                topRefBtn.style.padding = '4px 10px';
                topRefBtn.style.fontSize = '11.5px';
                topRefBtn.append(createSvgIcon('refresh', 12), document.createTextNode(t('btnRefresh', curS)));
                topRefBtn.addEventListener('click', () => {
                    close();
                    onRefreshPrices();
                });
                topBar.append(topLeft, topRefBtn);
                pricesPanel.appendChild(topBar);

                const addPriceRow = (parent, { href, title: tip, favicon, label, valueText, isBest = false, isError = false, badge = '', badgeTip = '' }) => {
                    const a = document.createElement('a');
                    a.className = `sctt-widget-row${isBest ? ' sctt-is-best' : ''}`;
                    a.href = href;
                    a.target = '_blank';
                    a.rel = 'noopener';
                    a.title = tip;

                    const left = document.createElement('span');
                    left.className = 'sctt-row-left';
                    const ico = document.createElement('img');
                    ico.className = 'sctt-ico16';
                    ico.src = favicon;
                    ico.alt = '';
                    const lbl = document.createElement('span');
                    lbl.textContent = label;
                    left.append(ico, lbl);

                    const right = document.createElement('span');
                    right.className = `sctt-row-right${isError ? ' sctt-is-error' : ''}`;
                    right.appendChild(document.createTextNode(valueText));
                    if (badge) {
                        const tag = document.createElement('span');
                        tag.className = 'sctt-stock-tag';
                        tag.textContent = badge;
                        if (badgeTip) tag.title = badgeTip;
                        right.appendChild(tag);
                    }
                    a.append(left, right);
                    parent.appendChild(a);
                };

                if (curS.pricingMode === 'direct') {
                    const sec = document.createElement('div');
                    sec.className = 'sctt-section';
                    const hdr = document.createElement('div');
                    hdr.className = 'sctt-section-title';
                    hdr.textContent = t('directRateTitle', curS);
                    const info = document.createElement('div');
                    info.className = 'sctt-calc-row';
                    const l = document.createElement('span');
                    l.textContent = t('lblDirectRate', curS);
                    const v = document.createElement('strong');
                    v.style.color = '#67c1f5';
                    v.textContent = curS.directRateToman > 0
                        ? localizeDigits(`1 ${sym || curRt.currency?.code || ''} = ${curS.directRateToman.toLocaleString('en-US')} ${suffix}`, curS)
                        : t('notDetected', curS);
                    info.append(l, v);
                    sec.append(hdr, info);
                    pricesPanel.appendChild(sec);
                    return;
                }

                if (curS.pricingMode === 'giftcard') {
                    const sec = document.createElement('div');
                    sec.className = 'sctt-section';
                    const hdr = document.createElement('div');
                    hdr.className = 'sctt-section-title';
                    hdr.textContent = t('giftCardTitle', curS);
                    sec.appendChild(hdr);
                    const list = document.createElement('div');
                    list.className = 'sctt-widget-body';
                    const bestGcId = curRt.bestGiftCard?.id || null;

                    for (const id of GIFTCARD_PROVIDER_ORDER) {
                        const gcRes = curRt.giftCards?.[id];
                        if (id === 'fk_topup' && gcRes?.unsupported) continue;
                        const meta = id === 'fk_topup'
                            ? { name: t('fkTopupName', curS), favicon: PROVIDERS.fk.favicon, url: FASTKEYS_TOPUP_URL, tip: t('fkTopupTip', curS) }
                            : { name: PROVIDERS[id].name, favicon: PROVIDERS[id].favicon, url: gcRes?.url || getGiftCardUrl(id, curRt.currency?.code) || PROVIDERS[id].url, tip: t('buyGiftCardFrom', curS, { provider: PROVIDERS[id].name }) };

                        let valText = t('loading', curS);
                        let isErr = false;
                        let badge = '';
                        let badgeTip = '';
                        if (gcRes) {
                            if (gcRes.unsupported) {
                                valText = t('notOffered', curS);
                            } else if (!gcRes.ok) {
                                valText = t('error', curS);
                                isErr = true;
                            } else {
                                valText = localizeDigits(`${gcRes.displayRate} ${suffix}/${sym}`, curS);
                                badge = gcRes.isTopup ? localizeDigits(`+${gcRes.feePercent}%`, curS) : localizeDigits(String(gcRes.cardCount), curS);
                                badgeTip = gcRes.isTopup
                                    ? t('feeIncludedTip', curS, { pct: localizeDigits(gcRes.feePercent, curS) })
                                    : t('gcCardsAvail', curS, { count: gcRes.cardCount });
                            }
                        }
                        addPriceRow(list, {
                            href: meta.url,
                            title: meta.tip,
                            favicon: meta.favicon,
                            label: meta.name,
                            valueText: valText,
                            isBest: Boolean(bestGcId && bestGcId === id),
                            isError: isErr,
                            badge,
                            badgeTip,
                        });
                    }
                    sec.appendChild(list);
                    pricesPanel.appendChild(sec);
                    return;
                }

                // TF2 Keys Section
                const keySec = document.createElement('div');
                keySec.className = 'sctt-section';
                const keyHdr = document.createElement('div');
                keyHdr.className = 'sctt-section-title';
                const kArt = document.createElement('img');
                kArt.className = 'sctt-key-art';
                kArt.src = KEY_ART_URL;
                kArt.alt = '';
                const kTitle = document.createElement('span');
                kTitle.textContent = t('widgetTitle', curS);
                keyHdr.append(kArt, kTitle);
                keySec.appendChild(keyHdr);

                const keyList = document.createElement('div');
                keyList.className = 'sctt-widget-body';
                const bestKeyId = curRt.bestProvider?.id || null;
                for (const id of PROVIDER_ORDER) {
                    const p = PROVIDERS[id];
                    const res = curRt.providers?.[id];
                    addPriceRow(keyList, {
                        href: p.url,
                        title: t('buyKeysTooltip', curS, { provider: p.name }),
                        favicon: p.favicon,
                        label: p.name,
                        valueText: !res ? t('loading', curS) : (res.ok ? localizeDigits(`${res.displayPrice} ${suffix}`, curS) : t('error', curS)),
                        isBest: Boolean(bestKeyId && bestKeyId === id),
                        isError: Boolean(res && !res.ok),
                        badge: res?.ok ? localizeDigits(String(res.stock), curS) : '',
                        badgeTip: res?.ok ? `${res.stock} ${t('inStock', curS)}` : '',
                    });
                }
                addPriceRow(keyList, {
                    href: MARKET_KEY_URL,
                    title: t('viewMarketKeyTip', curS),
                    favicon: MARKET_FAVICON,
                    label: t('steamMarket', curS),
                    valueText: !curRt.market ? t('loading', curS) : (curRt.market.ok ? localizeDigits(curRt.market.displayPair, curS) : t('error', curS)),
                    isError: Boolean(curRt.market && !curRt.market.ok),
                });
                keySec.appendChild(keyList);
                pricesPanel.appendChild(keySec);

                // TF2 Tickets Section (when enabled)
                if (curS.useTf2Tickets) {
                    const tktSec = document.createElement('div');
                    tktSec.className = 'sctt-section';
                    const tktHdr = document.createElement('div');
                    tktHdr.className = 'sctt-section-title';
                    const tArt = document.createElement('img');
                    tArt.className = 'sctt-key-art';
                    tArt.src = TICKET_ART_URL;
                    tArt.alt = '';
                    const tTitle = document.createElement('span');
                    tTitle.textContent = t('tf2Ticket', curS).replace(/\s*🎟️/g, '');
                    tktHdr.append(tArt, tTitle);
                    tktSec.appendChild(tktHdr);

                    const tktList = document.createElement('div');
                    tktList.className = 'sctt-widget-body';
                    const bestTktId = curRt.bestTicketProvider?.id || null;
                    for (const id of TICKET_PROVIDER_ORDER) {
                        const tp = TICKET_PROVIDERS[id];
                        const res = curRt.ticketProviders?.[id];
                        addPriceRow(tktList, {
                            href: tp.url,
                            title: t('buyTicketsTooltip', curS, { provider: tp.name }),
                            favicon: tp.favicon,
                            label: tp.name,
                            valueText: !res ? t('loading', curS) : (res.ok ? localizeDigits(`${res.displayPrice} ${suffix}`, curS) : t('error', curS)),
                            isBest: Boolean(bestTktId && bestTktId === id),
                            isError: Boolean(res && !res.ok),
                            badge: res?.ok ? localizeDigits(String(res.stock), curS) : '',
                            badgeTip: res?.ok ? `${res.stock} ${t('inStock', curS)}` : '',
                        });
                    }
                    addPriceRow(tktList, {
                        href: MARKET_TICKET_URL,
                        title: t('viewMarketTicketTip', curS),
                        favicon: MARKET_FAVICON,
                        label: t('steamMarket', curS),
                        valueText: !curRt.ticketMarket ? t('loading', curS) : (curRt.ticketMarket.ok ? localizeDigits(curRt.ticketMarket.displayPair, curS) : t('error', curS)),
                        isError: Boolean(curRt.ticketMarket && !curRt.ticketMarket.ok),
                    });
                    tktSec.appendChild(tktList);
                    pricesPanel.appendChild(tktSec);
                }
            };

            // --- TAB 3: LIVE 3-WAY CALCULATOR PANEL ---
            const calcPanel = document.createElement('div');
            calcPanel.className = 'sctt-calc-grid';
            calcPanel.style.display = 'none';

            const calcSec = document.createElement('div');
            calcSec.className = 'sctt-section';
            const calcSecTitle = document.createElement('div');
            calcSecTitle.className = 'sctt-section-title';
            calcSecTitle.textContent = t('calcTitle', s);
            calcSec.appendChild(calcSecTitle);

            const calcCurrCtrl = buildSelectRow(
                t('calcCurrencyLabel', s),
                '',
                sortedCurrencies.map(c => [c.code, `${c.code} — ${c.name} (${c.symbol})`]),
                rt.currency?.code || 'UAH'
            );
            const calcSteamRow = buildNumberRow(t('calcSteamAmt', s), '', '', { min: 0, step: 0.01 });
            calcSteamRow.input.className = 'sctt-input';
            const calcKeysRow = buildNumberRow(t('calcKeysAmt', s), '', '', { min: 0, step: 0.1 });
            calcKeysRow.input.className = 'sctt-input';
            const calcTomanRow = buildNumberRow(t('calcTomanAmt', s), '', '', { min: 0, step: 1000 });
            calcTomanRow.input.type = 'text';
            calcTomanRow.input.inputMode = 'numeric';
            calcTomanRow.input.placeholder = t('calcTomanPlaceholder', s);
            calcTomanRow.input.className = 'sctt-input';

            const parseTomanInput = (str) => {
                // Support English or Persian digits and commas/spaces
                const normalized = String(str || '')
                    .replace(/[۰-۹]/g, d => String(PERSIAN_DIGITS.indexOf(d)))
                    .replace(/[^\d]/g, '');
                if (!normalized) return NaN;
                const n = parseInt(normalized, 10);
                return Number.isFinite(n) ? n : NaN;
            };

            const formatTomanInput = (num) => {
                if (!Number.isFinite(num) || num < 0) return '';
                return Math.ceil(num).toLocaleString('en-US');
            };

            const calcSummary = document.createElement('div');
            calcSummary.className = 'sctt-calc-summary';

            calcSec.append(calcCurrCtrl.row, calcSteamRow.row, calcKeysRow.row, calcTomanRow.row, calcSummary);
            calcPanel.appendChild(calcSec);

            let calcMarketData = rt.market && rt.currency?.code === calcCurrCtrl.select.value ? rt.market : null;
            let calcTicketMarketData = rt.ticketMarket && rt.currency?.code === calcCurrCtrl.select.value ? rt.ticketMarket : null;
            const feeCfg = getLiveSteamFeeConfig();

            const renderCalcSummary = (steamVal) => {
                calcSummary.textContent = '';
                const cur = CURRENCY_BY_CODE[calcCurrCtrl.select.value] || rt.currency || CURRENCY_BY_CODE.USD;
                const keyPriceThousands = rt.bestProvider?.priceThousands || 0;
                const keyRawToman = rt.bestProvider?.rawToman || (keyPriceThousands * 1000);
                const ticketPriceThousands = s.useTf2Tickets && rt.bestTicketProvider?.ok ? rt.bestTicketProvider.priceThousands : 0;
                const ticketRawToman = rt.bestTicketProvider?.rawToman || (ticketPriceThousands * 1000);
                const ticketNet = s.useTf2Tickets && calcTicketMarketData?.ok ? calcTicketMarketData.net : 0;

                if (!calcMarketData || !calcMarketData.ok) {
                    const row = document.createElement('div');
                    row.className = 'sctt-calc-row';
                    row.textContent = t('calcFetching', s);
                    calcSummary.appendChild(row);
                    return;
                }

                const addCalcRow = (label, value, color = '', ltrVal = false) => {
                    const r = document.createElement('div');
                    r.className = 'sctt-calc-row';
                    const l = document.createElement('span');
                    l.textContent = label;
                    const v = document.createElement('strong');
                    if (color) v.style.color = color;
                    if (ltrVal) v.dir = 'ltr';
                    v.textContent = value;
                    r.append(l, v);
                    calcSummary.appendChild(r);
                };

                const tomanSuffix = (s.tomanLabelStyle === 'fa' || s.uiLanguage === 'fa') ? 'تومان' : 'T';
                addCalcRow(
                    t('calcRateNote', s),
                    `1🔑 = ${localizeDigits(calcMarketData.netDisplay, s)} (${localizeDigits(keyRawToman.toLocaleString('en-US'), s)} ${tomanSuffix})`,
                    '',
                    s.uiLanguage !== 'fa'
                );

                if (s.useTf2Tickets && ticketNet > 0 && ticketPriceThousands > 0) {
                    addCalcRow(
                        t('calcTicketRateNote', s),
                        `1🎟️ = ${localizeDigits(calcTicketMarketData.netDisplay, s)} (${localizeDigits(ticketRawToman.toLocaleString('en-US'), s)} ${tomanSuffix})`,
                        '',
                        s.uiLanguage !== 'fa'
                    );
                }

                if (Number.isFinite(steamVal) && steamVal > 0 && keyPriceThousands > 0) {
                    const combo = solveOptimalKeyTicketCombo(
                        steamVal,
                        calcMarketData.net,
                        keyPriceThousands,
                        ticketNet,
                        ticketPriceThousands
                    );
                    const wholeCost = formatTomanAmount(combo.tomanThousands, s);
                    const comboStr = formatKeyTicketCombo(combo.keys, combo.tickets, s);
                    const sellerFee = calcSteamSellerNet(steamVal, cur, feeCfg);

                    addCalcRow(
                        t('calcWholeKeys', s),
                        `${comboStr} (${wholeCost})`,
                        '#67c1f5'
                    );
                    addCalcRow(
                        t('calcLeftover', s),
                        `+${localizeDigits(formatCurrencyValue(combo.leftover, cur, { forceDecimals: !cur.wholeUnits }), s)}`,
                        '',
                        true
                    );
                    if (sellerFee) {
                        const netToman = convertMarketPrice(sellerFee.sellerNet, calcMarketData.net, keyPriceThousands, s);
                        const netDisp = formatCurrencyValue(sellerFee.sellerNet, cur, { forceDecimals: !cur.wholeUnits });
                        const feeLbl = t('feeCut', s, { pct: localizeDigits(sellerFee.effectiveCutPct, s) });
                        addCalcRow(
                            t('calcSellerNet', s),
                            `\u2066${localizeDigits(netDisp, s)}\u2069${netToman ? ` · ${netToman.formatted}` : ''} ${feeLbl}`,
                            '#a4d007'
                        );
                    }
                }
            };

            const syncFrom = (source) => {
                const keyPriceThousands = rt.bestProvider?.priceThousands || 0;
                const keyRawToman = keyPriceThousands * 1000;
                const netKey = calcMarketData?.ok ? calcMarketData.net : 0;
                if (!netKey || !keyRawToman) {
                    renderCalcSummary(NaN);
                    return;
                }

                if (source === 'steam') {
                    const val = parseFloat(calcSteamRow.input.value);
                    if (!Number.isFinite(val) || val < 0) {
                        calcKeysRow.input.value = '';
                        calcTomanRow.input.value = '';
                        renderCalcSummary(NaN);
                        return;
                    }
                    const keys = val / netKey;
                    calcKeysRow.input.value = keys.toFixed(3).replace(/\.?0+$/, '');
                    calcTomanRow.input.value = formatTomanInput(keys * keyRawToman);
                    renderCalcSummary(val);
                } else if (source === 'keys') {
                    const keys = parseFloat(calcKeysRow.input.value);
                    if (!Number.isFinite(keys) || keys < 0) {
                        calcSteamRow.input.value = '';
                        calcTomanRow.input.value = '';
                        renderCalcSummary(NaN);
                        return;
                    }
                    const steamVal = keys * netKey;
                    calcSteamRow.input.value = steamVal.toFixed(2);
                    calcTomanRow.input.value = formatTomanInput(keys * keyRawToman);
                    renderCalcSummary(steamVal);
                } else if (source === 'toman') {
                    const rawVal = calcTomanRow.input.value;
                    const caret = calcTomanRow.input.selectionStart ?? rawVal.length;
                    const digitsBeforeCaret = rawVal.slice(0, caret).replace(/[^\d۰-۹]/g, '').length;
                    const toman = parseTomanInput(rawVal);

                    if (!Number.isFinite(toman) || toman < 0) {
                        calcTomanRow.input.value = '';
                        calcSteamRow.input.value = '';
                        calcKeysRow.input.value = '';
                        renderCalcSummary(NaN);
                        return;
                    }

                    const formatted = formatTomanInput(toman);
                    if (calcTomanRow.input.value !== formatted) {
                        calcTomanRow.input.value = formatted;
                        // Restore caret position relative to digit count
                        let seen = 0;
                        let nextPos = formatted.length;
                        for (let i = 0; i < formatted.length; i++) {
                            if (seen >= digitsBeforeCaret) { nextPos = i; break; }
                            if (/\d/.test(formatted[i])) seen += 1;
                        }
                        try { calcTomanRow.input.setSelectionRange(nextPos, nextPos); } catch { /* ignore */ }
                    }

                    const keys = toman / keyRawToman;
                    const steamVal = keys * netKey;
                    calcKeysRow.input.value = keys.toFixed(3).replace(/\.?0+$/, '');
                    calcSteamRow.input.value = steamVal.toFixed(2);
                    renderCalcSummary(steamVal);
                }
            };

            calcSteamRow.input.addEventListener('input', () => syncFrom('steam'));
            calcKeysRow.input.addEventListener('input', () => syncFrom('keys'));
            calcTomanRow.input.addEventListener('input', () => syncFrom('toman'));

            const loadCalcCurrency = async () => {
                const targetCur = CURRENCY_BY_CODE[calcCurrCtrl.select.value];
                if (!targetCur) return;
                calcMarketData = null;
                calcTicketMarketData = null;
                renderCalcSummary(NaN);
                const [mkt, tMkt] = await Promise.all([
                    getMarketForCurrency(targetCur),
                    s.useTf2Tickets && typeof getTicketMarketForCurrency === 'function'
                        ? getTicketMarketForCurrency(targetCur)
                        : Promise.resolve(null),
                ]);
                calcMarketData = mkt;
                calcTicketMarketData = tMkt;
                if (calcSteamRow.input.value) syncFrom('steam');
                else if (calcKeysRow.input.value) syncFrom('keys');
                else renderCalcSummary(NaN);
            };
            calcCurrCtrl.select.addEventListener('change', loadCalcCurrency);

            body.append(settingsPanel, pricesPanel, calcPanel);

            const switchTab = (tab) => {
                const isSettings = tab === 'settings';
                const isPrices = tab === 'prices';
                const isCalc = tab === 'calc';
                settingsPanel.style.display = isSettings ? 'flex' : 'none';
                pricesPanel.style.display = isPrices ? 'flex' : 'none';
                calcPanel.style.display = isCalc ? 'grid' : 'none';
                tabSettingsBtn.classList.toggle('sctt-tab-active', isSettings);
                tabPricesBtn.classList.toggle('sctt-tab-active', isPrices);
                tabCalcBtn.classList.toggle('sctt-tab-active', isCalc);
                footer.style.display = isSettings ? 'flex' : 'none';
                if (isPrices) renderPricesPanel();
                if (isCalc && !calcMarketData) loadCalcCurrency();
                else if (isCalc) renderCalcSummary(parseFloat(calcSteamRow.input.value));
            };

            tabSettingsBtn.addEventListener('click', () => switchTab('settings'));
            tabPricesBtn.addEventListener('click', () => switchTab('prices'));
            tabCalcBtn.addEventListener('click', () => switchTab('calc'));

            // Footer
            const footer = document.createElement('div');
            footer.className = 'sctt-modal-footer';

            const leftBtns = document.createElement('div');
            leftBtns.className = 'sctt-footer-group';
            const refreshBtn = document.createElement('button');
            refreshBtn.type = 'button';
            refreshBtn.className = 'sctt-btn sctt-btn-secondary';
            refreshBtn.append(createSvgIcon('refresh', 13), document.createTextNode(t('btnRefresh', s)));
            refreshBtn.addEventListener('click', () => {
                close();
                onRefreshPrices();
            });
            const resetBtn = document.createElement('button');
            resetBtn.type = 'button';
            resetBtn.className = 'sctt-btn sctt-btn-danger';
            resetBtn.textContent = t('btnReset', s);
            resetBtn.addEventListener('click', () => {
                const prev = settingsManager.get();
                const next = settingsManager.reset();
                close();
                onSaveAndApply(prev, next);
            });
            leftBtns.append(refreshBtn, resetBtn);

            const rightBtns = document.createElement('div');
            rightBtns.className = 'sctt-footer-group';
            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'sctt-btn sctt-btn-secondary';
            cancelBtn.textContent = t('btnCancel', s);
            cancelBtn.addEventListener('click', close);

            const saveBtn = document.createElement('button');
            saveBtn.type = 'button';
            saveBtn.className = 'sctt-btn sctt-btn-primary';
            saveBtn.textContent = t('btnSave', s);
            saveBtn.addEventListener('click', () => {
                const prev = settingsManager.get();
                const next = settingsManager.update({
                    uiLanguage: langCtrl.select.value,
                    currencyOverride: currCtrl.select.value,
                    pricingMode: modeCtrl.select.value,
                    directRateToman: parseInt(directRateCtrl.input.value, 10) || 0,
                    preferredProvider: prefCtrl.select.value,
                    enabledProviders: {
                        fk: provInputs.fk.checked,
                        ir: provInputs.ir.checked,
                        dr: provInputs.dr.checked,
                    },
                    excludeOutOfStock: excludeOos.input.checked,
                    stockAwareProvider: stockAware.input.checked,
                    useTf2Tickets: useTickets.input.checked,
                    customKeyPriceToman: parseInt(customCtrl.input.value, 10) || 0,
                    cacheTtlMinutes: parseInt(ttlCtrl.input.value, 10) || 30,
                    tomanUnit: unitCtrl.select.value,
                    tomanLabelStyle: labelStyleCtrl.select.value,
                    usePersianDigits: persianDigits.input.checked,
                    storeRoundingMode: roundCtrl.select.value,
                    showKeyCount: showKeys.input.checked,
                    showOriginalOnStore: showOrigStore.input.checked,
                    showWalletTooltip: showWalletTip.input.checked,
                    showSellerNetTooltip: showSellerNet.input.checked,
                    showFilterPreview: showFilterPrev.input.checked,
                    showChartAxisToman: showChartAxis.input.checked,
                    showGameWidget: showWidget.input.checked,
                    showCartCalculator: showCartCalc.input.checked,
                    showBuyKeyButton: showBuyBtn.input.checked,
                    showLoadingBar: showBar.input.checked,
                    enableIranianDates: enableDates.input.checked,
                    debugLogs: debugLogs.input.checked,
                });
                close();
                onSaveAndApply(prev, next);
            });
            rightBtns.append(cancelBtn, saveBtn);

            footer.append(leftBtns, rightBtns);
            modal.append(accent, header, tabsBar, body, footer);
            popoverEl.appendChild(modal);
            document.body.appendChild(popoverEl);

            switchTab(initialTab);

            const onEsc = (e) => {
                if (e.key === 'Escape') {
                    close();
                    document.removeEventListener('keydown', onEsc);
                }
            };
            document.addEventListener('keydown', onEsc);

            try { popoverEl.showPopover(); } catch { popoverEl.style.display = 'flex'; }
        }

        return { open, close };
    }

    // =========================================================================
    // 13. NATIVE STEAM UI INJECTORS (WIDGET + GAME BREAKDOWN, CART CARD, BUY BTN, MENUS)
    // =========================================================================

    function createUIController({ getSettings, getState, onOpenSettings, onOpenCalculator, onOpenCurrencySwitcher, onRefreshPrices }) {
        function getProviderDisplayText(id, compact = false) {
            const st = getState();
            const s = getSettings();
            const res = st.providers?.[id];
            if (!res) return t('loading', s);
            if (!res.ok) return t('error', s);
            const suffix = s.tomanLabelStyle === 'fa' ? 'تومان' : 'T';
            return compact
                ? localizeDigits(`${res.displayPrice} ${suffix} (${res.stock})`, s)
                : localizeDigits(`${res.displayPrice} ${suffix}`, s);
        }

        function getMarketDisplayText() {
            const st = getState();
            const s = getSettings();
            if (!st.market) return t('loading', s);
            if (!st.market.ok) return t('error', s);
            return localizeDigits(st.market.displayPair, s);
        }

        function getTicketProviderDisplayText(id, compact = false) {
            const st = getState();
            const s = getSettings();
            const res = st.ticketProviders?.[id];
            if (!res) return t('loading', s);
            if (!res.ok) return t('error', s);
            const suffix = s.tomanLabelStyle === 'fa' ? 'تومان' : 'T';
            return compact
                ? localizeDigits(`${res.displayPrice} ${suffix} (${res.stock})`, s)
                : localizeDigits(`${res.displayPrice} ${suffix}`, s);
        }

        function getTicketMarketDisplayText() {
            const st = getState();
            const s = getSettings();
            if (!st.ticketMarket) return t('loading', s);
            if (!st.ticketMarket.ok) return t('error', s);
            return localizeDigits(st.ticketMarket.displayPair, s);
        }

        /**
         * Inject native Steam sidebar widget on game pages (.game_meta_data)
         * with clickable 46-currency pill, calculator shortcut, stock-aware highlights,
         * and "For This Game" wallet/leftover breakdown.
         */
        function injectGameWidget() {
            const s = getSettings();
            const existing = document.querySelector('.sctt-widget');
            if (!s.showGameWidget) {
                if (existing) existing.remove();
                return;
            }
            const container = document.querySelector('.game_meta_data');
            if (!container || existing) return;

            const block = document.createElement('div');
            block.className = 'block responsive_apppage_details_right sctt-widget sctt-own';
            block.dataset.scttDir = s.uiLanguage === 'fa' ? 'rtl' : 'ltr';

            const inner = document.createElement('div');
            inner.className = 'block_content_inner sctt-widget-inner';

            // Header
            const header = document.createElement('div');
            header.className = 'sctt-widget-header';

            const titleWrap = document.createElement('div');
            titleWrap.className = 'sctt-widget-title';
            const keyArt = document.createElement('img');
            keyArt.className = 'sctt-key-art';
            keyArt.src = KEY_ART_URL;
            keyArt.alt = '';
            const titleText = document.createElement('span');
            titleText.dataset.scttRole = 'widget-title';
            titleText.textContent = s.pricingMode === 'direct' ? t('directRateTitle', s) : t('widgetTitle', s);

            const currPill = document.createElement('button');
            currPill.type = 'button';
            currPill.className = 'sctt-currency-pill sctt-currency-pill-btn';
            currPill.dataset.scttRole = 'currency-pill';
            currPill.title = t('switchCurrencyTip', s);
            currPill.textContent = getState().currency?.code || '...';
            currPill.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                onOpenCurrencySwitcher(currPill);
            });
            titleWrap.append(keyArt, titleText, currPill);

            const actions = document.createElement('div');
            actions.className = 'sctt-widget-actions';

            const calcBtn = document.createElement('button');
            calcBtn.type = 'button';
            calcBtn.className = 'sctt-icon-btn';
            calcBtn.dataset.scttRole = 'btn-calc';
            calcBtn.title = t('tabCalculator', s);
            calcBtn.appendChild(createSvgIcon('calculator', 13));
            calcBtn.addEventListener('click', (e) => {
                e.preventDefault();
                onOpenCalculator();
            });

            const refreshBtn = document.createElement('button');
            refreshBtn.type = 'button';
            refreshBtn.className = 'sctt-icon-btn';
            refreshBtn.dataset.scttRole = 'btn-refresh';
            refreshBtn.title = t('btnRefresh', s);
            refreshBtn.appendChild(createSvgIcon('refresh', 13));
            refreshBtn.addEventListener('click', (e) => {
                e.preventDefault();
                onRefreshPrices();
            });

            const settingsBtn = document.createElement('button');
            settingsBtn.type = 'button';
            settingsBtn.className = 'sctt-icon-btn';
            settingsBtn.dataset.scttRole = 'btn-settings';
            settingsBtn.title = t('settingsTitle', s);
            settingsBtn.appendChild(createSvgIcon('gear', 13));
            settingsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                onOpenSettings();
            });

            actions.append(calcBtn, refreshBtn, settingsBtn);
            header.append(titleWrap, actions);

            // Rows
            const body = document.createElement('div');
            body.className = 'sctt-widget-body';

            const rows = [
                ...PROVIDER_ORDER.map(id => ({
                    id,
                    href: PROVIDERS[id].url,
                    title: t('buyKeysTooltip', s, { provider: PROVIDERS[id].name }),
                    label: PROVIDERS[id].name,
                    favicon: PROVIDERS[id].favicon,
                    cls: PROVIDERS[id].cls,
                })),
                {
                    id: 'fk_topup',
                    href: FASTKEYS_TOPUP_URL,
                    title: t('fkTopupTip', s),
                    label: t('fkTopupName', s),
                    favicon: PROVIDERS.fk.favicon,
                    cls: 'fktopupprice',
                    hiddenByDefault: true,
                },
                {
                    id: 'market',
                    href: MARKET_KEY_URL,
                    title: t('viewMarketKeyTip', s),
                    label: t('steamMarket', s),
                    favicon: MARKET_FAVICON,
                    cls: 'marketsteamprice',
                },
                ...TICKET_PROVIDER_ORDER.map((id, idx) => ({
                    id: `ticket_${id}`,
                    href: TICKET_PROVIDERS[id].url,
                    title: t('buyTicketsTooltip', s, { provider: TICKET_PROVIDERS[id].name }),
                    label: TICKET_PROVIDERS[id].name,
                    favicon: TICKET_PROVIDERS[id].favicon,
                    cls: `tf2ticketprice_${id}`,
                    hiddenByDefault: true,
                    beforeSep: idx === 0,
                })),
                {
                    id: 'ticket_market',
                    href: MARKET_TICKET_URL,
                    title: t('viewMarketTicketTip', s),
                    label: t('steamMarket', s),
                    favicon: MARKET_FAVICON,
                    cls: 'marketticketprice',
                    hiddenByDefault: true,
                },
            ];

            for (const r of rows) {
                if (r.beforeSep) {
                    const sep = document.createElement('div');
                    sep.className = 'sctt-widget-sep';
                    sep.dataset.scttRole = 'ticket-sep';
                    sep.style.display = 'none';
                    const tArt = document.createElement('img');
                    tArt.className = 'sctt-key-art';
                    tArt.src = TICKET_ART_URL;
                    tArt.alt = '';
                    const tTitle = document.createElement('span');
                    tTitle.dataset.scttRole = 'ticket-title';
                    tTitle.textContent = t('tf2Ticket', s).replace(/\s*🎟️/g, '');
                    sep.append(tArt, tTitle);
                    body.appendChild(sep);
                }
                const a = document.createElement('a');
                a.className = 'sctt-widget-row';
                a.href = r.href;
                a.target = '_blank';
                a.rel = 'noopener';
                a.title = r.title;
                a.dataset.scttWidgetRow = r.id;
                if (r.hiddenByDefault) a.style.display = 'none';

                const left = document.createElement('span');
                left.className = 'sctt-row-left';
                const ico = document.createElement('img');
                ico.className = 'sctt-ico16';
                ico.src = r.favicon;
                ico.alt = '';
                const nameSpan = document.createElement('span');
                nameSpan.dataset.scttRowLabel = r.id;
                nameSpan.textContent = r.label;
                left.append(ico, nameSpan);

                const right = document.createElement('span');
                right.className = `sctt-row-right ${r.cls}`;
                right.dataset.scttWidgetVal = r.id;
                right.textContent = t('loading', s);

                a.append(left, right);
                body.appendChild(a);
            }

            // "For This Game" breakdown container (populated in syncAll when game price is known)
            const breakdownEl = document.createElement('div');
            breakdownEl.className = 'sctt-game-breakdown';
            breakdownEl.dataset.scttRole = 'game-breakdown';
            breakdownEl.style.display = 'none';

            // Footer
            const footer = document.createElement('div');
            footer.className = 'sctt-widget-footer';
            footer.dataset.scttRole = 'widget-footer';
            footer.style.display = 'none';

            const fLeft = document.createElement('span');
            fLeft.className = 'sctt-widget-footer-left';
            const fIco = createSvgIcon('clock', 12);
            const fTxt = document.createElement('span');
            fTxt.dataset.scttRole = 'last-updated-label';
            fTxt.textContent = t('lastUpdated', s);
            fLeft.append(fIco, fTxt);

            const fTime = document.createElement('a');
            fTime.className = 'sctt-lastupdated-btn lastupdated';
            fTime.dataset.scttRole = 'last-updated';
            fTime.title = t('btnRefresh', s);
            fTime.textContent = t('never', s);
            fTime.addEventListener('click', (e) => {
                e.preventDefault();
                onRefreshPrices();
            });

            footer.append(fLeft, fTime);
            inner.append(header, body, breakdownEl, footer);
            block.appendChild(inner);
            container.insertBefore(block, container.firstChild);
        }

        /**
         * Inject / sync native Steam Shopping Cart TF2 Key & Leftover Summary Card (/cart).
         * Uses structural "Estimated total" lookup so Valve SSR hash rotations never break it.
         */
        function syncCartCard() {
            const s = getSettings();
            const st = getState();
            const existing = document.querySelector('.sctt-cart-card');

            if (!s.showCartCalculator || !window.location.href.toLowerCase().includes('/cart')) {
                if (existing) existing.remove();
                return;
            }
            if (!st.currency || !Number.isFinite(st.cartTotal) || st.cartTotal <= 0) {
                if (existing) existing.style.display = 'none';
                return;
            }

            // Locate Estimated total summary box structurally
            let anchorSummaryBox = null;
            const divs = document.querySelectorAll('div');
            for (const d of divs) {
                if (d.children.length === 0 && /^Estimated total$/i.test(d.textContent.trim())) {
                    // Row -> Summary box (e.g. i1XZFikuzME-)
                    anchorSummaryBox = d.parentElement?.parentElement || null;
                    break;
                }
            }
            if (!anchorSummaryBox || !anchorSummaryBox.parentElement) return;

            let card = existing;
            if (!card) {
                card = document.createElement('div');
                card.className = 'sctt-cart-card sctt-own';
                anchorSummaryBox.insertAdjacentElement('afterend', card);
            }

            card.style.display = 'flex';
            card.dataset.scttDir = s.uiLanguage === 'fa' ? 'rtl' : 'ltr';
            card.textContent = '';

            const isGcMode = s.pricingMode === 'giftcard';
            const effSettings = resolveEffectivePricingSettings(s, st);
            const netKey = st.market?.ok ? st.market.net : 0;
            const ticketInfo = getActiveTicketInfo(st, effSettings);
            const provisionalShortfall = Math.max(0, st.cartTotal - (st.walletValue || 0));
            const provisionalCombo = !isGcMode && netKey > 0 && provisionalShortfall > 0
                ? solveOptimalKeyTicketCombo(
                    provisionalShortfall,
                    netKey,
                    st.bestProvider?.priceThousands || 1,
                    ticketInfo?.marketNet || 0,
                    ticketInfo?.priceThousands || 0
                )
                : null;
            const provisionalKeys = provisionalCombo?.keys || 0;
            const provisionalTickets = provisionalCombo?.tickets || 0;
            const orderProvider = isGcMode
                ? st.bestGiftCard
                : (selectBestProvider(st.providers, s, provisionalKeys) || st.bestProvider);
            const orderTicketProvider = !isGcMode && ticketInfo
                ? (selectBestTicketProvider(st.ticketProviders, s, provisionalTickets) || st.bestTicketProvider)
                : null;
            const effTicketInfo = orderTicketProvider?.ok && ticketInfo
                ? { marketNet: ticketInfo.marketNet, priceThousands: orderTicketProvider.priceThousands }
                : ticketInfo;
            const breakdown = calcOrderBreakdown({
                price: st.cartTotal,
                walletBalance: st.walletValue,
                marketNetKey: netKey,
                keyPriceThousands: orderProvider?.priceThousands || 0,
                currency: st.currency,
                settings: effSettings,
                ticketInfo: effTicketInfo,
            });
            if (!breakdown) return;

            // Header with clickable currency pill
            const hdr = document.createElement('div');
            hdr.className = 'sctt-cart-header';
            const hdrTitle = document.createElement('span');
            hdrTitle.textContent = isGcMode ? t('giftCardTitle', s) : t('cartCardTitle', s);
            const pill = document.createElement('button');
            pill.type = 'button';
            pill.className = 'sctt-currency-pill sctt-currency-pill-btn';
            pill.dataset.scttRole = 'currency-pill';
            pill.textContent = st.currency.code;
            pill.addEventListener('click', (e) => {
                e.preventDefault();
                onOpenCurrencySwitcher(pill);
            });
            hdr.append(hdrTitle, pill);
            card.appendChild(hdr);

            const addRow = (label, value, valClass = '', ltrVal = false) => {
                const r = document.createElement('div');
                r.className = 'sctt-cart-row';
                const sp = document.createElement('span');
                sp.textContent = label;
                const stEl = document.createElement('strong');
                if (valClass) stEl.className = valClass;
                if (ltrVal) stEl.dir = 'ltr';
                stEl.textContent = value;
                r.append(sp, stEl);
                card.appendChild(r);
            };

            const totalConv = convertStorePrice(st.cartTotal, netKey, orderProvider?.priceThousands || 0, effSettings, effTicketInfo);
            addRow(t('cartTotal', s), `\u2066${localizeDigits(breakdown.priceDisplay, s)}\u2069${totalConv ? ` · ${totalConv.formatted}` : ''}`);

            if (breakdown.walletDisplay !== null) {
                addRow(t('yourWallet', s).replace(/:$/, ''), localizeDigits(breakdown.walletDisplay, s), '', true);
            }

            if (breakdown.coveredByWallet) {
                addRow(t('keysNeeded', s), t('coveredByWallet', s), 'sctt-ok');
                addRow(t('walletLeftover', s), `+${localizeDigits(breakdown.leftoverDisplay, s)}`, '', true);
            } else if (breakdown.directMode) {
                addRow(t('youNeed', s).replace(/:$/, ''), breakdown.formattedCost, 'sctt-accent');
                if (isGcMode && orderProvider?.url) {
                    const cta = document.createElement('a');
                    cta.className = 'sctt-cart-cta';
                    cta.href = orderProvider.url;
                    cta.target = '_blank';
                    cta.rel = 'noopener';
                    cta.textContent = t('buyGiftCardFrom', s, { provider: orderProvider.name });
                    card.appendChild(cta);
                }
            } else {
                addRow(
                    t('keysNeeded', s),
                    `${breakdown.comboLabel} (${breakdown.formattedCost})`,
                    'sctt-accent'
                );
                addRow(t('walletLeftover', s), `+${localizeDigits(breakdown.leftoverDisplay, s)}`, '', true);

                if (breakdown.keysNeeded > 0 && orderProvider?.lowStockWarning) {
                    const warn = document.createElement('div');
                    warn.className = 'sctt-warn-note';
                    warn.textContent = orderProvider.allLowStock
                        ? t('allLowStockNote', s, { need: localizeDigits(breakdown.keysNeeded, s) })
                        : t('lowStockNote', s, {
                            cheapest: orderProvider.cheapestProvider?.name || '',
                            stock: localizeDigits(orderProvider.cheapestProvider?.stock ?? 0, s),
                            fallback: orderProvider.name,
                        });
                    card.appendChild(warn);
                }

                const hasKeyCta = breakdown.keysNeeded > 0 && orderProvider?.url;
                const hasTicketCta = breakdown.ticketsNeeded > 0 && orderTicketProvider?.url;
                if (hasKeyCta && hasTicketCta) {
                    const ctaRow = document.createElement('div');
                    ctaRow.className = 'sctt-cart-cta-row';
                    const keyCta = document.createElement('a');
                    keyCta.className = 'sctt-cart-cta';
                    keyCta.href = orderProvider.url;
                    keyCta.target = '_blank';
                    keyCta.rel = 'noopener';
                    keyCta.textContent = t('buyKeysFrom', s, {
                        keys: localizeDigits(breakdown.keysNeeded, s),
                        provider: orderProvider.name,
                    });
                    const tktCta = document.createElement('a');
                    tktCta.className = 'sctt-cart-cta sctt-cta-ticket';
                    tktCta.href = orderTicketProvider.url;
                    tktCta.target = '_blank';
                    tktCta.rel = 'noopener';
                    tktCta.textContent = t('buyTicketsFrom', s, {
                        tickets: localizeDigits(breakdown.ticketsNeeded, s),
                        provider: orderTicketProvider.name,
                    });
                    ctaRow.append(keyCta, tktCta);
                    card.appendChild(ctaRow);
                } else if (hasKeyCta) {
                    const cta = document.createElement('a');
                    cta.className = 'sctt-cart-cta';
                    cta.href = orderProvider.url;
                    cta.target = '_blank';
                    cta.rel = 'noopener';
                    cta.textContent = t('buyKeysFrom', s, {
                        keys: localizeDigits(breakdown.keysNeeded, s),
                        provider: orderProvider.name,
                    });
                    card.appendChild(cta);
                } else if (hasTicketCta) {
                    const cta = document.createElement('a');
                    cta.className = 'sctt-cart-cta sctt-cta-ticket';
                    cta.href = orderTicketProvider.url;
                    cta.target = '_blank';
                    cta.rel = 'noopener';
                    cta.textContent = t('buyTicketsFrom', s, {
                        tickets: localizeDigits(breakdown.ticketsNeeded, s),
                        provider: orderTicketProvider.name,
                    });
                    card.appendChild(cta);
                }
            }
        }

        function injectBuyButton() {
            const s = getSettings();
            const existingKey = document.querySelector('#ignoreBtn .buytf2btn');
            const existingTkt = document.querySelector('#ignoreBtn .buytf2ticketbtn');
            if (!s.showBuyKeyButton) {
                if (existingKey) existingKey.remove();
                if (existingTkt) existingTkt.remove();
                return;
            }
            const btnContainer = document.getElementById('ignoreBtn');
            if (!btnContainer) return;

            if (!existingKey) {
                const buyLink = document.createElement('a');
                buyLink.className = 'btnv6_blue_hoverfade btn_medium buytf2btn sctt-own';
                buyLink.target = '_blank';
                buyLink.rel = 'noopener';
                buyLink.href = PROVIDERS.dr.url;
                buyLink.style.marginLeft = '5px';

                const outerSpan = document.createElement('span');
                outerSpan.dataset.tooltipText = t('buyKeys', s);
                const innerSpan = document.createElement('span');
                innerSpan.dataset.scttRole = 'buy-btn-text';
                innerSpan.textContent = t('buyKeys', s);
                outerSpan.appendChild(innerSpan);
                buyLink.appendChild(outerSpan);

                btnContainer.append(buyLink, btnContainer.firstChild);
            }

            if (!existingTkt) {
                const tktLink = document.createElement('a');
                tktLink.className = 'btnv6_blue_hoverfade btn_medium buytf2ticketbtn sctt-own';
                tktLink.target = '_blank';
                tktLink.rel = 'noopener';
                tktLink.href = TICKET_PROVIDERS.fk.url;
                tktLink.style.marginLeft = '5px';
                if (!s.useTf2Tickets || s.pricingMode !== 'tf2') tktLink.style.display = 'none';

                const outerSpan = document.createElement('span');
                outerSpan.dataset.tooltipText = t('buyTickets', s);
                const innerSpan = document.createElement('span');
                innerSpan.dataset.scttRole = 'buy-ticket-btn-text';
                innerSpan.textContent = t('buyTickets', s);
                outerSpan.appendChild(innerSpan);
                tktLink.appendChild(outerSpan);

                const anchor = document.querySelector('#ignoreBtn .buytf2btn');
                if (anchor) anchor.insertAdjacentElement('afterend', tktLink);
                else btnContainer.appendChild(tktLink);
            }
        }

        function injectAccountMenus() {
            const classicPopup = document.querySelector('#account_dropdown .popup_body');
            if (classicPopup && !classicPopup.dataset.scttInjected) {
                populateMenu(classicPopup, { variant: 'classic' });
            }

            const reactPopup = document.querySelector('.Hxi-pnf9Xlw- .F0YMvqVKHkY-');
            if (reactPopup && !reactPopup.dataset.scttInjected) {
                populateMenu(reactPopup, { variant: 'react' });
            }

            const popoverWallet = document.querySelector('[popover] a[href*="addfunds"]');
            if (popoverWallet) {
                const popover = popoverWallet.closest('[popover]');
                if (popover && !popover.dataset.scttInjected) {
                    populateMenu(popover, { variant: 'popover', anchorEl: popoverWallet });
                }
            }
        }

        function populateMenu(container, { variant, anchorEl = null }) {
            const s = getSettings();
            container.dataset.scttInjected = 'true';

            const anchorClass = anchorEl ? anchorEl.className : (variant === 'react' ? 'TwsehSqoph8- PopPop' : 'popup_menu_item PopPop');

            let cursor = anchorEl;
            const insertNode = (node) => {
                if (variant === 'popover' && cursor) {
                    cursor.insertAdjacentElement('afterend', node);
                    cursor = node;
                } else {
                    container.appendChild(node);
                }
            };

            const divider = document.createElement('div');
            divider.className = 'sctt-menu-divider sctt-own';
            insertNode(divider);

            const settingsItem = document.createElement('a');
            settingsItem.className = `${anchorClass} sctt-menu-item sctt-own`;
            settingsItem.href = '#';
            settingsItem.title = t('settingsTitle', s);
            settingsItem.tabIndex = 0;
            settingsItem.dataset.scttRole = 'menu-settings-item';
            const sIco = createSvgIcon('gear', 14);
            const sTxt = document.createElement('span');
            sTxt.dataset.scttRole = 'menu-settings-label';
            sTxt.textContent = t('currencySettings', s);
            settingsItem.append(sIco, sTxt);
            settingsItem.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                onOpenSettings();
            });
            insertNode(settingsItem);
        }

        function syncAll() {
            const st = getState();
            const s = getSettings();
            const dir = s.uiLanguage === 'fa' ? 'rtl' : 'ltr';
            const isGcMode = s.pricingMode === 'giftcard';
            const effSettings = resolveEffectivePricingSettings(s, st);

            // Compute game-specific required keys/tickets for stock-aware highlighting (#4 + #6)
            const netKey = st.market?.ok ? st.market.net : 0;
            const ticketInfo = getActiveTicketInfo(st, effSettings);
            const showTickets = Boolean(s.useTf2Tickets && s.pricingMode === 'tf2');
            const gameShortfall = (!isGcMode && Number.isFinite(st.gamePrice) && st.gamePrice > 0)
                ? Math.max(0, st.gamePrice - (st.walletValue || 0))
                : 0;
            const gameCombo = (!isGcMode && gameShortfall > 0 && netKey > 0)
                ? solveOptimalKeyTicketCombo(
                    gameShortfall,
                    netKey,
                    st.bestProvider?.priceThousands || 1,
                    ticketInfo?.marketNet || 0,
                    ticketInfo?.priceThousands || 0
                )
                : null;
            const gameReqKeys = gameCombo?.keys || 0;
            const gameReqTickets = gameCombo?.tickets || 0;
            const activeBest = isGcMode
                ? st.bestGiftCard
                : (selectBestProvider(st.providers, s, gameReqKeys) || st.bestProvider);
            const activeBestTicket = showTickets
                ? (selectBestTicketProvider(st.ticketProviders, s, gameReqTickets) || st.bestTicketProvider)
                : null;
            const effTicketInfo = activeBestTicket?.ok && ticketInfo
                ? { marketNet: ticketInfo.marketNet, priceThousands: activeBestTicket.priceThousands }
                : ticketInfo;
            const bestId = activeBest?.id || null;

            // Ensure Vazirmatn font is loaded when Persian UI or Persian labels are active
            ensurePersianFont(s);

            // Update direction & localized labels
            document.querySelectorAll('.sctt-widget').forEach(w => { w.dataset.scttDir = dir; });
            document.querySelectorAll('[data-sctt-role="widget-title"]').forEach(el => {
                el.textContent = isGcMode
                    ? t('giftCardTitle', s)
                    : (s.pricingMode === 'direct' ? t('directRateTitle', s) : t('widgetTitle', s));
            });
            document.querySelectorAll('[data-sctt-row-label="market"]').forEach(el => {
                el.textContent = t('steamMarket', s);
            });
            document.querySelectorAll('[data-sctt-row-label="fk_topup"]').forEach(el => {
                el.textContent = t('fkTopupName', s);
            });
            document.querySelectorAll('[data-sctt-row-label="ticket_market"]').forEach(el => {
                el.textContent = t('steamMarket', s);
            });
            document.querySelectorAll('[data-sctt-role="ticket-title"]').forEach(el => {
                el.textContent = t('tf2Ticket', s).replace(/\s*🎟️/g, '');
            });
            document.querySelectorAll('[data-sctt-role="ticket-sep"]').forEach(el => {
                el.style.display = showTickets ? 'flex' : 'none';
            });
            document.querySelectorAll('[data-sctt-role="btn-calc"]').forEach(el => {
                el.title = t('tabCalculator', s);
            });
            document.querySelectorAll('[data-sctt-role="btn-refresh"], [data-sctt-role="last-updated"]').forEach(el => {
                el.title = t('btnRefresh', s);
            });
            document.querySelectorAll('[data-sctt-role="btn-settings"]').forEach(el => {
                el.title = t('settingsTitle', s);
            });
            document.querySelectorAll('[data-sctt-role="currency-pill"]').forEach(el => {
                el.title = t('switchCurrencyTip', s);
            });
            document.querySelectorAll('[data-sctt-role="last-updated-label"]').forEach(el => {
                el.textContent = t('lastUpdated', s);
            });
            document.querySelectorAll('[data-sctt-role="buy-btn-text"]').forEach(el => {
                el.textContent = isGcMode ? t('buyGiftCard', s) : t('buyKeys', s);
            });
            document.querySelectorAll('[data-sctt-role="menu-settings-label"]').forEach(el => {
                el.textContent = t('currencySettings', s);
            });
            document.querySelectorAll('[data-sctt-role="menu-settings-item"]').forEach(el => {
                el.title = t('settingsTitle', s);
            });

            // Currency pill
            document.querySelectorAll('[data-sctt-role="currency-pill"]').forEach(el => {
                el.textContent = st.currency?.code || '...';
            });

            // Widget rows (adapts cleanly between TF2 Key mode & Live Gift Card mode!)
            document.querySelectorAll('[data-sctt-widget-row]').forEach(row => {
                const id = row.dataset.scttWidgetRow;
                const valEl = row.querySelector('[data-sctt-widget-val]');
                if (!valEl) return;

                if (isGcMode) {
                    const isGcShop = GIFTCARD_PROVIDER_ORDER.includes(id);
                    const gcRes = st.giftCards?.[id];
                    const shouldShow = isGcShop && !(id === 'fk_topup' && gcRes?.unsupported);
                    row.style.display = shouldShow ? 'flex' : 'none';
                    if (!shouldShow) return;

                    const gcUrl = gcRes?.url || getGiftCardUrl(id, st.currency?.code) || (PROVIDERS[id]?.url || FASTKEYS_TOPUP_URL);
                    row.href = gcUrl;
                    row.title = id === 'fk_topup'
                        ? t('fkTopupTip', s)
                        : t('buyGiftCardFrom', s, { provider: PROVIDERS[id]?.name || id });
                    row.classList.toggle('sctt-is-best', Boolean(bestId && id === bestId));
                    row.classList.remove('sctt-is-lowstock');

                    valEl.textContent = '';
                    if (!gcRes) {
                        valEl.classList.remove('sctt-is-error');
                        valEl.textContent = t('loading', s);
                    } else if (gcRes.unsupported) {
                        valEl.classList.remove('sctt-is-error');
                        valEl.textContent = t('notOffered', s);
                    } else if (!gcRes.ok) {
                        valEl.classList.add('sctt-is-error');
                        valEl.textContent = t('error', s);
                    } else {
                        valEl.classList.remove('sctt-is-error');
                        const suffix = s.tomanLabelStyle === 'fa' ? 'تومان' : 'T';
                        const sym = st.currency?.symbol || '';
                        valEl.appendChild(document.createTextNode(localizeDigits(`${gcRes.displayRate} ${suffix}/${sym}`, s)));
                        const tag = document.createElement('span');
                        tag.className = 'sctt-stock-tag';
                        if (gcRes.isTopup) {
                            tag.textContent = localizeDigits(`+${gcRes.feePercent}%`, s);
                            tag.title = t('feeIncludedTip', s, { pct: localizeDigits(gcRes.feePercent, s) });
                        } else {
                            tag.textContent = localizeDigits(String(gcRes.cardCount), s);
                            tag.title = t('gcCardsAvail', s, { count: gcRes.cardCount });
                        }
                        valEl.appendChild(tag);
                    }
                    return;
                }

                // TF2 Key / Direct mode row rendering
                if (id === 'fk_topup') {
                    row.style.display = 'none';
                    return;
                }
                if (id.startsWith('ticket_')) {
                    row.style.display = showTickets ? 'flex' : 'none';
                    if (!showTickets) return;
                    if (id === 'ticket_market') {
                        row.href = MARKET_TICKET_URL;
                        row.title = t('viewMarketTicketTip', s);
                        const ok = st.ticketMarket ? st.ticketMarket.ok : true;
                        valEl.classList.toggle('sctt-is-error', !ok);
                        valEl.textContent = getTicketMarketDisplayText();
                        return;
                    }
                    // Individual Ticket Shop row (ticket_fk / ticket_dr)
                    const tid = id.slice(7);
                    const meta = TICKET_PROVIDERS[tid];
                    const tRes = st.ticketProviders?.[tid];
                    const isBestTkt = Boolean(activeBestTicket?.id && activeBestTicket.id === tid);
                    const isLowTkt = Boolean(
                        s.stockAwareProvider &&
                        gameReqTickets > 0 &&
                        tRes?.ok &&
                        Number.isFinite(tRes.stock) &&
                        tRes.stock < gameReqTickets
                    );

                    row.href = meta?.url || TICKET_PROVIDERS.fk.url;
                    row.title = t('buyTicketsTooltip', s, { provider: meta?.name || tid });
                    row.classList.toggle('sctt-is-best', isBestTkt);
                    row.classList.toggle('sctt-is-lowstock', isLowTkt);

                    valEl.textContent = '';
                    if (!tRes) {
                        valEl.classList.remove('sctt-is-error');
                        valEl.textContent = t('loading', s);
                    } else if (!tRes.ok) {
                        valEl.classList.add('sctt-is-error');
                        valEl.textContent = t('error', s);
                    } else {
                        valEl.classList.remove('sctt-is-error');
                        const suffix = s.tomanLabelStyle === 'fa' ? 'تومان' : 'T';
                        valEl.appendChild(document.createTextNode(localizeDigits(`${tRes.displayPrice} ${suffix}`, s)));
                        const stockTag = document.createElement('span');
                        stockTag.className = 'sctt-stock-tag';
                        stockTag.textContent = localizeDigits(String(tRes.stock), s);
                        stockTag.title = `${tRes.stock} ${t('inStock', s)}`;
                        valEl.appendChild(stockTag);

                        if (isLowTkt) {
                            const low = document.createElement('span');
                            low.className = 'sctt-lowstock-tag';
                            low.textContent = t('lowStock', s);
                            low.title = `${tRes.stock} / ${gameReqTickets}🎟️`;
                            valEl.appendChild(low);
                        }
                    }
                    return;
                }
                row.style.display = 'flex';
                if (id === 'market') {
                    row.href = MARKET_KEY_URL;
                    row.title = t('viewMarketKeyTip', s);
                } else if (PROVIDERS[id]) {
                    row.href = PROVIDERS[id].url;
                    row.title = t('buyKeysTooltip', s, { provider: PROVIDERS[id].name });
                }

                const res = st.providers?.[id];
                const isLowForGame = Boolean(
                    id !== 'market' &&
                    s.stockAwareProvider &&
                    gameReqKeys > 0 &&
                    res?.ok &&
                    Number.isFinite(res.stock) &&
                    res.stock < gameReqKeys
                );

                row.classList.toggle('sctt-is-best', Boolean(bestId && id === bestId));
                row.classList.toggle('sctt-is-lowstock', isLowForGame);

                if (id === 'market') {
                    const ok = st.market ? st.market.ok : true;
                    valEl.classList.toggle('sctt-is-error', !ok);
                    valEl.textContent = getMarketDisplayText();
                } else {
                    valEl.textContent = '';
                    if (!res) {
                        valEl.classList.remove('sctt-is-error');
                        valEl.textContent = t('loading', s);
                    } else if (!res.ok) {
                        valEl.classList.add('sctt-is-error');
                        valEl.textContent = t('error', s);
                    } else {
                        valEl.classList.remove('sctt-is-error');
                        const suffix = s.tomanLabelStyle === 'fa' ? 'تومان' : 'T';
                        valEl.appendChild(document.createTextNode(localizeDigits(`${res.displayPrice} ${suffix}`, s)));
                        const stockTag = document.createElement('span');
                        stockTag.className = 'sctt-stock-tag';
                        stockTag.textContent = localizeDigits(String(res.stock), s);
                        stockTag.title = `${res.stock} ${t('inStock', s)}`;
                        valEl.appendChild(stockTag);

                        if (isLowForGame) {
                            const low = document.createElement('span');
                            low.className = 'sctt-lowstock-tag';
                            low.textContent = t('lowStock', s);
                            low.title = `${res.stock} / ${gameReqKeys}🔑`;
                            valEl.appendChild(low);
                        }
                    }
                }
            });

            // Game Page "For This Game" Breakdown (#4) + Gift Card unsupported notice
            const breakdownBox = document.querySelector('[data-sctt-role="game-breakdown"]');
            if (breakdownBox) {
                const gcUnavailable = isGcMode && st.currency && !st.bestGiftCard?.ok && !(s.directRateToman > 0)
                    && Object.keys(st.giftCards || {}).length > 0;

                const breakdown = (Number.isFinite(st.gamePrice) && st.gamePrice > 0 && st.currency)
                    ? calcOrderBreakdown({
                        price: st.gamePrice,
                        walletBalance: st.walletValue,
                        marketNetKey: netKey,
                        keyPriceThousands: activeBest?.priceThousands || 0,
                        currency: st.currency,
                        settings: effSettings,
                        ticketInfo: effTicketInfo,
                    })
                    : null;

                if (gcUnavailable) {
                    breakdownBox.style.display = 'flex';
                    breakdownBox.textContent = '';
                    const warn = document.createElement('div');
                    warn.className = 'sctt-warn-note';
                    warn.textContent = t('gcNotSupported', s, { code: st.currency.code });
                    breakdownBox.appendChild(warn);
                } else if (breakdown) {
                    breakdownBox.style.display = 'flex';
                    breakdownBox.textContent = '';

                    const top = document.createElement('div');
                    top.className = 'sctt-game-breakdown-top';
                    const lbl = document.createElement('span');
                    lbl.className = 'sctt-game-breakdown-label';
                    lbl.textContent = t('thisGame', s);
                    const val = document.createElement('span');
                    val.className = 'sctt-game-breakdown-val';

                    if (breakdown.coveredByWallet) {
                        val.classList.add('sctt-ok');
                        val.textContent = t('coveredByWallet', s);
                    } else if (breakdown.directMode) {
                        val.textContent = breakdown.formattedCost;
                    } else {
                        val.textContent = breakdown.walletDisplay !== null
                            ? t('needItems', s, { items: breakdown.comboLabel, cost: breakdown.formattedCost })
                            : t('needItemsShort', s, { items: breakdown.comboLabel, cost: breakdown.formattedCost });
                    }
                    top.append(lbl, val);
                    breakdownBox.appendChild(top);

                    if (breakdown.leftoverDisplay) {
                        const sub = document.createElement('div');
                        sub.className = 'sctt-game-breakdown-sub';
                        const leftSpan = document.createElement('span');
                        leftSpan.textContent = t('leftover', s, { amount: `\u2066${localizeDigits(breakdown.leftoverDisplay, s)}\u2069` });
                        sub.appendChild(leftSpan);
                        if (breakdown.walletDisplay !== null) {
                            const wSpan = document.createElement('span');
                            wSpan.textContent = `${t('yourWallet', s)} \u2066${localizeDigits(breakdown.walletDisplay, s)}\u2069`;
                            sub.appendChild(wSpan);
                        }
                        breakdownBox.appendChild(sub);
                    }

                    if (!isGcMode && activeBest?.lowStockWarning) {
                        const warn = document.createElement('div');
                        warn.className = 'sctt-warn-note';
                        warn.textContent = activeBest.allLowStock
                            ? t('allLowStockNote', s, { need: localizeDigits(gameReqKeys, s) })
                            : t('lowStockNote', s, {
                                cheapest: activeBest.cheapestProvider?.name || '',
                                stock: localizeDigits(activeBest.cheapestProvider?.stock ?? 0, s),
                                fallback: activeBest.name,
                            });
                        breakdownBox.appendChild(warn);
                    }
                } else {
                    breakdownBox.style.display = 'none';
                }
            }

            // Buy Key / Gift Card button (always points to best key or gift card shop)
            document.querySelectorAll('.buytf2btn').forEach(btn => {
                if (activeBest?.url) btn.href = activeBest.url;
                const txtEl = btn.querySelector('[data-sctt-role="buy-btn-text"]');
                if (txtEl) txtEl.textContent = isGcMode ? t('buyGiftCard', s) : t('buyKeys', s);
                const tipSpan = btn.querySelector('[data-tooltip-text]');
                if (tipSpan && activeBest) {
                    tipSpan.dataset.tooltipText = isGcMode
                        ? t('buyGiftCardFrom', s, { provider: activeBest.name })
                        : t('buyKeysTooltip', s, { provider: activeBest.name });
                }
            });

            // Buy Ticket button (shown alongside Buy Key whenever TF2 Tickets are enabled)
            document.querySelectorAll('.buytf2ticketbtn').forEach(btn => {
                btn.style.display = showTickets ? '' : 'none';
                if (!showTickets) return;
                if (activeBestTicket?.url) btn.href = activeBestTicket.url;
                const txtEl = btn.querySelector('[data-sctt-role="buy-ticket-btn-text"]');
                if (txtEl) txtEl.textContent = t('buyTickets', s);
                const tipSpan = btn.querySelector('[data-tooltip-text]');
                if (tipSpan && activeBestTicket) {
                    tipSpan.dataset.tooltipText = t('buyTicketsTooltip', s, { provider: activeBestTicket.name });
                }
            });

            // Last updated timestamp (live-formatted for active language & digits)
            if (st.lastUpdatedTs || st.lastUpdated) {
                const formattedTime = st.lastUpdatedTs ? formatTime(new Date(st.lastUpdatedTs), s) : localizeDigits(st.lastUpdated, s);
                document.querySelectorAll('[data-sctt-role="last-updated"]').forEach(el => {
                    el.textContent = formattedTime;
                });
                document.querySelectorAll('[data-sctt-role="widget-footer"]').forEach(el => {
                    el.style.display = 'flex';
                });
            }

            // Cart calculator card
            syncCartCard();
        }

        return {
            injectAll() {
                injectStyles();
                injectGameWidget();
                injectBuyButton();
                injectAccountMenus();
                syncAll();
            },
            injectGameWidget,
            injectBuyButton,
            injectAccountMenus,
            syncCartCard,
            syncAll,
        };
    }

    // =========================================================================
    // 14. UNIFIED MULTI-CURRENCY CONVERTERS (LIVE RE-CONVERSION, CS2 MARKET, CART, DATES)
    // =========================================================================

    function getRouteInfo(href = window.location.href) {
        const lower = String(href || '').toLowerCase();
        const isStore = lower.includes('steampowered.com');
        const isApp = lower.includes('steampowered.com/app/');
        const isCart = lower.includes('steampowered.com/cart');
        const isMarket = lower.includes('steamcommunity.com/market');
        const isInventory = lower.includes('/inventory');
        const isCommunity = lower.includes('steamcommunity.com') && !isMarket;
        const isWishlist = lower.includes('/wishlist');
        const isPersonalCalendar = lower.includes('/personalcalendar');
        return { isStore, isApp, isCart, isMarket, isInventory, isCommunity, isWishlist, isPersonalCalendar };
    }

    /**
     * Resolve a Market price string against the user's primary currency, falling back
     * to any foreign currency rendered by Steam itself (e.g. Steam Market's bug where
     * CS2 cards on /market/ show USD "$" even on a logged-in UAH account!).
     */
    function resolveMarketPriceMatch(text, primaryCurrency, primaryMarket, foreignMarkets = null) {
        if (!text || !primaryCurrency) return null;

        const primaryMatches = extractPrices(text, primaryCurrency);
        if (primaryMatches.length && primaryMatches[0].value > 0) {
            return {
                match: primaryMatches[0],
                currency: primaryCurrency,
                market: primaryMarket,
                isForeign: false,
                needsFetch: false,
            };
        }

        const foreignCur = detectCurrencyFromText(text);
        if (!foreignCur || foreignCur.code === primaryCurrency.code) return null;

        const foreignMatches = extractPrices(text, foreignCur);
        if (!foreignMatches.length || foreignMatches[0].value <= 0) return null;

        const foreignMarket = foreignMarkets?.[foreignCur.code] || null;
        const ready = Boolean(foreignMarket?.ok && foreignMarket.net > 0);
        return {
            match: foreignMatches[0],
            currency: foreignCur,
            market: ready ? foreignMarket : null,
            isForeign: true,
            needsFetch: !ready,
        };
    }

    function createConverterController({ getSettings, getState, tooltipManager, logger, onNeedForeignMarket }) {
        const STORE_SELECTOR = [
            ...SELECTORS.STORE_PRICES.map(c => `.${c}`),
            '.StoreSalePriceWidgetContainer div',
            '.StoreOriginalPrice + div',
        ].join(', ');
        const MARKET_SELECTOR = SELECTORS.MARKET_PRICES.map(c => `.${c}`).join(', ');
        const REACT_MARKET_SELECTOR = [
            '.iRapBRRENfU- .NI9oaXH36YQ-',
            '.U1qtAHnPvEo-.NI9oaXH36YQ- .NI9oaXH36YQ-',
            '.IokSIloSPlA-',
            'table td > span',
            '[data-elevation] span',
            'a[href*="/market/listings/"] span',
            'a[href*="?detail="] span',
        ].join(', ');
        const WALLET_SELECTOR = [
            ...SELECTORS.WALLET.map(c => `.${c}`),
            '#header_wallet_balance',
            'a[href*="store_transactions"]',
            'a[href*="addfunds"] span',
        ].join(', ');
        const OWN_CLASS_SET = new Set(SELECTORS.OWN_PRICE_CLASSES);

        function isOwnNode(node) {
            if (!node || node.nodeType !== Node.ELEMENT_NODE) return false;
            if (node.closest?.('.sctt-own, .sctt-widget, .sctt-cart-card, #sctt-tooltip, #sctt-settings-popover, #sctt-currency-popover')) return true;
            if (node.classList) {
                for (const c of node.classList) {
                    if (OWN_CLASS_SET.has(c)) return true;
                }
            }
            return false;
        }

        function isReady() {
            const st = getState();
            const eff = resolveEffectivePricingSettings(getSettings(), st);
            if (!st.currency) return false;
            if (eff.pricingMode === 'direct' && eff.directRateToman > 0) return true;
            return Boolean(st.market?.ok && st.market.net > 0 && st.bestProvider?.priceThousands > 0);
        }

        function detectWalletBalance() {
            const st = getState();
            if (!st.currency) return null;

            const pageWin = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
            if (pageWin?.g_rgWalletInfo && Number.isFinite(Number(pageWin.g_rgWalletInfo.wallet_balance))) {
                const balMinor = Number(pageWin.g_rgWalletInfo.wallet_balance);
                if (balMinor >= 0 && pageWin.g_rgWalletInfo.wallet_currency === st.currency.id) {
                    const val = balMinor / 100;
                    st.walletValue = val;
                    return val;
                }
            }

            const walletLink = document.getElementById('header_wallet_balance') || document.querySelector('a[href*="addfunds"]');
            if (walletLink) {
                const raw = walletLink.dataset.scttWalletOrig || walletLink.textContent;
                const matches = extractPrices(raw, st.currency);
                if (matches.length > 0) {
                    st.walletValue = matches[0].value;
                    return matches[0].value;
                }
            }
            return Number.isFinite(st.walletValue) ? st.walletValue : null;
        }

        /**
         * Capture primary game price (/app/*) and Estimated total (/cart) for
         * Game Widget Breakdown (#4), Cart Card (#5), and Stock-Aware Selection (#6).
         */
        function captureOrderTotals(route) {
            const st = getState();
            if (!st.currency) return;

            if (route.isApp) {
                const priceEl =
                    document.querySelector('.game_area_purchase_game .game_purchase_action .discount_final_price') ||
                    document.querySelector('.game_area_purchase_game .game_purchase_action .game_purchase_price');
                if (priceEl) {
                    const stored = parseFloat(priceEl.dataset.scttOrigPrice || 'NaN');
                    if (Number.isFinite(stored) && stored > 0) {
                        st.gamePrice = stored;
                    } else {
                        const m = extractPrices(priceEl.textContent, st.currency);
                        if (m.length && m[0].value > 0) st.gamePrice = m[0].value;
                    }
                }
            }

            if (route.isCart) {
                const divs = document.querySelectorAll('div');
                for (const d of divs) {
                    if (d.children.length === 0 && /^Estimated total$/i.test(d.textContent.trim())) {
                        const amtEl = d.nextElementSibling;
                        if (amtEl) {
                            const stored = parseFloat(amtEl.dataset.scttOrigPrice || 'NaN');
                            if (Number.isFinite(stored) && stored > 0) {
                                st.cartTotal = stored;
                            } else {
                                const m = extractPrices(amtEl.textContent, st.currency);
                                if (m.length && m[0].value > 0) st.cartTotal = m[0].value;
                            }
                        }
                        break;
                    }
                }
            }
        }

        /**
         * Safely appends `<br><span data-sctt-tn="1">...</span>` after matching price text nodes
         * and supports clean live re-conversion when renderRevision changes.
         */
        function appendConvertedTextNodes(el, mode = 'market') {
            const st = getState();
            const settings = getSettings();
            const currency = st.currency;
            const netKey = st.market?.net || 0;
            const keyPrice = st.bestProvider?.priceThousands || 0;
            const rev = String(st.renderRevision);

            // Clean previous injected nodes if revision changed
            if (el.dataset.scttRev && el.dataset.scttRev !== rev) {
                el.querySelectorAll('br[data-sctt="1"], span[data-sctt-tn="1"]').forEach(n => n.remove());
                delete el.dataset.scttRev;
            }
            if (el.dataset.scttRev === rev) return;

            let mutated = false;
            for (const node of Array.from(el.childNodes)) {
                if (node.nodeType !== Node.TEXT_NODE) continue;
                const text = node.textContent;
                if (!text || text.includes('🔑')) continue;

                const matches = extractPrices(text, currency);
                if (!matches.length) continue;

                const frag = document.createDocumentFragment();
                let lastIdx = 0;

                for (const m of matches) {
                    if (m.value <= 0) continue;
                    const conv = mode === 'store'
                        ? convertStorePrice(m.value, netKey, keyPrice, settings)
                        : convertMarketPrice(m.value, netKey, keyPrice, settings);
                    if (!conv) continue;

                    if (m.index > lastIdx) {
                        frag.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
                    }
                    frag.appendChild(document.createTextNode(text.slice(m.index, m.end)));
                    const br = document.createElement('br');
                    br.dataset.sctt = '1';
                    const convSpan = document.createElement('span');
                    convSpan.dataset.scttTn = '1';
                    convSpan.textContent = conv.formatted;
                    frag.append(br, convSpan);
                    lastIdx = m.end;
                    mutated = true;
                }

                if (lastIdx === 0) continue;
                if (lastIdx < text.length) {
                    frag.appendChild(document.createTextNode(text.slice(lastIdx)));
                }
                node.parentNode.replaceChild(frag, node);
            }
            if (mutated) el.dataset.scttRev = rev;
        }

        function convertWallets() {
            if (!isReady()) return;
            const st = getState();
            const s = getSettings();
            const currency = st.currency;
            const netKey = st.market?.net || 0;
            const rev = String(st.renderRevision);

            detectWalletBalance();
            if (!netKey || s.pricingMode === 'direct') return;

            document.querySelectorAll(WALLET_SELECTOR).forEach(el => {
                if (isOwnNode(el) || el.dataset.scttWalletRev === rev) return;
                if (el.children.length > 0 && !el.querySelector('.tooltip')) return;
                const rawText = el.dataset.scttWalletOrig || el.textContent;
                if (!rawText || (!el.dataset.scttWalletOrig && rawText.includes('🔑'))) return;

                const matches = extractPrices(rawText, currency);
                if (!matches.length) return;

                el.dataset.scttWalletOrig = rawText;
                const mainMatch = matches[0];
                st.walletValue = mainMatch.value;

                if (el.classList.contains('lHc2D8LzCAM-')) {
                    el.dataset.scttWalletRev = rev;
                    return;
                }

                const mainKeys = convertWalletToKeys(mainMatch.value, netKey);
                if (!mainKeys) return;

                if (/Pending\s*:/i.test(rawText) && matches.length >= 2) {
                    const pendingMatch = matches[1];
                    const pendingKeys = convertWalletToKeys(pendingMatch.value, netKey);
                    const pendingStart = rawText.search(/Pending\s*:/i);
                    const mainPart = rawText.slice(0, pendingStart).trim();
                    const pendingPart = rawText.slice(pendingStart).trim();

                    const existingPendingTip = el.dataset.scttPendingTip
                        || el.querySelector('.tooltip')?.getAttribute('data-tooltip-html')
                        || document.querySelector('#header_wallet_balance .tooltip')?.getAttribute('data-tooltip-html')
                        || '';
                    if (existingPendingTip) el.dataset.scttPendingTip = existingPendingTip;

                    el.textContent = '';
                    el.style.whiteSpace = 'nowrap';
                    el.appendChild(document.createTextNode(`${mainPart} (${localizeDigits(mainKeys, s)}🔑)`));
                    el.appendChild(document.createElement('br'));

                    const pendingSpan = document.createElement('span');
                    pendingSpan.className = 'tooltip';
                    pendingSpan.textContent = ` ${pendingPart} (${localizeDigits(pendingKeys, s)}🔑)`;
                    if (existingPendingTip) {
                        tooltipManager.attachText(pendingSpan, existingPendingTip.replace(/\.\s+/g, '.<br>'));
                    }
                    el.appendChild(pendingSpan);
                } else {
                    el.style.whiteSpace = 'nowrap';
                    el.textContent = `${rawText.trim()} (${localizeDigits(mainKeys, s)}🔑)`;
                }

                el.dataset.scttWalletRev = rev;
            });
        }

        function convertWalletMirrors() {
            if (!isReady()) return;
            const st = getState();
            const s = getSettings();
            const netKey = st.market?.net || 0;
            const rev = String(st.renderRevision);
            if (!netKey || s.pricingMode === 'direct') return;

            const walletVal = detectWalletBalance();
            if (!Number.isFinite(walletVal)) return;

            const keys = convertWalletToKeys(walletVal, netKey);
            if (!keys) return;

            document.querySelectorAll('header *, [role="banner"] *, nav *, dialog *, [popover] *').forEach(el => {
                if (el.dataset.scttWalletRev === rev || el.children.length > 0 || isOwnNode(el)) return;
                const text = (el.dataset.scttWalletOrig || el.textContent).trim();
                if (!text || text.length > 36 || (!el.dataset.scttWalletOrig && text.includes('🔑'))) return;
                const matches = extractPrices(text, st.currency);
                if (matches.length !== 1) return;
                if (Math.abs(matches[0].value - walletVal) > 0.001) return;

                el.dataset.scttWalletOrig = text;
                el.dataset.scttWalletAfter = `${localizeDigits(keys, s)}🔑`;
                el.dataset.scttWalletRev = rev;
            });
        }

        function convertStorePrices() {
            if (!isReady()) return;
            const st = getState();
            const settings = getSettings();
            const currency = st.currency;
            const netKey = st.market?.net || 0;
            const keyPrice = st.bestProvider?.priceThousands || 0;
            const walletVal = detectWalletBalance();
            const feeCfg = getLiveSteamFeeConfig();
            const ticketInfo = getActiveTicketInfo(st, settings);
            const rev = String(st.renderRevision);

            document.querySelectorAll(STORE_SELECTOR).forEach(el => {
                if (isOwnNode(el) || el.dataset.scttRev === rev) return;

                let priceVal = parseFloat(el.dataset.scttOrigPrice || 'NaN');
                let origRaw = el.dataset.scttOrigRaw || '';
                let isYourPrice = el.dataset.scttYourPrice === '1';

                if (!Number.isFinite(priceVal)) {
                    const text = el.textContent;
                    if (!text || text.includes('🔑') || text.includes('🎟️')) return;

                    isYourPrice = /Your Price:/i.test(text);
                    if (!isYourPrice && (el.querySelector(STORE_SELECTOR) || (el.closest('.StoreSalePriceWidgetContainer') && el.children.length > 0))) return;

                    const matches = extractPrices(text, currency);
                    if (!matches.length) return;
                    const m = matches[0];
                    if (m.value <= 0) return;

                    priceVal = m.value;
                    origRaw = m.raw;
                    el.dataset.scttOrigPrice = String(priceVal);
                    el.dataset.scttOrigRaw = origRaw;
                    if (isYourPrice) el.dataset.scttYourPrice = '1';
                }

                const conv = convertStorePrice(priceVal, netKey, keyPrice, settings, ticketInfo);
                if (!conv) return;

                const tipData = buildWalletTooltipData({
                    itemPrice: priceVal,
                    origDisplay: origRaw,
                    walletBalance: walletVal,
                    marketNetKey: netKey,
                    keyPriceThousands: keyPrice,
                    currency,
                    mode: 'store',
                    settings,
                    feeConfig: feeCfg,
                    ticketInfo,
                });

                if (isYourPrice) {
                    el.textContent = '';
                    const lblDiv = document.createElement('div');
                    lblDiv.className = 'your_price_label';
                    lblDiv.textContent = 'Your Price:';

                    const valDiv = document.createElement('div');
                    if (settings.showOriginalOnStore) {
                        const origSpan = document.createElement('span');
                        origSpan.className = 'sctt-orig-inline';
                        origSpan.textContent = origRaw;
                        valDiv.append(origSpan, document.createTextNode(conv.formatted));
                    } else {
                        valDiv.textContent = conv.formatted;
                    }
                    if (tipData) tooltipManager.attach(valDiv, tipData);
                    el.append(lblDiv, valDiv);
                } else {
                    if (settings.showOriginalOnStore) {
                        el.textContent = '';
                        const origSpan = document.createElement('span');
                        origSpan.className = 'sctt-orig-inline';
                        origSpan.textContent = origRaw;
                        el.append(origSpan, document.createTextNode(conv.formatted));
                    } else {
                        el.textContent = conv.formatted;
                    }
                    if (tipData) tooltipManager.attach(el, tipData);
                }

                el.dataset.scttRev = rev;
            });

            // Store Search "Narrow by Price" slider display (#price_range_display)
            const rangeDisplay = document.getElementById('price_range_display');
            if (rangeDisplay) {
                const rMatches = extractPrices(rangeDisplay.textContent, currency);
                if (rMatches.length && rMatches[0].value > 0) {
                    const rConv = convertStorePrice(rMatches[0].value, netKey, keyPrice, settings, ticketInfo);
                    if (rConv) {
                        rangeDisplay.dataset.scttConv = rConv.formatted;
                        rangeDisplay.dataset.scttInlineAfter = '1';
                    }
                } else {
                    delete rangeDisplay.dataset.scttConv;
                    delete rangeDisplay.dataset.scttInlineAfter;
                }
            }
        }

        function convertBarePriceDivs() {
            if (!isReady()) return;
            const st = getState();
            const settings = getSettings();
            const currency = st.currency;
            const netKey = st.market?.net || 0;
            const keyPrice = st.bestProvider?.priceThousands || 0;
            const walletVal = detectWalletBalance();
            const feeCfg = getLiveSteamFeeConfig();
            const ticketInfo = getActiveTicketInfo(st, settings);
            const rev = String(st.renderRevision);

            document.querySelectorAll('div').forEach(el => {
                if (el.dataset.scttRev === rev || el.children.length > 0 || isOwnNode(el)) return;

                let pm = parseFloat(el.dataset.scttOrigPrice || 'NaN');
                let origRaw = el.dataset.scttOrigRaw || '';

                if (!Number.isFinite(pm)) {
                    const text = el.textContent.trim();
                    if (!text || text.length > 28 || text.includes('🔑') || text.includes('🎟️')) return;
                    const matches = extractPrices(text, currency);
                    if (matches.length !== 1) return;
                    if (matches[0].raw.length < text.length - 1) return;
                    pm = matches[0].value;
                    if (pm <= 0) return;
                    if (Number.isFinite(walletVal) && Math.abs(pm - walletVal) < 0.001) return;
                    origRaw = matches[0].raw;
                    el.dataset.scttOrigPrice = String(pm);
                    el.dataset.scttOrigRaw = origRaw;
                }

                const conv = convertStorePrice(pm, netKey, keyPrice, settings, ticketInfo);
                if (!conv) return;

                el.textContent = settings.showOriginalOnStore ? `${origRaw} · ${conv.formatted}` : conv.formatted;
                const tipData = buildWalletTooltipData({
                    itemPrice: pm,
                    origDisplay: origRaw,
                    walletBalance: walletVal,
                    marketNetKey: netKey,
                    keyPriceThousands: keyPrice,
                    currency,
                    mode: 'store',
                    settings,
                    feeConfig: feeCfg,
                    ticketInfo,
                });
                if (tipData) tooltipManager.attach(el, tipData);
                el.dataset.scttRev = rev;
            });
        }

        /**
         * CS2 Market Min/Max Price Filter Live Toman Preview (#2).
         */
        function syncMarketFilterPreview() {
            const settings = getSettings();
            const st = getState();
            const existing = document.querySelectorAll('.sctt-filter-preview');
            if (!settings.showFilterPreview || !isReady()) {
                existing.forEach(e => e.remove());
                return;
            }

            const minInput = document.querySelector('input[placeholder="Min Price"]');
            const maxInput = document.querySelector('input[placeholder="Max Price"]');
            if (!minInput && !maxInput) return;

            const hostContainer = (minInput || maxInput).closest('div')?.parentElement?.parentElement;
            if (!hostContainer) return;

            let preview = hostContainer.parentElement?.querySelector('.sctt-filter-preview');
            if (!preview) {
                preview = document.createElement('div');
                preview.className = 'sctt-filter-preview sctt-own';
                hostContainer.insertAdjacentElement('afterend', preview);
            }
            preview.dataset.scttDir = settings.uiLanguage === 'fa' ? 'rtl' : 'ltr';

            const updatePreview = () => {
                const cur = getState().currency;
                const s = getSettings();
                const netKey = getState().market?.net || 0;
                const keyPrice = getState().bestProvider?.priceThousands || 0;
                const parts = [];

                const parseInp = (inp) => {
                    if (!inp || !inp.value.trim()) return NaN;
                    return parseCurrencyNumber(inp.value.trim(), cur);
                };

                const minVal = parseInp(minInput);
                const maxVal = parseInp(maxInput);
                if (Number.isFinite(minVal) && minVal > 0) {
                    const c = convertMarketPrice(minVal, netKey, keyPrice, s);
                    if (c) parts.push(`${t('filterMin', s)}: ${c.formatted}`);
                }
                if (Number.isFinite(maxVal) && maxVal > 0) {
                    const c = convertMarketPrice(maxVal, netKey, keyPrice, s);
                    if (c) parts.push(`${t('filterMax', s)}: ${c.formatted}`);
                }
                preview.textContent = parts.join('  ·  ');
                preview.style.display = parts.length ? 'block' : 'none';
            };

            if (minInput && !minInput.dataset.scttBound) {
                minInput.dataset.scttBound = '1';
                minInput.addEventListener('input', updatePreview);
            }
            if (maxInput && !maxInput.dataset.scttBound) {
                maxInput.dataset.scttBound = '1';
                maxInput.addEventListener('input', updatePreview);
            }
            updatePreview();
        }

        /**
         * Recharts Price History & Order Depth Chart Axis Toman Labels (#3).
         */
        function syncChartAxisLabels() {
            const settings = getSettings();
            const st = getState();
            const rev = String(st.renderRevision);
            const tspans = document.querySelectorAll('text.recharts-cartesian-axis-tick-value tspan');
            if (!tspans.length) return;

            if (!settings.showChartAxisToman || !isReady()) {
                tspans.forEach(ts => {
                    if (ts.dataset.scttAxisOrig) {
                        ts.textContent = ts.dataset.scttAxisOrig;
                        delete ts.dataset.scttAxisOrig;
                        delete ts.dataset.scttAxisRev;
                    }
                });
                return;
            }

            const currency = st.currency;
            const netKey = st.market?.net || 0;
            const keyPrice = st.bestProvider?.priceThousands || 0;

            tspans.forEach(ts => {
                const orig = ts.dataset.scttAxisOrig || ts.textContent;
                if (!orig) return;
                // Detect if Recharts redrew a brand-new tick string
                if (ts.dataset.scttAxisOrig && !ts.textContent.includes('(') && ts.textContent !== ts.dataset.scttAxisOrig) {
                    delete ts.dataset.scttAxisOrig;
                    delete ts.dataset.scttAxisRev;
                }
                if (ts.dataset.scttAxisRev === rev && ts.textContent.includes('(')) return;

                const cleanOrig = ts.dataset.scttAxisOrig || ts.textContent;
                const matches = extractPrices(cleanOrig, currency);
                if (!matches.length || matches[0].value <= 0) return;

                const conv = convertMarketPrice(matches[0].value, netKey, keyPrice, settings);
                if (!conv) return;

                ts.dataset.scttAxisOrig = cleanOrig;
                ts.dataset.scttAxisRev = rev;
                ts.textContent = `${cleanOrig} (${formatCompactToman(conv.tomanThousands, settings)})`;
            });
        }

        /**
         * Steam Inventory / Market "Sell an Item" Dialog Live Toman Helper (#1).
         */
        function syncSellDialogHelpers() {
            const settings = getSettings();
            if (!settings.showSellerNetTooltip || !isReady()) return;

            const buyerInp = document.getElementById('market_sell_buyercurrency_input');
            const sellerInp = document.getElementById('market_sell_currency_input');
            if (!buyerInp && !sellerInp) return;

            const bindHelper = (inp, labelKey) => {
                if (!inp) return;
                let helper = inp.parentElement?.querySelector('.sctt-sell-helper');
                if (!helper) {
                    helper = document.createElement('div');
                    helper.className = 'sctt-sell-helper sctt-own';
                    inp.insertAdjacentElement('afterend', helper);
                }
                helper.dataset.scttDir = getSettings().uiLanguage === 'fa' ? 'rtl' : 'ltr';

                const update = () => {
                    const st = getState();
                    const s = getSettings();
                    const val = parseCurrencyNumber(inp.value.replace(/[^\d.,\s-]/g, ''), st.currency);
                    if (!Number.isFinite(val) || val <= 0) {
                        helper.textContent = '';
                        return;
                    }
                    const conv = convertMarketPrice(val, st.market?.net || 0, st.bestProvider?.priceThousands || 0, s);
                    helper.textContent = conv ? `${t(labelKey, s)} ${conv.formatted}` : '';
                };

                if (!inp.dataset.scttSellBound) {
                    inp.dataset.scttSellBound = '1';
                    inp.addEventListener('input', update);
                    inp.addEventListener('keyup', update);
                }
                update();
            };

            bindHelper(buyerInp, 'sellBuyerPays');
            bindHelper(sellerInp, 'sellYouReceive');
        }

        function syncReactMarketNodes() {
            if (!isReady()) return;
            const st = getState();
            const settings = getSettings();
            const currency = st.currency;
            const netKey = st.market?.net || 0;
            const keyPrice = st.bestProvider?.priceThousands || 0;
            const walletVal = detectWalletBalance();
            const feeCfg = getLiveSteamFeeConfig();
            const ticketInfo = getActiveTicketInfo(st, settings);
            const rev = String(st.renderRevision);

            const nodes = document.querySelectorAll(REACT_MARKET_SELECTOR);

            nodes.forEach(el => {
                if (isOwnNode(el)) return;
                if (el.querySelector('span')) {
                    delete el.dataset.scttConv;
                    delete el.dataset.scttPrice;
                    delete el.dataset.scttAfter;
                    delete el.dataset.scttRev;
                    return;
                }

                const text = el.textContent;
                if (!text || text.includes('🔑')) {
                    delete el.dataset.scttConv;
                    delete el.dataset.scttPrice;
                    delete el.dataset.scttAfter;
                    delete el.dataset.scttRev;
                    return;
                }

                const resolved = resolveMarketPriceMatch(text, currency, st.market, st.foreignMarkets);
                if (!resolved) {
                    delete el.dataset.scttConv;
                    delete el.dataset.scttPrice;
                    delete el.dataset.scttAfter;
                    delete el.dataset.scttRev;
                    delete el.dataset.scttCur;
                    return;
                }

                if (resolved.needsFetch) {
                    if (onNeedForeignMarket) onNeedForeignMarket(resolved.currency);
                    return;
                }

                const effCurrency = resolved.currency;
                const effNetKey = resolved.market?.net || 0;
                const currentPm = resolved.match.value;
                if (currentPm <= 0) return;

                const storedPm = parseFloat(el.dataset.scttPrice || 'NaN');
                if (
                    el.dataset.scttRev === rev &&
                    el.dataset.scttCur === effCurrency.code &&
                    Number.isFinite(storedPm) &&
                    Math.abs(currentPm - storedPm) < 0.005 &&
                    el.dataset.scttConv
                ) {
                    return;
                }

                // For foreign-currency cards (e.g. USD on a UAH account), always convert via that currency's TF2 key rate
                const effSettings = resolved.isForeign && settings.pricingMode === 'direct'
                    ? { ...settings, pricingMode: 'tf2' }
                    : settings;
                const conv = convertMarketPrice(currentPm, effNetKey, keyPrice, effSettings);
                if (!conv) return;

                el.dataset.scttConv = conv.formatted;
                el.dataset.scttPrice = String(currentPm);
                el.dataset.scttCur = effCurrency.code;
                el.dataset.scttRev = rev;
                if (!el.closest('.iRapBRRENfU-')) {
                    el.dataset.scttAfter = '1';
                }

                const tipData = buildWalletTooltipData({
                    itemPrice: currentPm,
                    origDisplay: resolved.match.raw,
                    walletBalance: resolved.isForeign ? null : walletVal,
                    marketNetKey: effNetKey,
                    keyPriceThousands: keyPrice,
                    currency: effCurrency,
                    mode: 'market',
                    settings: effSettings,
                    feeConfig: feeCfg,
                });
                if (tipData) tooltipManager.attach(el, tipData);
            });

            syncChartAxisLabels();
            syncMarketFilterPreview();
            syncSellDialogHelpers();
        }

        function convertMarketPrices() {
            if (!isReady()) return;
            const st = getState();
            const settings = getSettings();
            const currency = st.currency;
            const netKey = st.market?.net || 0;
            const keyPrice = st.bestProvider?.priceThousands || 0;
            const walletVal = detectWalletBalance();
            const feeCfg = getLiveSteamFeeConfig();
            const ticketInfo = getActiveTicketInfo(st, settings);
            const rev = String(st.renderRevision);

            syncReactMarketNodes();

            document.querySelectorAll(MARKET_SELECTOR).forEach(el => {
                if (isOwnNode(el) || el.dataset.scttRev === rev) return;
                if (el.classList.contains('IokSIloSPlA-')) return;
                if (el.querySelector('.NI9oaXH36YQ-')) return;

                if (
                    el.classList.contains('EZ-ocZV850k-') ||
                    el.classList.contains('LL0I8Yv1KjM-') ||
                    el.classList.contains('Thio3V0imwc-')
                ) {
                    const matches = extractPrices(el.textContent, currency);
                    if (matches.length && matches[0].value > 0) {
                        const tipData = buildWalletTooltipData({
                            itemPrice: matches[0].value,
                            origDisplay: matches[0].raw,
                            walletBalance: walletVal,
                            marketNetKey: netKey,
                            keyPriceThousands: keyPrice,
                            currency,
                            mode: 'market',
                            settings,
                            feeConfig: feeCfg,
                        });
                        if (tipData) tooltipManager.attach(el, tipData);
                        appendConvertedTextNodes(el, 'market');
                    }
                    return;
                }

                if (el.closest('.iRapBRRENfU-')) return;

                let pm = parseFloat(el.dataset.scttOrigPrice || 'NaN');
                let origRaw = el.dataset.scttOrigRaw || '';
                let hasFrom = el.dataset.scttHasFrom === '1';
                let effCurCode = el.dataset.scttOrigCur || currency.code;
                let effCurrency = CURRENCY_BY_CODE[effCurCode] || currency;
                let isForeign = effCurrency.code !== currency.code;
                let effNetKey = isForeign ? (st.foreignMarkets?.[effCurrency.code]?.net || 0) : netKey;

                if (!Number.isFinite(pm)) {
                    if (el.textContent.includes('🔑')) return;
                    const resolved = resolveMarketPriceMatch(el.textContent, currency, st.market, st.foreignMarkets);
                    if (!resolved) return;
                    if (resolved.needsFetch) {
                        if (onNeedForeignMarket) onNeedForeignMarket(resolved.currency);
                        return;
                    }
                    pm = resolved.match.value;
                    origRaw = resolved.match.raw;
                    hasFrom = resolved.match.hasFromPrefix;
                    effCurrency = resolved.currency;
                    isForeign = resolved.isForeign;
                    effNetKey = resolved.market?.net || 0;
                    el.dataset.scttOrigPrice = String(pm);
                    el.dataset.scttOrigRaw = origRaw;
                    el.dataset.scttOrigCur = effCurrency.code;
                    el.dataset.scttHasFrom = hasFrom ? '1' : '0';
                    el.dataset.scttElemColor = el.style.color || '';
                } else if (isForeign && !effNetKey) {
                    if (onNeedForeignMarket) onNeedForeignMarket(effCurrency);
                    return;
                }

                const effSettings = isForeign && settings.pricingMode === 'direct'
                    ? { ...settings, pricingMode: 'tf2' }
                    : settings;
                const conv = convertMarketPrice(pm, effNetKey, keyPrice, effSettings);
                if (!conv) return;

                const elemColor = el.dataset.scttElemColor || '';
                const needsCenter = Boolean(el.closest('.SXmRNU-nKEQ-'));

                const wrapper = needsCenter ? document.createElement('div') : document.createDocumentFragment();
                if (needsCenter) wrapper.style.textAlign = 'center';

                const origSpan = document.createElement('span');
                origSpan.style.color = elemColor || '#ffffff';
                origSpan.textContent = `${hasFrom ? 'From ' : ''}${origRaw}`;

                const convContainer = document.createElement('div');
                const convSpan = document.createElement('span');
                convSpan.style.color = elemColor || '#b8c6d1';
                convSpan.textContent = conv.formatted;
                convContainer.appendChild(convSpan);

                const tipData = buildWalletTooltipData({
                    itemPrice: pm,
                    origDisplay: origRaw,
                    walletBalance: isForeign ? null : walletVal,
                    marketNetKey: effNetKey,
                    keyPriceThousands: keyPrice,
                    currency: effCurrency,
                    mode: 'market',
                    settings: effSettings,
                    feeConfig: feeCfg,
                });
                if (tipData) tooltipManager.attach(convContainer, tipData);

                wrapper.append(origSpan, convContainer);
                el.textContent = '';
                el.appendChild(wrapper);
                el.dataset.scttRev = rev;
            });

            // Market sidebar wallet box (#marketWalletBalanceAmount)
            const mktWalletAmt = document.getElementById('marketWalletBalanceAmount');
            if (mktWalletAmt && mktWalletAmt.dataset.scttWalletRev !== rev && netKey > 0 && settings.pricingMode !== 'direct') {
                const raw = mktWalletAmt.dataset.scttWalletOrig || mktWalletAmt.textContent;
                const matches = extractPrices(raw, currency);
                if (matches.length) {
                    const keys = convertWalletToKeys(matches[0].value, netKey);
                    if (keys) {
                        mktWalletAmt.dataset.scttWalletOrig = raw;
                        mktWalletAmt.textContent = `${raw.trim()} (${localizeDigits(keys, settings)}🔑)`;
                        mktWalletAmt.dataset.scttWalletRev = rev;
                    }
                }
            }
        }

        function convertInventoryAndCommunity(route) {
            if (!isReady()) return;
            const st = getState();
            const settings = getSettings();
            const currency = st.currency;
            const keyPrice = st.bestProvider?.priceThousands || 0;
            const walletVal = detectWalletBalance();
            const feeCfg = getLiveSteamFeeConfig();
            const ticketInfo = getActiveTicketInfo(st, settings);
            const rev = String(st.renderRevision);

            if (route.isInventory) {
                // 1. Steam Inventory native item price (current .oDEFTUumdv8-, legacy .f6hU22EA7Z8peFWZVBJU,
                //    plus future-proof leaf divs inside .inventory_page_right / #iteminfo0 / #iteminfo1)
                //    + SteamDB Quick-Sell price cells inside <steamdb-iteminfo-footer>
                const invSelector = [
                    '.oDEFTUumdv8-',
                    '.f6hU22EA7Z8peFWZVBJU',
                    '.inventory_page_right div',
                    '#iteminfo0 div',
                    '#iteminfo1 div',
                    'steamdb-iteminfo-footer .steamdb_orders_header_promote',
                    'steamdb-iteminfo-footer tr.steamdb_order_row_clickable td:first-child',
                ].join(', ');

                document.querySelectorAll(invSelector).forEach(el => {
                    if (isOwnNode(el)) return;
                    // For generic div fallback, only target leaf divs (avoid wrappers & SteamDB wrapper divs)
                    const isSteamDbCell = Boolean(el.closest('steamdb-iteminfo-footer'));
                    if (isSteamDbCell && !el.matches('.steamdb_orders_header_promote, tr.steamdb_order_row_clickable td:first-child')) {
                        return;
                    }
                    if (!isSteamDbCell && el.children.length > 0) return;

                    const text = el.textContent?.trim();
                    if (!text || text.length > 90 || text.includes('🔑')) {
                        delete el.dataset.scttConv;
                        delete el.dataset.scttPrice;
                        delete el.dataset.scttInlineAfter;
                        delete el.dataset.scttRev;
                        return;
                    }

                    const resolved = resolveMarketPriceMatch(text, currency, st.market, st.foreignMarkets);
                    if (!resolved) {
                        delete el.dataset.scttConv;
                        delete el.dataset.scttPrice;
                        delete el.dataset.scttInlineAfter;
                        delete el.dataset.scttRev;
                        return;
                    }
                    if (resolved.needsFetch) {
                        if (onNeedForeignMarket) onNeedForeignMarket(resolved.currency);
                        return;
                    }

                    const effCurrency = resolved.currency;
                    const effNetKey = resolved.market?.net || 0;
                    const pm = resolved.match.value;
                    if (pm <= 0) return;

                    const storedPm = parseFloat(el.dataset.scttPrice || 'NaN');
                    if (
                        el.dataset.scttRev === rev &&
                        el.dataset.scttCur === effCurrency.code &&
                        Number.isFinite(storedPm) &&
                        Math.abs(pm - storedPm) < 0.005 &&
                        el.dataset.scttConv
                    ) {
                        return;
                    }

                    const effSettings = resolved.isForeign && settings.pricingMode === 'direct'
                        ? { ...settings, pricingMode: 'tf2' }
                        : settings;
                    const conv = convertMarketPrice(pm, effNetKey, keyPrice, effSettings);
                    if (!conv) return;

                    el.dataset.scttConv = conv.formatted;
                    el.dataset.scttPrice = String(pm);
                    el.dataset.scttCur = effCurrency.code;
                    el.dataset.scttRev = rev;
                    el.dataset.scttInlineAfter = '1';

                    const tipData = buildWalletTooltipData({
                        itemPrice: pm,
                        origDisplay: resolved.match.raw,
                        walletBalance: resolved.isForeign ? null : walletVal,
                        marketNetKey: effNetKey,
                        keyPriceThousands: keyPrice,
                        currency: effCurrency,
                        mode: 'market',
                        settings: effSettings,
                        feeConfig: feeCfg,
                    });
                    if (tipData) tooltipManager.attach(el, tipData);
                });

                syncSellDialogHelpers();
            }

            if (route.isCommunity) {
                document.querySelectorAll('._3hEeummFKRey8l5VXxZwxz').forEach(el => {
                    if (isOwnNode(el)) return;
                    const priceSpan = el.querySelector('span');
                    if (priceSpan) appendConvertedTextNodes(priceSpan, 'market');
                });
            }
        }

        function convertIranianDates(route) {
            if (!getSettings().enableIranianDates || !route.isStore) return;
            try {
                const pageWin = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
                pageWin.__SCTT_IRANIAN_DATES_ACTIVE__ = true;
            } catch { /* ignore */ }

            const comingBoxes = document.querySelectorAll('.game_area_comingsoon.game_area_bubble');
            comingBoxes.forEach(box => {
                if (box.dataset.scttFaDate === '1' || box.dataset.faDateAdded === '1') return;
                const parsed = parseUpcomingReleaseText(box.innerText || box.textContent);
                if (!parsed) return;

                const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
                let node;
                while ((node = walker.nextNode())) {
                    const idx = node.textContent.indexOf(parsed.dateStr);
                    if (idx === -1) continue;
                    const end = idx + parsed.dateStr.length;
                    node.textContent =
                        node.textContent.slice(0, end) +
                        ` (${parsed.jalali})` +
                        node.textContent.slice(end);
                    box.dataset.scttFaDate = '1';
                    box.dataset.faDateAdded = '1';
                    logger.debug(`Added Jalali date: ${parsed.dateStr} -> ${parsed.jalali}`);
                    break;
                }
            });

            if (route.isPersonalCalendar || document.querySelector('[class*="calendar" i]')) {
                const now = new Date();
                document.querySelectorAll('div').forEach(el => {
                    if (el.dataset.scttFaDate === '1' || el.dataset.faDateAdded === '1' || el.children.length > 0 || isOwnNode(el)) return;
                    const txt = el.textContent.trim();
                    if (!txt || txt.length > 22) return;
                    const parsed = parseCalendarDateLabel(txt, now);
                    if (!parsed) return;
                    el.textContent = `${parsed.text} (${parsed.jalali})`;
                    el.dataset.scttFaDate = '1';
                    el.dataset.faDateAdded = '1';
                });
            }
        }

        function runAll(route) {
            convertIranianDates(route);
            if (!isReady()) return;

            captureOrderTotals(route);
            convertWallets();

            if (route.isStore) {
                convertStorePrices();
                if (route.isWishlist || route.isPersonalCalendar) {
                    convertBarePriceDivs();
                    convertWalletMirrors();
                }
            }
            if (route.isMarket) {
                convertWalletMirrors();
                convertMarketPrices();
            }
            if (route.isInventory || route.isCommunity) {
                convertInventoryAndCommunity(route);
            }
        }

        return {
            isOwnNode,
            captureOrderTotals,
            convertWallets,
            convertWalletMirrors,
            convertStorePrices,
            convertBarePriceDivs,
            syncReactMarketNodes,
            syncChartAxisLabels,
            syncMarketFilterPreview,
            syncSellDialogHelpers,
            convertMarketPrices,
            convertInventoryAndCommunity,
            convertIranianDates,
            runAll,
        };
    }

    // =========================================================================
    // 15. BOOTSTRAP, LIVE RE-CONVERSION LIFECYCLE & SMART OBSERVERS
    // =========================================================================

    function debounce(fn, delayMs) {
        let timer = null;
        return (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => fn(...args), delayMs);
        };
    }

    function throttle(fn, intervalMs) {
        let last = 0;
        let timer = null;
        return (...args) => {
            const now = Date.now();
            const remaining = intervalMs - (now - last);
            if (remaining <= 0) {
                clearTimeout(timer);
                timer = null;
                last = now;
                fn(...args);
            } else if (!timer) {
                timer = setTimeout(() => {
                    last = Date.now();
                    timer = null;
                    fn(...args);
                }, remaining);
            }
        };
    }

    async function bootstrap() {
        const storage = createStorageAdapter();
        const settingsManager = createSettingsManager(storage);
        const cache = createPriceCache(storage);
        const logger = createLogger(() => settingsManager.get().debugLogs);
        const route = getRouteInfo();

        const state = {
            currency: null,
            regionSource: null,
            providers: {},
            ticketProviders: {},
            giftCards: {},
            market: null,
            ticketMarket: null,
            foreignMarkets: Object.create(null),
            bestProvider: null,
            bestTicketProvider: null,
            bestGiftCard: null,
            walletValue: null,
            gamePrice: null,
            cartTotal: null,
            lastUpdated: null,
            lastUpdatedTs: 0,
            renderRevision: 1,
        };

        const pendingForeignFetches = new Set();

        const tooltipManager = createTooltipManager(() => settingsManager.get());
        const converter = createConverterController({
            getSettings: () => resolveEffectivePricingSettings(settingsManager.get(), state),
            getState: () => state,
            tooltipManager,
            logger,
            onNeedForeignMarket(foreignCur) {
                if (!foreignCur || pendingForeignFetches.has(foreignCur.code) || state.foreignMarkets[foreignCur.code]?.ok) return;
                pendingForeignFetches.add(foreignCur.code);
                getMarketForCurrency(foreignCur).then(res => {
                    pendingForeignFetches.delete(foreignCur.code);
                    if (res?.ok) {
                        state.foreignMarkets[foreignCur.code] = res;
                        state.renderRevision += 1;
                        logger.info(`Loaded fallback Market rate for mixed-currency cards (${foreignCur.code}): ${res.displayPair}`);
                        converter.convertMarketPrices();
                    }
                }).catch(() => {
                    pendingForeignFetches.delete(foreignCur.code);
                });
            },
        });

        let uiController = null;
        let settingsModal = null;
        let currencySwitcher = null;

        /**
         * Fetch (or load from cross-origin cache) market key rate for any of the 46 currencies.
         * Also powers the live 3-Way Calculator tab!
         */
        async function getMarketForCurrency(currency, forceFetch = false) {
            const ttl = settingsManager.get().cacheTtlMinutes;
            if (!forceFetch) {
                const cached = cache.getMarket(currency.code, ttl);
                if (cached?.market?.ok) return cached.market;
            }
            const res = await fetchSteamMarketKeyPrice(currency, logger, getLiveSteamFeeConfig());
            if (res.ok) cache.setMarket(currency.code, res, Date.now());
            return res;
        }

        async function getTicketMarketForCurrency(currency, forceFetch = false) {
            const ttl = settingsManager.get().cacheTtlMinutes;
            if (!forceFetch) {
                const cached = cache.getTicketMarket(currency.code, ttl);
                if (cached?.ticketMarket?.ok) return cached.ticketMarket;
            }
            const res = await fetchSteamMarketTicketPrice(currency, logger, getLiveSteamFeeConfig());
            if (res.ok) cache.setTicketMarket(currency.code, res, Date.now());
            return res;
        }

        /**
         * Live load/refresh prices and re-convert the entire page IN-PLACE with zero page reload (#9)!
         */
        async function loadPricesAndRender({ forceFetch = false, redetectRegion = false } = {}) {
            const settings = settingsManager.get();

            if (redetectRegion || !state.currency) {
                const detected = await waitForRegion({ settings, doc: document, href: window.location.href });
                if (!detected) {
                    logger.warn('Could not detect Steam currency on this page. Open Settings to set a currency override.');
                    return;
                }
                state.currency = detected.currency;
                state.regionSource = detected.source;
                logger.info(`Active currency: ${state.currency.code} (${state.currency.symbol}) [via ${state.regionSource}]`);
            }

            if (forceFetch) {
                cache.clearAll(state.currency.code);
                state.foreignMarkets = Object.create(null);
                state.providers = {};
                state.market = null;
                state.giftCards = {};
                state.ticketProviders = {};
                state.ticketMarket = null;
                state.bestProvider = null;
                state.bestTicketProvider = null;
                state.bestGiftCard = null;
                uiController.syncAll();
            }

            const ttl = settings.cacheTtlMinutes;
            const isGcMode = settings.pricingMode === 'giftcard';
            const isDirectMode = settings.pricingMode === 'direct';
            const useTickets = Boolean(settings.useTf2Tickets && !isGcMode && !isDirectMode);

            const cachedProviders = forceFetch ? null : cache.getProviders(ttl);
            const cachedMarket = forceFetch ? null : cache.getMarket(state.currency.code, ttl);
            const cachedTicketProviders = forceFetch ? null : cache.getTicketProviders(ttl);
            const cachedTicketMarket = forceFetch ? null : cache.getTicketMarket(state.currency.code, ttl);
            const cachedGiftCards = forceFetch ? null : cache.getGiftCards(state.currency.code, ttl);

            const needProviders = !cachedProviders && !(settings.customKeyPriceToman > 0) && !isDirectMode && !isGcMode;
            const needMarket = !cachedMarket && !isDirectMode && !isGcMode;
            const needTicketProviders = !cachedTicketProviders && useTickets;
            const needTicketMarket = !cachedTicketMarket && useTickets;
            const needGiftCards = !cachedGiftCards && isGcMode;

            if (!needProviders && !needMarket && !needTicketProviders && !needTicketMarket && !needGiftCards) {
                state.providers = cachedProviders?.providers || state.providers || {};
                state.market = cachedMarket?.market || state.market;
                state.ticketProviders = cachedTicketProviders?.ticketProviders || state.ticketProviders || {};
                state.ticketMarket = cachedTicketMarket?.ticketMarket || state.ticketMarket;
                state.giftCards = cachedGiftCards?.giftCards || state.giftCards || {};
                state.bestProvider = selectBestProvider(state.providers, settings);
                state.bestTicketProvider = selectBestTicketProvider(state.ticketProviders, settings);
                state.bestGiftCard = selectBestGiftCardProvider(state.giftCards, settings);
                const ts = Math.max(
                    cachedProviders?.timestamp || 0,
                    cachedMarket?.timestamp || 0,
                    cachedTicketProviders?.timestamp || 0,
                    cachedTicketMarket?.timestamp || 0,
                    cachedGiftCards?.timestamp || 0
                ) || Date.now();
                state.lastUpdatedTs = ts;
                state.lastUpdated = formatTime(new Date(ts), settings);
                state.renderRevision += 1;
                uiController.injectAll();
                converter.runAll(route);
                uiController.syncAll();
                return;
            }

            const loadingBar = createLoadingBar();
            loadingBar.start(settings.showLoadingBar);

            const tasks = [];
            const enabledProvIds = needProviders
                ? PROVIDER_ORDER.filter(id => settings.enabledProviders[id] !== false)
                : [];
            // Dragon Steam ticket piggybacks on `dr` key fetch if `dr` is already being fetched!
            const enabledTicketIds = needTicketProviders
                ? TICKET_PROVIDER_ORDER.filter(id => settings.enabledProviders[id] !== false && !(id === 'dr' && enabledProvIds.includes('dr')))
                : [];
            const enabledGcIds = needGiftCards
                ? GIFTCARD_PROVIDER_ORDER.filter(id => settings.enabledProviders[id === 'fk_topup' ? 'fk' : id] !== false)
                : [];
            const totalTasks = enabledProvIds.length + enabledTicketIds.length + enabledGcIds.length + (needMarket ? 1 : 0) + (needTicketMarket ? 1 : 0);
            let doneTasks = 0;

            const bumpProgress = () => {
                doneTasks += 1;
                loadingBar.setProgress(doneTasks / Math.max(1, totalTasks));
                state.bestProvider = selectBestProvider(state.providers, settings);
                state.bestTicketProvider = selectBestTicketProvider(state.ticketProviders, settings);
                state.bestGiftCard = selectBestGiftCardProvider(state.giftCards, settings);

                const readyForEarlyRender = isGcMode
                    ? Boolean(state.bestGiftCard?.ok)
                    : Boolean(state.market?.ok && state.bestProvider?.priceThousands > 0);
                if (readyForEarlyRender) {
                    state.renderRevision += 1;
                    uiController.injectAll();
                    converter.runAll(route);
                }
                uiController.syncAll();
            };

            if (!needProviders && cachedProviders) {
                state.providers = cachedProviders.providers;
            } else if (needProviders) {
                for (const id of enabledProvIds) {
                    tasks.push(
                        fetchProvider(id, logger).then(res => {
                            state.providers[id] = res;
                            if (id === 'dr' && res.ticket) {
                                state.ticketProviders.dr = res.ticket;
                            }
                            bumpProgress();
                        })
                    );
                }
            }

            if (!needTicketProviders && cachedTicketProviders) {
                state.ticketProviders = cachedTicketProviders.ticketProviders;
            } else if (needTicketProviders) {
                for (const id of enabledTicketIds) {
                    tasks.push(
                        fetchTicketProvider(id, logger).then(res => {
                            state.ticketProviders[id] = res;
                            bumpProgress();
                        })
                    );
                }
            }

            if (!needMarket && cachedMarket) {
                state.market = cachedMarket.market;
            } else if (needMarket) {
                tasks.push(
                    fetchSteamMarketKeyPrice(state.currency, logger, getLiveSteamFeeConfig()).then(res => {
                        state.market = res;
                        bumpProgress();
                    })
                );
            }

            if (!needTicketMarket && cachedTicketMarket) {
                state.ticketMarket = cachedTicketMarket.ticketMarket;
            } else if (needTicketMarket) {
                tasks.push(
                    fetchSteamMarketTicketPrice(state.currency, logger, getLiveSteamFeeConfig()).then(res => {
                        state.ticketMarket = res;
                        bumpProgress();
                    })
                );
            }

            if (!needGiftCards && cachedGiftCards) {
                state.giftCards = cachedGiftCards.giftCards;
            } else if (needGiftCards) {
                state.giftCards = {};
                for (const id of enabledGcIds) {
                    tasks.push(
                        (async () => {
                            const extraPromise = (id === 'fk_topup' && state.currency.code !== 'USD' && FASTKEYS_TOPUP_CURRENCIES.has(state.currency.code))
                                ? Promise.all([
                                    getMarketForCurrency(CURRENCY_BY_CODE.USD),
                                    getMarketForCurrency(state.currency),
                                ]).then(([usdMarket, localMarket]) => ({ usdMarket, localMarket }))
                                : null;
                            const res = await fetchGiftCardProvider(id, state.currency, logger, extraPromise);
                            state.giftCards[id] = res;
                            bumpProgress();
                        })()
                    );
                }
            }

            await Promise.allSettled(tasks);

            state.bestProvider = selectBestProvider(state.providers, settings);
            state.bestTicketProvider = selectBestTicketProvider(state.ticketProviders, settings);
            state.bestGiftCard = selectBestGiftCardProvider(state.giftCards, settings);
            const now = Date.now();
            state.lastUpdatedTs = now;
            state.lastUpdated = formatTime(new Date(now), settings);

            if (needProviders && Object.values(state.providers).some(p => p.ok)) {
                cache.setProviders(state.providers, now);
            }
            if (needTicketProviders && Object.values(state.ticketProviders).some(p => p.ok)) {
                cache.setTicketProviders(state.ticketProviders, now);
            }
            if (needMarket && state.market?.ok) {
                cache.setMarket(state.currency.code, state.market, now);
            }
            if (needTicketMarket && state.ticketMarket?.ok) {
                cache.setTicketMarket(state.currency.code, state.ticketMarket, now);
            }
            if (needGiftCards && Object.keys(state.giftCards).length > 0) {
                cache.setGiftCards(state.currency.code, state.giftCards, now);
            }

            state.renderRevision += 1;
            uiController.injectAll();
            converter.runAll(route);
            uiController.syncAll();
            loadingBar.finish();
        }

        function refreshPricesLive() {
            loadPricesAndRender({ forceFetch: true, redetectRegion: false });
        }

        function openSettings(tab = 'settings') {
            settingsModal?.open(tab);
        }

        currencySwitcher = createCurrencyQuickSwitcher({
            settingsManager,
            getRuntimeState: () => state,
            onSelectCurrency(code) {
                settingsManager.update({ currencyOverride: code });
                loadPricesAndRender({ forceFetch: false, redetectRegion: true });
            },
        });

        settingsModal = createSettingsModal({
            settingsManager,
            getRuntimeState: () => state,
            getMarketForCurrency,
            getTicketMarketForCurrency,
            onSaveAndApply(prev, next) {
                const currencyChanged = prev.currencyOverride !== next.currencyOverride;
                const providersChanged =
                    prev.enabledProviders.fk !== next.enabledProviders.fk ||
                    prev.enabledProviders.ir !== next.enabledProviders.ir ||
                    prev.enabledProviders.dr !== next.enabledProviders.dr;

                // Instant live in-place re-conversion — ZERO page reload!
                loadPricesAndRender({ forceFetch: providersChanged, redetectRegion: currencyChanged });
            },
            onRefreshPrices: refreshPricesLive,
        });

        uiController = createUIController({
            getSettings: () => settingsManager.get(),
            getState: () => state,
            onOpenSettings: () => openSettings('settings'),
            onOpenCalculator: () => openSettings('calc'),
            onOpenCurrencySwitcher: (anchor) => currencySwitcher.open(anchor),
            onRefreshPrices: refreshPricesLive,
        });

        if (typeof GM_registerMenuCommand === 'function') {
            const initS = settingsManager.get();
            GM_registerMenuCommand(`⚙ ${t('tabSettings', initS)} — ${t('settingsTitle', initS)}`, () => openSettings('settings'));
            GM_registerMenuCommand(`📊 ${t('tabPrices', initS)}`, () => openSettings('prices'));
            GM_registerMenuCommand(`🧮 ${t('tabCalculator', initS)}`, () => openSettings('calc'));
            GM_registerMenuCommand(`↻ ${t('btnRefresh', initS)}`, refreshPricesLive);
        }

        // Inject native styles, Persian font (if active), UI placeholders & delegated tooltip immediately
        ensurePersianFont(settingsManager.get());
        tooltipManager.init();
        uiController.injectAll();
        converter.convertIranianDates(route);

        // Initial detect + load/fetch + convert
        await loadPricesAndRender({ forceFetch: false, redetectRegion: true });

        // Smart debounced MutationObserver (ignores our own injected UI)
        const scheduledUpdate = debounce(() => {
            uiController.injectAccountMenus();
            converter.runAll(route);
            uiController.syncAll();
        }, 120);

        const observer = new MutationObserver((mutations) => {
            let hasRelevant = false;
            for (const m of mutations) {
                if (m.type !== 'childList' || m.addedNodes.length === 0) continue;
                for (const node of m.addedNodes) {
                    if (node.nodeType === Node.ELEMENT_NODE && !converter.isOwnNode(node)) {
                        hasRelevant = true;
                        break;
                    }
                }
                if (hasRelevant) break;
            }
            if (hasRelevant) scheduledUpdate();
        });

        if (document.body) {
            observer.observe(document.body, { childList: true, subtree: true });
        }

        const throttledRun = throttle(() => {
            uiController.injectAccountMenus();
            converter.runAll(route);
            uiController.syncAll();
        }, 200);

        if (route.isWishlist) {
            window.addEventListener('scroll', throttledRun, { passive: true });
            const attachInnerScroll = () => {
                const inner = document.querySelector('body.VuAIAiWhjcg- .khI3dKnN9c8-.o5zcnn2HXfA-');
                if (inner && !inner.dataset.scttScrollBound) {
                    inner.dataset.scttScrollBound = '1';
                    inner.addEventListener('scroll', throttledRun, { passive: true });
                }
            };
            attachInnerScroll();
            setTimeout(attachInnerScroll, 1500);
        }

        if (route.isInventory) {
            window.addEventListener('scroll', throttledRun, { passive: true });
            setInterval(() => converter.convertInventoryAndCommunity(route), 250);
        }

        if (route.isMarket) {
            setInterval(() => converter.syncReactMarketNodes(), 180);
        }

        if (route.isStore) {
            const rangeInput = document.getElementById('price_range');
            if (rangeInput) {
                rangeInput.addEventListener('input', throttledRun, { passive: true });
                rangeInput.addEventListener('change', throttledRun, { passive: true });
            }
        }

        if (route.isPersonalCalendar || route.isWishlist || route.isCart) {
            setInterval(() => {
                uiController.injectAccountMenus();
                converter.runAll(route);
                uiController.syncAll();
            }, 600);
        }

        window.addEventListener('load', () => {
            uiController.injectAll();
            converter.runAll(route);
            uiController.syncAll();
        }, { once: true });
    }

    // =========================================================================
    // TEST EXPORT HOOK (no-op in browser / Tampermonkey)
    // =========================================================================

    if (typeof globalThis !== 'undefined' && globalThis.__SCTT_TEST__) {
        globalThis.__SCTT_EXPORT__ = {
            VERSION,
            DEFAULT_FEE_CONFIG,
            PROVIDERS,
            PROVIDER_ORDER,
            DEFAULT_SETTINGS,
            I18N,
            CURRENCY_LIST,
            CURRENCY_BY_CODE,
            CURRENCY_BY_ID,
            COUNTRY_TO_CURRENCY,
            SELECTORS,
            toPersianDigits,
            localizeDigits,
            formatTime,
            t,
            formatNoExponent,
            parseCurrencyNumber,
            detectCurrencyFromText,
            extractPrices,
            formatCurrencyValue,
            getLiveSteamFeeConfig,
            calcSteamSellerNet,
            calcSteamBuyerPays,
            formatTomanAmount,
            formatCompactToman,
            formatConvertedBadge,
            formatKeyTicketCombo,
            formatComboBadge,
            solveOptimalKeyTicketCombo,
            getActiveTicketInfo,
            convertStorePrice,
            convertMarketPrice,
            convertWalletToKeys,
            computeMarketNetPrice,
            selectBestProvider,
            selectBestTicketProvider,
            calcOrderBreakdown,
            buildWalletTooltipData,
            formatJalaliDate,
            resolveCalendarYear,
            parseUpcomingReleaseText,
            parseCalendarDateLabel,
            createLogger,
            createStorageAdapter,
            normalizeSettings,
            createSettingsManager,
            createPriceCache,
            getCountryHintFromUrl,
            detectRegionOnce,
            parseFastKeysHtml,
            parseFastKeysTicketHtml,
            parseIranianSteamHtml,
            parseDragonSteamResponses,
            parseFastKeysGiftCardsHtml,
            parseDragonSteamGiftCardsHtml,
            parseFastKeysTopupHtml,
            selectBestGiftCardProvider,
            resolveEffectivePricingSettings,
            getGiftCardUrl,
            normalizeDigitsToAscii,
            parseMarketOverviewResponse,
            resolveMarketPriceMatch,
            getRouteInfo,
        };
        return;
    }

    bootstrap();
})();
