# Laundry Marketplace — Feature Checklist

## Heerka hadda

Nidaamku waa MVP shaqaynaya oo leh user, owner, service iyo order flows. Checklist-kan wuxuu kala saaraya waxyaabaha jira, kuwa muhiimka ah ee la dhisayo ka hor iibka, iyo horumarinta dambe. Tiradu waa qiyaas shaqo, ma aha tirada bogagga.

## User

**Jira:** signup/login/logout; profile xog akhris ah; laundry iyo services browsing; service doorasho iyo order samayn; My Orders iyo order status viewing.

**Dhiman — 6 feature:**

1. **Profile edit** — user-ku ha beddeli karo username/name, phone iyo address.
2. **Password reset/change** — user-ku ha soo ceshan karo ama beddeli karo password-ka.
3. **Order cancellation** — user-ku ha baajin karo order pending ah, iyadoo backend-ku xaqiijinayo xeerkaas.
4. **Order notifications** — user-ku ha helo ogeysiin marka owner-ku status-ka beddelo.
5. **Payment and receipt** — payment method iyo rasiid ha lagu daro marka habka lacag-bixinta la go'aamiyo.
6. **Laundry reviews/ratings** — user-ku ha qiimeyn karo adeeg uu isticmaalay.

## Owner

**Jira:** profile/laundry management; adeegyo samayn, beddelid iyo tirtirid; shaqaale ku darid/aragid/tirtirid; order queue, customer contact details iyo status updates; backend dashboard-summary counts.

**Dhiman — 7 feature:**

1. **Soo celinta dashboard summary-ga** — waqtiga checklist-kan, `owner-dashboard/page.tsx` wuxuu ku jiraa placeholder “welcome back”; summary cards-ka ma muuqdaan. Noocii hore wuxuu lahaa `totals.totalEmployees` runtime error haddii API-gu aanu `totals` soo celin. Bogga iyo jawaabta API-ga waa in la iswaafajiyaa.
2. **Order filtering/search** — ku kala shaandhee status, pickup date iyo macmiil.
3. **Pickup/delivery schedule** — owner-ku ha dejiyo saacadaha iyo waqtiyada la heli karo.
4. **Order notifications** — owner-ku ha helo ogeysiin marka order cusub yimaado.
5. **Employee editing** — shaqaale xogtiisa/status-kiisa ha la cusboonaysiin karo.
6. **Revenue and payouts** — dakhli, commission iyo lacag owner-ka loo wareejiyo marka payment la hirgeliyo.
7. **Order history/reporting** — warbixin taariikheed iyo dhammeystir ku salaysan orders-ka.

## Admin

**Jira:** backend routes qaar oo loogu talagalay users, owners iyo laundries; user list/detail UI ayaa jira.

**Dhiman — 7 feature:**

1. **Admin dashboard** — tirooyinka users, owners, laundries iyo orders.
2. **User management dhammeystiran** — edit, deactivate/activate iyo delete UI/API ammaan ah.
3. **Owner management UI** — owner diiwaangelin, ansixin iyo xannibid.
4. **Laundry management UI** — laundry ansixin, edit, active/inactive iyo verification.
5. **Order oversight** — admin ha arko orders-ka oo dhan, kana caawiyo muran/cancellation.
6. **Marketplace settings** — commission iyo xeerarka platform-ka.
7. **Audit log** — diiwaan geli isbeddellada muhiimka ah ee admin/owner.

## Waxyaabaha guud ee suuqa ka hor

**Dhiman — 6 hawlood:**

1. **Lacagta iyo payment method-ka** — go'aami currency-ga iyo habka lacag-bixinta; ku muuji qiimaha si cad.
2. **Deployment** — beddel localhost API URLs, diyaari production backend/frontend, domain iyo HTTPS.
3. **Security review** — hubi permissions, cookie settings, rate limits iyo xogta macmiilka.
4. **End-to-end QA** — signup → login → service → order → owner status → user tracking; ku tijaabi desktop/mobile.
5. **Operations** — database backup, error logging iyo monitoring.
6. **Trust/legal pages** — Privacy Policy, Terms, cancellation/refund policy iyo contact/support.

## Tirada iyo mudnaanta

- User: **6 feature** oo dhiman.
- Owner: **7 feature** oo dhiman.
- Admin: **7 feature** oo dhiman.
- Hawlaha guud ee release-ka: **6**.
- Wadar checklist: **26 qodob**; reviews, audit log iyo warbixinno qaarkood waxaa lagu dari karaa release dambe.

### Ka hor inta aan macaamiil lacag ku bixin

1. Soo celi oo hagaaji owner dashboard summary-ga; xaqiiji `totals` response-ka.
2. Go'aami currency, payment method, commission iyo cancellation/refund policy.
3. Dhammeystir admin-ka: users, owners, laundries iyo orders.
4. Ku dar notifications-ka order-ka iyo pickup/delivery scheduling.
5. Samee security review, end-to-end QA, backup iyo production deployment.
