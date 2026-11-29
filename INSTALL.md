# Zatoor Fast Food POS — Install Guide

Ye guide parh kar aap POS ko kisi bhi naye computer (Windows ya Mac) par
asaani se install kar sakte hain. Koi technical knowledge nahi chahiye,
bas steps ko tartib se follow karein.

---

## Step 1 — Node.js install karein

1. Browser mein **nodejs.org** kholein.
2. **LTS** wala bara button dabayein — file download ho jayegi.
3. Download ki hui file chalayein aur **Next, Next, Install** karte jayein.
   - Windows aur Mac dono par tareeqa yehi hai.
4. Install mukammal honay dein.

## Step 2 — POS ki files download karein

1. Browser mein ye address kholein:
   **github.com/razamughal23/zatoor-fastfood**
2. Sabz (green) rang ke **Code** button par click karein.
3. **Download ZIP** par click karein.
4. ZIP file ko **unzip / extract** karein.
   - Windows: ZIP par right-click → **Extract All**.
   - Mac: ZIP par double-click, folder khud ban jayega.
5. Extract kiye hue folder ko kisi asaan jagah rakh dein, masalan
   **Desktop** par. Isi folder ko hum neeche "POS folder" kahein ge.

## Step 3 — POS folder mein Terminal / CMD kholein

- **Windows:** POS folder kholein → upar address bar mein click karke
  **cmd** likhein aur Enter dabayein. Kaali (black) window khul jayegi.
- **Mac:** **Terminal** app kholein (Applications → Utilities → Terminal),
  phir `cd ` likh kar (space ke sath) POS folder ko Terminal window par
  **drag** kar dein aur Enter dabayein.

## Step 4 — Zaroori packages install karein

Terminal / CMD mein ye likh kar Enter dabayein:

```
npm install
```

Thora waqt lage ga (2–5 minute). Internet on rakhein. Jab line wapas
a jaye aur koi bari red error na ho, to agla step karein.

## Step 5 — Apna login banayein (.env.local file)

1. POS folder mein **.env.example** naam ki file hai. Is ki aik **copy**
   banayein aur copy ka naam bilkul ye rakhein:

   ```
   .env.local
   ```

   - Windows: file par right-click → Copy, phir khaali jagah right-click
     → Paste. Phir nayi file ko rename karke `.env.local` kar dein.
     (Agar naam badaltay waqt sirf ".env" dikhe aur ".local" na lage,
     to File Explorer mein View → Show → **File name extensions** on
     kar dein.)
   - Mac: Terminal mein ye command chalayein:
     ```
     cp .env.example .env.local
     ```
2. Ab **.env.local** ko Notepad (Windows) ya TextEdit (Mac) mein kholein
   aur apna pasandeeda login likhein:

   ```
   NEXT_PUBLIC_POS_USERNAME=apna-username
   NEXT_PUBLIC_POS_PASSWORD=apna-password
   ```

   `apna-username` aur `apna-password` ki jagah apni marzi ka username
   aur password likhein — yehi login POS mein chale ga.
3. File **Save** kar dein.

> ⚠️ `.env.local` file ko kabhi GitHub ya kisi aur jagah upload na karein.
> Ye sirf aap ke computer ke liye hai.

## Step 6 — App build karein

Terminal / CMD mein (POS folder ke andar hi) ye chalayein:

```
npm run build
```

Jab **"Compiled successfully"** jaisi line a jaye to build tayyar hai.

## Step 7 — App chalayein

Usi Terminal / CMD mein ye chalayein:

```
npm start
```

Window ko **khula rakhein** — jab tak ye window chal rahi hai, POS bhi
chal raha hai. Band karna ho to Terminal mein **Ctrl + C** dabayein.

Dobara chalana ho to sirf Step 3 aur Step 7 dohrayein — `npm install`
aur `npm run build` dobara nahi karne (jab tak nayi files na aayi hon).

## Step 8 — Login karein

1. Browser mein ye address kholein:

   ```
   http://localhost:3000
   ```
2. Login screen par wohi **username aur password** likhein jo aap ne
   Step 5 mein `.env.local` mein rakha tha.
3. Andar a jayein ge. 🎉

## Step 9 — App ko system par "Install" karein (aik dafa)

POS ko aam app ki tarah bhi install kiya ja sakta hai — phir wo desktop
ke icon se khule ga, browser ki aam window jaisa nahi lage ga.

1. Pehle server chalayein — POS folder mein **start-zatoor** wali file
   **double-click** karein:
   - Windows: **start-zatoor.bat**
   - Mac: **start-zatoor.command** — agar double-click par na khule to
     file par **right-click → Open** karein. Phir bhi na chale to
     Terminal mein POS folder ke andar sirf aik dafa ye chalayein:
     `chmod +x start-zatoor.command`
   Server chalne lage ga aur browser khud khul jayega. (Agar app pehle
   kabhi build na hua ho to start wali file pehli dafa khud build bhi
   kar leti hai — thora intezaar karein.)
2. Chrome mein **http://localhost:3000** khula hona chahiye (na khula ho
   to khud khol lein) aur **login** kar lein.
3. Address bar ke right side par **install wala icon** (chhota monitor
   jis par neeche teer ho) nazar aye ga — us par click karke **Install**
   dabayein.
   - Icon na mile to Chrome ke **⋮ menu** mein jayein → **Save and
     share** → **Install page as app** (kuch versions mein seedha
     **"Install Zatoor Fast Food"** likha aata hai).
4. Desktop par **Zatoor** ka icon a jayega. 🎉

**Roz ka tareeqa:** pehle **start-zatoor** wali file chalayein (server
ke liye — us window ko khula rakhein), phir desktop ke **Zatoor icon**
se app kholein. **Internet ki zaroorat nahi** — sab kuch aap ke apne
system ke andar chalta hai.

> ℹ️ Install **usi Chrome browser** mein karein jahan aap roz POS
> chalate hain — POS ka data bhi usi browser mein save hota hai
> (neeche wali zaroori baat #1 dekhein).

---

## ⚠️ Bohat Zaroori Batein

1. **Hamesha aik hi computer + aik hi browser istemal karein.**
   POS ka saara data (sales, menu, kharchay, settings) **usi browser ke
   andar** save hota hai jahan aap login karte hain. Doosra browser ya
   doosra computer kholein ge to wahan khaali / demo data mile ga.
   Is liye jis computer aur browser mein pehli dafa chalayein, hamesha
   wohi istemal karein.

2. **Backup rozana ya hafte mein lein.**
   **Settings** page par **Download Backup (JSON)** ka button hai.
   Backup file ko kisi mehfooz jagah (USB ya Google Drive) rakh dein.
   Computer ya browser ko kuch ho jaye to yehi file aap ka saara data
   wapas la sakti hai (Settings → Restore Backup).

3. **Login badalna ho to Settings se badlein.**
   Login **Settings** page se bhi change ho sakta hai. Wahan change kiya
   hua login hamesha bacha rehta hai — `.env.local` wala login usay
   kabhi nahi badle ga.

4. **Reinstall ki surat mein:**
   Agar aap isi computer aur isi browser par POS dobara install karein,
   to `.env.local` wala login **khud bakhud apply** ho jata hai — purana
   admin/admin123 wala masla nahi aata. Sirf wohi login nahi badalta jo
   aap ne Settings ke andar ja kar khud change kiya ho (wo aap ki apni
   pasand hai, is liye mehfooz rehta hai).

5. **Printer:** Bill browser ke print dialog se print hota hai. Print
   karte waqt apna thermal printer select karein aur paper size
   **80mm** rakhein.

## Website Ka Menu Update Karna — Export Menu (menu.json)

Website (homepage) ka menu aik hi file se chalta hai: **menu.json**.
Menu ka format (schema) pakka tay hai — aayenda menu ki har update
sirf aur sirf isi aik file ko badlegi, koi aur file ya setting nahi
chhuay gi. Koi online/cloud account nahi chahiye; sab kuch local hai.

**Staff ke steps (POS mein):**

1. POS mein login karke **Inventory** kholein aur poora menu tayyar
   kar lein — categories, items (prices aur sizes ke sath), deals —
   sab kuch bilkul final kar lein.
2. Inventory page ke upar **"⬇ Export Menu (menu.json)"** button
   dabayein. Aik file **menu.json** download ho jayegi.
3. Ye file owner ko de dein (WhatsApp / USB / email — jo asaan ho).

**Owner ke steps:**

4. menu.json file **Muse ko bhej dein**.
5. Muse sirf is file ko GitHub par update karega — Vercel khud
   redeploy ho jayega aur homepage par naya menu nazar aane lagega.

Note: POS ke andar ki tabdeeli khud-ba-khud website par nahi jati —
website tab hi update hoti hai jab nayi menu.json deploy ho. POS
apna roz ka kaam hamesha ki tarah local hi karta rahega.
